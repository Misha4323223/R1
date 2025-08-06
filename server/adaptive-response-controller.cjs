/**
 * ADAPTIVE RESPONSE CONTROLLER - Универсальная система адаптивных ответов
 * Анализирует тип запроса и определяет оптимальную стратегию генерации
 * Без заглушек, фолбэков и шаблонов - только реальная логика
 */

class AdaptiveResponseController {
  constructor() {
    this.initializeAnalysisPatterns();
  }

  initializeAnalysisPatterns() {
    // Паттерны для определения типа запроса
    this.requestPatterns = {
      simple_greeting: {
        patterns: ['привет', 'здравствуй', 'добрый день', 'как дела', 'что делаешь'],
        complexity: 'minimal',
        targetTokens: { min: 2, optimal: 4, max: 6 }, // КРИТИЧЕСКИ УМЕНЬШЕНО для скорости
        temperature: 0.3,
        strategy: 'conversational'
      },

      technical_question: {
        patterns: [
          'как работает', 'объясни', 'что такое', 'расскажи о', 'принцип работы',
          'алгоритм', 'функция', 'метод', 'технология', 'программирование',
          'нейросеть', 'машинное обучение', 'искусственный интеллект',
          'база данных', 'сервер', 'архитектура', 'протокол'
        ],
        complexity: 'high',
        targetTokens: { min: 15, optimal: 25, max: 40 }, // КРИТИЧЕСКИ УМЕНЬШЕНО для скорости
        temperature: 0.4,
        strategy: 'technical_explanation'
      },

      creative_request: {
        patterns: [
          'создай', 'придумай', 'напиши стихотворение', 'сочини', 'нарисуй',
          'история', 'рассказ', 'сказка', 'поэма', 'сценарий', 'диалог'
        ],
        complexity: 'creative',
        targetTokens: { min: 60, optimal: 120, max: 200 },
        temperature: 0.8,
        strategy: 'creative_generation'
      },

      problem_solving: {
        patterns: [
          'как решить', 'помоги', 'проблема', 'ошибка', 'не работает',
          'исправить', 'отладить', 'починить', 'найти баг', 'код не компилируется'
        ],
        complexity: 'analytical',
        targetTokens: { min: 40, optimal: 80, max: 120 },
        temperature: 0.2,
        strategy: 'problem_analysis'
      },

      educational_query: {
        patterns: [
          'учиться', 'изучить', 'курс', 'tutorial', 'гайд', 'руководство',
          'пошагово', 'с нуля', 'для начинающих', 'основы', 'введение'
        ],
        complexity: 'educational',
        targetTokens: { min: 70, optimal: 130, max: 180 },
        temperature: 0.3,
        strategy: 'step_by_step'
      },

      factual_question: {
        patterns: [
          'когда', 'где', 'кто', 'сколько', 'какой', 'факт', 'данные',
          'статистика', 'информация', 'год', 'дата', 'место', 'количество'
        ],
        complexity: 'factual',
        targetTokens: { min: 5, optimal: 10, max: 15 }, // КРИТИЧЕСКИ УМЕНЬШЕНО для скорости
        temperature: 0.1,
        strategy: 'factual_response'
      }
    };
  }

  /**
   * Анализирует входной текст и определяет тип запроса
   */
  analyzeRequest(input, semanticContext = {}) {
    return this.analyzeRequestType(input, semanticContext);
  }

  analyzeRequestType(input, semanticContext = {}) {
    const inputLower = input.toLowerCase();
    const inputLength = input.length;

    console.log(`🎯 [ADAPTIVE] Анализируем запрос: "${input.substring(0, 50)}..." (${inputLength} символов)`);
    console.log(`🚫 [NO-FILTER] Фильтрация контента отключена - обрабатываем текст как есть`);

    // Счетчики совпадений для каждого типа
    let matchScores = {};

    for (const [type, config] of Object.entries(this.requestPatterns)) {
      let score = 0;
      let matchedPatterns = [];

      for (const pattern of config.patterns) {
        if (inputLower.includes(pattern)) {
          score += this.calculatePatternWeight(pattern, inputLower);
          matchedPatterns.push(pattern);
        }
      }

      if (score > 0) {
        matchScores[type] = {
          score,
          config,
          matchedPatterns
        };
      }
    }

    // Находим тип с максимальным счетом
    let bestMatch = null;
    let maxScore = 0;

    for (const [type, data] of Object.entries(matchScores)) {
      if (data.score > maxScore) {
        maxScore = data.score;
        bestMatch = { type, ...data };
      }
    }

    // Если ничего не найдено, используем эвристики БЕЗ подмены текста
    if (!bestMatch) {
      bestMatch = this.applyHeuristics(input, inputLength);
    }

    console.log(`🎯 [ADAPTIVE] Определен тип: ${bestMatch.type}, совпадения: [${bestMatch.matchedPatterns?.join(', ') || 'эвристика'}]`);
    console.log(`✅ [NO-SUBSTITUTION] Исходный текст сохранен без изменений: "${input}"`);

    return bestMatch;
  }

