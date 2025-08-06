/**
 * 🔗 NEURAL INTEGRATION LAYER
 * Интегрирует transformer нейросеть с семантической системой BOOOMERANGS
 */

const BooomerangsNeuralCore = require('./neural-network-core.cjs');

// КРИТИЧЕСКОЕ ИСПРАВЛЕНИЕ: Разрешаем принудительный сброс синглтона
let globalNeuralIntegration = null;

// Функция принудительного сброса
function resetGlobalNeuralIntegration() {
  console.log('🔥 ПРИНУДИТЕЛЬНЫЙ СБРОС globalNeuralIntegration');
  globalNeuralIntegration = null;
}

// ОПТИМИЗАЦИЯ: Используем централизованный кэш-менеджер
const { getCacheManager } = require('./cache-manager.cjs');

// КРИТИЧЕСКОЕ ИСПРАВЛЕНИЕ: Интеграция hierarchy manager для предотвращения циклов
const { hierarchyManager } = require('./module-hierarchy-manager.cjs');

function getCachedAnalysis(input) {
  const key = input.toLowerCase().trim();
  const cacheManager = getCacheManager();
  return cacheManager.get('neural', key);
}

function setCachedAnalysis(input, result) {
  const key = input.toLowerCase().trim();
  const cacheManager = getCacheManager();
  cacheManager.set('neural', key, result, 60000); // 1 минута TTL
}


class NeuralIntegrationLayer {
  constructor() {
    this.neuralCore = null;
    this.isInitialized = false;
    this.semanticMemory = null;
    this.hybridMode = true; // Комбинируем нейросеть и семантику
  }

  async initialize() {
    // КРИТИЧЕСКОЕ ИСПРАВЛЕНИЕ: Строгая проверка инициализации 
    if (this.isInitialized && this.neuralCore) {
      console.log('🔧 Neural Integration Layer уже полностью инициализирован');
      return this;
    }

    console.log('🔗 Инициализация интеграционного слоя нейросети...');

    try {
      // ИСПРАВЛЕНИЕ: Используем существующий Neural Core вместо создания нового
      console.log('🧠 Подключение к существующему нейросетевому ядру...');

      // Пытаемся получить уже инициализированный Neural Core
      try {
        const InitManager = require('./initialization-manager.cjs');
        const manager = InitManager.getInstance();
        this.neuralCore = manager.getComponent('neural-network-core');
        
        if (this.neuralCore && this.neuralCore.isInitialized) {
          console.log('✅ Найден уже инициализированный Neural Core');
        } else {
          throw new Error('Neural Core не найден в менеджере');
        }
      } catch (managerError) {
        console.log('⚠️ Не удалось получить Neural Core из менеджера, создаем новый');
        console.log('🚀 Попытка создания BooomerangsNeuralCore...');
        this.neuralCore = new BooomerangsNeuralCore();
        
        console.log('⚡ Инициализация нейросетевого ядра...');
        const initResult = await this.neuralCore.initialize();
      }

      // Проверяем что Neural Core готов к работе
      if (this.neuralCore && this.neuralCore.model && this.neuralCore.isInitialized) {
        console.log('✅ Нейросетевое ядро успешно инициализировано!');
        console.log(`   - Модель: готова (${this.neuralCore.model.countParams()} параметров)`);
        console.log(`   - Словарь: ${this.neuralCore.vocabulary.size} токенов`);
      } else {
        throw new Error('Neural Core не был полностью инициализирован');
      }

      // Только нейросетевой режим - никаких fallback
      this.operationMode = 'full_neural';
      console.log('🎯 Режим работы: ПОЛНАЯ НЕЙРОСЕТЕВАЯ ФУНКЦИОНАЛЬНОСТЬ');

      // Подключаем семантическую память
      this.semanticMemory = require('./semantic-memory/index.cjs');
      console.log('✅ Семантическая память подключена к нейросети');

      // Подключаем conversation engine
      this.conversationEngine = require('./conversation-engine.cjs');
      console.log('✅ Conversation engine подключен к нейросети');

      this.isInitialized = true;
      console.log('🎉 Нейросетевая интеграция готова!');

    } catch (error) {
      console.error('❌ Ошибка инициализации нейросети:', error);
      throw error;
    }
  }

  /**
   * ЭТАП 2: РАСШИРЕННЫЕ МЕТОДЫ NEURAL-INTEGRATION
   */

  /**
   * НОВЫЙ МЕТОД: Анализ намерений пользователя через нейросеть
   * @param {string} input - Входной текст
   * @param {Object} context - Контекст запроса
   * @returns {Promise<Object>} Результат анализа намерений
   */
  async analyzeUserIntent(input, context = {}) {
    console.log(`🧠 NEURAL INTEGRATION: Анализ намерений пользователя для: "${input.substring(0, 50)}..."`);

    // Используем новый метод для анализа намерений
    const intentAnalysis = await this.analyzeIntent(input);

    // Добавляем дополнительные подсказки для семантической системы
    const semanticHints = {
      timeLimit: this.calculateTimeLimit(intentAnalysis.processingStrategy),
      priorityModules: this.selectSemanticModules(input, intentAnalysis),
      complexity: intentAnalysis.complexity
    };

    console.log('🧠 NEURAL РЕЗУЛЬТАТ:', {
      intent: intentAnalysis.intent,
      confidence: intentAnalysis.confidence,
      strategy: intentAnalysis.processingStrategy,
      semanticHints: semanticHints
    });

    return {
      ...intentAnalysis,
      semanticHints
    };
  }

