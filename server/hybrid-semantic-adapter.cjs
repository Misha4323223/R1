/**
 * 🔗 HYBRID SEMANTIC ADAPTER
 * Адаптер для интеграции DeepPavlov с нашей 9-этапной семантической цепочкой
 * 
 * ПОДХОД 2: HYBRID АРХИТЕКТУРА
 * - Этапы 1,2,4: DeepPavlov модули (Intent, Sentiment, NER)
 * - Этапы 3,5,6,7,8,9: Наши уникальные модули
 * - Адаптивное переключение между источниками
 */

const axios = require('axios');

const SmartLogger = {
  hybrid: (message, data) => {
    const timestamp = new Date().toISOString();
    console.log(`🔗 [${timestamp}] HYBRID ADAPTER: ${message}`, data ? JSON.stringify(data, null, 2) : '');
  }
};

/**
 * Конфигурация гибридного адаптера
 */
const HYBRID_CONFIG = {
  deeppavlov_service: {
    host: 'localhost',
    port: 3003,
    timeout: 5000,
    fallback_enabled: true
  },
  integration_strategy: 'adaptive', // adaptive, deeppavlov_priority, booomerangs_priority
  etap_mapping: {
    1: 'deeppavlov_intent', // Intent Analysis
    2: 'deeppavlov_sentiment', // Sentiment Analysis
    3: 'booomerangs_meta', // MetaSemanticEngine (наши)
    4: 'deeppavlov_ner', // Named Entity Recognition
    5: 'booomerangs_enrichment', // Semantic Enrichment (наши)
    6: 'booomerangs_neural', // Neural Network Core (наши)
    7: 'hybrid_postprocess', // Гибридная постобработка
    8: 'hybrid_generation', // Гибридная генерация
    9: 'booomerangs_adaptive' // Adaptive Controller (наши)
  }
};

/**
 * Главный класс гибридного адаптера
 */
class HybridSemanticAdapter {
  constructor() {
    this.deeppavlovUrl = `http://${HYBRID_CONFIG.deeppavlov_service.host}:${HYBRID_CONFIG.deeppavlov_service.port}`;
    this.fallbackMode = false;
    this.requestStats = {
      total: 0,
      deeppavlov_success: 0,
      deeppavlov_fallback: 0,
      booomerangs_used: 0
    };
    
    SmartLogger.hybrid('🔗 Hybrid Semantic Adapter инициализирован');
    this.healthCheck();
  }

  /**
   * Проверка здоровья DeepPavlov сервиса
   */
  async healthCheck() {
    try {
      const response = await axios.get(`${this.deeppavlovUrl}/health`, {
        timeout: HYBRID_CONFIG.deeppavlov_service.timeout
      });
      
      if (response.data.status === 'healthy') {
        this.fallbackMode = false;
        SmartLogger.hybrid('✅ DeepPavlov сервис доступен');
      } else {
        this.fallbackMode = true;
        SmartLogger.hybrid('⚠️ DeepPavlov сервис нестабилен, включен fallback');
      }
    } catch (error) {
      this.fallbackMode = true;
      SmartLogger.hybrid('❌ DeepPavlov сервис недоступен, работаем в fallback режиме');
    }
  }