  /**
   * Вычисляет вес паттерна в тексте
   */
  calculatePatternWeight(pattern, inputText) {
    const patternLength = pattern.length;
    const inputLength = inputText.length;

    // Базовый вес
    let weight = 1;

    // Длинные паттерны весят больше
    if (patternLength > 10) weight *= 1.5;
    if (patternLength > 15) weight *= 2;

    // Паттерны в начале текста весят больше
    if (inputText.indexOf(pattern) < inputLength * 0.3) {
      weight *= 1.3;
    }

    // Точные совпадения весят больше частичных
    const exactMatch = inputText.split(' ').includes(pattern);
    if (exactMatch) weight *= 1.2;

    return weight;
  }

  /**
   * Применяет эвристические правила когда паттерны не сработали
   */
  applyHeuristics(input, inputLength) {
    console.log(`🔍 [ADAPTIVE] Применяем эвристики для: "${input.substring(0, 30)}..." БЕЗ подмены контента`);

    // Очень короткие запросы = простые ответы
    if (inputLength < 20) {
      return {
        type: 'simple_greeting',
        config: this.requestPatterns.simple_greeting,
        matchedPatterns: ['короткий запрос']
      };
    }

    // Вопросительные слова = фактуальные запросы
    const questionWords = ['как', 'что', 'где', 'когда', 'почему', 'зачем', 'кто', 'какой'];
    for (const word of questionWords) {
      if (input.toLowerCase().includes(word)) {
        return {
          type: 'factual_question',
          config: this.requestPatterns.factual_question,
          matchedPatterns: [word]
        };
      }
    }

    // Длинные запросы = технические объяснения
    if (inputLength > 100) {
      return {
        type: 'technical_question',
        config: this.requestPatterns.technical_question,
        matchedPatterns: ['длинный запрос']
      };
    }

    // По умолчанию - средней сложности
    return {
      type: 'factual_question',
      config: this.requestPatterns.factual_question,
      matchedPatterns: ['default heuristic']
    };
  }

  /**
   * Создает адаптивную конфигурацию генерации на основе анализа
   */
  createAdaptiveConfig(requestAnalysis, semanticContext = {}) {
    const { type, config } = requestAnalysis;

    console.log(`⚙️ [ADAPTIVE] Создаем конфигурацию для типа: ${type}`);

    // Базовая конфигурация из паттерна
    let adaptiveConfig = {
      requestType: type,
      strategy: config.strategy,
      targetTokens: config.targetTokens,
      samplingParams: {
        temperature: config.temperature,
        topK: this.calculateTopK(config.complexity),
        topP: this.calculateTopP(config.complexity),
        repetitionPenalty: this.calculateRepetitionPenalty(type)
      }
    };

    // Модификации на основе семантического контекста
    if (semanticContext.emotion === 'urgent') {
      adaptiveConfig.targetTokens.optimal *= 0.8; // Короче для срочных запросов
      adaptiveConfig.samplingParams.temperature *= 0.7; // Менее креативно
    }

    if (semanticContext.complexity === 'high') {
      adaptiveConfig.targetTokens.max *= 1.2; // Больше места для сложных тем
    }

    // Корректировка для русского языка
    adaptiveConfig.languageOptimizations = {
      enforceRussian: true,
      boostRussianTokens: 1.3,
      penalizeMixedLanguage: 2.0
    };

    console.log(`⚙️ [ADAPTIVE] Конфигурация: tokens=${adaptiveConfig.targetTokens.optimal}, temp=${adaptiveConfig.samplingParams.temperature}`);

    return adaptiveConfig;
  }

  /**
   * Вычисляет оптимальный TopK на основе сложности
   */
  calculateTopK(complexity) {
    const topKMap = {
      minimal: 15,      // Очень ограниченный выбор для простых ответов
      factual: 25,      // Средний выбор для фактов
      analytical: 40,   // Больше вариантов для анализа
      educational: 35,  // Умеренный выбор для обучения
      high: 50,         // Широкий выбор для технических тем
      creative: 80      // Максимальная креативность
    };

    return topKMap[complexity] || 30;
  }

