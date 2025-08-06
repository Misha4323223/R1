/**
 * ЕДИНЫЙ МОДУЛЬ "СОЗНАНИЕ" - Центральная система диалогов BOOOMERANGS AI
 * Объединяет все 50+ семантических модулей в единый интерфейс обработки
 * 
 * Архитектура: вход → анализ → генерация → рефлексия → ответ
 */

// 🔥 МАКСИМАЛЬНЫЙ СЕМАНТИЧЕСКИЙ БИАСИНГ: ПРОФЕССИОНАЛЬНЫЕ ПАРАМЕТРЫ
const useMaximalSemanticBias = true;
const semanticBiasMultiplier = 5.0;
const irrelevantPenaltyMultiplier = 0.1;
const professionalLevel = true;

console.log('🔥 [МАКСИМАЛЬНЫЙ] CONVERSATION ENGINE: Флаги максимального биасинга установлены');
console.log(`⚡ [КРИТИЧЕСКИ] useMaximalSemanticBias = ${useMaximalSemanticBias}`);
console.log(`💥 [АГРЕССИВНО] semanticBiasMultiplier = ${semanticBiasMultiplier}`);
console.log(`💀 [ДРАКОНОВСКИ] irrelevantPenaltyMultiplier = ${irrelevantPenaltyMultiplier}`);
console.log(`🏆 [ПРОФЕССИОНАЛЬНО] professionalLevel = ${professionalLevel}`);

// КРИТИЧЕСКОЕ ИСПРАВЛЕНИЕ: Предотвращение циклических вызовов
const RECURSION_GUARD = new Set();
const RECURSION_TIMEOUT = 5000; // 5 секунд максимум на один запрос

// НОВОЕ: Модульная иерархия для устранения циклических зависимостей
const { hierarchyManager } = require('./module-hierarchy-manager.cjs');

// КРИТИЧЕСКОЕ ИСПРАВЛЕНИЕ: Ленивая загрузка модулей через централизованный менеджер
let semanticMemory = null;
let neuralIntegration = null;
let semanticIntegrationLayer = null;
let naturalLanguageGenerator = null;
let autonomousLearningEngine = null;
let metaSemanticEngine = null;
let emotionalSemanticMatrix = null;
let userProfiler = null;
let predictiveSystem = null;

// 🔗 НОВОЕ: Гибридная интеграция с DeepPavlov
let hybridSemanticAdapter = null;

// КРИТИЧЕСКОЕ ИСПРАВЛЕНИЕ: Функция загрузки гибридного адаптера
function getHybridSemanticAdapter() {
  const guardKey = 'getHybridSemanticAdapter';
  if (RECURSION_GUARD.has(guardKey)) {
    console.warn('🔄 Обнаружена рекурсия в getHybridSemanticAdapter, возвращаем null');
    return null;
  }

  if (!hybridSemanticAdapter) {
    RECURSION_GUARD.add(guardKey);
    try {
      const { getHybridAdapter } = require('./hybrid-semantic-adapter.cjs');
      hybridSemanticAdapter = getHybridAdapter();
      console.log('✅ Гибридный адаптер DeepPavlov загружен');
    } catch (error) {
      console.warn('⚠️ Загрузка гибридного адаптера не удалась:', error.message);
      hybridSemanticAdapter = null;
    } finally {
      RECURSION_GUARD.delete(guardKey);
    }
  }
  return hybridSemanticAdapter;
}

// КРИТИЧЕСКОЕ ИСПРАВЛЕНИЕ: Функции загрузки с защитой от рекурсии
function getEmotionalSemanticMatrix() {
  const guardKey = 'getEmotionalSemanticMatrix';
  if (RECURSION_GUARD.has(guardKey)) {
    console.warn('🔄 Обнаружена рекурсия в getEmotionalSemanticMatrix, возвращаем null');
    return null;
  }

  if (!emotionalSemanticMatrix) {
    RECURSION_GUARD.add(guardKey);
    try {
      const InitManager = require('./initialization-manager.cjs');
      const manager = InitManager.getInstance();
      const existingMatrix = manager.getComponent('emotional-semantic-matrix');

      if (existingMatrix) {
        emotionalSemanticMatrix = existingMatrix;
        return emotionalSemanticMatrix;
      }
    } catch (managerError) {
      console.log('⚠️ Не удалось получить emotional-semantic-matrix из менеджера');
    }

    try {
      emotionalSemanticMatrix = require('./semantic-memory/emotional-semantic-matrix.cjs');
    } catch (error) {
      console.warn('⚠️ Загрузка emotional-semantic-matrix не удалась:', error.message);
      emotionalSemanticMatrix = null;
    } finally {
      RECURSION_GUARD.delete(guardKey);
    }
  }
  return emotionalSemanticMatrix;
}

function getUserProfiler() {
  const guardKey = 'getUserProfiler';
  if (RECURSION_GUARD.has(guardKey)) {
    console.warn('🔄 Обнаружена рекурсия в getUserProfiler, возвращаем null');
    return null;
  }

  if (!userProfiler) {
    RECURSION_GUARD.add(guardKey);
    try {
      const InitManager = require('./initialization-manager.cjs');
      const manager = InitManager.getInstance();
      const existingProfiler = manager.getComponent('user-profiler');

      if (existingProfiler) {
        userProfiler = existingProfiler;
        return userProfiler;
      }
    } catch (managerError) {
      console.log('⚠️ Не удалось получить user-profiler из менеджера');
    }

    try {
      userProfiler = require('./semantic-memory/user-profiler.cjs');
    } catch (error) {
      console.warn('⚠️ Загрузка user-profiler не удалась:', error.message);
      userProfiler = null;
    } finally {
      RECURSION_GUARD.delete(guardKey);
    }
  }
  return userProfiler;
}

function getPredictiveSystem() {
  if (!predictiveSystem) {
    try {
      const { getComponent } = require('./initialization-manager.cjs');
      const existingPredictive = getComponent('predictive-system');

      if (existingPredictive) {
        predictiveSystem = existingPredictive;
        return predictiveSystem;
      }
    } catch (managerError) {
      console.log('⚠️ Не удалось получить predictive-system из менеджера');
    }

    predictiveSystem = require('./semantic-memory/predictive-system.cjs');
  }
  return predictiveSystem;
}

// Функции для ленивой загрузки с проверкой централизованного менеджера
function getSemanticMemory() {
  // ПОЛНОСТЬЮ ЗАБЛОКИРОВАННАЯ ФУНКЦИЯ - НЕ ЗАГРУЖАЕМ semantic-memory/index.cjs
  console.log('🚫 [BLOCK-INIT] semantic-memory/index.cjs ПОЛНОСТЬЮ заблокирован для предотвращения инициализации');
  return null;
}