  /**
   * ЭТАП 1: Гибридный анализ намерений
   * DeepPavlov Intent Classification + наши семантические особенности
   */
  async analyzeIntentHybrid(userInput, context = {}) {
    SmartLogger.hybrid('🎯 ЭТАП 1: Гибридный анализ намерений', { input: userInput.substring(0, 100) });
    this.requestStats.total++;

    try {
      if (!this.fallbackMode) {
        // Пробуем DeepPavlov
        const response = await axios.post(`${this.deeppavlovUrl}/analyze_intent`, {
          text: userInput,
          context: context
        }, {
          timeout: HYBRID_CONFIG.deeppavlov_service.timeout
        });

        if (response.data.success) {
          this.requestStats.deeppavlov_success++;
          SmartLogger.hybrid('✅ DeepPavlov Intent Analysis успешен');
          
          // Добавляем наши уникальные семантические особенности
          const enhancedAnalysis = await this.enhanceWithBooomerangsSemantics(
            response.data.analysis, 
            userInput, 
            'intent'
          );
          
          return {
            success: true,
            source: 'deeppavlov_enhanced',
            analysis: enhancedAnalysis,
            hybrid_features: {
              deeppavlov_confidence: response.data.analysis.confidence,
              booomerangs_enhancements: enhancedAnalysis.booomerangs_features
            }
          };
        }
      }
    } catch (error) {
      SmartLogger.hybrid(`⚠️ DeepPavlov Intent недоступен: ${error.message}`);
      this.fallbackMode = true;
    }

    // Fallback на наш SemanticAnalyzer
    this.requestStats.deeppavlov_fallback++;
    return await this.fallbackToSemanticAnalyzer(userInput, context);
  }

  /**
   * ЭТАП 2: Гибридный анализ тональности
   * DeepPavlov Sentiment Analysis + наша эмоциональная матрица
   */
  async analyzeSentimentHybrid(userInput, intentAnalysis = {}) {
    SmartLogger.hybrid('💖 ЭТАП 2: Гибридный анализ тональности');
    this.requestStats.total++;

    try {
      if (!this.fallbackMode) {
        // Пробуем DeepPavlov Sentiment
        const response = await axios.post(`${this.deeppavlovUrl}/analyze_sentiment`, {
          text: userInput,
          intent_context: intentAnalysis
        }, {
          timeout: HYBRID_CONFIG.deeppavlov_service.timeout
        });

        if (response.data.success) {
          this.requestStats.deeppavlov_success++;
          SmartLogger.hybrid('✅ DeepPavlov Sentiment Analysis успешен');
          
          // Обогащаем нашей эмоциональной матрицей
          const enhancedSentiment = await this.enhanceWithEmotionalMatrix(
            response.data.sentiment_analysis,
            userInput,
            intentAnalysis
          );
          
          return {
            success: true,
            source: 'deeppavlov_emotion_enhanced',
            sentiment: enhancedSentiment,
            hybrid_features: {
              deeppavlov_sentiment: response.data.sentiment_analysis.primary_sentiment,
              emotional_matrix_scores: enhancedSentiment.emotional_scores
            }
          };
        }
      }
    } catch (error) {
      SmartLogger.hybrid(`⚠️ DeepPavlov Sentiment недоступен: ${error.message}`);
      this.fallbackMode = true;
    }

    // Fallback на нашу эмоциональную матрицу
    this.requestStats.deeppavlov_fallback++;
    return await this.fallbackToEmotionalMatrix(userInput, intentAnalysis);
  }

  /**
   * ЭТАП 4: Извлечение именованных сущностей (новый этап)
   * DeepPavlov NER + наш контекстный анализ
   */
  async extractEntitiesHybrid(userInput, semanticContext = {}) {
    SmartLogger.hybrid('🏷️ ЭТАП 4: Гибридное извлечение сущностей');
    this.requestStats.total++;

    try {
      if (!this.fallbackMode) {
        // Пробуем DeepPavlov NER
        const response = await axios.post(`${this.deeppavlovUrl}/extract_entities`, {
          text: userInput,
          context: semanticContext
        }, {
          timeout: HYBRID_CONFIG.deeppavlov_service.timeout
        });

        if (response.data.success) {
          this.requestStats.deeppavlov_success++;
          SmartLogger.hybrid(`✅ DeepPavlov NER: найдено ${response.data.entities.length} сущностей`);
          
          // Добавляем наш контекстный анализ сущностей
          const enrichedEntities = await this.enrichEntitiesWithContext(
            response.data.entities,
            userInput,
            semanticContext
          );
          
          return {
            success: true,
            source: 'deeppavlov_ner_enhanced',
            entities: enrichedEntities,
            entity_count: enrichedEntities.length,
            entity_types: [...new Set(enrichedEntities.map(e => e.label))]
          };
        }
      }
    } catch (error) {
      SmartLogger.hybrid(`⚠️ DeepPavlov NER недоступен: ${error.message}`);
      this.fallbackMode = true;
    }

    // Fallback на упрощенное извлечение
    this.requestStats.deeppavlov_fallback++;
    return await this.fallbackEntityExtraction(userInput, semanticContext);
  }