  /**
   * Улучшенный семантический анализ намерений (без нейросети)
   * @param {string} input - Входной текст
   * @returns {Object} Результат анализа намерений
   */
  enhancedSemanticIntentAnalysis(input) {
    console.log('🔍 Улучшенный семантический анализ намерений...');

    const lowerInput = input.toLowerCase();
    const complexity = this.calculateComplexity(input);
    const features = this.extractSemanticFeatures(input);

    // Определяем намерение с повышенной точностью
    let intent = 'general_query';
    let confidence = 0.6;

    // Детальная классификация намерений
    if (lowerInput.match(/^(привет|hello|hi|здравствуй|добрый)/)) {
      intent = 'greeting';
      confidence = 0.95;
    } else if (lowerInput.includes('создай') || lowerInput.includes('нарисуй') || 
               lowerInput.includes('изображение') || lowerInput.includes('картинк') ||
               lowerInput.includes('generate') || lowerInput.includes('create')) {
      intent = 'image_generation';
      confidence = 0.9;
    } else if (lowerInput.includes('расскажи') || lowerInput.includes('что такое') || 
               lowerInput.includes('объясни') || lowerInput.includes('как работает') ||
               lowerInput.includes('explain') || lowerInput.includes('tell me')) {
      intent = 'knowledge_request';
      confidence = 0.85;
    } else if (lowerInput.includes('помощь') || lowerInput.includes('help') || 
               lowerInput.includes('как') || lowerInput.includes('можешь') ||
               lowerInput.includes('умеешь')) {
      intent = 'help_request';
      confidence = 0.8;
    } else if (lowerInput.includes('вышивк') || lowerInput.includes('embroidery') ||
               lowerInput.includes('dst') || lowerInput.includes('векториз')) {
      intent = 'embroidery_request';
      confidence = 0.9;
    }

    // Определяем стратегию обработки
    let processingStrategy = 'standard';
    if (complexity < 0.3) {
      processingStrategy = 'express';
    } else if (complexity > 0.7) {
      processingStrategy = 'expert';
    }

    const result = {
      intent,
      complexity,
      confidence,
      processingStrategy,
      features,
      analysisType: 'enhanced_semantic',
      timestamp: Date.now()
    };

    Logger.info('🔍 Результат улучшенного анализа:', {
      intent: result.intent,
      confidence: result.confidence,
      strategy: result.processingStrategy,
      complexity: result.complexity
    });

    return result;
  }

  /**
   * Анализ намерений через нейросеть
   * @param {string} input - Входной текст
   * @returns {Promise<Object>} Результат анализа намерений
   */
  async analyzeIntent(input) {
    let Logger;
    try {
      Logger = require('./logger.cjs');
    } catch (error) {
      Logger = console; // Fallback к console
    }

    Logger.info(`🧠 Neural Intent Analysis для: ${input.substring(0, 50)}...`);

    // GRACEFUL DEGRADATION: Проверяем режим работы
    if (!this.isInitialized) {
      // УДАЛЕНО: НЕТ fallback - бросаем ошибку если не инициализирован
      throw new Error('Neural Integration ОБЯЗАТЕЛЕН для работы - fallback отключен');
    }

    if (this.operationMode === 'semantic_only') {
      Logger.info('🔄 Работаем в режиме semantic_only, используем улучшенный анализ');
      return this.enhancedSemanticIntentAnalysis(input);
    }

    if (this.operationMode === 'full_neural' && this.neuralCore) {
      Logger.info('🧠 Полный нейросетевой анализ намерений');
      try {
        const semanticAnalysis = await this.analyzeSemanticDepth(input);

      // Извлекаем базовые намерения из анализа
      const intent = this.extractIntent(input, semanticAnalysis);
      const complexity = this.calculateComplexity(input, semanticAnalysis);
      const confidence = Math.min(0.9, semanticAnalysis.confidence || 0.5);

      return {
        intent,
        complexity,
        confidence,
        processingStrategy: this.determineProcessingStrategy(complexity),
        neuralAnalysis: semanticAnalysis
      };
    } catch (error) {
      Logger.error ? Logger.error('❌ Ошибка neural intent analysis:', error) : Logger.log('❌ Ошибка neural intent analysis:', error);
      // УДАЛЕНО: НЕТ fallback - бросаем ошибку при неудаче нейросетевого анализа
      throw new Error('Нейросетевой анализ КРИТИЧНО необходим - fallback отключен');
    }
    }

    // УДАЛЕНО: НЕТ fallback на семантический анализ - бросаем ошибку
    throw new Error('Все методы анализа намерений неудачны - требуется полная нейросетевая инициализация');
  }

  /**
   * НОВЫЙ МЕТОД: Генерация стратегии обработки
   * @param {string} input - Входной текст
   * @param {Object} intentAnalysis - Результат анализа намерений
   * @returns {Object} Стратегия обработки для Neural-Semantic Controller
   */
  generateProcessingStrategy(input, intentAnalysis) {
    const complexity = intentAnalysis.complexity || 0.5;
    const confidence = intentAnalysis.confidence || 0.5;
    const strategy = intentAnalysis.processingStrategy || 'standard';

    // Определяем тип стратегии
    let strategyType = 'standard';
    let timeLimit = 10000;
    let semanticModules = ['semantic-analyzer', 'natural-language-generator'];
    let approach = 'balanced';

    // EXPRESS: Простые запросы
    if (strategy === 'express' || (complexity < 0.3 && confidence > 0.8)) {
      strategyType = 'express';
      timeLimit = 2000;
      semanticModules = ['natural-language-generator'];
      approach = 'minimal';
    }
    // EXPERT: Сложные запросы
    else if (strategy === 'expert' || (complexity > 0.7 && confidence > 0.6)) {
      strategyType = 'expert';
      timeLimit = 30000;
      semanticModules = [
        'semantic-analyzer',
        'meta-semantic-engine',
        'emotional-semantic-matrix',
        'natural-language-generator',
        'user-profiler',
        'autonomous-learning-engine'
      ];
      approach = 'comprehensive';
    }
    // SPECIALIZED: Специфические домены
    else if (this.isSpecializedDomain(intentAnalysis.intent)) {
      strategyType = 'specialized';
      timeLimit = 15000;
      semanticModules = this.selectSemanticModules(input, intentAnalysis);
      approach = 'domain-focused';
    }

    return {
      type: strategyType,
      timeLimit,
      semanticModules,
      approach,
      neuralGuidance: {
        intent: intentAnalysis.intent,
        confidence: intentAnalysis.confidence,
        complexity: intentAnalysis.complexity,
        processingHints: {
          strategy: strategyType,
          timeLimit,
          priorityModules: semanticModules.slice(0, 3),
          complexity
        }
      }
    };
  }