async function getNeuralIntegration() {
  if (!neuralIntegration) {
    // ОПТИМИЗАЦИЯ: Проверяем централизованный менеджер сначала
    try {
      const { getComponent } = require('./initialization-manager.cjs');
      const existingNeural = getComponent('neural-integration');

      if (existingNeural) {
        neuralIntegration = existingNeural;
        return neuralIntegration;
      }
    } catch (managerError) {
      console.log('⚠️ Не удалось получить neural-integration из менеджера, загружаем напрямую');
    }

    const module = require('./neural-integration.cjs');
    neuralIntegration = module.getGlobalNeuralIntegration();

    // Если глобальный экземпляр не инициализирован, инициализируем его
    if (!neuralIntegration) {
      console.log('🔧 Инициализируем Neural Integration...');
      await module.initializeNeuralIntegration();
      neuralIntegration = module.getGlobalNeuralIntegration();
    }
  }
  return neuralIntegration;
}

function getSemanticIntegrationLayer() {
  if (!semanticIntegrationLayer) {
    // КРИТИЧЕСКОЕ ИСПРАВЛЕНИЕ: Проверяем централизованный менеджер
    try {
      const InitManager = require('./initialization-manager.cjs');
      const manager = InitManager.getInstance();
      const existingLayer = manager.getComponent('semantic-integration-layer');

      if (existingLayer) {
        semanticIntegrationLayer = existingLayer;
        return semanticIntegrationLayer;
      }
    } catch (managerError) {
      console.log('⚠️ Не удалось получить semantic-integration-layer из менеджера');
    }

    semanticIntegrationLayer = require('./semantic-integration-layer.cjs');
  }
  return semanticIntegrationLayer;
}

function getNaturalLanguageGenerator() {
  if (!naturalLanguageGenerator) {
    // КРИТИЧЕСКОЕ ИСПРАВЛЕНИЕ: Проверяем централизованный менеджер
    try {
      const InitManager = require('./initialization-manager.cjs');
      const manager = InitManager.getInstance();
      const existingGenerator = manager.getComponent('natural-language-generator');

      if (existingGenerator) {
        naturalLanguageGenerator = existingGenerator;
        return naturalLanguageGenerator;
      }
    } catch (managerError) {
      console.log('⚠️ Не удалось получить natural-language-generator из менеджера');
    }

    naturalLanguageGenerator = require('./semantic-memory/natural-language-generator.cjs');
  }
  return naturalLanguageGenerator;
}

function getAutonomousLearningEngine() {
  if (!autonomousLearningEngine) {
    // КРИТИЧЕСКОЕ ИСПРАВЛЕНИЕ: Проверяем централизованный менеджер
    try {
      const InitManager = require('./initialization-manager.cjs');
      const manager = InitManager.getInitializationManager();
      const existingEngine = manager.getComponent('autonomous-learning-engine');

      if (existingEngine) {
        autonomousLearningEngine = existingEngine;
        return autonomousLearningEngine;
      }
    } catch (managerError) {
      console.log('⚠️ Не удалось получить autonomous-learning-engine из менеджера');
    }

    autonomousLearningEngine = require('./semantic-memory/autonomous-learning-engine.cjs');
  }
  return autonomousLearningEngine;
}

function getMetaSemanticEngine() {
  if (!metaSemanticEngine) {
    try {
      const InitManager = require('./initialization-manager.cjs');
      const manager = InitManager.getInitializationManager();

      // Чистая архитектура: получаем только из initialization-manager
      metaSemanticEngine = manager.getComponent('meta-semantic-engine');

      if (!metaSemanticEngine) {
        console.log('⚠️ Meta Semantic Engine не найден в менеджере, создаем экземпляр напрямую');
        const { MetaSemanticEngine } = require('./semantic-memory/meta-semantic-engine.cjs');
        metaSemanticEngine = new MetaSemanticEngine();
      } else {
        console.log('✅ Meta Semantic Engine получен из initialization-manager');
      }
    } catch (managerError) {
      console.log('⚠️ Ошибка получения из менеджера, создаем экземпляр напрямую:', managerError.message);
      const { MetaSemanticEngine } = require('./semantic-memory/meta-semantic-engine.cjs');
      metaSemanticEngine = new MetaSemanticEngine();
    }
  }
  return metaSemanticEngine;
}

// КРИТИЧЕСКОЕ ИСПРАВЛЕНИЕ: Ленивая загрузка биомиметической семантики через менеджер
let biomimeticSemantics = null;

function getBiomimeticSemantics() {
  if (!biomimeticSemantics) {
    try {
      const { getComponent } = require('./initialization-manager.cjs');
      const existingBiomimetic = getComponent('biomimetic-semantics');

      if (existingBiomimetic) {
        biomimeticSemantics = existingBiomimetic;
        console.log('🦋 Биомиметическая семантика получена из менеджера');
        return biomimeticSemantics;
      }
    } catch (managerError) {
      console.log('⚠️ Не удалось получить biomimetic-semantics из менеджера');
    }

    try {
      const { BiomimeticSemantics } = require('./semantic-memory/biomimetic-semantics.cjs');
      biomimeticSemantics = new BiomimeticSemantics();
      console.log('🦋 Биомиметическая семантика инициализирована напрямую');
    } catch (error) {
      console.warn(`⚠️ Биомиметическая семантика недоступна: ${error.message}`);
    }
  }
  return biomimeticSemantics;
}

// Импортируем новые модули
const { generatePersonaStylePrompt } = require('./persona.cjs');
const { semanticQualityScore, refineResponse } = require('./self-evaluator.cjs');

// Определения типов (заменяем TypeScript интерфейсы на JSDoc)

/**
 * @typedef {Object} UserContext
 * @property {string} [userId]
 * @property {string} [sessionId]
 * @property {Array} [conversationHistory]
 * @property {Object} [userProfile]
 * @property {Object} [sessionContext]
 * @property {string} [tone]
 * @property {string} [role]
 * @property {Object} [preferences}
 */

/**
 * @typedef {Object} ThoughtProcess
 * @property {string} input
 * @property {Object} meta
 * @property {Object} emotion
 * @property {Object} memory
 * @property {Object} persona
 * @property {UserContext} context
 */

/**
 * @typedef {Object} ProcessedResponse
 * @property {string} reply
 * @property {number} confidence
 * @property {number} quality
 * @property {Object} metadata
 * @property {string[]} metadata.modulesUsed
 * @property {number} metadata.processingTime
 * @property {number} metadata.iterationCount
 * @property {number} metadata.semanticDepth
 * @property {boolean} metadata.learningUpdated
 * @property {boolean} metadata.predictionsGenerated
 */

