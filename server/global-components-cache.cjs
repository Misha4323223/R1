/**
 * 🚀 ГЛОБАЛЬНЫЙ КЭШЕ КОМПОНЕНТОВ
 * Устраняет множественные загрузки BPE токенизатора и Neural Core
 * Обеспечивает singleton паттерн для критических компонентов
 */

const fs = require('fs');

// Глобальные кэши для предотвращения дублирования
const GLOBAL_CACHE = {
  bpeTokenizer: {
    instance: null,
    isInitializing: false,
    initialized: false,
    initPromise: null
  },
  neuralCore: {
    instance: null,
    isInitializing: false,
    initialized: false,
    initPromise: null
  },
  model: {
    instance: null,
    modelPath: null,
    loaded: false
  },
  conversationEngine: {
    instance: null,
    isInitializing: false,
    initialized: false,
    initPromise: null
  },
  naturalLanguageGenerator: {
    instance: null,
    isInitializing: false,
    initialized: false,
    initPromise: null
  }
};

// Статистика для мониторинга
const CACHE_STATS = {
  bpeRequests: 0,
  bpeCacheHits: 0,
  neuralRequests: 0,
  neuralCacheHits: 0,
  modelRequests: 0,
  modelCacheHits: 0,
  conversationRequests: 0,
  conversationCacheHits: 0,
  nlgRequests: 0,
  nlgCacheHits: 0,
  totalMemorySavedMB: 0,
  initializationTimeMS: 0
};

/**
 * Получить глобальный BPE токенизатор (ЕДИНСТВЕННЫЙ экземпляр)
 */
async function getGlobalBPE() {
  CACHE_STATS.bpeRequests++;
  
  // Если уже инициализирован - возвращаем кэшированный
  if (GLOBAL_CACHE.bpeTokenizer.initialized && GLOBAL_CACHE.bpeTokenizer.instance) {
    CACHE_STATS.bpeCacheHits++;
    console.log('♻️ [GLOBAL-BPE] Возвращаем кэшированный BPE токенизатор');
    return GLOBAL_CACHE.bpeTokenizer.instance;
  }
  
  // Если идет инициализация - ждем завершения
  if (GLOBAL_CACHE.bpeTokenizer.isInitializing) {
    console.log('⏳ [GLOBAL-BPE] Ожидание завершения инициализации BPE...');
    return await GLOBAL_CACHE.bpeTokenizer.initPromise;
  }
  
  // Начинаем инициализацию
  console.log('🏗️ [GLOBAL-BPE] Создаем ЕДИНСТВЕННЫЙ экземпляр BPE токенизатора');
  GLOBAL_CACHE.bpeTokenizer.isInitializing = true;
  
  const startTime = Date.now();
  
  GLOBAL_CACHE.bpeTokenizer.initPromise = (async () => {
    try {
      const { BPETokenizer } = require('./bpe-tokenizer.cjs');
      const tokenizer = new BPETokenizer();
      
      // Инициализируем токенизатор
      await tokenizer.initialize();
      
      GLOBAL_CACHE.bpeTokenizer.instance = tokenizer;
      GLOBAL_CACHE.bpeTokenizer.initialized = true;
      
      const initTime = Date.now() - startTime;
      CACHE_STATS.initializationTimeMS += initTime;
      
      console.log(`✅ [GLOBAL-BPE] BPE токенизатор создан за ${initTime}ms, словарь: ${tokenizer.vocabulary.size} токенов`);
      
      return tokenizer;
      
    } catch (error) {
      console.error('❌ [GLOBAL-BPE] Ошибка создания BPE токенизатора:', error.message);
      GLOBAL_CACHE.bpeTokenizer.initialized = false;
      throw error;
    } finally {
      GLOBAL_CACHE.bpeTokenizer.isInitializing = false;
    }
  })();
  
  return await GLOBAL_CACHE.bpeTokenizer.initPromise;
}

/**
 * Получить глобальный Neural Core (ЕДИНСТВЕННЫЙ экземпляр)
 */
