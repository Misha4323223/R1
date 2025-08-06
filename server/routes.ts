import express, { type Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupWebSocket } from "./ws";
import { setupProxyMiddleware } from "./middleware/proxy";
import { authMiddleware } from "./middleware/auth";
import { z } from "zod";
import { authSchema, messageSchema } from "@shared/schema";
import { logger, chatLogger } from "./logger";

// Система логирования
const Logger = {
  info: (message: string, data?: any) => {
    const timestamp = new Date().toISOString();
    console.log(`🔵 [${timestamp}] ${message}`, data ? JSON.stringify(data, null, 2) : '');
  },
  success: (message: string, data?: any) => {
    const timestamp = new Date().toISOString();
    console.log(`✅ [${timestamp}] ${message}`, data ? JSON.stringify(data, null, 2) : '');
  },
  error: (message: string, error?: any) => {
    const timestamp = new Date().toISOString();
    console.error(`❌ [${timestamp}] ${message}`, error ? error : '');
  },
  warning: (message: string, data?: any) => {
    const timestamp = new Date().toISOString();
    console.warn(`⚠️ [${timestamp}] ${message}`, data ? JSON.stringify(data, null, 2) : '');
  },
  ai: (message: string, data?: any) => {
    const timestamp = new Date().toISOString();
    console.log(`🤖 [${timestamp}] ${message}`, data ? JSON.stringify(data, null, 2) : '');
  }
};

// Импортируем модули для работы с изображениями и AI провайдерами
import * as path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

// Подключаем необходимые модули через ES imports
import cors from 'cors';
import fs from 'fs';
import multer from 'multer';
// path уже импортирован выше как ES module

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const require = createRequire(import.meta.url);

// Используем conversation-engine для обработки запросов

// Настройка multer для загрузки изображений
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB лимит
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Только изображения разрешены'), false);
    }
  }
});
// Dynamic imports moved to function start

