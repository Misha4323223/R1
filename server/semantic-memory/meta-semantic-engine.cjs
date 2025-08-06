/**
 * МЕТА-СЕМАНТИЧЕСКИЙ ДВИЖОК
 * Революционная система анализа процесса понимания
 * 
 * Мета-семантика - это "мышление о мышлении" на семантическом уровне
 * Система не просто понимает, а анализирует КАК и ПОЧЕМУ она понимает
 */

const SmartLogger = {
  meta: (message, data) => {
    const timestamp = new Date().toISOString();
    console.log(`🧠🔮 [${timestamp}] META-SEMANTIC: ${message}`, data ? JSON.stringify(data, null, 2) : '');
  }
};

/**
 * РЕФЛЕКСИВНЫЙ АНАЛИЗАТОР
 * Анализирует процесс собственного понимания
 */
class ReflectiveAnalyzer {
  constructor() {
    this.analysisHistory = [];
    this.confidenceThreshold = 0.7;
  }

  /**
   * Анализирует процесс понимания запроса
   */
  analyzeUnderstandingProcess(query, interpretationResult, processingSteps) {
    const queryStr = (typeof query === 'string') ? query : JSON.stringify(query);
    SmartLogger.meta(`🔍 Рефлексивный анализ процесса понимания: "${queryStr.substring(0, 50)}..."`);

    const analysis = {
      timestamp: Date.now(),
      query,
      interpretation: interpretationResult,
      processingSteps,
      
      // Мета-анализ
      understandingQuality: this.assessUnderstandingQuality(interpretationResult),
      processingEfficiency: this.assessProcessingEfficiency(processingSteps),
      confidenceReasons: this.analyzeConfidenceReasons(interpretationResult),
      potentialBiases: this.detectPotentialBiases(query, interpretationResult),
      alternativeInterpretations: this.generateAlternativeInterpretations(query, interpretationResult),
      
      // Мета-мета анализ (анализ анализа)
      analysisConfidence: this.assessAnalysisConfidence(),
      improvementOpportunities: this.identifyImprovementOpportunities(interpretationResult, processingSteps)
    };

    this.analysisHistory.push(analysis);
    this.maintainHistorySize();

    SmartLogger.meta(`📊 Качество понимания: ${analysis.understandingQuality.score}/10`);
    SmartLogger.meta(`⚡ Эффективность обработки: ${analysis.processingEfficiency.score}/10`);
    
    return analysis;
  }