async function getGlobalNeuralCore() {
  CACHE_STATS.neuralRequests++;
  
  // Если уже инициализирован - возвращаем кэшированный
  if (GLOBAL_CACHE.neuralCore.initialized && GLOBAL_CACHE.neuralCore.instance) {
    CACHE_STATS.neuralCacheHits++;
    console.log('♻️ [GLOBAL-NEURAL] Возвращаем кэшированный Neural Core');
    return GLOBAL_CACHE.neuralCore.instance;
  }
  
  // Если идет инициализация - ждем завершения
  if (GLOBAL_CACHE.neuralCore.isInitializing) {
    console.log('⏳ [GLOBAL-NEURAL] Ожидание завершения инициализации Neural Core...');
    return await GLOBAL_CACHE.neuralCore.initPromise;
  }
  
  // Начинаем инициализацию
  console.log('🏗️ [GLOBAL-NEURAL] Создаем ЕДИНСТВЕННЫЙ экземпляр Neural Core');
  GLOBAL_CACHE.neuralCore.isInitializing = true;
  
  const startTime = Date.now();
  
  GLOBAL_CACHE.neuralCore.initPromise = (async () => {
    try {
      const BooomerangsNeuralCore = require('./neural-network-core.cjs');
      const neuralCore = new BooomerangsNeuralCore();
      
      // КРИТИЧНО: Передаем готовый BPE токенизатор
      const globalBPE = await getGlobalBPE();
      
      // Устанавливаем BPE токенизатор перед инициализацией
      neuralCore.bpeTokenizer = globalBPE;
      neuralCore.vocabulary = globalBPE.vocabulary;
      neuralCore.reverseVocabulary = globalBPE.reverseVocabulary;
      neuralCore.vocabSize = globalBPE.vocabulary.size;
      
      // Инициализируем Neural Core с готовым BPE
      await neuralCore.initialize();
      
      GLOBAL_CACHE.neuralCore.instance = neuralCore;
      GLOBAL_CACHE.neuralCore.initialized = true;
      
      const initTime = Date.now() - startTime;
      CACHE_STATS.initializationTimeMS += initTime;
      
      console.log(`✅ [GLOBAL-NEURAL] Neural Core создан за ${initTime}ms с BPE словарем ${neuralCore.vocabSize} токенов`);
      
      return neuralCore;
      
    } catch (error) {
      console.error('❌ [GLOBAL-NEURAL] Ошибка создания Neural Core:', error.message);
      GLOBAL_CACHE.neuralCore.initialized = false;
      throw error;
    } finally {
      GLOBAL_CACHE.neuralCore.isInitializing = false;
    }
  })();
  
  return await GLOBAL_CACHE.neuralCore.initPromise;
}

/**
 * Получить глобальный Conversation Engine (ЕДИНСТВЕННЫЙ экземпляр)
 */
async function getGlobalConversationEngine() {
  CACHE_STATS.conversationRequests++;
  
  // Если уже инициализирован - возвращаем кэшированный
  if (GLOBAL_CACHE.conversationEngine.initialized && GLOBAL_CACHE.conversationEngine.instance) {
    CACHE_STATS.conversationCacheHits++;
    console.log('♻️ [GLOBAL-CONVERSATION] Возвращаем кэшированный Conversation Engine');
    return GLOBAL_CACHE.conversationEngine.instance;
  }
  
  // Если идет инициализация - ждем завершения
  if (GLOBAL_CACHE.conversationEngine.isInitializing) {
    console.log('⏳ [GLOBAL-CONVERSATION] Ожидание завершения инициализации Conversation Engine...');
    return await GLOBAL_CACHE.conversationEngine.initPromise;
  }
  
  // Начинаем инициализацию
  console.log('🏗️ [GLOBAL-CONVERSATION] Создаем ЕДИНСТВЕННЫЙ экземпляр Conversation Engine');
  GLOBAL_CACHE.conversationEngine.isInitializing = true;
  
  const startTime = Date.now();
  
  GLOBAL_CACHE.conversationEngine.initPromise = (async () => {
    try {
      const conversationEngineModule = require('./conversation-engine.cjs');
      
      if (!conversationEngineModule.executeFullSemanticChain) {
        throw new Error('executeFullSemanticChain не найден в conversation-engine');
      }
      
      GLOBAL_CACHE.conversationEngine.instance = conversationEngineModule;
      GLOBAL_CACHE.conversationEngine.initialized = true;
      
      const initTime = Date.now() - startTime;
      CACHE_STATS.initializationTimeMS += initTime;
      
      console.log(`✅ [GLOBAL-CONVERSATION] Conversation Engine создан за ${initTime}ms с методами: ${Object.keys(conversationEngineModule).join(', ')}`);
      
      return conversationEngineModule;
      
    } catch (error) {
      console.error('❌ [GLOBAL-CONVERSATION] Ошибка создания Conversation Engine:', error.message);
      GLOBAL_CACHE.conversationEngine.initialized = false;
      throw error;
    } finally {
      GLOBAL_CACHE.conversationEngine.isInitializing = false;
    }
  })();
  
  return await GLOBAL_CACHE.conversationEngine.initPromise;
}