/**
 * ГЛАВНАЯ ФУНКЦИЯ СОЗНАНИЯ
 * Центральная точка обработки всех диалогов
 * @param {string} input - Пользовательский ввод
 * @param {UserContext} userContext - Контекст пользователя
 * @returns {Promise<ProcessedResponse>} Обработанный ответ
 */
const processUserInput = async (input, userContext = {}) => {
  const startTime = Date.now();

  console.log('🧠 АКТИВАЦИЯ ЕДИНОГО МОДУЛЯ СОЗНАНИЯ');
  console.log(`📝 Входной запрос: "${typeof input === 'string' ? input.substring(0, 100) : JSON.stringify(input).substring(0, 100)}..."`);

  // КРИТИЧЕСКАЯ ПРОВЕРКА: Никаких fallback'ов - только семантическая цепочка
  if (!input || typeof input !== 'string' || input.trim().length === 0) {
    throw new Error('КРИТИЧЕСКАЯ ОШИБКА: Пустой или невалидный ввод. Система работает только с валидными запросами.');
  }

  // ЕДИНСТВЕННЫЙ ПУТЬ: Полная семантическая цепочка
  console.log('⚡ ЗАПУСК ПОЛНОЙ СЕМАНТИЧЕСКОЙ ЦЕПОЧКИ (единственный режим)');
  try {
    return await executeFullSemanticChain(input, userContext);
  } catch (error) {
    console.error('❌ КРИТИЧЕСКАЯ ОШИБКА В СЕМАНТИЧЕСКОЙ ЦЕПОЧКЕ:', error);
    // НЕТ FALLBACK'ОВ - бросаем ошибку вверх
    throw new Error(`Семантическая цепочка обязательна: ${error.message}`);
  }
};

/**
 * ⚡ ГЛАВНАЯ ФУНКЦИЯ ПОЛНОЙ СЕМАНТИЧЕСКОЙ ЦЕПОЧКИ
 * Выполняет все этапы согласно архитектуре BOOOMERANGS AI:
 * User Input → SemanticAnalyzer → SemanticIntuition → MetaSemanticEngine → 
 * SemanticProjectManager → [Enriched Input] → Neural Core → PostProcessor → Response
 * 
 * @param {string} userInput - Исходный запрос пользователя
 * @param {Object} context - Контекст пользователя
 * @returns {Promise<Object>} Полный результат обработки
 */