export async function registerRoutes(app: Express): Promise<Server> {
  // КРИТИЧЕСКОЕ ИСПРАВЛЕНИЕ: Регистрируем API маршруты ДО всех остальных middleware
  // чтобы они не перехватывались Vite middleware

  // API для стриминга от семантической цепочки - ВЫСШИЙ ПРИОРИТЕТ
  try {
    console.log('🚀 [ROUTES] Регистрируем /api/streaming с высшим приоритетом...');
    const streamingRoutes = await import('./streaming-routes.js');
    app.use('/api/streaming', streamingRoutes.default);
    console.log('✅ [ROUTES] /api/streaming зарегистрирован успешно');
  } catch (error) {
    console.error('❌ [ROUTES] Ошибка загрузки streaming routes:', error);
  }

  // API для сохранения и загрузки сообщений чата
  app.post('/api/chat/save-message', async (req, res) => {
    try {
      const { sessionId, content, sender, provider, model, category } = req.body;

      if (!sessionId || !content || !sender) {
        return res.status(400).json({ error: 'sessionId, content and sender are required' });
      }

      // Импортируем db и схему
      const { db } = await import('./db.js');
      const { aiMessages } = await import('../shared/schema.js');

      const newMessage = await db.insert(aiMessages).values({
        sessionId: parseInt(sessionId),
        content,
        sender,
        provider,
        model,
        category
      }).returning();

      res.json({
        success: true,
        message: newMessage[0]
      });

    } catch (error) {
      console.error('❌ [SAVE-MESSAGE] Ошибка:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  });

  app.get('/api/chat/messages/:sessionId', async (req, res) => {
    try {
      const { sessionId } = req.params;

      // Импортируем db и схему
      const { db } = await import('./db.js');
      const { aiMessages } = await import('../shared/schema.js');
      const { eq } = await import('drizzle-orm');

      const messages = await db.select().from(aiMessages)
        .where(eq(aiMessages.sessionId, parseInt(sessionId)))
        .orderBy(aiMessages.createdAt);

      res.json({
        success: true,
        messages
      });

    } catch (error) {
      console.error('❌ [LOAD-MESSAGES] Ошибка:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  });

  app.get('/api/chat/sessions', async (req, res) => {
    try {
      // Импортируем db и схему
      const { db } = await import('./db.js');
      const { chatSessions } = await import('../shared/schema.js');
      const { desc } = await import('drizzle-orm');

      const sessions = await db.select().from(chatSessions)
        .orderBy(desc(chatSessions.updatedAt));

      res.json({
        success: true,
        sessions
      });

    } catch (error) {
      console.error('❌ [LOAD-SESSIONS] Ошибка:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  });

  app.post('/api/chat/create-session', async (req, res) => {
    try {
      const { title } = req.body;

      // Импортируем db и схему
      const { db } = await import('./db.js');
      const { chatSessions } = await import('../shared/schema.js');

      const newSession = await db.insert(chatSessions).values({
        title: title || `Чат ${new Date().toLocaleDateString()}`
      }).returning();

      res.json({
        success: true,
        session: newSession[0]
      });

    } catch (error) {
      console.error('❌ [CREATE-SESSION] Ошибка:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  });

  // Простой API для чата с JSON ответом (fallback)
  app.post('/api/stream', async (req, res) => {
    try {
      const { message, sessionId } = req.body;

      if (!message) {
        return res.status(400).json({ error: 'message is required' });
      }

      console.log('🔥 [API-STREAM] Получен запрос:', message);

      // Улучшенный ответ
      let response = '';
      if (message.toLowerCase().includes('привет')) {
        response = `Привет! Я AI-ассистент BOOOMERANGS. Чем могу помочь?`;
      } else if (message.toLowerCase().includes('как дела')) {
        response = `Отлично! Готов помочь вам с любыми вопросами.`;
      } else {
        response = `Понял ваше сообщение: "${message}". Готов помочь! Что вас интересует?`;
      }

      res.json({
        success: true,
        response: response,
        provider: 'BOOOMERANGS-AI',
        model: 'smart-assistant',
        sessionId: sessionId || Date.now()
      });

    } catch (error) {
      console.error('❌ [API-STREAM] Ошибка:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  });

  // КРИТИЧЕСКОЕ ИСПРАВЛЕНИЕ: Используем централизованный менеджер для загрузки модулей
  let svgGenerator = null;
  let g4fHandlers = null;
  let directAiRoutes = null;
  let deepspeekProvider = null;
  let chatFreeProvider = null;
  let neuralApiRoutes = null;
  let neuralIntegration = null;

  // Проверяем централизованный менеджер сначала
  try {
    const { getComponent, isComponentInitialized } = require('./initialization-manager.cjs');

    // Проверяем каждый компонент в менеджере
    if (isComponentInitialized('neural-integration')) {
      neuralIntegration = getComponent('neural-integration');
      Logger.info('✅ Neural Integration загружен из централизованного менеджера');
    }

    if (isComponentInitialized('conversation-engine')) {
      const conversationEngine = getComponent('conversation-engine');
      Logger.info('✅ Conversation Engine загружен из централизованного менеджера');
    }

  } catch (managerError) {
    Logger.warning('⚠️ Централизованный менеджер недоступен, используем прямую загрузку');
  }

  // Fallback к прямой загрузке если менеджер недоступен
  try {
    svgGenerator = require('./svg-generator.cjs');
    Logger.info('✅ SVG Generator подключен');
  } catch (error) {
    Logger.warning('⚠️ SVG Generator недоступен:', error.message);
  }

  try {
    g4fHandlers = require('./g4f-handlers.cjs');
    Logger.info('✅ G4F Handlers подключены');
  } catch (error) {
    Logger.warning('⚠️ G4F Handlers недоступны:', error.message);
  }

  // ОТКЛЮЧЕНО: Direct AI Routes обходят 9-этапную цепочку
  // try {
  //   directAiRoutes = require('./direct-ai-routes.cjs');
  //   Logger.info('✅ Direct AI Routes подключены');
  // } catch (error) {
  //   Logger.warning('⚠️ Direct AI Routes недоступны:', error.message);
  // }
  console.log('🚫 Direct AI Routes ОТКЛЮЧЕНЫ для принуждения к использованию 9-этапной цепочки');

  // ОТКЛЮЧЕНО: Neural API маршруты ОБХОДЯТ 9-этапную цепочку
  // if (!neuralIntegration) {
  //   try {
  //     neuralApiRoutes = require('./neural-api-routes.js');
  //     neuralIntegration = require('./neural-integration.cjs');
  //     Logger.info('✅ Neural API и Neural Integration подключены через fallback');
  //   } catch (error) {
  //     Logger.warning('⚠️ Neural API недоступен:', error.message);
  //   }
  // }
  console.log('🚫 Neural API маршруты ОТКЛЮЧЕНЫ - используйте /api/streaming для 9-этапной цепочки');

  // Create HTTP server
  const httpServer = createServer(app);

  // Setup WebSocket server
  setupWebSocket(httpServer, storage);

  // Setup proxy middleware
  setupProxyMiddleware(app);

  // API для проверки состояния инициализации
  app.get('/api/init-status', async (req, res) => {
    try {
      const { getInitializationManager } = require('./initialization-manager.cjs');
      const initManager = getInitializationManager();
      const stats = initManager.getStats();

      res.json({
        success: true,
        initialized: stats.initializedComponents > 0,
        components: {
          total: stats.totalComponents,
          initialized: stats.initializedComponents,
          failed: stats.failedComponents
        },
        memory: {
          usedMB: stats.memoryUsedMB,
          optimized: stats.memoryUsedMB < 100
        },
        status: stats.initializedComponents > 5 ? 'ready' : 'initializing'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Initialization manager not available',
        status: 'error'
      });
    }
  });

  // Health check endpoint
  app.get('/api/health', (req, res) => {
    res.json({
      success: true,
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime()
    });
  });

  // Статические файлы из корневой директории
  app.use(express.static(path.join(process.cwd())));

  // Специальный маршрут для файлов вышивки с правильными заголовками скачивания
  app.get('/output/embroidery/:filename', (req, res) => {
    const filename = req.params.filename;
    const filePath = path.join(process.cwd(), 'output', 'embroidery', filename);

    // Определяем тип контента на основе расширения
    const ext = path.extname(filename).toLowerCase();
    let contentType = 'application/octet-stream';

    if (ext === '.exp') contentType = 'application/x-melco-exp';
    else if (ext === '.dst') contentType = 'application/x-tajima-dst';
    else if (ext === '.pes') contentType = 'application/x-brother-pes';
    else if (ext === '.jef') contentType = 'application/x-janome-jef';
    else if (ext === '.vp3') contentType = 'application/x-husqvarna-vp3';
    else if (ext === '.png') contentType = 'image/png';
    else if (ext === '.json') contentType = 'application/json';

    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.sendFile(filePath);
  });

  // Подключаем генератор изображений
  app.use('/image-generator', (req, res) => {
    res.redirect('/api/svg');
  });

  // API для генератора изображений
  if (svgGenerator) {
    app.use('/api/svg', svgGenerator);
  }

  // Расширенный поиск
  app.use('/api/search', require('./search-routes.cjs'));

  // Импортируем модуль генерации изображений с AI
  let aiImageGenerator = null;
  try {
    aiImageGenerator = require('./ai-image-generator');
  } catch (error) {
    Logger.warning('AI Image Generator недоступен:', error.message);
  }

  // API для генерации изображений через бесплатные AI провайдеры
  app.post("/api/ai-image/generate", async (req, res) => {
    try {
      if (!aiImageGenerator) {
        return res.status(503).json({ 
          success: false, 
          error: 'AI Image Generator недоступен'
        });
      }

      const { prompt, style = 'realistic' } = req.body;

      if (!prompt) {
        return res.status(400).json({ 
          success: false, 
          error: 'Необходимо указать текстовый запрос (prompt)'
        });
      }

      // Вызываем функцию генерации изображения
      const result = await aiImageGenerator.generateImage(prompt, style);

      res.json(result);
    } catch (error) {
      console.error('Ошибка при генерации изображения:', error);
      res.status(500).json({ 
        success: false, 
        error: 'Внутренняя ошибка сервера при генерации изображения'
      });
    }
  });

  // Создаем маршрут для доступа к сгенерированным изображениям с поддержкой скачивания
  app.use('/output', (req, res, next) => {
    const outputPath = path.join(__dirname, '..', 'output');
    // const filePath = path.join(outputPath, req.path);

    // Проверяем параметр download для принудительного скачивания
    if (req.query.download === 'true') {
      const fileName = path.basename(req.path);
      res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
      res.setHeader('Content-Type', 'application/octet-stream');
    }

    res.sendFile(req.path, { root: outputPath });
  });

  // Тестовая страница
  app.get('/test', (req, res) => {
    res.sendFile('test-page.html', { root: '.' });
  });

  // Демо-страница генератора изображений
  app.get('/demo', (req, res) => {
    res.sendFile('demo.html', { root: '.' });
  });

  // Главная страница - BOOOMERANGS Smart Chat
  app.get('/', (req, res) => {
    res.sendFile('booomerangs-smart-chat.html', { root: '.' });
  });

  // Альтернативный доступ к HTML чату
  app.get('/smart-chat', (req, res) => {
    res.sendFile('booomerangs-smart-chat.html', { root: '.' });
  });

  // Страница отладки
  app.get('/debug', (req, res) => {
    res.sendFile('debug-info.html', { root: '.' });
  });

  // G4F чат интерфейс
  app.get('/g4f-chat', (req, res) => {
    res.sendFile('g4f-chat.html', { root: '.' });
  });

  // Простой G4F тест
  app.get('/simple-g4f', (req, res) => {
    res.sendFile('simple-g4f.html', { root: '.' });
  });

  // Прямой тест G4F
  app.get('/direct-g4f', (req, res) => {
    res.sendFile('direct-g4f-test.html', { root: '.' });
  });

  // Автономная версия G4F чата
  app.get('/standalone', (req, res) => {
    res.sendFile('standalone-g4f.html', { root: '.' });
  });

  // BOOOMERANGS приложение
  app.get('/booom', (req, res) => {
    res.sendFile('booomerangs-main.html', { root: '.' });
  });

  // BOOOMERANGS новый прямой доступ
  app.get('/ai', (req, res) => {
    res.sendFile('booomerangs-direct.html', { root: '.' });
  });

  // BOOOMERANGS новый мультимодальный интерфейс
  app.get('/new', (req, res) => {
    res.sendFile('booomerangs-new.html', { root: '.' });
  });

  // BOOOMERANGS чат с AI провайдерами (прямой интерфейс)
  app.get('/chat-ai', (req, res) => {
    res.sendFile('booomerangs-chat.html', { root: '.' });
  });

  // BOOOMERANGS универсальный интерфейс (чат + генератор изображений)
  app.get('/unified', (req, res) => {
    res.sendFile('public/unified-interface.html', { root: '.' });
  });

  // BOOOMERANGS фиксированный интерфейс с локальной генерацией изображений
  app.get('/fixed', (req, res) => {
    res.sendFile('public/fixed-interface.html', { root: '.' });
  });

  // BOOOMERANGS только генератор изображений (стабильная версия)
  app.get('/image-generator', (req, res) => {
    res.sendFile('public/image-generator.html', { root: '.' });
  });

  // Убираем дублирующий маршрут - используем только один выше с поддержкой параметра download

  // BOOOMERANGS AI генератор изображений
  app.get('/ai-images', (req, res) => {
    res.sendFile('public/ai-image-app.html', { root: '.' });
  });

  // BOOOMERANGS приложение со стримингом
  app.get('/booom-streaming', (req, res) => {
    res.sendFile('booomerangs-app-streaming-fixed.html', { root: '.' });
  });

  // BOOOMERANGS с Qwen AI интеграцией
  app.get('/qwen', (req, res) => {
    res.sendFile('booomerangs-qwen.html', { root: '.' });
  });

  // BOOOMERANGS со стримингом ответов
  app.get('/streaming', (req, res) => {
    res.sendFile('booomerangs-streaming.html', { root: '.' });
  });

  // BOOOMERANGS быстрая версия (запасной вариант без стриминга)
  app.get('/quick', (req, res) => {
    res.sendFile('booomerangs-quick.html', { root: '.' });
  });

  // BOOOMERANGS стабильная версия (только провайдеры с поддержкой стриминга)
  app.get('/stable', (req, res) => {
    res.sendFile('booomerangs-stable.html', { root: '.' });
  });

  // BOOOMERANGS с Flask-стримингом (самая надежная версия)
  app.get('/flask', (req, res) => {
    res.sendFile('booomerangs-flask-stream.html', { root: '.' });
  });

  // Страница просмотра логов системы
  app.get('/logs', (req, res) => {
    res.sendFile('logs-viewer.html', { root: '.' });
  });



  // Перенаправляем запрос умного чата на HTML-страницу
  app.get('/smart-chat', (req, res) => {
    res.sendFile('booomerangs-smart-chat.html', { root: '.' });
  });

  // Командный чат для переписки участников
  app.get('/team-chat', (req, res) => {
    res.sendFile('team-chat.html', { root: '.' });
  });

  // API для работы с G4F провайдерами
  if (g4fHandlers) {
    app.use('/api/g4f', g4fHandlers);
  }

  // ОТКЛЮЧЕНО: API с прямым доступом к AI провайдерам ОБХОДИТ 9-этапную цепочку
  // if (directAiRoutes) {
  //   app.use('/api/direct-ai', directAiRoutes);
  // }
  console.log('🚫 /api/direct-ai ОТКЛЮЧЕН - используйте /api/streaming для 9-этапной цепочки');

  // API с Python-версией G4F
  // app.use('/api/python', pythonProviderRoutes.router); // ОТКЛЮЧЕНО по запросу пользователя

  // ЭТАП 6: API для мониторинга семантических модулей
  app.get('/api/semantic/dashboard', async (req, res) => {
    try {
      const { globalDashboard } = require('./semantic-monitor-dashboard.cjs');
      const dashboardData = globalDashboard.getDashboardData();
      res.json(dashboardData);
    } catch (error) {
      console.error('Ошибка получения данных dashboard:', error);
      res.status(500).json({ error: 'Ошибка получения данных мониторинга' });
    }
  });

  // API для решения алертов
  app.post('/api/semantic/alerts/:alertId/resolve', async (req, res) => {
    try {
      const { globalDashboard } = require('./semantic-monitor-dashboard.cjs');
      const alertId = parseInt(req.params.alertId);
      globalDashboard.resolveAlert(alertId);
      res.json({ success: true });
    } catch (error) {
      console.error('Ошибка решения алерта:', error);
      res.status(500).json({ error: 'Ошибка решения алерта' });
    }
  });

  // API для детальной статистики модуля
  app.get('/api/semantic/modules/:moduleName/stats', async (req, res) => {
    try {
      const { globalDashboard } = require('./semantic-monitor-dashboard.cjs');
      const moduleName = req.params.moduleName;
      const stats = globalDashboard.getSystemStatistics();
      const moduleData = stats.modules.find(m => m.name === moduleName);

      if (!moduleData) {
        return res.status(404).json({ error: 'Модуль не найден' });
      }

      res.json(moduleData);
    } catch (error) {
      console.error('Ошибка получения статистики модуля:', error);
      res.status(500).json({ error: 'Ошибка получения статистики модуля' });
    }
  });

  // API для сброса статистики модуля
  app.post('/api/semantic/modules/:moduleName/reset', async (req, res) => {
    try {
      const { globalDashboard } = require('./semantic-monitor-dashboard.cjs');
      // const moduleName = req.params.moduleName;
      globalDashboard.resetModuleStats(moduleName);
      res.json({ success: true });
    } catch (error) {
      console.error('Ошибка сброса статистики модуля:', error);
      res.status(500).json({ error: 'Ошибка сброса статистики модуля' });
    }
  });

  // Страница мониторинга семантических модулей
  app.get('/semantic-monitor', (req, res) => {
    res.sendFile('semantic-monitor-dashboard.html', { root: '.' });
  });

  // API для стриминга от провайдеров уже зарегистрирован выше с высшим приоритетом

  // API для диагностики семантической системы
  app.get('/api/semantic/status', async (req, res) => {
    try {
      Logger.info('🔍 Проверка состояния семантической системы...');

      const semanticMemory = require('./semantic-memory/index.cjs');
      await semanticMemory.initializationPromise;

      const systemStats = semanticMemory.getSystemStatistics();
      const moduleChecker = semanticMemory.moduleChecker;

      // Проверяем состояние критичных модулей
      const criticalModules = ['natural-language-generator', 'semantic-analyzer', 'meta-semantic-engine', 'emotional-semantic-matrix'];
      const criticalStatus = {};

      for (const moduleName of criticalModules) {
        const status = moduleChecker.getModuleStatus(moduleName);
        criticalStatus[moduleName] = {
          available: status.available,
          reason: status.reason,
          lastCheck: new Date(status.lastCheck).toISOString()
        };
      }

      // Проверяем conversation-engine
      let conversationEngineStatus = 'unknown';
      try {
        const testResult = await conversationEngine.processUserInput('test', { userId: 'diagnostic' });
        conversationEngineStatus = testResult ? 'operational' : 'error';
      } catch (error) {
        conversationEngineStatus = `error: ${error.message}`;
      }

      const healthScore = systemStats.systemHealth || 0;
      const overallStatus = healthScore > 0.8 ? 'excellent' : 
                           healthScore > 0.6 ? 'good' : 
                           healthScore > 0.4 ? 'degraded' : 'critical';

      res.json({
        success: true,
        timestamp: new Date().toISOString(),
        overallStatus,
        healthScore: Math.round(healthScore * 100),

        // Статистика модулей
        moduleStats: {
          totalModules: systemStats.totalModules,
          activeModules: systemStats.activeModules,
          availabilityRate: `${Math.round((systemStats.activeModules / systemStats.totalModules) * 100)}%`
        },

        // Критичные модули
        criticalModules: criticalStatus,

        // Основные компоненты
        coreComponents: {
          conversationEngine: conversationEngineStatus,
          semanticMemory: systemStats.realModulesActive ? 'operational' : 'degraded',
          initializationComplete: systemStats.initializationComplete
        },

        // Рекомендации по уровням
        recommendedLevel: healthScore > 0.8 ? 1 : 
                         healthScore > 0.6 ? 2 : 
                         healthScore > 0.4 ? 3 : 4,

        levelDescriptions: {
          1: 'Полная семантическая система (50+ модулей)',
          2: 'Базовая семантическая система (10 ключевых модулей)',
          3: 'Минимальная семантическая система (3 основных модуля)',
          4: 'Fallback режим (аварийный режим)'
        }
      });

    } catch (error) {
      Logger.error('❌ Ошибка диагностики семантической системы:', error);
      res.status(500).json({
        success: false,
        error: error.message,
        timestamp: new Date().toISOString(),
        overallStatus: 'error'
      });
    }
  });

  // ImageTracerJS векторизатор работает независимо на порту 5006
  // Старые маршруты /api/vectorizer удалены для совместимости с новым векторизатором

  // Статус векторизатора
  app.get('/api/vectorizer-status', async (req, res) => {
    try {
      const vectorizerManager = require('./vectorizer-manager');
      // const status = await vectorizerManager.checkHealth();
      res.json({
        success: true,
        vectorizer: status,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.json({
        success: false,
        vectorizer: { status: 'unavailable', available: false },
        error: error.message,
        timestamp: new Date().toISOString()
      });
    }
  });

  // Полная проверка системы
  app.get('/api/system-health', async (req, res) => {
    try {
      const { SystemHealthChecker } = require('./system-health-checker');
      const checker = new SystemHealthChecker();
      const results = await checker.performFullHealthCheck();
      res.json({
        success: true,
        ...results
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message,
        timestamp: new Date().toISOString()
      });
    }
  });

  // Тестирование векторизатора endpoints
  app.get('/api/test-vectorizer', async (req, res) => {
    try {
      const fetch = require('node-fetch');
      const endpoints = [
        'http://localhost:5006/health',
        'http://localhost:5006/api/vectorizer/health',
        'http://localhost:5006/api/vectorizer/formats'
      ];

      const results = {};

      for (const endpoint of endpoints) {
        try {
          const response = await fetch(endpoint, { timeout: 3000 });
          const data = await response.json();
          results[endpoint] = {
            status: response.status,
            ok: response.ok,
            data: data
          };
        } catch (error) {
          results[endpoint] = {
            error: error.message,
            accessible: false
          };
        }
      }

      res.json({
        success: true,
        vectorizerEndpoints: results,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message,
        timestamp: new Date().toISOString()
      });
    }
  });

  // API для Flask-стриминга (надежный вариант)
  const flaskStreamBridge = require('./stream-flask-bridge');
  app.use('/api/flask-stream', flaskStreamBridge);

  // DeepSpeek провайдер удален из системы

  // API для проверки состояния провайдеров (отключено)

  // API для Ollama - локальный AI провайдер
  try {
    const ollamaProvider = require('./ollama-provider');
    if (ollamaProvider) {
      app.use('/api/ollama', ollamaProvider);
    }
  } catch (error) {
    Logger.warning('⚠️ Ollama provider недоступен:', error.message);
  }

  // API для ChatFree провайдера
  if (chatFreeProvider) {
    app.use('/api/chatfree', chatFreeProvider);
  }

  // API для Claude от Anthropic через Python G4F
  try {
    const claudeProvider = require('./claude-provider');
    if (claudeProvider) {
      app.use('/api/claude', claudeProvider);
    }
  } catch (error) {
    Logger.warning('⚠️ Claude provider недоступен:', error.message);
  }

  // API для DeepInfra - высококачественные модели
  try {
    const deepInfraProvider = require('./deepinfra-provider');
    if (deepInfraProvider) {
      app.use('/api/deepinfra', deepInfraProvider);
    }
  } catch (error) {
    Logger.warning('⚠️ DeepInfra provider недоступен:', error.message);
  }

  // API для мультимодальногоprovider
  try {
    const multimodalProvider = require('./multimodal-provider');
    if (multimodalProvider) {
      app.use('/api/multimodal', multimodalProvider);
    }
  } catch (error) {
    Logger.warning('⚠️ Multimodal provider недоступен:', error.message);
  }

  // API для конвертации в форматы вышивки
  const embroideryRoutes = require('./embroidery-routes');
  app.use('/api/embroidery', embroideryRoutes);

  // API для тестирования провайдеров (отключено)

  // УДАЛЕН: API для умной маршрутизации заменен на neural-integration
  // Старый smart-router больше не используется в новой архитектуре

  // API для сохранения истории чатов
  const chatHistory = require('./chat-history');
  const { insertChatSessionSchema, insertAiMessageSchema } = require('@shared/schema');

  // Создание новой сессии чата
  app.post('/api/chat/sessions', async (req, res) => {
    try {
      const { userId, title } = req.body;

      if (!userId || !title) {
        return res.status(400).json({ 
          success: false, 
          error: 'userId и title обязательны' 
        });
      }

      const session = await chatHistory.createChatSession(userId, title);
      res.json({ success: true, session });
    } catch (error) {
      console.error('Ошибка создания сессии:', error);
      res.status(500).json({ 
        success: false, 
        error: 'Не удалось создать сессию' 
      });
    }
  });

  // Получение всех сессий пользователя (без параметра - для текущего пользователя)
  app.get('/api/chat/sessions', async (req, res) => {
    try {
      const userId = 1; // Временно используем фиксированный ID пользователя
      const sessions = await chatHistory.getUserChatSessions(userId);
      res.json({ success: true, sessions });
    } catch (error) {
      console.error('Ошибка получения сессий:', error);
      res.status(500).json({ 
        success: false, 
        error: 'Не удалось получить сессии' 
      });
    }
  });

  // Сохранение сообщения в сессию
  app.post('/api/chat/sessions/:sessionId/messages', async (req, res) => {
    try {
      const sessionId = parseInt(req.params.sessionId);
      const { content, sender, provider, category } = req.body;

      if (!content || !sender) {
        return res.status(400).json({ 
          success: false, 
          error: 'Content и sender обязательны' 
        });
      }

      const messageData = {
        sessionId,
        content,
        sender,
        provider: provider || null,
        category: category || null
      };

      const savedMessage = await chatHistory.saveMessage(messageData);

      res.json({ 
        success: true, 
        message: savedMessage,
        messageId: savedMessage.id 
      });
    } catch (error) {
      console.error('❌ Ошибка сохранения сообщения:', error);
      res.status(500).json({ 
        success: false, 
        error: 'Не удалось сохранить сообщение',
        details: error.message 
      });
    }
  });

  // Получение сообщений из сессии
  app.get('/api/chat/sessions/:sessionId/messages', async (req, res) => {
    try {
      const sessionId = parseInt(req.params.sessionId);
      const messages = await chatHistory.getSessionMessages(sessionId);

      res.json({ 
        success: true, 
        messages: messages || [] 
      });
    } catch (error) {
      console.error('❌ Ошибка получения сообщений:', error);
      res.status(500).json({ 
        success: false, 
        error: 'Не удалось получить сообщения' 
      });
    }
  });

  // Удаление сессии чата
  app.delete('/api/chat/sessions/:sessionId', async (req, res) => {
    try {
      const sessionId = parseInt(req.params.sessionId);
      console.log(`🗑️ Запрос на удаление сессии ${sessionId}`);

      const deleteResult = await chatHistory.deleteSession(sessionId);

      if (deleteResult) {
        console.log(`✅ Сессия ${sessionId} успешно удалена с сервера`);
        res.json({ success: true, message: 'Сессия удалена' });
      } else {
        console.log(`⚠️ Сессия ${sessionId} не найдена или уже была удалена`);
        res.json({ success: true, message: 'Сессия уже была удалена' });
      }
    } catch (error) {
      console.error('❌ Ошибка удаления сессии:', error);
      res.status(500).json({ 
        success: false, 
        error: 'Не удалось удалить сессию' 
      });
    }
  });

  // Получение всех сессий конкретного пользователя
  app.get('/api/chat/sessions/:userId', async (req, res) => {
    try {
      // const userId = parseInt(req.params.userId);
      // const sessions = await chatHistory.getUserChatSessions(userId);
      res.json({ success: true, sessions });
    } catch (error) {
      console.error('Ошибка получения сессий:', error);
      res.status(500).json({ 
        success: false, 
        error: 'Не удалось получить сессии' 
      });
    }
  });

  // Сохранение сообщения в сессию с автоматическим AI ответом
  app.post('/api/chat/sessions/:sessionId/messages', async (req, res) => {
    console.log('🚨🚨🚨 ВЫЗВАН ОБРАБОТЧИК /api/chat/sessions/:sessionId/messages');
    console.log('🚨 ЗАПРОС К /api/chat/sessions/:sessionId/messages');
    console.log('📝 Данные запроса:', req.body);
    console.log('🆔 ID сессии:', req.params.sessionId);
    try {
      const sessionId = parseInt(req.params.sessionId);
      const messageData = { 
        ...req.body, 
        sessionId,
        timestamp: new Date().toISOString()
      };

      console.log('💾 Подготовленные данные сообщения:', messageData);
      console.log('✅ Сохраняем сообщение пользователя');
      const userMessage = await chatHistory.saveMessage(messageData);

      // Если это сообщение от пользователя, получаем ответ AI
      if (messageData.sender === 'user') {
        console.log('🤖 Получаем ответ AI для сообщения:', messageData.content);
        try {
          // Используем conversation-engine для обработки запроса
          console.log('🧠 Используем conversation-engine для обработки запроса');

          // Используем conversation-engine для обработки запроса
          const { loadConversationEngine } = require('./conversation-engine-loader.cjs');
          const conversationEngine = await loadConversationEngine();

          // ИСПРАВЛЕНИЕ: Получаем neuralIntegration из централизованного менеджера
          let neuralAnalysis = null;
          try {
            const { getComponent } = require('./initialization-manager.cjs');
            const neuralIntegrationComponent = getComponent('neural-integration');
            if (neuralIntegrationComponent) {
              neuralAnalysis = await neuralIntegrationComponent.analyzeUserIntent(messageData.content);
            }
          } catch (error) {
            console.log('⚠️ Neural Integration недоступен:', error.message);
          }

          const response = await conversationEngine.processUserInput(messageData.content, {
            user: { id: `session_${sessionId}` },
            session: { id: sessionId },
            neuralAnalysis: neuralAnalysis
          });

          // Преобразуем ответ conversation-engine в нужный формат
          const processedResponse = {
            response: response?.reply || 'Conversation-engine обрабатывает ваш запрос...',
            provider: response?.provider || 'BOOOMERANGS-ConversationEngine',
            model: response?.model || 'conversation-engine'
          };

          console.log('🎯 Автономная система ответила:', processedResponse);

          if (processedResponse && processedResponse.response) {
            // Сохраняем ответ AI
            const aiMessageData = {
              ...messageData,
              content: processedResponse.response,
              sender: 'ai',
              provider: processedResponse.provider,
              timestamp: new Date().toISOString()
            };

            console.log('💾 Сохраняем ответ AI:', aiMessageData);
            await chatHistory.saveMessage(aiMessageData);
            console.log('✅ Ответ AI успешно сохранен в чат');
          }
        } catch (aiError) {
          console.error('❌ Ошибка получения ответа AI:', aiError);
        }
      }

      res.json({ success: true, message });
    } catch (error) {
      console.error('Ошибка сохранения сообщения:', error);
      res.status(500).json({ 
        success: false, 
        error: 'Не удалось сохранить сообщение' 
      });
    }
  });

  // Сохранение сообщения с автоматическим AI ответом (старый путь)
  app.post('/api/chat/messages', async (req, res) => {
    // 🌐 ЛОГИРОВАНИЕ IP И ИСТОЧНИКА ЗАПРОСА
    const clientIP = req.headers['x-forwarded-for'] || 
                     req.headers['x-real-ip'] || 
                     req.connection.remoteAddress || 
                     req.socket.remoteAddress ||
                     (req.connection.socket ? req.connection.socket.remoteAddress : 'unknown');

    const userAgent = req.headers['user-agent'] || 'unknown';

    console.log('🌐 [CHAT-API] ДЕТАЛИ ВХОДЯЩЕГО ЗАПРОСА:');
    console.log('   📍 Client IP:', clientIP);
    console.log('   🖥️ User Agent:', userAgent.substring(0, 100));
    console.log('   🎯 Endpoint: /api/chat/messages');
    console.log('   🕐 Timestamp:', new Date().toISOString());

    console.log('🚨 СТАРАЯ СТРАНИЦА ИСПОЛЬЗУЕТ /api/chat/messages ОТ IP:', clientIP);
    console.log('📝 Данные запроса:', req.body);
    try {
      const messageData = req.body;
      console.log('💾 Сохраняем сообщение через старый путь от IP', clientIP, ':', messageData);
      const message = await chatHistory.saveMessage(messageData);

      // Если это сообщение от пользователя, получаем ответ AI
      if (messageData.sender === 'user') {
        console.log('🤖 Получаем ответ AI для сообщения от IP', clientIP, ':', messageData.content);
        console.log('🧠 [SEMANTIC-CHECK] ✅ ПРОВЕРЯЕМ: Вызывается ли семантическая цепочка?');
        try {
          // Используем conversation-engine для обработки запроса
          console.log('🧠 Используем conversation-engine для обработки запроса');

          // Используем conversation-engine для обработки запроса
          const { loadConversationEngine } = require('./conversation-engine-loader.cjs');
          const conversationEngine = await loadConversationEngine();

          // ИСПРАВЛЕНИЕ: Получаем neuralIntegration из централизованного менеджера
          let neuralAnalysis = null;
          try {
            const { getComponent } = require('./initialization-manager.cjs');
            const neuralIntegrationComponent = getComponent('neural-integration');
            if (neuralIntegrationComponent) {
              neuralAnalysis = await neuralIntegrationComponent.analyzeUserIntent(messageData.content);
            }
          } catch (error) {
            console.log('⚠️ Neural Integration недоступен:', error.message);
          }

          const aiResponse = await conversationEngine.processUserInput(messageData.content, {
            user: { id: `session_${messageData.sessionId || 'default'}` },
            session: { id: messageData.sessionId || 'default' },
            neuralAnalysis: neuralAnalysis
          });

          // Преобразуем ответ conversation-engine в нужный формат
          const processedResponse = {
            response: aiResponse?.reply || 'Conversation-engine обрабатывает ваш запрос...',
            provider: aiResponse?.provider || 'BOOOMERANGS-ConversationEngine',
            model: aiResponse?.model || 'conversation-engine'
          };

          console.log('🎯 Автономная система ответила:', processedResponse);

          if (processedResponse && processedResponse.response) {
            // Сохраняем ответ AI
            const aiMessageData = {
              ...messageData,
              content: processedResponse.response,
              sender: 'ai',
              provider: processedResponse.provider,
              timestamp: new Date().toISOString()
            };

            console.log('💾 Сохраняем ответ AI:', aiMessageData);
            await chatHistory.saveMessage(aiMessageData);
            console.log('✅ Ответ AI успешно сохранен в чат');
          }
        } catch (aiError) {
          console.error('❌ Ошибка получения ответа AI:', aiError);
        }
      }

      res.json({ success: true, message });
      } catch (error) {
      console.error('Ошибка сохранения сообщения:', error);
      res.status(500).json({ 
        success: false, 
        error: 'Не удалось сохранить сообщение' 
      });
    }
  });

  // Получение сообщений сессии
  app.get('/api/chat/sessions/:sessionId/messages', async (req, res) => {
    try {
      const sessionId = parseInt(req.params.sessionId);
      console.log(`📋 Загружаем сообщения для сессии ${sessionId}...`);

      const messages = await chatHistory.getSessionMessages(sessionId);
      console.log(`✅ Найдено ${messages.length} сообщений для сессии ${sessionId}`);

      // Отключаем кэширование для этого API
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      res.setHeader('Pragma', 'no-cache');
      res.setHeader('Expires', '0');

      res.json({ success: true, messages });
    } catch (error) {
      console.error('Ошибка получения сообщений:', error);
      res.status(500).json({ 
        success: false, 
        error: 'Не удалось получить сообщения' 
      });
    }
  });

  // API для простой авторизации
  const { users, messages } = require('@shared/schema');
  const { eq } = require('drizzle-orm');

  // Вход в систему
  app.post('/api/auth/login', async (req, res) => {
    try {
      const { username, password } = req.body;

      if (!username || !password) {
        return res.status(400).json({ 
          success: false, 
          error: 'Логин и пароль обязательны' 
        });
      }

      const { db } = require('./db');
      const [user] = await db
        .select()
        .from(users)
        .where(eq(users.username, username));

      if (!user || user.password !== password) {
        return res.status(401).json({ 
          success: false, 
          error: 'Неверный логин или пароль' 
        });
      }

      // Генерируем простой токен
      const token = `${user.id}_${Date.now()}_${Math.random().toString(36)}`;

      // Обновляем токен в базе
      await db
        .update(users)
        .set({ token, isOnline: true })
        .where(eq(users.id, user.id));

      res.json({ 
        success: true, 
        user: {
          id: user.id,
          username: user.username,
          displayName: user.displayName,
          token
        }
      });
    } catch (error) {
      console.error('Ошибка авторизации:', error);
      res.status(500).json({ success: false, error: 'Ошибка сервера' });
    }
  });

  // Выход из системы
  app.post('/api/auth/logout', async (req, res) => {
    try {
      const { token } = req.body;

      if (token) {
        const { db } = require('./db');
        await db
          .update(users)
          .set({ token: null, isOnline: false })
          .where(eq(users.token, token));
      }

      res.json({ success: true });
    } catch (error) {
      console.error('Ошибка выхода:', error);
      res.status(500).json({ success: false, error: 'Ошибка сервера' });
    }
  });

  // Проверка токена
  app.get('/api/auth/user', async (req, res) => {
    try {
      const token = req.headers.authorization?.replace('Bearer ', '');

      if (!token) {
        return res.status(401).json({ success: false, error: 'Токен не предоставлен' });
      }

      const { db } = require('./db');
      const [user] = await db
        .select()
        .from(users)
        .where(eq(users.token, token));

      if (!user) {
        return res.status(401).json({ success: false, error: 'Недействительный токен' });
      }

      res.json({ 
        success: true, 
        user: {
          id: user.id,
          username: user.username,
          displayName: user.displayName
        }
      });
    } catch (error) {
      console.error('Ошибка проверки токена:', error);
      res.status(500).json({ success: false, error: 'Ошибка сервера' });
    }
  });

  // API для переписки между пользователями (импорт уже выше)

  // Отправка сообщения пользователю
  app.post('/api/messages', async (req, res) => {
    try {
      const { senderId, receiverId, text } = req.body;

      if (!senderId || !receiverId || !text) {
        return res.status(400).json({ 
          success: false, 
          error: 'senderId, receiverId и text обязательны' 
        });
      }

      const { db } = require('./db');
      const [message] = await db
        .insert(messages)
        .values({ senderId, receiverId, text })
        .returning();

      res.json({ success: true, message });
    } catch (error) {
      console.error('Ошибка отправки сообщения:', error);
      res.status(500).json({ success: false, error: 'Ошибка отправки сообщения' });
    }
  });

  // Получение переписки между пользователями
  app.get('/api/messages/:userId1/:userId2', async (req, res) => {
    try {
      const { userId1, userId2 } = req.params;
      const { db } = require('./db');
      const { or, and, eq, desc } = require('drizzle-orm');

      const conversation = await db
        .select()
        .from(messages)
        .where(
          or(
            and(eq(messages.senderId, parseInt(userId1)), eq(messages.receiverId, parseInt(userId2))),
            and(eq(messages.senderId, parseInt(userId2)), eq(messages.receiverId, parseInt(userId1)))
          )
        )
        .orderBy(desc(messages.timestamp));

      res.json({ success: true, messages: conversation });
    } catch (error) {
      console.error('Ошибка получения переписки:', error);
      res.status(500).json({ success: false, error: 'Ошибка получения переписки' });
    }
  });

  // Получение списка всех диалогов пользователя
  app.get('/api/conversations/:userId', async (req, res) => {
    try {
      const { userId } = req.params;
      const { db } = require('./db');
      const { or, eq, desc } = require('drizzle-orm');

      const conversations = await db
        .select()
        .from(messages)
        .where(
          or(
            eq(messages.senderId, parseInt(userId)),
            eq(messages.receiverId, parseInt(userId))
          )
        )
        .orderBy(desc(messages.timestamp));

      // Группируем по собеседникам для показа последних сообщений
      const conversationMap = new Map();
      conversations.forEach(msg => {
        const partnerId = msg.senderId === parseInt(userId) ? msg.receiverId : msg.senderId;
        if (!conversationMap.has(partnerId)) {
          conversationMap.set(partnerId, {
            partnerId,
            lastMessage: msg,
            timestamp: msg.timestamp
          });
        }
      });

      res.json({ success: true, conversations: Array.from(conversationMap.values()) });
    } catch (error) {
      console.error('Ошибка получения диалогов:', error);
      res.status(500).json({ success: false, error: 'Ошибка получения диалогов' });
    }
  });

  // API для загрузки изображений
  const imageUpload = require('./image-upload');
  app.use('/api/upload', imageUpload);

  // Статический доступ к загруженным изображениям
  app.use('/uploads', (req, res, next) => {
    const uploadPath = path.join(process.cwd(), 'uploads');
    res.sendFile(req.path, { root: uploadPath }, (err) => {
      if (err) next('route');
    });
  });

  // Проверка работы Python провайдера через HTTP запрос (без запуска дублирующего процесса)
  (async () => {
    try {
      console.log('Проверка работоспособности Python G4F...');

      // Ждем 3 секунды чтобы основной G4F процесс успел запуститься
      setTimeout(async () => {
        try {
          const response = await fetch('http://localhost:5004/python/test', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message: 'test' })
          });

          if (response.ok) {
            console.log('✅ Python G4F провайдер готов к работе');
          } else {
            console.warn('⚠️ Python G4F провайдер может работать некорректно');
          }
        } catch (error) {
          console.warn('⚠️ Python G4F провайдер недоступен:', error.message);
        }
      }, 3000);
    } catch (error) {
      console.error('❌ Ошибка при проверке Python G4F:', error);
    }
  })();

  // Вспомогательная функция для вызова G4F API
  async function callG4F(message: string, provider: string) {
    const startTime = Date.now();
    Logger.ai(`Начинаем AI запрос`, { provider, messageLength: message.length });

    try {
      // Получаем ответ от прямого провайдера
      const directAiProvider = require('./direct-ai-provider');

      // Если провайдер qwen, используем AItianhu который реализует доступ к Qwen AI
      // Если провайдер chatfree, используем наш локальный провайдер
      let actualProvider = provider;

      if (provider === 'qwen') {
        actualProvider = 'AItianhu';
      } else if (provider === 'claude') {
        // Используем Claude через Python G4F
        try {
          console.log(`Пробуем использовать Claude через Python G4F...`);
          // const claudeProvider = require('./claude-provider');
          const claudeResponse = await claudeProvider.getClaudeResponse(message);

          if (claudeResponse.success) {
            const duration = Date.now() - startTime;
            Logger.success(`Claude ответил успешно`, { 
              duration: `${duration}ms`, 
              responseLength: claudeResponse.response?.length || 0 
            });
            return claudeResponse;
          } else {
            throw new Error(claudeResponse.error || 'Ошибка Claude');
          }
        } catch (error) {
          Logger.error(`Ошибка при использовании Claude`, error);
          actualProvider = 'AItianhu'; // Фолбэк на стабильный провайдер
        }
      } else if (provider === 'ollama') {
        // Используем Ollama через Python G4F
        try {
          console.log(`Пробуем использовать Ollama через Python G4F...`);
          // const ollamaResponse = await pythonProviderRoutes.callPythonAI(message, 'Ollama'); // ОТКЛЮЧЕНО по запросу пользователя
          // ollamaResponse = null; // Python G4F отключен

          if (ollamaResponse) {
            return {
              success: true,
              response: ollamaResponse,
              provider: 'Ollama',
              model: 'llama3'
            };
          } else {
            throw new Error('Ollama не вернул ответ через Python G4F');
          }
        } catch (error) {
          console.error(`❌ Ошибка при использовании Ollama через Python:`, error);

          // Пробуем использовать локальный Ollama провайдер как запасной вариант
          try {
            // const ollamaProvider = require('./ollama-provider');
            const isOllamaAvailable = await ollamaProvider.checkOllamaAvailability();

            if (isOllamaAvailable) {
              const ollamaDirectResponse = await ollamaProvider.getOllamaResponse(message);
              if (ollamaDirectResponse.success) {
                return ollamaDirectResponse;
              }
            }
          } catch (localError) {
            console.error(`❌ Локальный Ollama тоже недоступен:`, localError);
          }

          // Фолбэк на стабильный провайдер
          actualProvider = 'AItianhu';
        }
      } else if (provider === 'chatfree') {
        // Используем улучшенный провайдер для ChatFree с системой обхода блокировок
        try {
          const chatFreeImproved = require('./chatfree-improved');
          console.log(`Пробуем использовать улучшенную версию ChatFree...`);

          const chatFreeResponse = await chatFreeImproved.getChatFreeResponse(message, {
            systemPrompt: "Вы полезный ассистент. Отвечайте точно и по существу, используя дружелюбный тон."
          });

          if (chatFreeResponse.success) {
            console.log(`✅ Успешно получен ответ от улучшенного ChatFree провайдера`);
            return chatFreeResponse;
          } else {
            // Пробуем использовать простую версию как запасной вариант
            const simpleChatFree = require('./simple-chatfree');
            const simpleResponse = await simpleChatFree.getChatFreeResponse(message);

            if (simpleResponse.success) {
              console.log(`✅ Успешно получен ответ от простого ChatFree провайдера`);
              return simpleResponse;
            }

            throw new Error(chatFreeResponse.error || 'Ошибка ChatFree');
          }
        } catch (error) {
          console.error(`❌ Ошибка при использовании ChatFree:`, error);
          actualProvider = 'AItianhu'; // Фолбэк на стабильный провайдер
        }
      }

      // Получаем ответ
      const response = await directAiProvider.getChatResponse(message, { provider: actualProvider });

      return {
        success: true,
        response: response,
        provider: actualProvider
      };
    } catch (error) {
      console.error(`❌ Ошибка при вызове G4F:`, error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Неизвестная ошибка'
      };
    }
  }

  // API для конвертации изображений в SVG для печати
  app.post('/api/convert/svg-print', upload.single('image'), async (req, res) => {
    try {
      const { printType = 'both', designName } = req.body;
      const uploadedImage = req.file;

      if (!uploadedImage) {
        return res.status(400).json({ 
          success: false, 
          error: 'Изображение для конвертации не предоставлено' 
        });
      }

      // Используем новый продвинутый векторизатор вместо старого svg-print-converter
      const advancedVectorizer = require('../advanced-vectorizer.cjs');

      // Используем буфер изображения для обработки
      const baseName = designName || `uploaded-design-${Date.now()}`;

      console.log(`🎨 [SVG-CONVERT] Конвертируем загруженное изображение через продвинутый векторизатор`);

      // Определяем настройки на основе типа печати
      const quality = printType === 'high' ? 'premium' : 'standard';
      const optimizeFor = 'print';

      const result = await advancedVectorizer.professionalVectorize(
        uploadedImage.buffer,
        baseName,
        {
          quality,
          formats: ['svg'],
          optimizeFor,
          includeMetadata: true
        }
      );

      if (result.success) {
        res.json({
          success: true,
          message: 'Изображение успешно конвертировано в SVG через продвинутый векторизатор',
          svgContent: result.main.svgContent,
          detectedType: result.main.detectedType,
          quality: result.main.quality,
          optimization: result.optimization
        });
      } else {
        res.status(500).json({
          success: false,
          error: result.error
        });
      }

    } catch (error) {
      console.error('Ошибка конвертации в SVG:', error);
      res.status(500).json({
        success: false,
        error: 'Внутренняя ошибка сервера при конвертации'
      });
    }
  });

  // API для работы ТОЛЬКО с нашей нейросетью (NO G4F!)
  app.post('/api/ai/chat', upload.single('image'), async (req, res) => {
    const processingStartTime = Date.now();

    try {
      const { message, provider, userId = 'anonymous', sessionId = 'default' } = req.body;
      const uploadedImage = req.file;

      Logger.info('🧠 [NEURAL-ONLY] Используем ТОЛЬКО нашу нейросеть');
      Logger.info('📝 Сообщение:', message?.substring(0, 100) + (message?.length > 100 ? '...' : ''));

      if (!message) {
        return res.status(400).json({ 
          success: false, 
          error: 'Сообщение должно быть предоставлено' 
        });
      }

      // ИСПОЛЬЗУЕМ ТОЛЬКО НАШУ НЕЙРОСЕТЬ
      try {
        Logger.info('🧠 Загружаем neural-integration...');
        const neuralIntegrationModule = require('./neural-integration.cjs');
        const { initializeNeuralIntegration } = neuralIntegrationModule;

        // Инициализируем нейросеть если нужно
        const localNeuralIntegration = await initializeNeuralIntegration();

        if (!localNeuralIntegration) {
          throw new Error('Не удалось инициализировать нейросеть');
        }

        Logger.info('🧠 Генерируем ответ через нейросеть...');
        const neuralResponse = await localNeuralIntegration.generateDirectResponse(message, {
          maxTokens: 100,
          temperature: 0.7,
          topK: 50
        });

        const processingTime = Date.now() - processingStartTime;
        Logger.success(`✅ [NEURAL] Ответ сгенерирован за ${processingTime}мс`);

        return res.json({
          success: true,
          response: neuralResponse.response,
          provider: 'booomerangs-neural',
          model: 'neural-tensorflow-lstm',
          confidence: neuralResponse.confidence || 0.9,
          quality: neuralResponse.quality || 9,
          processingTime: processingTime,
          source: 'neural-network-real'
        });

      } catch (neuralError) {
        Logger.error('❌ Ошибка нейросети:', neuralError.message);

        // КРИТИЧЕСКАЯ ОШИБКА - нет fallback!
        return res.status(500).json({
          success: false,
          error: 'Нейросеть недоступна: ' + neuralError.message,
          provider: 'booomerangs-neural-error'
        });
      }

    } catch (error) {
      Logger.error('❌ Критическая ошибка /api/ai/chat:', error.message);
      return res.status(500).json({
        success: false,
        error: 'Ошибка сервера: ' + error.message,
        provider: 'error'
      });
    }
  });

  // API Streaming маршрут уже подключен выше через streaming-routes.js

  // Остальные маршруты остаются без изменений...

  // Настройка WebSocket
  const server = createServer(app);
  setupWebSocket(server);

  return server;
}