/**
 * Получить глобальный Natural Language Generator (ЕДИНСТВЕННЫЙ экземпляр)
 */
async function getGlobalNLG() {
  CACHE_STATS.nlgRequests++;
  
  // Если уже инициализирован - возвращаем кэшированный
  if (GLOBAL_CACHE.naturalLanguageGenerator.initialized && GLOBAL_CACHE.naturalLanguageGenerator.instance) {
    CACHE_STATS.nlgCacheHits++;
    console.log('♻️ [GLOBAL-NLG] Возвращаем кэшированный Natural Language Generator');
    return GLOBAL_CACHE.naturalLanguageGenerator.instance;
  }
  
  // Если идет инициализация - ждем завершения
  if (GLOBAL_CACHE.naturalLanguageGenerator.isInitializing) {
    console.log('⏳ [GLOBAL-NLG] Ожидание завершения инициализации NLG...');
    return await GLOBAL_CACHE.naturalLanguageGenerator.initPromise;
  }
  
  // Начинаем инициализацию
  console.log('🏗️ [GLOBAL-NLG] Создаем ЕДИНСТВЕННЫЙ экземпляр Natural Language Generator');
  GLOBAL_CACHE.naturalLanguageGenerator.isInitializing = true;
  
  const startTime = Date.now();
  
  GLOBAL_CACHE.naturalLanguageGenerator.initPromise = (async () => {
    try {
      const NLGModule = require('./semantic-memory/natural-language-generator.cjs');
      
      // Создаем ЕДИНСТВЕННЫЙ экземпляр NLG
      const nlgInstance = new NLGModule();
      
      // НЕ ИНИЦИАЛИЗИРУЕМ напрямую - это избежит зависания на semantic-memory
      // Инициализация будет происходить лениво при первом использовании
      
      GLOBAL_CACHE.naturalLanguageGenerator.instance = nlgInstance;
      GLOBAL_CACHE.naturalLanguageGenerator.initialized = true;
      
      const initTime = Date.now() - startTime;
      CACHE_STATS.initializationTimeMS += initTime;
      
      console.log(`✅ [GLOBAL-NLG] Natural Language Generator создан за ${initTime}ms (ЛЕНИВАЯ инициализация)`);
      
      return nlgInstance;
      
    } catch (error) {
      console.error('❌ [GLOBAL-NLG] Ошибка создания NLG:', error.message);
      GLOBAL_CACHE.naturalLanguageGenerator.initialized = false;
      throw error;
    } finally {
      GLOBAL_CACHE.naturalLanguageGenerator.isInitializing = false;
    }
  })();
  
  return await GLOBAL_CACHE.naturalLanguageGenerator.initPromise;
}

/**
 * Кэширование TensorFlow модели
 */
async function getCachedModel(modelPath) {
  CACHE_STATS.modelRequests++;
  
  // Если модель уже загружена для этого пути
  if (GLOBAL_CACHE.model.loaded && GLOBAL_CACHE.model.modelPath === modelPath) {
    CACHE_STATS.modelCacheHits++;
    console.log('♻️ [GLOBAL-MODEL] Возвращаем кэшированную TensorFlow модель');
    return GLOBAL_CACHE.model.instance;
  }
  
  console.log(`🏗️ [GLOBAL-MODEL] Загружаем TensorFlow модель: ${modelPath}`);
  
  try {
    const tf = require('@tensorflow/tfjs-node');
    
    if (fs.existsSync(modelPath + '/model.json')) {
      const model = await tf.loadLayersModel('file://' + modelPath + '/model.json');
      
      // Кэшируем модель
      GLOBAL_CACHE.model.instance = model;
      GLOBAL_CACHE.model.modelPath = modelPath;
      GLOBAL_CACHE.model.loaded = true;
      
      console.log(`✅ [GLOBAL-MODEL] TensorFlow модель загружена и кэширована`);
      return model;
    }
    
    return null;
    
  } catch (error) {
    console.error('❌ [GLOBAL-MODEL] Ошибка загрузки модели:', error.message);
    return null;
  }
}

/**
 * Сброс кэша (для тестирования и отладки)
 */