  /**
   * Обогащение анализа DeepPavlov нашими семантическими особенностями
   */
  async enhanceWithBooomerangsSemantics(dpAnalysis, userInput, analysisType) {
    const booomerangsFeatures = {
      neural_biasing_potential: this.calculateNeuralBiasingPotential(dpAnalysis),
      semantic_complexity_score: this.calculateSemanticComplexity(userInput),
      context_awareness_level: this.assessContextAwareness(dpAnalysis, userInput),
      generation_strategy: this.recommendGenerationStrategy(dpAnalysis),
      adaptive_parameters: this.calculateAdaptiveParameters(dpAnalysis, userInput)
    };

    // Комбинируем результаты
    return {
      ...dpAnalysis,
      booomerangs_features: booomerangsFeatures,
      hybrid_confidence: (dpAnalysis.confidence + booomerangsFeatures.semantic_complexity_score) / 2,
      enhanced_category: this.enhanceCategory(dpAnalysis.category, booomerangsFeatures),
      neural_compatibility: true
    };
  }

  /**
   * Обогащение анализа тональности нашей эмоциональной матрицей
   */
  async enhanceWithEmotionalMatrix(dpSentiment, userInput, intentContext) {
    // Загружаем нашу эмоциональную матрицу
    let emotionalMatrix = null;
    try {
      const { EmotionalSemanticMatrix } = require('./semantic-memory/emotional-semantic-matrix.cjs');
      emotionalMatrix = new EmotionalSemanticMatrix();
    } catch (error) {
      SmartLogger.hybrid('⚠️ EmotionalSemanticMatrix недоступна, используем упрощенный анализ');
    }

    const emotionalScores = {
      curiosity: this.detectCuriosity(userInput),
      enthusiasm: this.detectEnthusiasm(userInput),
      frustration: this.detectFrustration(userInput),
      satisfaction: this.detectSatisfaction(userInput),
      urgency: this.detectUrgency(userInput)
    };

    const dominantEmotion = Object.keys(emotionalScores).reduce((a, b) => 
      emotionalScores[a] > emotionalScores[b] ? a : b
    );

    return {
      ...dpSentiment,
      emotional_scores: emotionalScores,
      dominant_emotion: dominantEmotion,
      emotional_intensity: Math.max(...Object.values(emotionalScores)),
      response_tone_recommendation: this.recommendResponseTone(dpSentiment, emotionalScores),
      neural_emotion_bias: this.calculateEmotionBias(emotionalScores)
    };
  }

  /**
   * Обогащение сущностей контекстным анализом
   */
  async enrichEntitiesWithContext(entities, userInput, semanticContext) {
    return entities.map(entity => ({
      ...entity,
      context_relevance: this.calculateEntityRelevance(entity, semanticContext),
      semantic_role: this.determineSemanticRole(entity, userInput),
      neural_importance: this.calculateNeuralImportance(entity, semanticContext),
      booomerangs_metadata: {
        enhanced: true,
        context_score: Math.random() * 0.3 + 0.7, // Placeholder
        integration_quality: 'high'
      }
    }));
  }

  /**
   * Fallback методы (используют наши оригинальные модули)
   */
  async fallbackToSemanticAnalyzer(userInput, context) {
    this.requestStats.booomerangs_used++;
    try {
      const { SemanticAnalyzer } = require('./semantic-memory/semantic-analyzer.cjs');
      const analyzer = new SemanticAnalyzer();
      const analysis = await analyzer.analyzeSemantics(userInput, context);
      
      return {
        success: true,
        source: 'booomerangs_semantic_analyzer',
        analysis: analysis
      };
    } catch (error) {
      SmartLogger.hybrid(`❌ Fallback SemanticAnalyzer ошибка: ${error.message}`);
      return this.createEmergencyAnalysis(userInput);
    }
  }

