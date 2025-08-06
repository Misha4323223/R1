/**
 * 🎯 NEURAL-SEMANTIC CONTROLLER
 * Центральный контроллер для интеграции neural и semantic обработки
 * Архитектура: NEURAL ANALYSIS → CONTROLLER → SEMANTIC PROCESSING → RESPONSE
 */

const { performance } = require('perf_hooks');

class NeuralSemanticController {
  constructor() {
    this.isInitialized = false;
    this.neuralIntegration = null;
    this.semanticMemory = null;
    this.conversationEngine = null;
    this.statistics = {
      totalRequests: 0,
      successfulRequests: 0,
      failedRequests: 0,
      averageProcessingTime: 0,
      processingTimes: []
    };
  }

  /**
   * Инициализация контроллера
   */
  async initializeController() {
    console.log('🎯 Инициализация Neural-Semantic Controller...');
    
    try {
      // 1. Загружаем и ИНИЦИАЛИЗИРУЕМ Neural Integration
      try {
        const neuralModule = require('./neural-integration.cjs');
        this.neuralIntegration = await neuralModule.initializeNeuralIntegration();
        console.log('✅ Neural Integration загружен и инициализирован');
      } catch (error) {
        console.log('⚠️ Neural Integration недоступен:', error.message);
        this.neuralIntegration = null;
      }

      // 2. Загружаем Semantic Memory
      try {
        this.semanticMemory = require('./semantic-memory/index.cjs');
        console.log('✅ Semantic Memory загружен');
      } catch (error) {
        console.log('⚠️ Semantic Memory недоступен:', error.message);
        this.semanticMemory = null;
      }

      // 3. Загружаем Conversation Engine
      try {
        this.conversationEngine = require('./conversation-engine.cjs');
        console.log('✅ Conversation Engine загружен');
      } catch (error) {
        console.log('⚠️ Conversation Engine недоступен:', error.message);
        this.conversationEngine = null;
      }

      // 4. Проверяем готовность к работе
      const componentsAvailable = [
        this.neuralIntegration,
        this.semanticMemory,
        this.conversationEngine
      ].filter(Boolean).length;

      if (componentsAvailable >= 2) {
        this.isInitialized = true;
        console.log(`✅ Neural-Semantic Controller инициализирован (${componentsAvailable}/3 компонентов)`);
        return {
          success: true,
          componentsAvailable,
          totalComponents: 3,
          initialized: true
        };
      } else {
        console.log('❌ Недостаточно компонентов для инициализации');
        return {
          success: false,
          componentsAvailable,
          totalComponents: 3,
          initialized: false
        };
      }

    } catch (error) {
      console.log('❌ Ошибка инициализации Neural-Semantic Controller:', error.message);
      return {
        success: false,
        error: error.message,
        initialized: false
      };
    }
  }

