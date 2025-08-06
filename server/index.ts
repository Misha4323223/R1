import express, { type Request, Response, NextFunction } from "express";
// Этот импорт вызывает ошибку из-за неверного форматирования в deepspeek-provider.js
// Отключаем прямой импорт проблемного файла
process.env.SKIP_DEEPSPEEK_ORIGINAL = 'true';
import { registerRoutes } from "./routes";
import { setupVite, serveStatic, log } from "./vite";
import cors from 'cors';

// 🚀 ЕДИНАЯ инициализация только через глобальный кэш (БЕЗ дублирования)
async function initializeSingletonSystem() {
  try {
    log('🚀 Запуск единой системы с глобальным кэшированием...');

    const startTime = Date.now();

    // Импортируем глобальный кэш компонентов
    const globalCache = await import('./global-components-cache.cjs');

    // КРИТИЧНО: Инициализация менеджера компонентов
    log('🏗️ Инициализация централизованного менеджера...');
    try {
      const InitManager = await import('./initialization-manager.cjs');
      const { registerCoreComponents, getInitializationManager } = InitManager.default || InitManager;

      if (typeof registerCoreComponents === 'function') {
        await registerCoreComponents();

        // Инициализируем критические компоненты для семантической цепочки
        const manager = getInitializationManager();
        await manager.initialize('semantic-memory');
        await manager.initialize('meta-semantic-engine');
        log('✅ Менеджер компонентов инициализирован');
      } else {
        log('⚠️ registerCoreComponents не найдена в экспорте');
        log('⚠️ Доступные методы:', Object.keys(InitManager.default || InitManager));
      }
    } catch (managerError) {
      log(`⚠️ Ошибка менеджера компонентов: ${managerError.message}`);
      log(`⚠️ Stack: ${managerError.stack}`);
    }

    // КРИТИЧНО: Предварительная инициализация только через кэш (БЕЗ дублирования)
    log('🏗️ Предварительная инициализация критических компонентов...');
    await globalCache.getGlobalBPE();
    await globalCache.getGlobalNeuralCore();
    await globalCache.getGlobalConversationEngine();

    const elapsed = Date.now() - startTime;
    log(`✅ Единая система инициализирована за ${elapsed}ms`);

    return { 
      success: true, 
      elapsed, 
      components: ['BPE', 'NeuralCore', 'ConversationEngine'] 
    };

  } catch (error) {
    log(`❌ Критическая ошибка единой инициализации: ${error.message}`);
    throw error;
  }
}

const app = express();

// Middleware
app.use(cors({
  origin: true,
  credentials: true
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

const server = app.listen(5000, '0.0.0.0', async () => {
  log('🚀 Сервер запущен на порту 5000');

  try {
    // Единая инициализация системы
    const initResult = await initializeSingletonSystem();
    log(`✅ Система полностью готова: ${initResult.components.join(', ')}`);
  } catch (error) {
    log(`❌ Ошибка инициализации: ${error.message}`);
  }

  // Настройка маршрутов и Vite
  registerRoutes(app);
  setupVite(app, server);

  // Главная страница - BOOOMERANGS Smart Chat
  app.get('/', (req, res) => {
    console.log('📱 [MAIN] Загружаем главную страницу Booomerangs Smart Chat');
    res.sendFile('booomerangs-smart-chat.html', { root: '.' });
  });

  // Альтернативный доступ к HTML чату
  app.get('/smart-chat', (req, res) => {
    console.log('📱 [SMART-CHAT] Загружаем Smart Chat интерфейс');
    res.sendFile('booomerangs-smart-chat.html', { root: '.' });
  });

  // Статические файлы
  app.use(express.static('public'));
  app.use('/client', express.static('client'));
  app.use('/uploads', express.static('uploads'));

  // Обслуживание логотипа и ресурсов
  app.use('/images', express.static('public/images'));
  app.use('/booomerangs-logo.jpg', express.static('public/images/booomerangs-logo.jpg'));
});

// Graceful shutdown
process.on('SIGTERM', () => {
  log('SIGTERM received, shutting down gracefully');
  server.close(() => {
    log('Process terminated');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  log('SIGINT received, shutting down gracefully');
  server.close(() => {
    log('Process terminated');
    process.exit(0);
  });
});