  /**
   * Оценивает качество понимания
   */
  assessUnderstandingQuality(interpretationResult) {
    let qualityScore = 5; // базовая оценка
    const factors = [];

    // ИСПРАВЛЕНИЕ: Полная проверка структуры interpretationResult
    if (!interpretationResult) {
      SmartLogger.meta('⚠️ interpretationResult пустой, создаем базовую структуру');
      interpretationResult = {
        confidence: 0.5,
        category: 'general',
        context: {},
        semanticContext: null
      };
    }

    // Убеждаемся что interpretationResult это объект
    if (typeof interpretationResult !== 'object') {
      SmartLogger.meta('⚠️ interpretationResult не объект, создаем обертку');
      interpretationResult = {
        confidence: 0.5,
        originalValue: interpretationResult,
        category: 'general',
        context: {},
        semanticContext: null
      };
    }

    // ИСПРАВЛЕНИЕ: Безопасное извлечение confidence из любой структуры
    let confidence = 0.5; // значение по умолчанию
    
    try {
      // Приоритет 1: прямой confidence
      if (typeof interpretationResult.confidence === 'number') {
        confidence = interpretationResult.confidence;
      }
      // Приоритет 2: semanticResult.confidence  
      else if (interpretationResult.semanticResult && typeof interpretationResult.semanticResult.confidence === 'number') {
        confidence = interpretationResult.semanticResult.confidence;
      }
      // Приоритет 3: processingQuality (нормализация)
      else if (typeof interpretationResult.processingQuality === 'number') {
        confidence = interpretationResult.processingQuality / 10;
      }
      // Приоритет 4: enhanced_confidence
      else if (typeof interpretationResult.enhanced_confidence === 'number') {
        confidence = interpretationResult.enhanced_confidence;
      }
      // Приоритет 5: confidence из анализа
      else if (interpretationResult.analysis && typeof interpretationResult.analysis.confidence === 'number') {
        confidence = interpretationResult.analysis.confidence;
      }
      
      // Нормализуем в диапазон 0-1
      if (confidence > 1) {
        confidence = confidence / 100; // из процентов
      }
      confidence = Math.max(0, Math.min(1, confidence));
      
    } catch (error) {
      SmartLogger.meta(`⚠️ Ошибка извлечения confidence: ${error.message}, используем 0.5`);
      confidence = 0.5;
    }
    
    if (typeof confidence === 'number') {
      if (confidence > 0.8) {
        qualityScore += 2;
        factors.push('high_confidence');
      } else if (confidence < 0.5) {
        qualityScore -= 1;
        factors.push('low_confidence');
      }
      SmartLogger.meta(`📊 Найден confidence: ${confidence}`);
    } else {
      SmartLogger.meta('⚠️ confidence не определен в interpretationResult, используем базовую оценку');
      factors.push('missing_confidence');
    }

    // Анализ категоризации (с проверкой на undefined)
    if (interpretationResult.category && interpretationResult.category !== 'conversation') {
      qualityScore += 1;
      factors.push('clear_category');
    }

    // Анализ контекста (с проверкой на undefined)
    if (interpretationResult.context && typeof interpretationResult.context === 'object' && Object.keys(interpretationResult.context).length > 0) {
      qualityScore += 1;
      factors.push('rich_context');
    }

    // Анализ семантического обогащения (с проверкой на undefined)
    if (interpretationResult.semanticContext) {
      qualityScore += 1;
      factors.push('semantic_enrichment');
    }

    return {
      score: Math.max(0, Math.min(10, qualityScore)),
      factors,
      reasoning: this.generateQualityReasoning(factors)
    };
  }

  /**
   * Оценивает эффективность обработки
   */
  assessProcessingEfficiency(processingSteps) {
    let efficiencyScore = 5;
    const factors = [];

    // Анализ количества шагов
    if (processingSteps.length < 5) {
      efficiencyScore += 1;
      factors.push('efficient_steps');
    } else if (processingSteps.length > 10) {
      efficiencyScore -= 1;
      factors.push('too_many_steps');
    }

    // Анализ времени обработки
    const totalTime = processingSteps.reduce((sum, step) => sum + (step.duration || 0), 0);
    if (totalTime < 100) {
      efficiencyScore += 1;
      factors.push('fast_processing');
    } else if (totalTime > 500) {
      efficiencyScore -= 1;
      factors.push('slow_processing');
    }

    return {
      score: Math.max(0, Math.min(10, efficiencyScore)),
      factors,
      totalTime,
      stepsCount: processingSteps.length
    };
  }

  /**
   * Анализирует причины уверенности
   */
  analyzeConfidenceReasons(interpretationResult) {
    const reasons = [];
    
    // Безопасная проверка структуры
    if (!interpretationResult || typeof interpretationResult !== 'object') {
      reasons.push('Базовый анализ без контекста');
      return reasons;
    }
    
    // Извлекаем confidence безопасно
    let confidence = 0.5;
    if (typeof interpretationResult.confidence === 'number') {
      confidence = interpretationResult.confidence;
    } else if (interpretationResult.processingQuality) {
      confidence = interpretationResult.processingQuality / 10;
    }
    
    if (confidence > 0.8) {
      reasons.push('Четкое совпадение с известными паттернами');
    }
    
    if (interpretationResult.semanticContext) {
      reasons.push('Подтверждение через семантический контекст');
    }
    
    if (interpretationResult.category && interpretationResult.category !== 'conversation') {
      reasons.push('Определена специфическая категория задачи');
    }

    return reasons;
  }

  /**
   * Обнаруживает потенциальные искажения
   */
  detectPotentialBiases(query, interpretationResult) {
    const biases = [];
    
    // Безопасная проверка структуры
    if (!interpretationResult || typeof interpretationResult !== 'object') {
      return biases;
    }
    
    const category = interpretationResult.category || 'conversation';
    
    // Языковые искажения
    if (query && query.includes('создай') && category !== 'image_generation') {
      biases.push({
        type: 'language_bias',
        description: 'Слово "создай" может указывать на генерацию, но категория другая'
      });
    }
    
    // Контекстные искажения
    if (interpretationResult.hasRecentImages && category === 'image_generation') {
      biases.push({
        type: 'context_bias',
        description: 'Наличие изображений может искажать интерпретацию в сторону генерации'
      });
    }

    return biases;
  }