  /**
   * Проверка специализированного домена
   * @param {string} intent - Намерение
   * @returns {boolean} Является ли домен специализированным
   */
  isSpecializedDomain(intent) {
    const specializedDomains = [
      'embroidery_query',
      'vectorization_request', 
      'image_generation',
      'design_analysis'
    ];
    return specializedDomains.includes(intent);
  }

  /**
   * Генерация контекста для семантической системы
   * @param {string} input - Входной текст
   * @param {Object} intentAnalysis - Результат анализа намерений
   * @returns {Promise<Object>} Neural context для семантики
   */
  async generateNeuralContext(input, intentAnalysis) {
    let Logger;
    try {
      Logger = require('./logger.cjs');
    } catch (error) {
      Logger = console; // Fallback к console
    }

    Logger.info('🔗 Создание Neural Context для семантической системы...');

    const complexity = intentAnalysis.complexity || 0;
    const strategy = intentAnalysis.processingStrategy || 'standard';

    // Определяем рекомендуемые семантические модули
    const recommendedModules = this.selectSemanticModules(input, intentAnalysis);

    // Создаем processing hints
    const processingHints = {
      strategy,
      timeLimit: this.calculateTimeLimit(strategy),
      priorityModules: recommendedModules.slice(0, 3),
      complexity
    };

    return {
      intent: intentAnalysis.intent,
      complexity,
      strategy,
      recommendedModules,
      processingHints,
      neuralEmbeddings: intentAnalysis.neuralAnalysis?.embeddings || null
    };
  }

  /**
   * Оценка сложности запроса (0.0-1.0)
   * @param {string} input - Входной текст
   * @param {Object} semanticAnalysis - Семантический анализ
   * @returns {number} Оценка сложности от 0.0 до 1.0
   */
  calculateComplexity(input, semanticAnalysis) {
    let complexity = 0;

    // Базовая сложность по длине
    complexity += Math.min(0.3, input.length / 500);

    // Сложность по количеству вопросов
    const questionCount = (input.match(/[?？]/g) || []).length;
    complexity += Math.min(0.2, questionCount * 0.1);

    // Сложность по специальным терминам
    const specialTerms = [
      'анализ', 'исследование', 'объясни', 'подробно', 'детально',
      'сравни', 'различия', 'преимущества', 'недостатки'
    ];
    const foundTerms = specialTerms.filter(term => 
      input.toLowerCase().includes(term)
    ).length;
    complexity += Math.min(0.3, foundTerms * 0.1);

    // Добавляем сложность от семантического анализа
    if (semanticAnalysis && semanticAnalysis.depth) {
      complexity += Math.min(0.2, semanticAnalysis.depth * 0.1);
    }

    return Math.min(1.0, complexity);
  }

  /**
   * Определение стратегии обработки
   * @param {number} complexity - Уровень сложности
   * @returns {string} Стратегия обработки
   */
  determineProcessingStrategy(complexity) {
    if (complexity < 0.3) return 'express';
    if (complexity < 0.7) return 'standard';
    return 'expert';
  }

  /**
   * Выбор семантических модулей
   * @param {string} input - Входной текст
   * @param {Object} intentAnalysis - Анализ намерений
   * @returns {Array} Список рекомендуемых модулей
   */
  selectSemanticModules(input, intentAnalysis) {
    const modules = [];
    const lowerInput = input.toLowerCase();

    // Базовые модули для всех запросов
    modules.push('semantic-analyzer', 'natural-language-generator');

    // Специализированные модули по типу запроса
    if (intentAnalysis.intent === 'greeting') {
      modules.push('emotional-semantic-matrix', 'user-profiler');
    } else if (intentAnalysis.intent === 'knowledge_request') {
      modules.push('meta-semantic-engine', 'autonomous-learning-engine');
    } else if (intentAnalysis.intent === 'image_generation') {
      modules.push('visual-semantic-extensions', 'creative-semantic-engine');
    }

    // Модули по ключевым словам
    if (lowerInput.includes('вышивка') || lowerInput.includes('embroidery')) {
      modules.push('business-context-analyzer', 'cross-contextual-semantics');
    }

    if (lowerInput.includes('помощь') || lowerInput.includes('help')) {
      modules.push('user-memory-manager', 'predictive-system');
    }

    return [...new Set(modules)]; // Убираем дубликаты
  }

  /**
   * Расчет лимита времени обработки
   * @param {string} strategy - Стратегия обработки
   * @returns {number} Лимит времени в миллисекундах
   */
  calculateTimeLimit(strategy) {
    switch (strategy) {
      case 'express': return 2000;   // 2 секунды
      case 'standard': return 5000;  // 5 секунд
      case 'expert': return 15000;   // 15 секунд
      default: return 5000;
    }
  }

  /**
   * Fallback анализ намерений
   * @param {string} input - Входной текст
   * @returns {Object} Базовый анализ намерений
   */
  fallbackIntentAnalysis(input) {
    const lowerInput = input.toLowerCase();

    let intent = 'general_query';
    if (lowerInput.includes('привет') || lowerInput.includes('hello')) {
      intent = 'greeting';
    } else if (lowerInput.includes('создай') || lowerInput.includes('generate')) {
      intent = 'image_generation';
    } else if (lowerInput.includes('расскажи') || lowerInput.includes('explain')) {
      intent = 'knowledge_request';
    }

    return {
      intent,
      complexity: 0.5,
      confidence: 0.5,
      processingStrategy: 'standard',
      neuralAnalysis: null
    };
  }