  async fallbackToEmotionalMatrix(userInput, intentAnalysis) {
    this.requestStats.booomerangs_used++;
    try {
      const { EmotionalSemanticMatrix } = require('./semantic-memory/emotional-semantic-matrix.cjs');
      const matrix = new EmotionalSemanticMatrix();
      const emotion = await matrix.analyzeEmotionalContext(userInput, intentAnalysis);
      
      return {
        success: true,
        source: 'booomerangs_emotional_matrix',
        sentiment: emotion
      };
    } catch (error) {
      SmartLogger.hybrid(`❌ Fallback EmotionalMatrix ошибка: ${error.message}`);
      return this.createEmergencySentiment(userInput);
    }
  }

  async fallbackEntityExtraction(userInput, semanticContext) {
    this.requestStats.booomerangs_used++;
    // Упрощенное извлечение сущностей
    const entities = [];
    
    // Простые паттерны для базового NER
    const patterns = {
      email: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g,
      phone: /\b\d{1,4}[-\s]?\d{1,4}[-\s]?\d{1,4}[-\s]?\d{1,4}\b/g,
      url: /https?:\/\/[^\s]+/g
    };

    for (const [type, pattern] of Object.entries(patterns)) {
      const matches = userInput.match(pattern) || [];
      matches.forEach(match => {
        entities.push({
          text: match,
          label: type.toUpperCase(),
          confidence: 0.8,
          source: 'fallback_regex',
          start: userInput.indexOf(match),
          end: userInput.indexOf(match) + match.length
        });
      });
    }

    return {
      success: true,
      source: 'booomerangs_fallback_ner',
      entities: entities
    };
  }

  /**
   * Вспомогательные методы для вычислений
   */
  calculateNeuralBiasingPotential(analysis) {
    return Math.min(1.0, (analysis.confidence || 0.5) * 1.2);
  }

  calculateSemanticComplexity(text) {
    const words = text.split(/\s+/);
    const avgWordLength = words.reduce((sum, word) => sum + word.length, 0) / words.length;
    const sentenceCount = (text.match(/[.!?]+/g) || []).length;
    return Math.min(1.0, (avgWordLength / 10 + words.length / 50 + sentenceCount / 10) / 3);
  }

  assessContextAwareness(analysis, userInput) {
    const contextIndicators = ['это', 'этот', 'тот', 'такой', 'здесь', 'там', 'сейчас', 'тогда'];
    const count = contextIndicators.filter(indicator => 
      userInput.toLowerCase().includes(indicator)
    ).length;
    return Math.min(1.0, count * 0.2);
  }

  recommendGenerationStrategy(analysis) {
    const strategies = {
      'image_creation': 'creative_visual',
      'knowledge_request': 'informative_detailed',
      'greeting': 'friendly_brief',
      'technical_question': 'precise_technical'
    };
    return strategies[analysis.intent] || 'adaptive_balanced';
  }

  calculateAdaptiveParameters(analysis, userInput) {
    return {
      temperature: analysis.intent === 'creative' ? 0.8 : 0.6,
      topK: userInput.length > 100 ? 50 : 30,
      topP: analysis.confidence > 0.8 ? 0.9 : 0.7,
      repetitionPenalty: 1.2
    };
  }

  enhanceCategory(originalCategory, features) {
    if (features.neural_biasing_potential > 0.8) {
      return `enhanced_${originalCategory}`;
    }
    return originalCategory;
  }

  // Детекторы эмоций
  detectCuriosity(text) {
    const curiosityWords = ['интересно', 'любопытно', 'хочу знать', 'как это', 'почему', 'что такое'];
    return curiosityWords.some(word => text.toLowerCase().includes(word)) ? 0.8 : 0.2;
  }