  /**
   * Вычисляет оптимальный TopP на основе сложности
   */
  calculateTopP(complexity) {
    const topPMap = {
      minimal: 0.7,     // Консервативный выбор
      factual: 0.8,     // Умеренный выбор
      analytical: 0.85, // Чуть больше вариации
      educational: 0.9, // Хорошая вариация для объяснений
      high: 0.92,       // Высокая вариация для сложных тем
      creative: 0.95    // Максимальная вариация
    };

    return topPMap[complexity] || 0.85;
  }

  /**
   * Вычисляет репетиционный штраф на основе типа запроса
   */
  calculateRepetitionPenalty(requestType) {
    const penaltyMap = {
      simple_greeting: 1.1,      // Минимальный штраф
      factual_question: 1.3,     // Средний штраф
      technical_question: 1.4,   // Высокий штраф для избежания повторов
      creative_request: 1.2,     // Умеренный для творчества
      problem_solving: 1.5,      // Максимальный для решения проблем
      educational_query: 1.3     // Средний для обучения
    };

    return penaltyMap[requestType] || 1.3;
  }

  /**
   * Проверяет качество сгенерированного ответа относительно запроса
   */
  validateResponseQuality(generatedResponse, requestAnalysis, targetConfig) {
    const responseLength = generatedResponse.length;
    const tokenEstimate = Math.ceil(responseLength / 4); // Примерная оценка токенов

    const { targetTokens } = targetConfig;

    console.log(`✅ [ADAPTIVE] Валидация: ${tokenEstimate} токенов (цель: ${targetTokens.optimal})`);

    // Проверка длины
    const lengthScore = this.calculateLengthScore(tokenEstimate, targetTokens);

    // Проверка соответствия стратегии
    const strategyScore = this.calculateStrategyScore(generatedResponse, targetConfig.strategy);

    // Общая оценка качества
    const overallScore = (lengthScore * 0.4) + (strategyScore * 0.6);

    const validation = {
      lengthScore,
      strategyScore,
      overallScore,
      estimatedTokens: tokenEstimate,
      isAcceptable: overallScore >= 0.7,
      recommendations: this.generateRecommendations(overallScore, lengthScore, strategyScore)
    };

    console.log(`✅ [ADAPTIVE] Качество: ${Math.round(overallScore * 100)}% (длина: ${Math.round(lengthScore * 100)}%, стратегия: ${Math.round(strategyScore * 100)}%)`);

    return validation;
  }

  calculateLengthScore(actualTokens, targetTokens) {
    const { min, optimal, max } = targetTokens;

    if (actualTokens < min) {
      return Math.max(0, 1 - (min - actualTokens) / min);
    } else if (actualTokens > max) {
      return Math.max(0, 1 - (actualTokens - max) / max);
    } else {
      // В допустимом диапазоне
      const deviation = Math.abs(actualTokens - optimal) / optimal;
      return Math.max(0.7, 1 - deviation);
    }
  }

  calculateStrategyScore(response, strategy) {
    const responseLower = response.toLowerCase();

    const strategyPatterns = {
      conversational: ['как', 'дела', 'хорошо', 'спасибо', 'рад'],
      technical_explanation: ['работает', 'система', 'процесс', 'алгоритм', 'функция'],
      creative_generation: ['представь', 'создать', 'интересный', 'красивый', 'уникальный'],
      problem_analysis: ['проблема', 'решение', 'проверить', 'исправить', 'причина'],
      step_by_step: ['сначала', 'затем', 'далее', 'шаг', 'этап'],
      factual_response: ['это', 'является', 'составляет', 'происходит', 'находится']
    };

    const patterns = strategyPatterns[strategy] || [];
    let matchCount = 0;

    for (const pattern of patterns) {
      if (responseLower.includes(pattern)) {
        matchCount++;
      }
    }

    return Math.min(1.0, matchCount / Math.max(1, patterns.length * 0.3));
  }

  generateRecommendations(overallScore, lengthScore, strategyScore) {
    const recommendations = [];

    if (lengthScore < 0.6) {
      recommendations.push('Скорректировать длину ответа');
    }

    if (strategyScore < 0.5) {
      recommendations.push('Улучшить соответствие стратегии генерации');
    }

    if (overallScore < 0.7) {
      recommendations.push('Требуется регенерация с улучшенными параметрами');
    }

    return recommendations;
  }
}

// Синглтон для глобального использования
let adaptiveControllerInstance = null;

function getAdaptiveController() {
  if (!adaptiveControllerInstance) {
    adaptiveControllerInstance = new AdaptiveResponseController();
  }
  return adaptiveControllerInstance;
}

module.exports = {
  AdaptiveResponseController,
  getAdaptiveController
};