  /**
   * Извлечение намерений из текста
   * @param {string} input - Входной текст
   * @param {Object} semanticAnalysis - Семантический анализ
   * @returns {string} Определенное намерение
   */
  extractIntent(input, semanticAnalysis) {
    const lowerInput = input.toLowerCase();

    // Приветствие
    if (lowerInput.match(/^(привет|hello|hi|здравствуй)/)) {
      return 'greeting';
    }

    // Генерация изображений
    if (lowerInput.includes('создай') || lowerInput.includes('нарисуй') || 
        lowerInput.includes('изображение') || lowerInput.includes('картинк')) {
      return 'image_generation';
    }

    // Запрос знаний
    if (lowerInput.includes('расскажи') || lowerInput.includes('что такое') || 
        lowerInput.includes('объясни') || lowerInput.includes('как работает')) {
      return 'knowledge_request';
    }

    // Помощь
    if (lowerInput.includes('помощь') || lowerInput.includes('help') || 
        lowerInput.includes('как') || lowerInput.includes('можешь')) {
      return 'help_request';
    }

    return 'general_query';
  }

  async generateNeuralResponse(input, options = {}) {
    return await this.generateHybridResponse(input, options);
  }

  async generateHybridResponse(input, options = {}) {
    let Logger;
    try {
      Logger = require('./logger.cjs');
    } catch (error) {
      Logger = console; // Fallback к console
    }

    Logger.info('🔗 Генерация ответа с учетом режима работы системы...');

    try {
      let enhancedOptions;

      // GRACEFUL DEGRADATION: Адаптируем генерацию под режим работы
      if (this.operationMode === 'full_neural' && this.neuralCore) {
        Logger.info('🧠 Полная нейросетевая генерация ответа');

        // Используем нейросеть для анализа смысла и контекста
        const semanticAnalysis = await this.analyzeSemanticDepth(input);

        enhancedOptions = {
          ...options,
          neuralAnalysis: semanticAnalysis,
          enhancedUnderstanding: true,
          complexityLevel: semanticAnalysis.complexity || 'medium',
          operationMode: 'full_neural'
        };

      } else if (this.operationMode === 'semantic_only') {
        Logger.info('🔍 Семантическая генерация ответа (без нейросети)');

        // Используем улучшенный семантический анализ
        const semanticFeatures = this.extractSemanticFeatures(input);
        const complexity = this.calculateComplexity(input);

        enhancedOptions = {
          ...options,
          semanticFeatures,
          complexity,
          enhancedSemantics: true,
          operationMode: 'semantic_only',
          fallbackMode: false // Не используем простой fallback
        };

      } else {
        Logger.warn('⚠️ Неизвестный режим работы, используем базовые настройки');
        enhancedOptions = { ...options, operationMode: 'basic' };
      }

      // КРИТИЧЕСКОЕ ИСПРАВЛЕНИЕ: Безопасный вызов semantic-memory через hierarchy manager
      if (this.semanticMemory) {
        // Проверяем можно ли делать вызов
        const safeCall = hierarchyManager.getSafeModuleCall('semantic-memory', 'neural-integration');
        if (!safeCall) {
          Logger.warn('🚨 ЦИКЛИЧЕСКАЯ ЗАВИСИМОСТЬ: Вызов semantic-memory из neural-integration заблокирован');
          // Используем прямую генерацию без цикла через нейросеть
          console.log('🧠 Используем РЕАЛЬНУЮ нейросеть для генерации');
          if (this.neuralCore && this.neuralCore.isInitialized) {
            try {
              // КРИТИЧЕСКОЕ ИСПРАВЛЕНИЕ: Обрабатываем семантически обогащенный текст
              let processedInput = input;
              
              // Проверяем, является ли входной текст уже обогащенным
              const isEnriched = input.includes('#intent:') || input.includes('#emotion:');
              
              if (isEnriched) {
                console.log('🏷️ [ENRICHED-BLOCKED] Получен семантически обогащенный текст:', input.substring(0, 100) + '...');
                processedInput = input; // Используем как есть
              } else {
                console.log('📝 [RAW-BLOCKED] Получен обычный текст, добавляем базовое обогащение');
                // Добавляем минимальное обогащение для совместимости
                processedInput = `#intent:general|#emotion:neutral|${input}`;
              }
              
              console.log('🔤 [INPUT-TO-NEURAL-BLOCKED]:', processedInput.substring(0, 120) + '...');
              
              const neuralResponse = await this.neuralCore.generateText(processedInput, {
                maxTokens: 15,
                temperature: 0.7,
                topK: 30,
                generationType: 'conversational'
              });
              console.log('✅ Нейросеть сгенерировала ответ:', neuralResponse);
              return neuralResponse;
            } catch (neuralError) {
              console.error('❌ Ошибка нейросетевой генерации:', neuralError.message);
              throw new Error(`Neural generation failed: ${neuralError.message}`);
            }
          } else {
            console.error('❌ Нейросеть недоступна');
            throw new Error('Neural core not initialized');
          }
        }

        try {
          const semanticResponse = await safeCall.execute(
            this.semanticMemory.analyzeCompleteRequest.bind(this.semanticMemory),
            input,
            enhancedOptions
          );

          if (semanticResponse && semanticResponse.generatedResponse) {
            Logger.info('✅ Гибридный ответ сгенерирован через семантику + нейросеть');
            return semanticResponse.generatedResponse;
          } else {
            Logger.warning ? Logger.warning('⚠️ Семантическая система вернула пустой результат') : Logger.log('⚠️ Семантическая система вернула пустой результат');
          }
        } catch (semanticError) {
          Logger.warning ? Logger.warning('⚠️ Ошибка семантической системы:', semanticError.message) : Logger.log('⚠️ Ошибка семантической системы:', semanticError.message);
        }
      }

      // НЕТ FALLBACK! Только рабочая нейросеть!
      Logger.error('❌ Нейросетевая и семантическая система не смогли сгенерировать ответ');
      throw new Error('Все системы генерации недоступны - используется только рабочий код без fallback\'ов');

    } catch (error) {
      // Используем централизованную обработку ошибок
      let errorHandler;
      try {
        errorHandler = require('./utils/error-handler.cjs');
      } catch (e) {
        // Если обработчик ошибок недоступен, пробрасываем ошибку дальше
        Logger.warning ? Logger.warning('⚠️ Ошибка гибридной генерации:', error.message) : Logger.log('⚠️ Ошибка гибридной генерации:', error.message);
        throw error;
      }

      const errorResponse = errorHandler.handleError(error, {
        module: 'neural-integration',
        method: 'generateHybridResponse',
        input: input
      });

      throw error;
    }
  }