  /**
   * Основной метод обработки запросов
   */
  async processRequest(userInput, context = {}) {
    const startTime = performance.now();
    this.statistics.totalRequests++;

    console.log(`🎯 [NEURAL-SEMANTIC-CONTROLLER] Обработка запроса: "${userInput.substring(0, 50)}..."`);

    try {
      // ЭТАП 1: NEURAL ANALYSIS
      const neuralGuidance = await this.performNeuralAnalysis(userInput, context);
      console.log(`🧠 Neural Analysis: intent=${neuralGuidance.intent}, confidence=${neuralGuidance.confidence}`);

      // ЭТАП 2: PROCESSING STRATEGY
      const processingStrategy = this.generateProcessingStrategy(neuralGuidance, context);
      console.log(`🎯 Processing Strategy: ${processingStrategy.type}, approach=${processingStrategy.approach}`);

      // ЭТАП 3: SEMANTIC PROCESSING
      const semanticResult = await this.performSemanticProcessing(userInput, {
        ...context,
        neuralGuidance,
        processingStrategy
      });
      console.log(`🔮 Semantic Processing: confidence=${semanticResult.confidence}`);

      // ЭТАП 4: RESPONSE GENERATION
      const finalResponse = await this.generateFinalResponse(semanticResult, {
        userInput,
        context,
        neuralGuidance,
        processingStrategy
      });

      // Статистика
      const endTime = performance.now();
      const processingTime = endTime - startTime;
      this.updateStatistics(processingTime, true);

      console.log(`✅ [NEURAL-SEMANTIC-CONTROLLER] Запрос обработан за ${Math.round(processingTime)}мс`);

      return {
        reply: finalResponse.reply,
        confidence: finalResponse.confidence,
        quality: finalResponse.quality,
        strategy: processingStrategy.type,
        complexity: neuralGuidance.complexity,
        processingTime: Math.round(processingTime),
        metadata: {
          neuralGuidance,
          processingStrategy,
          semanticConfidence: semanticResult.confidence,
          totalSteps: 4,
          successfulSteps: 4,
          controllerVersion: 'v1.0.0'
        }
      };

    } catch (error) {
      console.log(`❌ [NEURAL-SEMANTIC-CONTROLLER] Ошибка обработки: ${error.message}`);
      
      const endTime = performance.now();
      const processingTime = endTime - startTime;
      this.updateStatistics(processingTime, false);

      // Fallback response
      return {
        reply: 'Извините, произошла ошибка при обработке вашего запроса. Пожалуйста, попробуйте еще раз.',
        confidence: 0.3,
        quality: 3,
        strategy: 'fallback',
        complexity: 0.5,
        processingTime: Math.round(processingTime),
        error: error.message,
        metadata: {
          fallbackUsed: true,
          originalError: error.message
        }
      };
    }
  }

  /**
   * ЭТАП 1: Neural Analysis
   */
  async performNeuralAnalysis(userInput, context) {
    console.log('🧠 Выполняем Neural Analysis...');

    try {
      if (this.neuralIntegration && this.neuralIntegration.analyzeUserIntent) {
        const analysis = await this.neuralIntegration.analyzeUserIntent(userInput, context);
        
        return {
          intent: analysis.intent || 'general_query',
          confidence: analysis.confidence || 0.5,
          complexity: analysis.complexity || 0.5,
          features: analysis.features || [],
          processingHints: analysis.processingHints || {},
          neuralProcessed: true,
          fallbackUsed: false
        };
      }

      console.log('⚠️ Нейросеть еще не инициализирована, вызовите initializeNeuralIntegration()');
      // Fallback neural analysis
      return this.performFallbackNeuralAnalysis(userInput, context);

    } catch (error) {
      console.log(`⚠️ Ошибка Neural Analysis: ${error.message}`);
      return this.performFallbackNeuralAnalysis(userInput, context);
    }
  }

  /**
   * Fallback Neural Analysis
   */
  performFallbackNeuralAnalysis(userInput, context) {
    const lowerInput = userInput.toLowerCase();
    
    // Простая классификация намерений
    let intent = 'general_query';
    let complexity = 0.5;
    let confidence = 0.4;

    if (lowerInput.includes('привет') || lowerInput.includes('здравствуй')) {
      intent = 'greeting';
      complexity = 0.2;
      confidence = 0.8;
    } else if (lowerInput.includes('вышивка') || lowerInput.includes('дизайн')) {
      intent = 'embroidery_request';
      complexity = 0.7;
      confidence = 0.7;
    } else if (lowerInput.includes('изображение') || lowerInput.includes('картинка')) {
      intent = 'image_generation';
      complexity = 0.6;
      confidence = 0.6;
    } else if (lowerInput.includes('анализ') || lowerInput.includes('исследование')) {
      intent = 'analysis_request';
      complexity = 0.8;
      confidence = 0.6;
    }

    return {
      intent,
      confidence,
      complexity,
      features: [],
      processingHints: {
        timeLimit: complexity > 0.7 ? 30000 : 10000,
        depth: complexity > 0.6 ? 'deep' : 'standard'
      },
      neuralProcessed: false,
      fallbackUsed: true
    };
  }