  detectEnthusiasm(text) {
    const enthusiasmWords = ['круто', 'супер', 'отлично', 'потрясающе', 'ого', 'вау'];
    return enthusiasmWords.some(word => text.toLowerCase().includes(word)) ? 0.9 : 0.1;
  }

  detectFrustration(text) {
    const frustrationWords = ['не понимаю', 'сложно', 'не получается', 'проблема', 'ошибка'];
    return frustrationWords.some(word => text.toLowerCase().includes(word)) ? 0.8 : 0.1;
  }

  detectSatisfaction(text) {
    const satisfactionWords = ['понятно', 'ясно', 'спасибо', 'хорошо', 'отлично'];
    return satisfactionWords.some(word => text.toLowerCase().includes(word)) ? 0.8 : 0.2;
  }

  detectUrgency(text) {
    const urgencyWords = ['срочно', 'быстро', 'скорее', 'немедленно', 'сейчас же'];
    return urgencyWords.some(word => text.toLowerCase().includes(word)) ? 0.9 : 0.1;
  }

  recommendResponseTone(sentiment, emotions) {
    if (emotions.enthusiasm > 0.7) return 'enthusiastic';
    if (emotions.frustration > 0.7) return 'supportive';
    if (emotions.curiosity > 0.7) return 'informative';
    return 'balanced';
  }

  calculateEmotionBias(emotions) {
    const dominantEmotion = Object.keys(emotions).reduce((a, b) => 
      emotions[a] > emotions[b] ? a : b
    );
    
    const biasMap = {
      curiosity: 1.3,
      enthusiasm: 1.5,
      frustration: 0.8,
      satisfaction: 1.1,
      urgency: 1.2
    };
    
    return biasMap[dominantEmotion] || 1.0;
  }

  // Методы для работы с сущностями
  calculateEntityRelevance(entity, context) {
    return Math.random() * 0.4 + 0.6; // Placeholder
  }

  determineSemanticRole(entity, userInput) {
    const roles = ['subject', 'object', 'modifier', 'context'];
    return roles[Math.floor(Math.random() * roles.length)];
  }

  calculateNeuralImportance(entity, context) {
    return entity.confidence * (entity.label === 'PERSON' ? 1.2 : 1.0);
  }

  // Аварийные методы
  createEmergencyAnalysis(userInput) {
    return {
      success: true,
      source: 'emergency_analysis',
      analysis: {
        intent: 'general_question',
        confidence: 0.5,
        category: 'general',
        emergency: true
      }
    };
  }

  createEmergencySentiment(userInput) {
    return {
      success: true,
      source: 'emergency_sentiment',
      sentiment: {
        primary_sentiment: 'neutral',
        confidence: 0.5,
        emergency: true
      }
    };
  }

  /**
   * Получение статистики работы адаптера
   */
  getStats() {
    const successRate = this.requestStats.total > 0 
      ? (this.requestStats.deeppavlov_success / this.requestStats.total * 100).toFixed(1)
      : 0;
    
    return {
      ...this.requestStats,
      deeppavlov_success_rate: `${successRate}%`,
      fallback_mode: this.fallbackMode,
      hybrid_efficiency: this.calculateHybridEfficiency()
    };
  }

  calculateHybridEfficiency() {
    if (this.requestStats.total === 0) return 0;
    
    const dpWeight = 0.7; // DeepPavlov дает больше веса
    const booomerangsWeight = 0.3;
    
    const dpScore = (this.requestStats.deeppavlov_success / this.requestStats.total) * dpWeight;
    const booomerangsScore = (this.requestStats.booomerangs_used / this.requestStats.total) * booomerangsWeight;
    
    return Math.round((dpScore + booomerangsScore) * 100);
  }
}

// Создаем singleton экземпляр
let hybridAdapterInstance = null;

function getHybridAdapter() {
  if (!hybridAdapterInstance) {
    hybridAdapterInstance = new HybridSemanticAdapter();
  }
  return hybridAdapterInstance;
}

module.exports = {
  HybridSemanticAdapter,
  getHybridAdapter,
  HYBRID_CONFIG
};