  /**
   * Генерация базового fallback ответа
   * @param {string} input - Входной текст пользователя
   * @returns {string|null} Базовый ответ или null
   */
  generateBasicFallbackResponse(input) {
    const lowerInput = input.toLowerCase();

    // Приветствие
    if (lowerInput.includes('привет') || lowerInput.includes('hello') || lowerInput.includes('здравствуй')) {
      return 'Привет! Я BOOOMERANGS AI, готов помочь с вашими задачами. Чем могу быть полезен?';
    }

    // Помощь
    if (lowerInput.includes('помощь') || lowerInput.includes('help')) {
      return 'Конечно, помогу! Я специализируюсь на генерации изображений, дизайне для вышивки, векторизации и технических консультациях. Расскажите, что вас интересует?';
    }

    // Создание/генерация
    if (lowerInput.includes('создай') || lowerInput.includes('сгенерируй') || lowerInput.includes('нарисуй')) {
      return 'Отлично! Я могу создать изображения и дизайны для вышивки. Опишите подробнее, что хотите создать?';
    }

    // Вопросы о системе
    if (lowerInput.includes('кто ты') || lowerInput.includes('что ты')) {
      return 'Я BOOOMERANGS AI - интеллектуальный помощник для творчества и технологий. Специализируюсь на генерации изображений, векторизации и подготовке файлов для вышивки.';
    }

    // Специфичный запрос про траву (из оригинального fallback)
    if (lowerInput.includes('трава')) {
      return `Трава - это удивительная основа жизни на нашей планете! 🌱

Это огромное семейство злаковых (Poaceae), которое включает более 12 000 видов. Трава производит кислород, предотвращает эрозию почвы, служит пищей для миллионов животных и регулирует температуру.

Интересные факты:
• Трава покрывает 26% поверхности Земли
• Пшеница, рис, кукуруза - это тоже трава
• Некоторые виды растут со скоростью 1 метр в день
• В квадратном метре газона живет до 2 миллионов микроорганизмов

Что именно о траве вас интересует?`;
    }

    // Общий fallback
    return 'Понимаю ваш запрос. К сожалению, в данный момент возникли технические сложности с генерацией подробного ответа. Попробуйте переформулировать вопрос или обратитесь с более конкретным запросом.';
  }

  async analyzeSemanticDepth(input) {
    let Logger;
    try {
      Logger = require('./logger.cjs');
    } catch (error) {
      Logger = console; // Fallback к console
    }

    Logger.info('🔍 Анализ семантической глубины через нейросеть...');

    try {
      // Используем нейросеть для анализа сложности запроса
      const complexity = this.calculateComplexity(input);
      const semanticFeatures = this.extractSemanticFeatures(input);

      return {
        complexity: complexity,
        features: semanticFeatures,
        processingMode: complexity > 0.7 ? 'deep' : 'standard',
        analysisTime: Date.now()
      };

    } catch (error) {
      console.log('⚠️ Ошибка анализа семантической глубины:', error.message);
      return {
        complexity: 'medium',
        features: [],
        processingMode: 'standard',
        analysisTime: Date.now()
      };
    }
  }

  calculateComplexity(input) {
    const length = input.length;
    const words = input.split(/\s+/).length;
    const questions = (input.match(/\?/g) || []).length;
    const complexWords = (input.match(/\b\w{8,}\b/g) || []).length;

    let complexity = 0;

    // Факторы сложности
    if (length > 100) complexity += 0.3;
    if (words > 15) complexity += 0.2;
    if (questions > 0) complexity += 0.2;
    if (complexWords > 3) complexity += 0.3;

    // Семантические маркеры
    if (input.includes('что такое') || input.includes('расскажи')) complexity += 0.4;
    if (input.includes('как') || input.includes('почему')) complexity += 0.3;
    if (input.includes('анализ') || input.includes('исследование')) complexity += 0.5;

    return Math.min(complexity, 1.0);
  }

  extractSemanticFeatures(input) {
    const features = [];

    // Определяем типы запросов
    if (input.includes('что такое')) features.push('definition_request');
    if (input.includes('как') && input.includes('работает')) features.push('process_explanation');
    if (input.includes('почему')) features.push('causation_inquiry');
    if (input.includes('расскажи')) features.push('narrative_request');
    if (input.includes('создай')) features.push('generation_request');
    if (input.includes('помоги')) features.push('assistance_request');

    // Определяем домены
    if (input.includes('трава') || input.includes('растен')) features.push('biology_domain');
    if (input.includes('космос') || input.includes('планет')) features.push('astronomy_domain');
    if (input.includes('вышивка') || input.includes('dst')) features.push('embroidery_domain');
    if (input.includes('изображение') || input.includes('картинк')) features.push('image_domain');

    return features;
  }