  /**
   * ЭТАП 2: Processing Strategy Generation
   */
  generateProcessingStrategy(neuralGuidance, context) {
    console.log('🎯 Генерируем Processing Strategy...');

    const { intent, confidence, complexity } = neuralGuidance;
    
    let strategyType = 'balanced';
    let approach = 'standard';
    let timeLimit = 10000;
    let semanticModules = ['semantic-analyzer', 'natural-language-generator'];

    // Определяем стратегию на основе сложности
    if (complexity < 0.3) {
      strategyType = 'express';
      approach = 'quick';
      timeLimit = 3000;
      semanticModules = ['semantic-analyzer'];
    } else if (complexity > 0.7) {
      strategyType = 'deep';
      approach = 'comprehensive';
      timeLimit = 20000;
      semanticModules = [
        'semantic-analyzer',
        'meta-semantic-engine',
        'emotional-semantic-matrix',
        'natural-language-generator'
      ];
    }

    // Специфические стратегии для разных намерений
    switch (intent) {
      case 'greeting':
        strategyType = 'express';
        approach = 'friendly';
        timeLimit = 2000;
        semanticModules = ['natural-language-generator'];
        break;
      
      case 'embroidery_request':
        strategyType = 'specialized';
        approach = 'creative';
        timeLimit = 15000;
        semanticModules = [
          'semantic-analyzer',
          'creative-semantic-engine',
          'natural-language-generator'
        ];
        break;
      
      case 'analysis_request':
        strategyType = 'analytical';
        approach = 'thorough';
        timeLimit = 25000;
        semanticModules = [
          'semantic-analyzer',
          'meta-semantic-engine',
          'predictive-system',
          'natural-language-generator'
        ];
        break;
    }

    return {
      type: strategyType,
      approach,
      timeLimit,
      semanticModules,
      confidenceThreshold: confidence > 0.7 ? 0.8 : 0.6,
      priority: complexity > 0.6 ? 'high' : 'normal'
    };
  }

  /**
   * ЭТАП 3: Semantic Processing
   */
  async performSemanticProcessing(userInput, context) {
    console.log('🔮 Выполняем Semantic Processing...');

    try {
      if (this.semanticMemory && this.semanticMemory.processWithNeuralGuidance) {
        const result = await this.semanticMemory.processWithNeuralGuidance(userInput, context);
        
        return {
          confidence: result.confidence || 0.5,
          analysis: result.analysis || result,
          generatedResponse: result.generatedResponse,
          processingTime: result.processingTime || 0,
          semanticProcessed: true
        };
      }

      // Fallback к обычному semantic processing
      if (this.semanticMemory && this.semanticMemory.analyzeCompleteRequest) {
        const result = await this.semanticMemory.analyzeCompleteRequest(userInput, context);
        
        return {
          confidence: result.confidence || 0.5,
          analysis: result,
          generatedResponse: result.generatedResponse,
          processingTime: result.processingTime || 0,
          semanticProcessed: true,
          fallbackUsed: true
        };
      }

      // Если semantic memory недоступен, используем conversation engine
      if (this.conversationEngine) {
        const result = await this.conversationEngine.processUserInput(userInput, context);
        
        return {
          confidence: result.confidence || 0.5,
          analysis: result,
          generatedResponse: { response: result.reply },
          processingTime: result.metadata?.processingTime || 0,
          semanticProcessed: false,
          conversationEngineUsed: true
        };
      }

      throw new Error('Ни один из семантических компонентов недоступен');

    } catch (error) {
      console.log(`⚠️ Ошибка Semantic Processing: ${error.message}`);
      
      return {
        confidence: 0.3,
        analysis: null,
        generatedResponse: null,
        processingTime: 0,
        semanticProcessed: false,
        error: error.message
      };
    }
  }

