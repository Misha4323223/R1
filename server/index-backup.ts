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
      const { registerCoreComponents, getInitializationManager } = InitManager;
      
      if (typeof registerCoreComponents === 'function') {
        await registerCoreComponents();
        
        // Инициализируем критические компоненты для семантической цепочки
        const manager = getInitializationManager();
        await manager.initialize('semantic-memory');
        await manager.initialize('meta-semantic-engine');
        log('✅ Менеджер компонентов инициализирован');
      } else {
        log('⚠️ registerCoreComponents не найдена в экспорте');
      }
    } catch (managerError) {
      log(`⚠️ Ошибка менеджера компонентов: ${managerError.message}`);
    }
    
    // КРИТИЧНО: Предварительная инициализация только через кэш (БЕЗ дублирования)
    log('🏗️ Предварительная инициализация критических компонентов...');
    await globalCache.getGlobalBPE();
    await globalCache.getGlobalNeuralCore();
    await globalCache.getGlobalConversationEngine();
    
    // КРИТИЧНО: Применяем обученные семантические ассоциации
    log('🧠 Применение обученных семантических ассоциаций...');
    try {
      const { applyTrainedAssociations } = await import('./apply-trained-associations.cjs');
      const associationResult = await applyTrainedAssociations();
      
      if (associationResult.success) {
        log(`✅ Применено ${associationResult.appliedAssociations} ассоциаций к Neural Core`);
        log(`📚 Context responses: ${associationResult.contextResponses} записей`);
      } else {
        log('⚠️ Ошибка применения ассоциаций, система будет работать без обученных данных');
      }
    } catch (associationError) {
      log(`❌ Критическая ошибка применения ассоциаций: ${(associationError as Error).message}`);
      // Продолжаем работу без обученных ассоциаций
    }
    
    // Проверяем готовность системы
    const isReady = globalCache.isGlobalSystemReady();
    const initTime = Date.now() - startTime;
    
    if (isReady) {
      log(`✅ Единая система готова за ${initTime}ms`);
      
      // Выводим статистику кэширования
      const cacheStats = globalCache.getCacheStats();
      log(`📊 Статистика кэша:`);
      log(`   BPE: ${cacheStats.bpe.hitRate} cache hit rate, инициализирован: ${cacheStats.bpe.initialized}`);
      log(`   Neural: ${cacheStats.neural.hitRate} cache hit rate, инициализирован: ${cacheStats.neural.initialized}`);
      log(`   Память сэкономлена: ~${cacheStats.performance.estimatedMemorySavedMB}MB`);
      
    } else {
      throw new Error('Критические компоненты не готовы, система не может работать');
    }
    
  } catch (error) {
    log('❌ Критическая ошибка единой инициализации:', (error as Error).message);
    throw error; // НЕТ fallback - система должна работать корректно
  }
}





// Инициализируем векторизатор-менеджер (lazy loading)
let vectorizerManager: any = null;
try {
  import('./vectorizer-manager.js').then(module => {
    vectorizerManager = module;
    log('Vectorizer Manager initialized');
  }).catch((error: Error) => {
    log('Vectorizer Manager initialization deferred:', error.message);
  });
} catch (error) {
  log('Vectorizer Manager initialization deferred');
}

const app = express();
app.use(cors()); // Разрешаем CORS для всех маршрутов
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Статическая раздача загруженных файлов
app.use('/uploads', express.static('uploads'));
app.use('/public', express.static('public'));
app.use('/output', express.static('output'));

// Добавляем API для нейронных моделей (async initialization)
(async () => {
  try {
    const { NeuralModelAPI } = await import('./neural-model-api.cjs');
    const neuralModelAPI = new NeuralModelAPI();
    app.use('/api/neural', neuralModelAPI.getRouter());
    log('✅ Neural Model API подключен');
  } catch (error) {
    log('⚠️ Ошибка подключения Neural Model API:', (error as Error).message);
  }
})();

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "…";
      }

      log(logLine);
    }
  });

  next();
});

(async () => {
  // 🚀 ЕДИНАЯ ИНИЦИАЛИЗАЦИЯ: Только глобальный кэш, НЕТ дублирования
  
  // Инициализируем единую систему с глобальным кэшированием
  await initializeSingletonSystem();
  
  const server = await registerRoutes(app);

  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";

    res.status(status).json({ message });
    throw err;
  });

  // importantly only setup vite in development and after
  // setting up all the other routes so the catch-all route
  // doesn't interfere with the other routes
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  // Используем переменную окружения PORT если она доступна, иначе 5000
  // Это критично для правильной работы в окружении Replit
  const PORT = process.env.PORT || 5000;
  server.listen({
    port: PORT,
    host: "0.0.0.0",
    reusePort: true,
  }, async () => {
    log(`serving on port ${PORT}`);

    // Инициализация семантической базы данных
    try {
      const { initializeSemanticDatabase } = await import('./init-semantic-db');
      const semanticInitialized = await initializeSemanticDatabase();
      if (semanticInitialized) {
        console.log('🧠 Семантическая система готова к работе');
      } else {
        console.log('⚠️ Семантическая система работает в ограниченном режиме');
      }
    } catch (error) {
      console.error('❌ Ошибка инициализации семантической системы:', error);
    }

    // 🧠 Нейросетевая интеграция инициализируется в routes.ts
    log('🧠 Нейросетевая интеграция будет инициализирована по запросу');
  });
})();