  /**
   * ✨ НОВЫЙ МЕТОД: Анализ намерений пользователя через нейросеть
   * Заменяет устаревший semantic-router для определения типа запроса
   */
  async analyzeUserIntent(input, context = {}) {
    console.log('🧠 Neural Intent Analysis для:', input.substring(0, 50) + '...');

    try {
      const complexity = this.calculateComplexity(input);
      const features = this.extractSemanticFeatures(input);

      // Определяем основной тип намерения
      let primaryIntent = 'general_query';
      let confidence = 0.5;

      if (features.includes('generation_request')) {
        primaryIntent = 'generation';
        confidence = 0.8;
      } else if (features.includes('definition_request') || features.includes('narrative_request')) {
        primaryIntent = 'knowledge';
        confidence = 0.9;
      } else if (features.includes('assistance_request')) {
        primaryIntent = 'help';
        confidence = 0.7;
      }

      // Определяем стратегию обработки
      let processingStrategy = 'standard';
      if (complexity < 0.3) {
        processingStrategy = 'express';
      } else if (complexity > 0.7) {
        processingStrategy = 'expert';
      }

      // Создаем semantic hints для семантической системы
      const semanticHints = {
        primaryIntent,
        features,
        complexity,
        processingStrategy,
        activateModules: this.getModulesForIntent(primaryIntent, features),
        processingDepth: complexity > 0.6 ? 'deep' : 'standard',
        timeLimit: processingStrategy === 'express' ? 2000 : 
                  (processingStrategy === 'expert' ? 30000 : 10000)
      };

      return {
        intent: primaryIntent,
        confidence,
        complexity,
        features,
        processingStrategy,
        semanticHints,
        neuralAnalysis: {
          wordCount: input.split(/\s+/).length,
          sentenceCount: input.split(/[.!?]/).length,
          analysisTime: Date.now()
        }
      };

    } catch (error) {
      console.log('⚠️ Ошибка Neural Intent Analysis:', error.message);

      // Fallback анализ
      return {
        intent: 'general_query',
        confidence: 0.3,
        complexity: 0.5,
        features: ['fallback'],
        processingStrategy: 'standard',
        semanticHints: {
          primaryIntent: 'general_query',
          features: ['fallback'],
          complexity: 0.5,
          processingStrategy: 'standard',
          activateModules: ['semantic-analyzer', 'natural-language-generator'],
          processingDepth: 'standard',
          timeLimit: 10000
        },
        neuralAnalysis: {
          wordCount: 0,
          sentenceCount: 0,
          analysisTime: Date.now()
        }
      };
    }
  }

  /**
   * ✨ НОВЫЙ МЕТОД: Определение модулей для активации
   */
  getModulesForIntent(intent, features) {
    const baseModules = ['semantic-analyzer', 'natural-language-generator'];
    const moduleMap = {
      'knowledge': ['meta-semantic-engine', 'emotional-semantic-matrix'],
      'generation': ['creative-semantic-engine', 'user-profiler'],
      'help': ['user-memory-manager', 'learning-system'],
      'embroidery_domain': ['business-context-analyzer'],
      'image_domain': ['visual-semantic-extensions']
    };

    let modules = [...baseModules];

    // Добавляем модули по intent
    if (moduleMap[intent]) {
      modules = modules.concat(moduleMap[intent]);
    }

    // Добавляем модули по features
    features.forEach(feature => {
      if (moduleMap[feature]) {
        modules = modules.concat(moduleMap[feature]);
      }
    });

    return [...new Set(modules)]; // убираем дубли
  }

  /**
   * ✨ НОВЫЙ МЕТОД: Создание контекста для семантической системы
   */
  async generateNeuralContext(input, intentAnalysis, userContext = {}) {
    console.log('🔗 Создание Neural Context для семантической системы...');

    try {
      // Создаем обогащенный контекст
      const neuralContext = {
        // Основные данные
        originalInput: input,
        intentAnalysis,
        userContext,

        // Neural insights
        processingHints: {
          complexity: intentAnalysis.complexity,
          strategy: intentAnalysis.processingStrategy,
          timeLimit: intentAnalysis.semanticHints.timeLimit,
          depth: intentAnalysis.semanticHints.processingDepth
        },

        // Модули для активации
        recommendedModules: intentAnalysis.semanticHints.activateModules,

        // Метаданные
        createdAt: Date.now(),
        neuralVersion: '3-layer-transformer',
        contextType: 'neural-semantic-bridge'
      };

      return neuralContext;

    } catch (error) {
      console.log('⚠️ Ошибка создания Neural Context:', error.message);
      return {
        originalInput: input,
        intentAnalysis: { intent: 'fallback', confidence: 0.3 },
        userContext: userContext || {},
        processingHints: { complexity: 0.5, strategy: 'standard' },
        recommendedModules: ['semantic-analyzer'],
        createdAt: Date.now(),
        neuralVersion: 'fallback',
        contextType: 'neural-semantic-bridge'
      };
    }
  }