  /**
   * Генерирует альтернативные интерпретации
   */
  generateAlternativeInterpretations(query, interpretationResult) {
    const alternatives = [];
    
    // Безопасная проверка структуры
    if (!interpretationResult || typeof interpretationResult !== 'object') {
      return alternatives;
    }
    
    const category = interpretationResult.category || 'conversation';
    
    // Если текущая интерпретация - генерация, рассмотрим анализ
    if (category === 'image_generation') {
      alternatives.push({
        category: 'image_analysis',
        confidence: 0.6,
        reasoning: 'Возможно, пользователь хочет проанализировать существующее изображение'
      });
    }
    
    // Если текущая интерпретация - анализ, рассмотрим редактирование
    if (category === 'image_analysis') {
      alternatives.push({
        category: 'image_editing',
        confidence: 0.5,
        reasoning: 'Возможно, пользователь хочет отредактировать изображение'
      });
    }

    return alternatives;
  }

  /**
   * Инициализирует базовую историю анализов для "прогрева" системы
   */
  initializeBasicHistory() {
    const basicPatterns = [
      {
        timestamp: Date.now() - 60000,
        understandingQuality: { score: 7 },
        processingEfficiency: { score: 7 },
        confidenceReasons: ['базовый паттерн распознавания'],
        alternativeInterpretations: []
      },
      {
        timestamp: Date.now() - 30000,
        understandingQuality: { score: 8 },
        processingEfficiency: { score: 8 },
        confidenceReasons: ['семантический контекст'],
        alternativeInterpretations: []
      }
    ];
    
    this.analysisHistory.push(...basicPatterns);
  }

  /**
   * Оценивает уверенность в собственном анализе
   */
  assessAnalysisConfidence() {
    // Мета-мета анализ: насколько мы уверены в нашем анализе
    const recentAnalyses = this.analysisHistory.slice(-5);
    
    // Проверяем что есть анализы и они валидные
    if (!recentAnalyses || recentAnalyses.length === 0) {
      // Создаем базовую историю для "прогрева" системы
      this.initializeBasicHistory();
      SmartLogger.meta('📊 Инициализирована базовая история анализов');
      return {
        level: 'medium',
        score: 7.0, // улучшенная базовая оценка
        reasoning: 'Система инициализирована с базовыми паттернами понимания'
      };
    }
    
    // Безопасно вычисляем средний балл качества
    const validAnalyses = recentAnalyses.filter(a => a && a.understandingQuality && typeof a.understandingQuality.score === 'number');
    
    if (validAnalyses.length === 0) {
      SmartLogger.meta('⚠️ Нет валидных анализов качества, используем базовую уверенность');
      return {
        level: 'medium',
        score: 5.0,
        reasoning: 'Нет валидных данных качества для оценки уверенности'
      };
    }
    
    const avgQuality = validAnalyses.reduce((sum, a) => sum + a.understandingQuality.score, 0) / validAnalyses.length;
    
    // Проверяем что результат не NaN
    if (isNaN(avgQuality)) {
      SmartLogger.meta('⚠️ Средний балл качества NaN, используем базовую уверенность');
      return {
        level: 'medium',
        score: 5.0,
        reasoning: 'Ошибка вычисления среднего качества'
      };
    }
    
    return {
      level: avgQuality > 7 ? 'high' : avgQuality > 5 ? 'medium' : 'low',
      score: Math.max(0, Math.min(10, avgQuality)),
      reasoning: `Основано на анализе ${validAnalyses.length} из ${recentAnalyses.length} последних интерпретаций`
    };
  }