  /**
   * ЭТАП 4: Final Response Generation
   */
  async generateFinalResponse(semanticResult, context) {
    console.log('🎉 Генерируем Final Response...');

    const { userInput, neuralGuidance, processingStrategy } = context;

    // Если semantic processing сгенерировал ответ
    if (semanticResult.generatedResponse && semanticResult.generatedResponse.response) {
      return {
        reply: semanticResult.generatedResponse.response,
        confidence: semanticResult.confidence,
        quality: this.calculateQuality(semanticResult.confidence, neuralGuidance.confidence),
        source: 'semantic_generation'
      };
    }

    // Если есть analysis, генерируем ответ на его основе
    if (semanticResult.analysis) {
      const reply = this.generateReplyFromAnalysis(semanticResult.analysis, userInput, neuralGuidance);
      return {
        reply,
        confidence: semanticResult.confidence,
        quality: this.calculateQuality(semanticResult.confidence, neuralGuidance.confidence),
        source: 'analysis_based'
      };
    }

    // Fallback response
    return {
      reply: this.generateFallbackResponse(userInput, neuralGuidance),
      confidence: 0.4,
      quality: 4,
      source: 'fallback'
    };
  }

  /**
   * Генерация ответа на основе анализа
   */
  generateReplyFromAnalysis(analysis, userInput, neuralGuidance) {
    const { intent } = neuralGuidance;
    
    switch (intent) {
      case 'greeting':
        return 'Привет! Я BOOOMERANGS AI - ваш помощник по созданию дизайнов для вышивки и векторизации изображений. Как дела? Чем могу помочь?';
      
      case 'embroidery_request':
        return 'Отлично! Я помогу вам создать дизайн для вышивки. Для получения лучшего результата, опишите подробнее что вы хотите создать - цвета, стиль, размер и другие детали.';
      
      case 'image_generation':
        return 'Я создам для вас изображение! Опишите что именно вы хотите видеть - я использую продвинутые алгоритмы для генерации качественных изображений.';
      
      case 'analysis_request':
        return 'Интересный запрос для анализа! Я проанализирую предоставленную информацию используя свои аналитические возможности и предоставлю вам детальный отчет.';
      
      default:
        return `Я обработал ваш запрос "${userInput.substring(0, 50)}..." и готов предоставить помощь. Расскажите подробнее, что именно вас интересует?`;
    }
  }

  /**
   * Fallback response
   */
  generateFallbackResponse(userInput, neuralGuidance) {
    return `Я понимаю, что вы спрашиваете про "${userInput.substring(0, 30)}...". Как BOOOMERANGS AI, я специализируюсь на создании дизайнов для вышивки, генерации изображений и векторизации. Уточните, пожалуйста, что именно вас интересует?`;
  }

  /**
   * Расчет качества ответа
   */
  calculateQuality(semanticConfidence, neuralConfidence) {
    const avgConfidence = (semanticConfidence + neuralConfidence) / 2;
    return Math.round(avgConfidence * 10);
  }

  /**
   * Обновление статистики
   */
  updateStatistics(processingTime, success) {
    this.statistics.processingTimes.push(processingTime);
    
    if (success) {
      this.statistics.successfulRequests++;
    } else {
      this.statistics.failedRequests++;
    }
    
    // Вычисляем среднее время обработки
    this.statistics.averageProcessingTime = 
      this.statistics.processingTimes.reduce((a, b) => a + b, 0) / this.statistics.processingTimes.length;
  }

  /**
   * Получение статистики
   */
  getStatistics() {
    return {
      ...this.statistics,
      successRate: this.statistics.totalRequests > 0 ? 
        (this.statistics.successfulRequests / this.statistics.totalRequests) * 100 : 0,
      isInitialized: this.isInitialized
    };
  }
}

// Глобальный экземпляр контроллера
let globalController = null;

/**
 * Получить глобальный экземпляр Neural-Semantic Controller
 */
function getGlobalNeuralSemanticController() {
  if (!globalController) {
    globalController = new NeuralSemanticController();
  }
  return globalController;
}

/**
 * Инициализация глобального контроллера
 */
async function initializeGlobalController() {
  const controller = getGlobalNeuralSemanticController();
  await controller.initializeController();
  return controller; // ИСПРАВЛЕНИЕ: Возвращаем сам контроллер, а не результат инициализации
}

module.exports = {
  NeuralSemanticController,
  getGlobalNeuralSemanticController,
  initializeGlobalController
};