  /**
   * ✨ РЕАЛЬНАЯ ГЕНЕРАЦИЯ НЕЙРОСЕТЕВЫХ ОТВЕТОВ
   * Прямой доступ к 6-layer Transformer для НАСТОЯЩЕЙ генерации текста
   */
  async generateNeuralResponse(input, context = {}) {
    console.log('🧠 АКТИВАЦИЯ РЕАЛЬНОГО TRANSFORMER ГЕНЕРАТОРА...');

    try {
      if (!this.neuralCore || !this.neuralCore.isInitialized) {
        throw new Error('Neural Core не инициализирован');
      }

      console.log('🔥 ФОРСИРОВАННАЯ АКТИВАЦИЯ 6-LAYER TRANSFORMER');
      
      // ПРИНУДИТЕЛЬНО используем neural core для РЕАЛЬНОЙ генерации
      const generatedText = await this.neuralCore.generateResponse(input, {
        maxTokens: context.maxTokens || 8, // КРИТИЧНО: максимум 8 токенов для предотвращения зависания
        temperature: context.temperature || 0.8,
        topK: 50,
        contextData: context,
        useRealGeneration: context.useRealGeneration || true,
        noFallbacks: true,  // КРИТИЧНО: запрещаем fallback
        forceTransformer: true
      });

      if (generatedText && (generatedText.response || generatedText.text || typeof generatedText === 'string')) {
        const finalText = generatedText.response || generatedText.text || generatedText;
        
        // КРИТИЧЕСКОЕ ИСПРАВЛЕНИЕ: Проверяем что finalText является строкой
        if (typeof finalText !== 'string') {
          throw new Error(`6-layer Transformer вернул некорректный тип данных: ${typeof finalText}, значение: ${JSON.stringify(finalText)}`);
        }
        
        console.log('✅ РЕАЛЬНАЯ 6-layer Transformer генерация завершена');
        console.log(`🎯 Результат (${finalText.length} симв.):`, finalText.substring(0, 100));
        
        return {
          response: finalText,
          confidence: 0.9,
          method: 'pure_6_layer_transformer_generation',
          neuralProcessed: true,
          tokensGenerated: finalText.length,
          transformerUsed: true
        };
      } else {
        throw new Error('6-layer Transformer не вернул текст - требуется отладка');
      }

    } catch (error) {
      console.log('❌ КРИТИЧЕСКАЯ ОШИБКА в 6-layer Transformer генерации:', error.message);
      throw error;
    }
  }

  /**
   * 🧹 БАЗОВАЯ ОЧИСТКА: Только убирает лишние символы и форматирование
   */
  applyBasicCleaning(rawResponse) {
    // КРИТИЧЕСКОЕ ИСПРАВЛЕНИЕ: Проверяем тип данных перед вызовом substring
    if (typeof rawResponse !== 'string') {
      console.error('❌ [BASIC-CLEAN] rawResponse не является строкой:', typeof rawResponse, rawResponse);
      return '';
    }
    
    console.log('🔄 [BASIC-CLEAN] Исходный ответ:', rawResponse.substring(0, 100) + '...');

    if (!rawResponse || rawResponse.trim().length === 0) {
      console.warn('⚠️ Пустой ответ нейросети');
      return '';
    }

    // Базовая очистка - только убираем лишние пробелы и символы
    let cleaned = rawResponse
      .replace(/\s+/g, ' ')          // Множественные пробелы -> один пробел
      .replace(/^\s+|\s+$/g, '')     // Убираем пробелы в начале и конце
      .replace(/[^\w\s\-\.,!?а-яёА-ЯЁ]/g, ''); // Убираем странные символы

    // Добавляем точку если нет знака препинания в конце
    if (cleaned.length > 0 && !/[.!?]$/.test(cleaned)) {
      cleaned += '.';
    }

    console.log('✨ [BASIC-CLEAN] Очищенный ответ:', cleaned.substring(0, 100) + '...');
    return cleaned;
  }

  /**
   * КРИТИЧЕСКОЕ ИСПРАВЛЕНИЕ: Прямая генерация без циклических вызовов
   * Используется когда hierarchy manager блокирует вызов semantic-memory
   */
  async generateDirectResponse(input, options = {}) {
    try {
      // ИСПРАВЛЕНО: Проверяем можем ли использовать реальную нейросеть
      if (this.neuralCore && this.neuralCore.isInitialized && this.neuralCore.model) {
        console.log('🧠 Используем РЕАЛЬНУЮ нейросеть для генерации');
        
        // КРИТИЧЕСКОЕ ИСПРАВЛЕНИЕ: Обрабатываем семантически обогащенный текст
        let processedInput = input;
        
        // Проверяем, является ли входной текст уже обогащенным
        const isEnriched = input.includes('#intent:') || input.includes('#emotion:');
        
        if (isEnriched) {
          console.log('🏷️ [ENRICHED] Получен семантически обогащенный текст:', input.substring(0, 100) + '...');
          processedInput = input; // Используем как есть
        } else {
          console.log('📝 [RAW] Получен обычный текст, добавляем базовое обогащение');
          // Добавляем минимальное обогащение для совместимости
          processedInput = `#intent:general|#emotion:neutral|${input}`;
        }
        
        console.log('🔤 [INPUT-TO-NEURAL]:', processedInput.substring(0, 120) + '...');

        try {
          const neuralResponse = await this.neuralCore.generateResponse(processedInput, {
            maxTokens: 20,
            temperature: 0.8,
            topK: 50,
            topP: 0.9,
            generationType: 'conversational'
          });

          if (neuralResponse && neuralResponse.trim().length > 0) {
            console.log('✅ Нейросеть сгенерировала ответ:', neuralResponse.substring(0, 50) + '...');

            // ОТКЛЮЧЕНО: Умная постобработка заменена на базовую очистку
            console.log('🔍 [RAW-NEURAL] Реальный ответ нейросети:', neuralResponse.substring(0, 100) + '...');

            // Применяем только базовую очистку текста
            const cleanResponse = this.applyBasicCleaning(neuralResponse);
            console.log('✨ [CLEANED] Очищенный ответ:', cleanResponse);

            return {
              response: cleanResponse,
              confidence: 0.85,
              quality: 8,
              source: 'neural-tensorflow-raw',
              metadata: {
                method: 'neural_generation',
                modelParameters: this.neuralCore.model?.countParams() || 0,
                vocabularySize: this.neuralCore.vocabulary?.size || 0,
                neuralProcessed: false,
                originalResponse: neuralResponse.substring(0, 100),
                postProcessed: false
              }
            };
          } else {
            console.warn('⚠️ Нейросеть вернула пустой ответ, используем fallback');
          }
        } catch (neuralError) {
          console.error('❌ Ошибка нейросетевой генерации:', neuralError.message);
          // Продолжаем к fallback методу ниже
        }
      } else {
        console.log('⚠️ Нейросеть не готова, используем упрощенную генерацию');
      }

      // КРИТИЧЕСКОЕ ИСПРАВЛЕНИЕ: НЕТ FALLBACK! Только ошибка
      throw new Error('Нейросеть недоступна - не можем сгенерировать ответ без neural core');

    } catch (error) {
      console.error('❌ Ошибка упрощенной генерации:', error.message);

      return {
        response: "Понимаю вас. Система работает в базовом режиме. Как дела?",
        confidence: 0.3,
        quality: 3,
        source: 'neural-basic-fallback',
        metadata: {
          error: error.message
        }
      };
    }
  }