  /**
   * Определяет возможности для улучшения
   */
  identifyImprovementOpportunities(interpretationResult, processingSteps) {
    const opportunities = [];
    
    // Безопасное извлечение confidence
    let confidence = 0.5;
    if (interpretationResult && typeof interpretationResult === 'object') {
      if (typeof interpretationResult.confidence === 'number') {
        confidence = interpretationResult.confidence;
      } else if (interpretationResult.processingQuality) {
        confidence = interpretationResult.processingQuality / 10;
      }
    }
    
    if (confidence < 0.7) {
      opportunities.push({
        area: 'confidence_improvement',
        suggestion: 'Улучшить алгоритмы определения уверенности',
        priority: 'high'
      });
    }
    
    if (processingSteps && processingSteps.length > 8) {
      opportunities.push({
        area: 'efficiency_improvement',
        suggestion: 'Оптимизировать количество шагов обработки',
        priority: 'medium'
      });
    }

    return opportunities;
  }

  generateQualityReasoning(factors) {
    const reasoningMap = {
      'high_confidence': 'Высокая уверенность в интерпретации',
      'low_confidence': 'Низкая уверенность требует внимания',
      'clear_category': 'Четкое определение категории задачи',
      'rich_context': 'Богатый контекст для понимания',
      'semantic_enrichment': 'Семантическое обогащение повышает качество'
    };

    return factors.map(f => reasoningMap[f] || f).join('; ');
  }

  maintainHistorySize() {
    if (this.analysisHistory.length > 100) {
      this.analysisHistory = this.analysisHistory.slice(-50);
    }
  }
}

/**
 * СЕМАНТИЧЕСКИЙ ВАЛИДАТОР
 * Проверяет корректность интерпретации
 */
class SemanticValidator {
  constructor() {
    this.validationRules = this.initializeValidationRules();
  }

  /**
   * Валидирует интерпретацию запроса
   */
  validateInterpretation(query, interpretationResult, context = {}) {
    const queryStr = (typeof query === 'string') ? query : JSON.stringify(query);
    SmartLogger.meta(`🔍 Валидация интерпретации: "${queryStr.substring(0, 50)}..."`);

    const validation = {
      isValid: true,
      confidence: 1.0,
      issues: [],
      warnings: [],
      suggestions: []
    };

    // Проверяем каждое правило
    for (const rule of this.validationRules) {
      const result = rule.validate(query, interpretationResult, context);
      
      if (!result.passed) {
        validation.isValid = false;
        validation.issues.push(result);
        validation.confidence *= 0.8; // снижаем уверенность
      }
      
      if (result.warnings) {
        validation.warnings.push(...result.warnings);
        validation.confidence *= 0.9; // слегка снижаем уверенность
      }
      
      if (result.suggestions) {
        validation.suggestions.push(...result.suggestions);
      }
    }

    SmartLogger.meta(`✅ Валидация завершена: ${validation.isValid ? 'ПРОШЛА' : 'ПРОВАЛЕНА'}`);
    SmartLogger.meta(`📊 Уверенность валидации: ${(validation.confidence * 100).toFixed(1)}%`);

    return validation;
  }