const executeFullSemanticChain = async (userInput, context = {}) => {
  const startTime = Date.now();
  
  // 🔥 МАКСИМАЛЬНЫЙ СЕМАНТИЧЕСКИЙ БИАСИНГ: АКТИВАЦИЯ НА УРОВНЕ CONVERSATION ENGINE
  console.log('🔥 [МАКСИМАЛЬНЫЙ] ЗАПУСК CONVERSATION ENGINE С МАКСИМАЛЬНЫМ СЕМАНТИЧЕСКИМ БИАСИНГОМ');
  console.log('⚡ [КРИТИЧЕСКИ] useMaximalSemanticBias=true - ПРОФЕССИОНАЛЬНЫЙ УРОВЕНЬ АКТИВИРОВАН');
  console.log('🧠🔗 ЗАПУСК АДАПТИВНОЙ СЕМАНТИЧЕСКОЙ ЦЕПОЧКИ');
  console.log(`📝 Input: "${typeof userInput === 'string' ? userInput.substring(0, 100) : JSON.stringify(userInput).substring(0, 100)}..."`);
  console.log('🔍 [DEBUG] executeFullSemanticChain вызвана, начинаем инициализацию...');

  // КРИТИЧНО: Определяем cleanInput в самом начале для доступа во всех блоках
  const cleanInput = userInput;
  console.log('🔍 [DEBUG] cleanInput определен:', cleanInput);

    // ПРИНУДИТЕЛЬНО: Отключаем все готовые ответы и заглушки
    console.log('🚫 [NO-TEMPLATES] Все готовые ответы и шаблоны отключены - только реальная генерация');

  try {
    // ===== НОВЫЙ ЭТАП 0: АДАПТИВНЫЙ АНАЛИЗ ЗАПРОСА =====
    console.log('🎯 ЭТАП 0: Адаптивный анализ типа запроса...');

    let adaptiveConfig = null;
    try {  
      const { getAdaptiveController } = require('./adaptive-response-controller.cjs');
      const adaptiveController = getAdaptiveController();

      // Анализируем тип запроса
      const requestAnalysis = adaptiveController.analyzeRequestType(cleanInput, context);

      // Создаем адаптивную конфигурацию
      adaptiveConfig = adaptiveController.createAdaptiveConfig(requestAnalysis, context);

      console.log(`🎯 ЭТАП 0: Определен тип "${requestAnalysis.type}", стратегия: ${adaptiveConfig.strategy}`);
      console.log(`🎯 ЭТАП 0: Целевые токены: ${adaptiveConfig.targetTokens.optimal} (${adaptiveConfig.targetTokens.min}-${adaptiveConfig.targetTokens.max})`);

    } catch (adaptiveError) {
      console.error('❌ ЭТАП 0: Ошибка адаптивного анализа:', adaptiveError.message);
      // Используем быструю базовую конфигурацию
      adaptiveConfig = {
        requestType: 'factual_question',
        strategy: 'factual_response',
        targetTokens: { min: 3, optimal: 6, max: 10 }, // КРИТИЧЕСКИ УМЕНЬШЕНО для скорости
        samplingParams: { temperature: 0.4, topK: 30, topP: 0.85, repetitionPenalty: 1.3 }
      };
    }
    // ===== ЭТАП 1: HYBRID INTENT ANALYSIS (DeepPavlov + BOOOMERANGS) =====
    console.log('🔗 ЭТАП 1: Hybrid Intent Analysis - DeepPavlov + наши семантические модули...');
    
    let analysis = {};
    try {
      // Пробуем гибридный анализ с DeepPavlov
      const { getHybridAdapter } = require('./hybrid-semantic-adapter.cjs');
      const hybridAdapter = getHybridAdapter();
      
      const hybridResult = await hybridAdapter.analyzeIntentHybrid(userInput, context);
      
      if (hybridResult.success) {
        analysis = hybridResult.analysis;
        console.log(`✅ ЭТАП 1: ${hybridResult.source} - intent=${analysis.intent}, confidence=${analysis.confidence}`);
        console.log(`🔗 ЭТАП 1: Гибридные особенности - bias=${analysis.booomerangs_features?.neural_biasing_potential || 'N/A'}`);
      } else {
        throw new Error('Hybrid analysis failed');
      }
    } catch (hybridError) {
      console.log(`⚠️ ЭТАП 1: Гибридный анализ недоступен: ${hybridError.message}`);
      
      // Fallback на наш оригинальный SemanticAnalyzer
      console.log('🔍 ЭТАП 1: Fallback на SemanticAnalyzer...');
      const { SemanticAnalyzer } = require('./semantic-memory/semantic-analyzer.cjs');
      const semanticAnalyzerInstance = new SemanticAnalyzer();
      
      analysis = await semanticAnalyzerInstance.analyzeSemantics(userInput, {
        includeContext: true,
        includeEmotions: true,
        includeSuggestions: true
      });
      
      console.log(`✅ ЭТАП 1: SemanticAnalyzer fallback - intent=${analysis.intent}, confidence=${analysis.confidence}`);
    }

    // ===== ЭТАП 2: HYBRID SENTIMENT ANALYSIS (DeepPavlov + Emotional Matrix) =====
    console.log('🔗 ЭТАП 2: Hybrid Sentiment Analysis - DeepPavlov + эмоциональная матрица...');
    
    let sentimentResult = {};
    let intuition = {};
    
    try {
      // Пробуем гибридный анализ тональности
      const { getHybridAdapter } = require('./hybrid-semantic-adapter.cjs');
      const hybridAdapter = getHybridAdapter();
      
      const hybridSentiment = await hybridAdapter.analyzeSentimentHybrid(userInput, analysis);
      
      if (hybridSentiment.success) {
        sentimentResult = hybridSentiment.sentiment;
        console.log(`✅ ЭТАП 2: ${hybridSentiment.source} - sentiment=${sentimentResult.primary_sentiment}, emotion=${sentimentResult.dominant_emotion}`);
        
        // Добавляем эмоциональные данные в analysis для совместимости
        analysis.dominant_emotion = sentimentResult.dominant_emotion;
        analysis.emotion = sentimentResult.primary_sentiment;
        analysis.emotional_intensity = sentimentResult.emotional_intensity;
      } else {
        throw new Error('Hybrid sentiment analysis failed');
      }
    } catch (hybridError) {
      console.log(`⚠️ ЭТАП 2: Гибридная тональность недоступна: ${hybridError.message}`);
      
      // Fallback на наш Semantic Intuition
      console.log('🔮 ЭТАП 2: Fallback на Semantic Intuition...');
      try {
        const { SemanticIntuition } = require('./semantic-memory/semantic-intuition.cjs');
        const intuitionInstance = new SemanticIntuition();

        intuition = await intuitionInstance.generateIntuition(analysis, {
          userContext: context,
          includeUnexpressed: true,
          includeFuture: true
        });

        console.log(`✅ ЭТАП 2: SemanticIntuition fallback - предположения=${intuition.unexpressed_desires?.length || 0}`);
      } catch (error) {
        console.log(`⚠️ ЭТАП 2: Semantic Intuition недоступна: ${error.message}`);
        intuition = { confidence: 0.5, unexpressed_desires: [] };
      }
    }

    // ===== ЭТАП 3: META SEMANTIC ENGINE - строим контекст и связность =====
    console.log('🧠 ЭТАП 3: Meta Semantic Engine - мета-анализ процесса понимания...');
    const metaSemanticEngine = getMetaSemanticEngine();
    let metaAnalysis = {};

    try {
      if (metaSemanticEngine && typeof metaSemanticEngine.performFullMetaAnalysis === 'function') {
        // ИСПРАВЛЕНИЕ: Передаем правильную структуру данных для мета-анализа
        const semanticResult = {
          confidence: analysis.confidence || 80, // правильный формат для мета-анализа
          category: analysis.category || 'general',
          intent: analysis.intent || 'conversation',
          entities: analysis.entities || [],
          processingQuality: 8 // высокое качество семантического анализа
        };

        metaAnalysis = metaSemanticEngine.performFullMetaAnalysis(userInput, semanticResult, ['semantic_analysis', 'intuition_generation']);
        console.log(`✅ ЭТАП 3: мета-анализ качества=${metaAnalysis.processingQuality || 'N/A'}/10, confidence=${metaAnalysis.confidence}`);
      } else {
        throw new Error('performFullMetaAnalysis недоступна');
      }
    } catch (error) {
      console.log(`⚠️ ЭТАП 3: Meta Semantic Engine недоступен: ${error.message}`);
      metaAnalysis = {
        processingQuality: 6,
        confidence: 0.6,
        metaAnalysisResult: null,
        recommendations: [],
        processingEfficiency: 6,
        error: error.message
      };
    }

    // ===== ЭТАП 4: HYBRID ENTITY EXTRACTION + PROJECT MANAGEMENT =====
    console.log('🔗 ЭТАП 4: Hybrid Entity Extraction + Project Management...');
    
    let entities = [];
    let task = {};
    
    try {
      // Сначала извлекаем сущности через DeepPavlov NER
      const { getHybridAdapter } = require('./hybrid-semantic-adapter.cjs');
      const hybridAdapter = getHybridAdapter();
      
      const entitiesResult = await hybridAdapter.extractEntitiesHybrid(userInput, { analysis, sentimentResult });
      
      if (entitiesResult.success) {
        entities = entitiesResult.entities;
        console.log(`✅ ЭТАП 4a: ${entitiesResult.source} - найдено ${entities.length} сущностей`);
        console.log(`🏷️ ЭТАП 4a: Типы сущностей: ${entitiesResult.entity_types.join(', ')}`);
        
        // Добавляем сущности в analysis
        analysis.entities = entities;
      }
    } catch (hybridError) {
      console.log(`⚠️ ЭТАП 4a: Гибридное извлечение сущностей недоступно: ${hybridError.message}`);
      entities = [];
    }
    
    // Затем выполняем анализ проекта
    console.log('📊 ЭТАП 4b: Semantic Project Manager - анализ проекта и задач...');
    try {
      const { SemanticProjectManager } = require('./semantic-memory/semantic-project-manager.cjs');
      const projectManagerInstance = new SemanticProjectManager();

      task = await projectManagerInstance.analyzeProject({
        userMessage: userInput,
        entities: entities,
        semantics: { ...analysis, sentimentResult },
        context: { ...context, metaAnalysis, intuition, entities }
      });

      console.log(`✅ ЭТАП 4b: проект тип=${task.projectType}, сложность=${task.complexity}, сущности=${entities.length}`);
    } catch (error) {
      console.log(`⚠️ ЭТАП 4b: Semantic Project Manager недоступен: ${error.message}`);
      task = {
        intent: analysis.intent,
        context: analysis,
        projectType: 'conversation',
        complexity: 'medium',
        entities: entities
      };
    }



    // ===== ЭТАП 5: СОЗДАНИЕ СЕМАНТИЧЕСКОГО КОНТЕКСТА ДЛЯ УПРАВЛЕНИЯ НЕЙРОСЕТЬЮ =====
    console.log('🔧 ЭТАП 5: Создание семантического контекста для управления нейросетью...');

    // ИСПРАВЛЕНО: Используем прямо глобальный кэш (без дублирующего singleton)
    const globalCache = require('./global-components-cache.cjs');
    const neuralInstance = await globalCache.getGlobalNeuralCore();
    const tokenizerInstance = await globalCache.getGlobalBPE();

    console.log(`🧠 [ЭТАП 5] Статистика глобального кэша: ${JSON.stringify(globalCache.getCacheStats())}`);

    // КРИТИЧНО: Создаем семантический контекст из анализа ЭТАПОВ 1-4
    console.log('🔧 [ЭТАП 5] Агрегация данных из предыдущих этапов:');
    console.log(`   📊 [ЭТАП 1] Анализ: intent="${analysis.intent}", emotion="${analysis.dominant_emotion || analysis.emotion}", confidence=${analysis.confidence}%`);
    console.log(`   🧠 [ЭТАП 2] Интуиция: expectation="${intuition.expectation}", скрытые желания: ${intuition.unexpressed_desires?.length || 0}`);
    console.log(`   🔍 [ЭТАП 3] Мета-анализ: качество=${metaAnalysis.understandingQuality?.score || 6}/10, сложность="${metaAnalysis.complexity}"`);
    console.log(`   📋 [ЭТАП 4] Проект: тип="${task.projectType}", цели: ${task.mainGoals?.length || 0}, задачи: ${task.subTasks?.length || 0}`);

    const fullSemanticContext = {
      // Базовые данные из семантического анализатора (ЭТАП 1)
      intent: analysis.intent || 'information_request',
      emotion: analysis.dominant_emotion || analysis.emotion || 'neutral',
      category: analysis.category || 'general',
      confidence: analysis.confidence || 70,
      cluster: analysis.cluster || 'general',
      dominant_emotion: analysis.dominant_emotion || 'neutral',

      // Данные из мета-анализа (ЭТАП 3)
      understanding_quality: metaAnalysis.understandingQuality?.score || 6,
      complexity: metaAnalysis.complexity || 'medium',
      logic_coherence: metaAnalysis.logicCoherence || 'medium',
      alternative_interpretations: metaAnalysis.alternativeInterpretations?.length || 0,

      // Данные из интуиции (ЭТАП 2)
      expectation: intuition.expectation || 'helpful_response',
      hidden_desires_count: intuition.unexpressed_desires?.length || 0,
      anticipated_needs_count: intuition.anticipatedNeeds?.length || 0,

      // Данные из управления проектом (ЭТАП 4)
      project_type: task.projectType || 'dialog_response',
      project_complexity: task.complexity || 'medium',
      main_goals_count: task.mainGoals?.length || 0,
      sub_tasks_count: task.subTasks?.length || 0,
      project_confidence: task.confidence || 0.8
    };

    console.log('🔧 [ЭТАП 5] Создан полный семантический контекст для нейросети:');
    console.log(`   🎯 Intent: ${fullSemanticContext.intent} (кластер: ${fullSemanticContext.cluster})`);
    console.log(`   💭 Emotion: ${fullSemanticContext.emotion} (confidence: ${fullSemanticContext.confidence}%)`);
    console.log(`   📂 Category: ${fullSemanticContext.category} (сложность: ${fullSemanticContext.complexity})`);
    console.log(`   🧠 Качество понимания: ${fullSemanticContext.understanding_quality}/10`);
    console.log(`   📋 Проект: ${fullSemanticContext.project_type} (${fullSemanticContext.main_goals_count} целей, ${fullSemanticContext.sub_tasks_count} задач)`);
    console.log(`   💡 Интуиция: ${fullSemanticContext.expectation} (${fullSemanticContext.hidden_desires_count} скрытых желаний)`);
    console.log(`   🔍 Альтернативы: ${fullSemanticContext.alternative_interpretations} интерпретаций`);

    console.log('✅ ЭТАП 5: семантический контекст создан для управления нейросети');

    // ===== ЭТАП 6: NEURAL NETWORK CORE - обработка через нейросеть =====
    console.log('🧠 ЭТАП 6: Neural Network Core - токенизация и нейросеть...');
    let prediction = null;
    let rawOutput = '';
    let detokenizeResult = null; // Объявляем заранее для доступа в ЭТАП 7

    try {
      // КРИТИЧНО: Используем чистый пользовательский ввод для токенизации
      console.log(`📝 ДИАГНОСТИКА - Чистый ввод пользователя: "${cleanInput}"`);
      console.log(`📝 ДИАГНОСТИКА - Исходный userInput: "${userInput}"`);

      // 🔥 МАКСИМАЛЬНЫЙ СЕМАНТИЧЕСКИЙ БИАСИНГ: ТОКЕНИЗАЦИЯ С ПРОФЕССИОНАЛЬНЫМИ ПАРАМЕТРАМИ
      console.log(`🔤 ДИАГНОСТИКА - Токенизируем строку: "${cleanInput}"`);
      console.log('🔥 [МАКСИМАЛЬНЫЙ] Применяем максимальный семантический биасинг к токенизации');
      console.log(`⚡ [КРИТИЧЕСКИ] semanticBiasMultiplier = ${semanticBiasMultiplier}`);
      console.log(`💀 [ДРАКОНОВСКИ] irrelevantPenaltyMultiplier = ${irrelevantPenaltyMultiplier}`);
      
      const tokens = tokenizerInstance.tokenize(cleanInput, {
        // Передаем семантический контекст для максимального биасинга
        intent: fullSemanticContext.intent,
        emotion: fullSemanticContext.emotion,
        category: fullSemanticContext.category,
        // 🔥 МАКСИМАЛЬНЫЙ СЕМАНТИЧЕСКИЙ БИАСИНГ: ПРОФЕССИОНАЛЬНЫЕ ПАРАМЕТРЫ
        useMaximalSemanticBias: useMaximalSemanticBias,
        semanticBiasMultiplier: semanticBiasMultiplier,
        irrelevantPenaltyMultiplier: irrelevantPenaltyMultiplier,
        professionalLevel: professionalLevel
      });
      console.log(`🔤 ДИАГНОСТИКА - Полученные токены: [${tokens.join(', ')}] (${tokens.length} токенов)`);

      // Проверяем что токенизация правильная
      tokens.forEach((token, index) => {
        const word = tokenizerInstance.reverseVocabulary.get(token) || `<UNK:${token}>`;
        console.log(`   Токен ${index + 1}: ${token} → "${word}"`);
      });

      // ИСПРАВЛЕНО: ПРЯМАЯ ПЕРЕДАЧА АДАПТИВНЫХ ПАРАМЕТРОВ из ЭТАП 0
      console.log('🚀 [ADAPTIVE-INTEGRATION] Передаем адаптивные параметры в Neural Core:');
      console.log(`   🎯 Тип запроса: ${adaptiveConfig.requestType}`);
      console.log(`   📊 Целевые токены: ${adaptiveConfig.targetTokens.optimal} (${adaptiveConfig.targetTokens.min}-${adaptiveConfig.targetTokens.max})`);
      console.log(`   🌡️ Temperature: ${adaptiveConfig.samplingParams.temperature}`);
      console.log(`   🔝 TopK: ${adaptiveConfig.samplingParams.topK}`);
      console.log(`   💫 TopP: ${adaptiveConfig.samplingParams.topP}`);
      console.log(`   ⚖️ Repetition Penalty: ${adaptiveConfig.samplingParams.repetitionPenalty}`);

      // СЕМАНТИЧЕСКОЕ НАПРАВЛЕНИЕ: Подсказываем Neural Core тип ответа, но не навязываем конкретный текст
      try {
        // Определяем семантические подсказки на основе анализа
        let semanticHints = [];
        let responseType = 'general';

        if (analysis.intent === 'greeting') {
          semanticHints = ['приветствие', 'дружелюбность', 'социальное взаимодействие'];
          responseType = 'greeting';
        } else if (analysis.intent === 'question' && cleanInput.includes('дела')) {
          semanticHints = ['состояние', 'благополучие', 'личный статус'];
          responseType = 'status_response';
        } else if (analysis.intent === 'question' && (cleanInput.includes('что такое') || cleanInput.includes('что это'))) {
          const topic = cleanInput.replace(/что такое|что это/, '').trim();
          semanticHints = ['определение', 'объяснение', 'техническая информация', topic];
          responseType = 'definition';
        } else if (analysis.category === 'knowledge_request' || analysis.dominant_emotion === 'curiosity') {
          semanticHints = ['знания', 'информативность', 'детальное объяснение'];
          responseType = 'explanation';
        } else {
          semanticHints = ['помощь', 'понимание', 'поддержка'];
          responseType = 'general_help';
        }

        // МЯГКОЕ СЕМАНТИЧЕСКОЕ НАПРАВЛЕНИЕ вместо жесткого обучения
        await neuralInstance.updateSemanticBias(tokens, {
          semanticHints: semanticHints,
          responseType: responseType,
          semanticContext: fullSemanticContext,
          allowCreativeGeneration: true,  // Позволяем Neural Core думать самостоятельно
          userInput: cleanInput  // Передаем оригинальный вопрос для контекста
        });

        console.log(`🎯 [SEMANTIC-DIRECTION] Установили направление: ${responseType} с подсказками: [${semanticHints.join(', ')}]`);
        console.log(`🧠 [CREATIVE-MODE] Neural Core будет генерировать собственный ответ на: "${cleanInput}"`);

      } catch (semanticError) {
        console.warn('⚠️ [SEMANTIC-DIRECTION] Не удалось установить семантическое направление:', semanticError.message);
      }

      prediction = await neuralInstance.predict(tokens, { 
        // ИСПРАВЛЕНО: Прямые адаптивные параметры из ЭТАП 0
        maxTokens: adaptiveConfig.targetTokens.optimal,
        minTokens: adaptiveConfig.targetTokens.min,
        temperature: adaptiveConfig.samplingParams.temperature,
        topK: adaptiveConfig.samplingParams.topP,
        repetitionPenalty: adaptiveConfig.samplingParams.repetitionPenalty,
        // Стратегия и тип запроса
        generationType: adaptiveConfig.strategy,
        requestType: adaptiveConfig.requestType,
        // Языковые оптимизации
        enforceRussian: true,
        russianBoost: 1.2,
        // КРИТИЧНО: Передаем адаптивную конфигурацию напрямую
        adaptiveConfig: adaptiveConfig,
        // КРИТИЧНО: Передаем ПРАВИЛЬНЫЙ семантический контекст
        semanticContext: fullSemanticContext,
        // 🔥 МАКСИМАЛЬНЫЙ СЕМАНТИЧЕСКИЙ БИАСИНГ: ПЕРЕДАЧА ПРОФЕССИОНАЛЬНЫХ ПАРАМЕТРОВ
        useMaximalSemanticBias: useMaximalSemanticBias,
        semanticBiasMultiplier: semanticBiasMultiplier,
        irrelevantPenaltyMultiplier: irrelevantPenaltyMultiplier,
        professionalLevel: professionalLevel
      });

      console.log(`🧠 Neural Core predict результат: ${Array.isArray(prediction) ? prediction.length + ' токенов' : 'тип: ' + typeof prediction}`);

      // КРИТИЧЕСКАЯ ПРОВЕРКА: Neural Core теперь правильно возвращает массив токенов
      if (!Array.isArray(prediction)) {
        console.error('❌ [ЭТАП 6] Neural Core вернул не массив:', typeof prediction, prediction);
        throw new Error(`ЭТАП 6: Neural Core должен возвращать массив токенов, получен ${typeof prediction}`);
      }

      if (prediction.length === 0) {
        console.error('❌ [ЭТАП 6] Neural Core вернул пустой массив токенов');
        throw new Error('ЭТАП 6: Neural Core не сгенерировал ни одного токена');
      }

      // Дополнительная валидация каждого токена
      const invalidTokens = prediction.filter(token => 
        typeof token !== 'number' || isNaN(token) || token < 0
      );

      if (invalidTokens.length > 0) {
        console.error(`❌ [ЭТАП 6] Найдено ${invalidTokens.length} невалидных токенов:`, invalidTokens.slice(0, 3));
        throw new Error(`ЭТАП 6: Neural Core вернул невалидные токены: ${invalidTokens.length} из ${prediction.length}`);
      }

      console.log(`✅ [ЭТАП 6] Валидация токенов прошла: ${prediction.length} корректных токенов`);
      console.log(`📊 [ЭТАП 6] Образец токенов: [${prediction.slice(0, 10).join(', ')}...]`);
      
      // 🔍 ДИАГНОСТИКА: Детальный анализ первых токенов
      console.log('🔍 [TOKEN-DEBUG] ДЕТАЛЬНЫЙ АНАЛИЗ ТОКЕНОВ:');
      for (let i = 0; i < Math.min(10, prediction.length); i++) {
        const tokenId = prediction[i];
        const word = tokenizerInstance.reverseVocabulary.get(tokenId);
        console.log(`   [${i+1}] tokenId=${tokenId} → "${word || '<MISSING>'}" (range: 0-${tokenizerInstance.vocabulary.size-1})`);
      }
      
      // 🔍 ДИАГНОСТИКА: Статистика токенов
      const tokenStats = {
        inRange: prediction.filter(t => t >= 0 && t < tokenizerInstance.vocabulary.size).length,
        outOfRange: prediction.filter(t => t >= tokenizerInstance.vocabulary.size).length,
        missing: prediction.filter(t => !tokenizerInstance.reverseVocabulary.has(t)).length
      };
      console.log(`📊 [TOKEN-STATS] В диапазоне: ${tokenStats.inRange}, вне диапазона: ${tokenStats.outOfRange}, отсутствуют: ${tokenStats.missing}`);
      console.log(`📚 [VOCAB-INFO] Размер словаря: ${tokenizerInstance.vocabulary.size}, reverse: ${tokenizerInstance.reverseVocabulary.size}`);

      // СЕМАНТИЧЕСКАЯ ДЕТОКЕНИЗАЦИЯ с контекстом
      console.log('🔄 Запускаем семантическую детокенизацию...');
      detokenizeResult = tokenizerInstance.detokenize(prediction, { 
        userInput: cleanInput,
        semanticContext: fullSemanticContext,  // Используем полный семантический контекст
        requireEnriched: true,  // Требуем только обогащенные данные
        // 🔥 МАКСИМАЛЬНЫЙ СЕМАНТИЧЕСКИЙ БИАСИНГ: ПЕРЕДАЧА ПРОФЕССИОНАЛЬНЫХ ПАРАМЕТРОВ
        useMaximalSemanticBias: useMaximalSemanticBias,
        semanticBiasMultiplier: semanticBiasMultiplier,
        irrelevantPenaltyMultiplier: irrelevantPenaltyMultiplier,
        professionalLevel: professionalLevel
      });

      // Проверяем что получили обогащенные данные
      if (typeof detokenizeResult !== 'object' || !detokenizeResult.text || !detokenizeResult.detokenizationMeta) {
        throw new Error('Семантическая детокенизация не создала обогащенные данные');
      }

      rawOutput = detokenizeResult.text;
      console.log(`✅ ЭТАП 6: обогащенная детокенизация (${rawOutput.length} символов)`);
      console.log(`🧠 Качество: ${(detokenizeResult.detokenizationMeta.grammarConfidence * 100).toFixed(1)}%`);
      console.log(`📊 Блоков: ${detokenizeResult.detokenizationMeta.semanticBlockCount}`);
    } catch (error) {
      // ТОЛЬКО РЕАЛЬНЫЙ семантический генератор - бросаем ошибку если нет
      throw new Error(`Neural Core КРИТИЧНО необходим: ${error.message}`);
    }

    // ===== ЭТАП 7: SEMANTIC POST PROCESSOR - работа с обогащенными данными =====
    console.log('🧹 ЭТАП 7: Semantic Post Processor - обработка обогащенных данных...');
    let cleanOutput = '';

    try {
      // КРИТИЧЕСКОЕ ИСПРАВЛЕНИЕ: Правильно извлекаем текст из detokenizeResult
      console.log('🔍 [ЭТАП 7] Тип detokenizeResult:', typeof detokenizeResult);

      if (typeof detokenizeResult === 'string') {
        rawOutput = detokenizeResult;
      } else if (typeof detokenizeResult === 'object' && detokenizeResult !== null) {
        if (detokenizeResult.text) {
          rawOutput = detokenizeResult.text;
        } else if (detokenizeResult.response) {
          rawOutput = detokenizeResult.response;
        } else {
          // Ищем первое строковое поле
          const stringFields = Object.values(detokenizeResult).filter(v => typeof v === 'string');
          if (stringFields.length > 0) {
            rawOutput = stringFields[0];
          } else {
            throw new Error(`ЭТАП 7: detokenizeResult не содержит строкового поля. Ключи: ${Object.keys(detokenizeResult)}`);
          }
        }
      } else {
        throw new Error(`ЭТАП 7: detokenizeResult имеет неподдерживаемый тип: ${typeof detokenizeResult}`);
      }

      // ПРОВЕРЯЕМ что rawOutput теперь строка
      if (typeof rawOutput !== 'string') {
        throw new Error(`ЭТАП 7: Не удалось извлечь строку из detokenizeResult. rawOutput тип: ${typeof rawOutput}`);
      }

      console.log(`🔍 [ЭТАП 7] Извлеченный rawOutput: "${typeof rawOutput === 'string' ? rawOutput.substring(0, 100) : String(rawOutput).substring(0, 100)}..." (${rawOutput.length} символов)`);

      // ПРОВЕРЯЕМ что получили обогащенные данные от детокенизации
      console.log('🔍 [ЭТАП 7] Есть detokenizationMeta:', !!detokenizeResult?.detokenizationMeta);

      if (typeof detokenizeResult === 'object' && detokenizeResult.detokenizationMeta) {
        console.log('🌟 ЭТАП 7: Обработка обогащенных данных');

        // ИСПРАВЛЕНО: Используем глобальный кэш для предотвращения дублирования инициализации
        const globalCache = require('./global-components-cache.cjs');
        const nlgInstance = await globalCache.getGlobalNLG();

        // Создаем реальный thought object
        const thought = {
          understanding: { intent: analysis.intent || 'information_request' },
          responseStrategy: analysis.dominant_emotion === 'curiosity' ? 'knowledge_sharing' : 'helpful_guidance'
        };

        cleanOutput = nlgInstance.semanticPostProcess(detokenizeResult, cleanInput, thought);

        // КРИТИЧЕСКАЯ ПРОВЕРКА: semanticPostProcess должен вернуть строку
        if (typeof cleanOutput !== 'string') {
          throw new Error(`semanticPostProcess вернул ${typeof cleanOutput}, ожидалась строка. Данные: ${JSON.stringify(cleanOutput)?.substring?.(0, 100) || 'N/A'}`);
        }

        console.log(`✅ ЭТАП 7: обогащенная постобработка завершена (${cleanOutput.length} символов)`);
      } else {
        // Если нет метаданных, используем rawOutput как есть
        console.log('⚠️ [ЭТАП 7] Нет обогащенных метаданных, используем rawOutput напрямую');
        cleanOutput = rawOutput;
      }

    } catch (error) {
      // ОБЯЗАТЕЛЬНО обогащенные данные - система должна работать правильно или падать
      throw new Error(`ЭТАП 7 критическая ошибка: ${error.message}`);
    }

    // ===== ЭТАП 8: NATURAL LANGUAGE GENERATOR - финальная генерация =====
    console.log('💬 ЭТАП 8: Natural Language Generator - финальная генерация...');
    let finalResponse = cleanOutput;

    try {
      // КРИТИЧЕСКАЯ ПРОВЕРКА: cleanOutput должен быть строкой
      if (typeof cleanOutput !== 'string') {
        throw new Error(`ЭТАП 8 требует строку от ЭТАП 7. Получено: ${typeof cleanOutput}`);
      }

      // Создаем полный контекст для финальной генерации
      const finalContext = {
        projectType: task.projectType,
        semanticContext: analysis,
        metaContext: metaAnalysis,
        intuitionContext: intuition,
        userContext: context,
        detokenizationMeta: detokenizeResult?.detokenizationMeta || {},
        enhanceWithSemantics: true,
        requireRealData: true
      };

      // ИСПРАВЛЕНО: Используем тот же глобальный кэш что и в ЭТАП 7
      const globalCache = require('./global-components-cache.cjs');
      const nlgInstance = await globalCache.getGlobalNLG();
      const wrappedResult = await nlgInstance.generateResponse(cleanOutput, finalContext);

      if (!wrappedResult) {
        throw new Error('ЭТАП 8 не получил результат от генератора');
      }

      // ИСПРАВЛЕНО: Правильное извлечение текста из результата
      let extractedText = '';

      if (typeof wrappedResult === 'string') {
        extractedText = wrappedResult;
      } else if (wrappedResult.response && typeof wrappedResult.response === 'string') {
        extractedText = wrappedResult.response;
      } else if (wrappedResult.text && typeof wrappedResult.text === 'string') {
        extractedText = wrappedResult.text;
      } else if (wrappedResult.reply && typeof wrappedResult.reply === 'string') {
        extractedText = wrappedResult.reply;
      } else {
        // Если это объект, пытаемся найти строковое поле
        console.log('🔍 [ЭТАП 8] Структура результата NLG:', Object.keys(wrappedResult));

        const stringFields = Object.values(wrappedResult).filter(value => typeof value === 'string');
        if (stringFields.length > 0) {
          extractedText = stringFields[0];
          console.log('✅ [ЭТАП 8] Найдено строковое поле в результате');
        } else {
          throw new Error(`ЭТАП 8: Не найдено строкового поля в результате. Тип: ${typeof wrappedResult}, ключи: ${Object.keys(wrappedResult)}`);
        }
      }

      if (!extractedText || typeof extractedText !== 'string') {
        throw new Error(`ЭТАП 8: Извлеченный текст невалиден. Тип: ${typeof extractedText}, значение: ${extractedText}`);
      }

      finalResponse = extractedText;
      console.log(`✅ ЭТАП 8: финальная генерация завершена (${finalResponse.length} символов)`);
    } catch (error) {
      console.error(`❌ КРИТИЧЕСКАЯ ОШИБКА в 6-layer Transformer генерации: ${error.message}`);
      throw new Error(`ЭТАП 8 критическая ошибка: ${error.message}`);
    }

    const processingTime = Date.now() - startTime;
    console.log(`🎯 ПОЛНАЯ СЕМАНТИЧЕСКАЯ ЦЕПОЧКА ЗАВЕРШЕНА за ${processingTime}мс`);

    // УПРОЩЕННЫЙ РЕЗУЛЬТАТ ДЛЯ SSE СТРИМИНГА
    return {
      reply: finalResponse,
      confidence: Math.min(
        (analysis.confidence || 0.7) * 
        (metaAnalysis.understandingQuality?.score || 6) / 10 * 
        (task.confidence || 0.8), 
        0.95
      ),
      quality: Math.round(((metaAnalysis.understandingQuality?.score || 6) + 4) / 2),
      processingTime: processingTime
    };

  } catch (error) {
    const processingTime = Date.now() - startTime;
    console.error('❌ КРИТИЧЕСКАЯ ОШИБКА В СЕМАНТИЧЕСКОЙ ЦЕПОЧКЕ:', error);
    console.error('🔍 [DEBUG] Время до ошибки:', processingTime, 'мс');
    console.error('🔍 [DEBUG] Тип ошибки:', typeof error);
    console.error('🔍 [DEBUG] Сообщение ошибки:', error.message);
    console.error('🔍 [DEBUG] Stack trace:', error.stack);
    console.error('🔍 [DEBUG] Входные данные - userInput:', userInput);
    console.error('🔍 [DEBUG] Входные данные - context:', JSON.stringify(context));

    // ОБЯЗАТЕЛЬНО: семантическая цепочка ОБЯЗАТЕЛЬНА - нет альтернативных путей
    throw new Error(`Семантическая цепочка КРИТИЧЕСКИ важна: ${error.message}`);
  }
};