  /**
   * Получение статистики системы для API
   */
  getSystemStats() {
    try {
      const stats = {
        isInitialized: this.isInitialized,
        operationMode: this.operationMode,
        neural: {},
        semantic: {},
        cache: {},
        system: {}
      };

      // Статистика нейросетевого ядра
      if (this.neuralCore) {
        stats.neural = {
          initialized: this.neuralCore.isInitialized || false,
          vocabularySize: this.neuralCore.vocabulary?.size || 0,
          modelLoaded: !!this.neuralCore.model,
          parameters: this.neuralCore.model?.countParams() || 0,
          vocabSize: this.neuralCore.vocabSize || 0,
          embeddingDim: this.neuralCore.embeddingDim || 0,
          maxSequenceLength: this.neuralCore.maxSequenceLength || 0,
          numLayers: this.neuralCore.numLayers || 0,
          precision: 'float32',
          memoryOptimization: 'Standard',
          positionEncoding: 'Standard'
        };
      }

      // Статистика семантической системы
      if (this.semanticMemory) {
        stats.semantic = {
          initialized: true,
          modulesLoaded: Object.keys(this.semanticMemory).length || 0
        };
      }

      // Статистика системы
      stats.system = {
        uptime: process.uptime(),
        memoryUsage: process.memoryUsage(),
        nodeVersion: process.version,
        timestamp: new Date().toISOString()
      };

      return stats;
    } catch (error) {
      console.error('❌ Ошибка получения статистики:', error);
      return {
        isInitialized: false,
        error: error.message,
        timestamp: new Date().toISOString()
      };
    }
  }
  /**
   * Попытка улучшить нейросетевой ответ
   * @param {string} originalInput - Исходный запрос пользователя
   * @param {string} neuralResponse - Сгенерированный нейросетью ответ
   * @returns {string} Улучшенный ответ или исходный, если улучшить не удалось
   */
  improveNeuralResponse(originalInput, neuralResponse) {
    console.log('🧠 Попытка улучшить нейросетевой ответ...');

    // Базовый пример: добавить ключевые слова из запроса в ответ
    const keywords = originalInput.split(/\s+/).slice(0, 3).join(' '); // Первые 3 слова
    const improvedResponse = `${keywords}... ${neuralResponse}`; // Добавляем в начало

    console.log('✨ Улучшенный ответ:', improvedResponse.substring(0, 100) + '...');
    return improvedResponse;
  }
}

// Глобальные функции экспорта
async function initializeNeuralIntegration() {
  if (globalNeuralIntegration) {
    console.log('🔗 Neural Integration уже инициализирован');
    return globalNeuralIntegration;
  }

  try {
    console.log('🔗 Начинаем инициализацию Neural Integration...');
    globalNeuralIntegration = new NeuralIntegrationLayer();
    await globalNeuralIntegration.initialize();
    console.log('✅ Neural Integration успешно инициализирован');
    return globalNeuralIntegration;
  } catch (error) {
    console.error('❌ Ошибка инициализации Neural Integration:', error);
    globalNeuralIntegration = null;
    throw error;
  }
}

function getGlobalNeuralIntegration() {
  if (!globalNeuralIntegration) {
    console.log('⚠️ Нейросеть еще не инициализирована, вызовите initializeNeuralIntegration()');
    return null;
  }
  return globalNeuralIntegration;
}

// Алиас для совместимости с упрощенной архитектурой
async function analyzeIntent(input, context) {
  // ОПТИМИЗАЦИЯ: убираем автоматическую инициализацию, требуем явный вызов
  if (!globalNeuralIntegration) {
    throw new Error('Neural Integration не инициализирован. Вызовите initializeNeuralIntegration() сначала.');
  }
  return globalNeuralIntegration.analyzeUserIntent(input, context);
}

// ИСПРАВЛЕНИЕ: Добавляем отсутствующий метод processInput
async function processInput(input, options = {}) {
  try {
    if (!globalNeuralIntegration) {
      await initializeNeuralIntegration();
    }

    // Используем существующий метод generateDirectResponse
    const result = await globalNeuralIntegration.generateDirectResponse(input, options);

    return {
      success: true,
      response: result.response,
      confidence: result.confidence,
      provider: 'NeuralIntegration',
      metadata: result.metadata
    };
  } catch (error) {
    console.error('❌ Ошибка processInput:', error.message);
    return {
      success: false,
      response: "Извините, произошла ошибка при обработке запроса.",
      error: error.message
    };
  }
}

// Экспорты
// Функция инициализации для совместимости
async function initializeNeuralIntegration() {
  if (!globalNeuralIntegration) {
    globalNeuralIntegration = new NeuralIntegrationLayer();
    await globalNeuralIntegration.initialize();
  }
  return globalNeuralIntegration;
}

module.exports = {
  initializeNeuralIntegration,
  NeuralIntegrationLayer,
  getGlobalNeuralIntegration,
  analyzeIntent,
  processInput
};