function resetGlobalCache() {
  console.log('🔄 [GLOBAL-CACHE] Сброс глобального кэша');
  
  // Освобождаем ресурсы TensorFlow модели
  if (GLOBAL_CACHE.model.instance && GLOBAL_CACHE.model.instance.dispose) {
    GLOBAL_CACHE.model.instance.dispose();
  }
  
  // Сбрасываем все кэши
  GLOBAL_CACHE.bpeTokenizer = {
    instance: null,
    isInitializing: false,
    initialized: false,
    initPromise: null
  };
  
  GLOBAL_CACHE.neuralCore = {
    instance: null,
    isInitializing: false,
    initialized: false, 
    initPromise: null
  };
  
  GLOBAL_CACHE.model = {
    instance: null,
    modelPath: null,
    loaded: false
  };
  
  GLOBAL_CACHE.naturalLanguageGenerator = {
    instance: null,
    isInitializing: false,
    initialized: false,
    initPromise: null
  };
  
  // Сбрасываем статистику
  Object.keys(CACHE_STATS).forEach(key => {
    CACHE_STATS[key] = 0;
  });
}

/**
 * Получить статистику кэширования
 */
function getCacheStats() {
  const bpeHitRate = CACHE_STATS.bpeRequests > 0 ? 
    (CACHE_STATS.bpeCacheHits / CACHE_STATS.bpeRequests * 100).toFixed(1) : 0;
  
  const neuralHitRate = CACHE_STATS.neuralRequests > 0 ? 
    (CACHE_STATS.neuralCacheHits / CACHE_STATS.neuralRequests * 100).toFixed(1) : 0;
  
  const modelHitRate = CACHE_STATS.modelRequests > 0 ? 
    (CACHE_STATS.modelCacheHits / CACHE_STATS.modelRequests * 100).toFixed(1) : 0;
  
  const nlgHitRate = CACHE_STATS.nlgRequests > 0 ? 
    (CACHE_STATS.nlgCacheHits / CACHE_STATS.nlgRequests * 100).toFixed(1) : 0;
  
  // Оценка экономии памяти (примерная)
  const memorySaved = (CACHE_STATS.bpeCacheHits * 25) + // ~25MB за каждый BPE
                     (CACHE_STATS.neuralCacheHits * 50) + // ~50MB за каждый Neural Core  
                     (CACHE_STATS.modelCacheHits * 100) + // ~100MB за каждую модель
                     (CACHE_STATS.nlgCacheHits * 30);     // ~30MB за каждый NLG
  
  return {
    bpe: {
      requests: CACHE_STATS.bpeRequests,
      cacheHits: CACHE_STATS.bpeCacheHits,
      hitRate: `${bpeHitRate}%`,
      initialized: GLOBAL_CACHE.bpeTokenizer.initialized
    },
    neural: {
      requests: CACHE_STATS.neuralRequests,
      cacheHits: CACHE_STATS.neuralCacheHits,
      hitRate: `${neuralHitRate}%`,
      initialized: GLOBAL_CACHE.neuralCore.initialized
    },
    model: {
      requests: CACHE_STATS.modelRequests,
      cacheHits: CACHE_STATS.modelCacheHits,
      hitRate: `${modelHitRate}%`,
      loaded: GLOBAL_CACHE.model.loaded
    },
    nlg: {
      requests: CACHE_STATS.nlgRequests,
      cacheHits: CACHE_STATS.nlgCacheHits,
      hitRate: `${nlgHitRate}%`,
      initialized: GLOBAL_CACHE.naturalLanguageGenerator.initialized
    },
    performance: {
      totalInitTimeMS: CACHE_STATS.initializationTimeMS,
      estimatedMemorySavedMB: memorySaved,
      totalCacheHits: CACHE_STATS.bpeCacheHits + CACHE_STATS.neuralCacheHits + CACHE_STATS.modelCacheHits + CACHE_STATS.nlgCacheHits
    }
  };
}

/**
 * Проверка готовности глобальных компонентов
 */
function isGlobalSystemReady() {
  return GLOBAL_CACHE.bpeTokenizer.initialized && 
         GLOBAL_CACHE.neuralCore.initialized &&
         GLOBAL_CACHE.conversationEngine.initialized;
}

module.exports = {
  getGlobalBPE,
  getGlobalNeuralCore,
  getGlobalConversationEngine,
  getGlobalNLG,
  getCachedModel,
  resetGlobalCache,
  getCacheStats,
  isGlobalSystemReady
};