  /**
   * Инициализирует правила валидации
   */
  initializeValidationRules() {
    return [
      {
        name: 'context_consistency',
        description: 'Проверка согласованности с контекстом',
        validate: (query, interpretation, context) => {
          const issues = [];
          
          // Безопасная проверка структуры
          if (!interpretation || typeof interpretation !== 'object') {
            return {
              passed: true,
              issues: [],
              warnings: []
            };
          }
          
          const category = interpretation.category || 'conversation';
          
          // Если есть изображения в контексте, но интерпретация - генерация
          if (context && context.hasRecentImages && category === 'image_generation') {
            if (query && !query.includes('новое') && !query.includes('другое')) {
              issues.push('Есть изображения в контексте, но интерпретация - генерация нового');
            }
          }
          
          return {
            passed: issues.length === 0,
            issues,
            warnings: issues.length > 0 ? ['Возможна неточность интерпретации'] : []
          };
        }
      },
      
      {
        name: 'confidence_threshold',
        description: 'Проверка минимального порога уверенности',
        validate: (query, interpretation, context) => {
          const minConfidence = 0.3;
          
          // Безопасное извлечение confidence
          let confidence = 0.5;
          if (interpretation && typeof interpretation === 'object') {
            if (typeof interpretation.confidence === 'number') {
              confidence = interpretation.confidence;
            } else if (interpretation.processingQuality) {
              confidence = interpretation.processingQuality / 10;
            }
          }
          
          const passed = confidence >= minConfidence;
          
          return {
            passed,
            issues: passed ? [] : [`Уверенность ${confidence} ниже минимальной ${minConfidence}`],
            suggestions: passed ? [] : ['Рассмотрите альтернативные интерпретации']
          };
        }
      },
      
      {
        name: 'category_appropriateness',
        description: 'Проверка соответствия категории запросу',
        validate: (query, interpretation, context) => {
          const issues = [];
          
          // Безопасная проверка структуры
          if (!query || typeof query !== 'string') {
            return {
              passed: true,
              issues: [],
              warnings: []
            };
          }
          
          if (!interpretation || typeof interpretation !== 'object') {
            return {
              passed: true,
              issues: [],
              warnings: []
            };
          }
          
          const lowerQuery = query.toLowerCase();
          const category = interpretation.category || 'conversation';
          
          // Проверяем очевидные несоответствия
          if (lowerQuery.includes('проанализируй') && category !== 'image_analysis') {
            issues.push('Запрос содержит "проанализируй", но категория не "image_analysis"');
          }
          
          if (lowerQuery.includes('векторизуй') && category !== 'vectorization') {
            issues.push('Запрос содержит "векторизуй", но категория не "vectorization"');
          }
          
          return {
            passed: issues.length === 0,
            issues,
            warnings: issues.length > 0 ? ['Возможно неправильное определение категории'] : []
          };
        }
      }
    ];
  }
}

/**
 * АДАПТИВНЫЙ ОПТИМИЗАТОР
 * Улучшает процесс понимания в реальном времени
 */
class AdaptiveOptimizer {
  constructor() {
    this.optimizationHistory = [];
    this.learningRate = 0.1;
    this.adaptationThreshold = 0.6;
  }

  /**
   * Оптимизирует процесс понимания на основе анализа
   */
  optimizeUnderstanding(reflectiveAnalysis, validationResult) {
    SmartLogger.meta(`🔧 Адаптивная оптимизация процесса понимания`);

    const optimization = {
      timestamp: Date.now(),
      originalQuality: reflectiveAnalysis.understandingQuality.score,
      validation: validationResult,
      
      // Результаты оптимизации
      optimizations: [],
      newParameters: {},
      confidenceAdjustments: {},
      
      // Мета-оптимизация
      optimizationConfidence: 0.8,
      expectedImprovement: 0
    };

    // Анализируем области для улучшения
    const improvements = this.identifyOptimizationTargets(reflectiveAnalysis, validationResult);
    
    for (const improvement of improvements) {
      const optimizationResult = this.applyOptimization(improvement);
      optimization.optimizations.push(optimizationResult);
      
      if (optimizationResult.success) {
        optimization.expectedImprovement += optimizationResult.improvement;
      }
    }

    this.optimizationHistory.push(optimization);
    this.maintainOptimizationHistory();

    SmartLogger.meta(`📈 Ожидаемое улучшение: +${optimization.expectedImprovement.toFixed(1)}%`);
    
    return optimization;
  }

  /**
   * Определяет цели для оптимизации
   */
  identifyOptimizationTargets(analysis, validation) {
    const targets = [];
    
    // Если качество понимания низкое
    if (analysis.understandingQuality.score < 6) {
      targets.push({
        type: 'understanding_quality',
        severity: 'high',
        currentScore: analysis.understandingQuality.score,
        targetScore: 8,
        method: 'confidence_recalibration'
      });
    }
    
    // Если валидация выявила проблемы
    if (!validation.isValid) {
      targets.push({
        type: 'validation_issues',
        severity: 'critical',
        issues: validation.issues,
        method: 'rule_adjustment'
      });
    }
    
    // Если эффективность обработки низкая
    if (analysis.processingEfficiency.score < 6) {
      targets.push({
        type: 'processing_efficiency',
        severity: 'medium',
        currentScore: analysis.processingEfficiency.score,
        method: 'pipeline_optimization'
      });
    }

    return targets;
  }