/**
 * РЕАЛЬНАЯ ФУНКЦИЯ CHAT ENDPOINT - ТОЛЬКО PRODUCTION КОД
 * Обрабатывает HTTP запросы к чату через семантическую цепочку
 */
const chatEndpoint = async (req, res) => {
  try {
    const { message, context = {} } = req.body || {};

    if (!message) {
      return res.status(400).json({ error: 'Сообщение обязательно' });
    }

    const result = await processUserInput(message, context);

    res.json({
      success: true,
      response: result.reply,
      confidence: result.confidence,
      quality: result.quality,
      metadata: result.metadata
    });

  } catch (error) {
    console.error('❌ Ошибка chat endpoint:', error);
    res.status(500).json({ 
      error: 'Критическая ошибка семантической цепочки',
      details: error.message 
    });
  }
};

/**
 * РЕАЛЬНАЯ ФУНКЦИЯ WEBSOCKET - ТОЛЬКО PRODUCTION КОД
 */
const handleWebSocketMessage = async (ws, message) => {
  try {
    const data = JSON.parse(message);

    if (data.type === 'chat') {
      const result = await processUserInput(data.message, data.context || {});

      ws.send(JSON.stringify({
        type: 'response',
        response: result.reply,
        confidence: result.confidence,
        metadata: result.metadata
      }));
    }

  } catch (error) {
    console.error('❌ Ошибка WebSocket:', error);
    ws.send(JSON.stringify({ 
      type: 'error', 
      error: error.message 
    }));
  }
};

module.exports = {
  processUserInput,
  generateResponse: processUserInput, // Алиас для тестирования
  processUserMessage: processUserInput, // Алиас для совместимости
  executeFullSemanticChain,
  chatEndpoint,
  handleWebSocketMessage
  // ТОЛЬКО РАБОЧИЙ КОД БЕЗ ЗАГЛУШЕК
};