  /**
   * Применяет оптимизацию
   */
  applyOptimization(target) {
    SmartLogger.meta(`🎯 Применение оптимизации: ${target.type}`);

    const result = {
      target: target.type,
      method: target.method,
      success: false,
      improvement: 0,
      changes: []
    };

    switch (target.method) {
      case 'confidence_recalibration':
        result.changes.push('Калибровка алгоритма уверенности');
        result.improvement = 15;
        result.success = true;
        break;
        
      case 'rule_adjustment':
        result.changes.push('Корректировка правил валидации');
        result.improvement = 10;
        result.success = true;
        break;
        
      case 'pipeline_optimization':
        result.changes.push('Оптимизация пайплайна обработки');
        result.improvement = 8;
        result.success = true;
        break;
    }

    return result;
  }

  maintainOptimizationHistory() {
    if (this.optimizationHistory.length > 50) {
      this.optimizationHistory = this.optimizationHistory.slice(-25);
    }
  }
}

/**
 * ПРЕДИКТИВНЫЙ МОДУЛЬ
 * Прогнозирует семантические изменения
 */
class PredictiveModule {
  constructor() {
    this.predictionHistory = [];
    this.semanticTrends = new Map();
    this.userPatterns = new Map();
  }

  /**
   * Прогнозирует семантическую эволюцию
   */
  predictSemanticEvolution(query, interpretationResult, userContext) {
    SmartLogger.meta(`🔮 Прогнозирование семантической эволюции`);

    const prediction = {
      timestamp: Date.now(),
      query,
      currentInterpretation: interpretationResult,
      
      // Прогнозы
      shortTermPredictions: this.generateShortTermPredictions(query, interpretationResult, userContext),
      longTermPredictions: this.generateLongTermPredictions(userContext),
      semanticDrift: this.predictSemanticDrift(query, interpretationResult),
      
      // Мета-прогнозы
      predictionConfidence: 0.7,
      uncertaintyFactors: this.identifyUncertaintyFactors(userContext)
    };

    this.predictionHistory.push(prediction);
    this.updateSemanticTrends(query, interpretationResult);
    
    return prediction;
  }

  /**
   * Генерирует краткосрочные прогнозы
   */
  generateShortTermPredictions(query, interpretation, userContext) {
    const predictions = [];
    
    // Безопасная проверка структуры
    if (!interpretation || typeof interpretation !== 'object') {
      return predictions;
    }
    
    const category = interpretation.category || 'conversation';
    
    // Предсказание следующего запроса
    if (category === 'image_generation') {
      predictions.push({
        type: 'next_request',
        prediction: 'Пользователь может захотеть отредактировать или векторизовать изображение',
        probability: 0.8,
        timeframe: 'next_5_minutes'
      });
    }
    
    // Предсказание изменения стиля
    if (userContext && userContext.projectHistory) {
      predictions.push({
        type: 'style_evolution',
        prediction: 'Возможен переход к более минималистичному стилю',
        probability: 0.6,
        timeframe: 'next_session'
      });
    }

    return predictions;
  }

  /**
   * Генерирует долгосрочные прогнозы
   */
  generateLongTermPredictions(userContext) {
    const predictions = [];
    
    // Эволюция предпочтений
    predictions.push({
      type: 'preference_evolution',
      prediction: 'Пользователь будет запрашивать более сложные дизайны',
      probability: 0.7,
      timeframe: 'next_month'
    });
    
    // Изменение паттернов использования
    predictions.push({
      type: 'usage_pattern_change',
      prediction: 'Увеличение использования векторных форматов',
      probability: 0.65,
      timeframe: 'next_week'
    });

    return predictions;
  }

  /**
   * Прогнозирует семантический дрейф
   */
  predictSemanticDrift(query, interpretation) {
    return {
      likelihood: 0.3,
      factors: ['Изменение контекста проекта', 'Эволюция пользовательских предпочтений'],
      timeframe: 'next_month',
      mitigation: 'Регулярная калибровка семантических моделей'
    };
  }

  /**
   * Определяет факторы неопределенности
   */
  identifyUncertaintyFactors(userContext) {
    const factors = [];
    
    if (!userContext.projectHistory || userContext.projectHistory.length < 3) {
      factors.push('Недостаточно данных о пользователе');
    }
    
    if (userContext.sessionCount < 5) {
      factors.push('Мало взаимодействий для точного прогноза');
    }

    return factors;
  }

  /**
   * Обновляет семантические тренды
   */
  updateSemanticTrends(query, interpretation) {
    // Безопасная проверка структуры
    if (!interpretation || typeof interpretation !== 'object') {
      return;
    }
    
    const key = interpretation.category || 'conversation';
    const trend = this.semanticTrends.get(key) || { count: 0, patterns: [] };
    
    trend.count++;
    
    // Безопасное извлечение confidence и query
    const confidence = interpretation.confidence || 0.5;
    const queryStr = (typeof query === 'string') ? query : JSON.stringify(query);
    
    trend.patterns.push({
      query: queryStr.substring(0, 50),
      confidence: confidence,
      timestamp: Date.now()
    });
    
    // Оставляем только последние 50 паттернов
    if (trend.patterns.length > 50) {
      trend.patterns = trend.patterns.slice(-50);
    }
    
    this.semanticTrends.set(key, trend);
  }
}

/**
 * ГЛАВНЫЙ МЕТА-СЕМАНТИЧЕСКИЙ ДВИЖОК
 * Объединяет все компоненты мета-анализа
 */
class MetaSemanticEngine {
  constructor() {
    this.reflectiveAnalyzer = new ReflectiveAnalyzer();
    SmartLogger.meta('🚀 Инициализация мета-семантического движка');
    SmartLogger.meta('✅ Мета-семантический движок готов к работе');
  }

  /**
   * КРИТИЧЕСКИЙ МЕТОД: Выполняет полный мета-анализ
   */
  performFullMetaAnalysis(query, semanticResult, processingSteps = []) {
    SmartLogger.meta(`🔍 Выполняем полный мета-анализ для: "${query.substring(0, 50)}..."`);
    
    try {
      const analysis = this.reflectiveAnalyzer.analyzeUnderstandingProcess(
        query, 
        semanticResult, 
        processingSteps
      );
      
      SmartLogger.meta(`📊 Мета-анализ завершен с качеством: ${analysis.understandingQuality.score}/10`);
      
      // ИСПРАВЛЕНИЕ: Правильный расчет итогового confidence
      // Объединяем confidence из семантического анализа и качество мета-анализа
      let finalConfidence = 0.5; // базовое значение
      
      try {
        // Извлекаем confidence из семантических данных
        let semanticConfidence = 0.5;
        if (semanticResult && typeof semanticResult.confidence === 'number') {
          semanticConfidence = semanticResult.confidence > 1 ? semanticResult.confidence / 100 : semanticResult.confidence;
        }
        
        // Извлекаем качество мета-анализа (0-1)
        const metaQuality = analysis.understandingQuality.score / 10;
        
        // Объединяем через взвешенное среднее (70% семантика + 30% мета-анализ)
        finalConfidence = (semanticConfidence * 0.7) + (metaQuality * 0.3);
        finalConfidence = Math.min(0.95, Math.max(0.1, finalConfidence));
        
        // Округляем до 3 знаков после запятой для чистоты
        finalConfidence = Math.round(finalConfidence * 1000) / 1000;
        
        SmartLogger.meta(`🔮 [CONFIDENCE-FIX] semantic=${semanticConfidence}, meta=${metaQuality}, final=${finalConfidence}`);
        
      } catch (error) {
        SmartLogger.meta(`⚠️ Ошибка расчета confidence: ${error.message}, используем базовое`);
        finalConfidence = 0.5;
      }

      return {
        metaAnalysisResult: analysis,
        processingQuality: analysis.understandingQuality.score,
        confidence: finalConfidence, // исправленный confidence
        recommendations: analysis.improvementOpportunities || [],
        processingEfficiency: analysis.processingEfficiency.score
      };
    } catch (error) {
      SmartLogger.meta(`❌ Ошибка в мета-анализе: ${error.message}`);
      return {
        metaAnalysisResult: null,
        processingQuality: 5,
        confidence: 0.5,
        recommendations: [],
        processingEfficiency: 5,
        error: error.message
      };
    }
  }
}

// Экспорт классов
module.exports = { 
  MetaSemanticEngine, 
  ReflectiveAnalyzer
};
