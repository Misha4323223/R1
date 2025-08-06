/**
 * ИНТЕЛЛЕКТУАЛЬНЫЙ ГЕНЕРАТОР ОТВЕТОВ
 * Создает осмысленные ответы на основе анализа запроса пользователя
 * и контекстуального выбора слов из BPE словаря
 */

class IntelligentResponseGenerator {
  constructor(bpeTokenizer) {
    this.bpeTokenizer = bpeTokenizer;
    this.vocabulary = bpeTokenizer.vocabulary;
    this.reverseVocabulary = bpeTokenizer.reverseVocabulary;
    
    // Готовые фразы для разных типов запросов
    this.responseTemplates = {
      greeting: [
        'Привет! Как дела?',
        'Здравствуй! Рад тебя видеть!',
        'Привет! Что нового?',
        'Добро пожаловать!',
        'Привет! Как настроение?'
      ],
      question: [
        'Хороший вопрос!',
        'Интересно спрашиваешь.',
        'Давай разберемся.',
        'Это важная тема.',
        'Отличный вопрос!'
      ],
      general: [
        'Понятно.',
        'Интересно.',
        'Хорошо.',
        'Ясно.',
        'Понимаю.'
      ]
    };
    
    // Ключевые слова для определения типа запроса
    this.patterns = {
      greeting: ['привет', 'здравствуй', 'добро', 'здравствуйте', 'приветствую'],
      question: ['как', 'что', 'где', 'когда', 'почему', 'зачем', 'какой', 'какая', 'какие', '?'],
      farewell: ['пока', 'до свидания', 'увидимся', 'прощай'],
      thanks: ['спасибо', 'благодарю', 'спс']
    };
  }

  /**
   * Главный метод - создает осмысленный ответ
   */
  generateIntelligentResponse(userInput, context = {}) {
    console.log('🧠 [INTELLIGENT-RESPONSE] Анализируем запрос:', userInput);
    
    // Анализируем тип запроса
    const requestType = this.analyzeRequestType(userInput);
    console.log('🎯 [INTELLIGENT-RESPONSE] Тип запроса:', requestType);
    
    // Получаем базовый ответ
    let response = this.getBaseResponse(requestType);
    
    // Расширяем ответ контекстуальными словами из словаря
    if (requestType !== 'greeting') {
      const contextWords = this.extractRelevantWords(userInput);
      if (contextWords.length > 0) {
        response += ' ' + this.buildContextualContinuation(contextWords, requestType);
      }
    }
    
    console.log('✅ [INTELLIGENT-RESPONSE] Сгенерирован ответ:', response.substring(0, 100) + '...');
    return response;
  }

  /**
   * Анализирует тип запроса пользователя
   */
  analyzeRequestType(input) {
    const lowerInput = input.toLowerCase();
    
    // Проверяем приветствия
    if (this.patterns.greeting.some(word => lowerInput.includes(word))) {
      return 'greeting';
    }
    
    // Проверяем вопросы
    if (this.patterns.question.some(word => lowerInput.includes(word)) || lowerInput.includes('?')) {
      return 'question';
    }
    
    // Проверяем прощания
    if (this.patterns.farewell.some(word => lowerInput.includes(word))) {
      return 'farewell';
    }
    
    // Проверяем благодарности
    if (this.patterns.thanks.some(word => lowerInput.includes(word))) {
      return 'thanks';
    }
    
    return 'general';
  }

  /**
   * Получает базовый ответ для типа запроса
   */
  getBaseResponse(requestType) {
    const templates = this.responseTemplates[requestType] || this.responseTemplates.general;
    return templates[Math.floor(Math.random() * templates.length)];
  }

  /**
   * Извлекает релевантные слова из пользовательского ввода
   */
  extractRelevantWords(userInput) {
    const words = userInput.toLowerCase().split(/\s+/);
    const relevantWords = [];
    
    // Ищем слова из входа в нашем словаре
    for (const word of words) {
      // Проверяем точное совпадение
      const exactMatch = word + '</w>';
      if (this.vocabulary.has(exactMatch)) {
        relevantWords.push(word);
        continue;
      }
      
      // Проверяем частичные совпадения
      for (const [vocabWord, tokenId] of this.vocabulary.entries()) {
        if (vocabWord.includes(word) && vocabWord.endsWith('</w>')) {
          const cleanWord = vocabWord.replace('</w>', '');
          if (cleanWord.length > 2) {
            relevantWords.push(cleanWord);
          }
        }
      }
    }
    
    return [...new Set(relevantWords)]; // Убираем дубликаты
  }

  /**
   * Строит контекстуальное продолжение на основе найденных слов
   */
  buildContextualContinuation(contextWords, requestType) {
    // Для вопросов - аналитический ответ
    if (requestType === 'question') {
      return this.buildAnalyticalResponse(contextWords);
    }
    
    // Для общих запросов - описательный ответ
    return this.buildDescriptiveResponse(contextWords);
  }

  /**
   * Строит аналитический ответ для вопросов
   */
  buildAnalyticalResponse(contextWords) {
    const analyticalWords = ['изучает', 'анализирует', 'исследует', 'рассматривает', 'показывает'];
    const connectionWords = ['также', 'кроме того', 'более того', 'в дополнение'];
    
    let response = '';
    
    if (contextWords.length > 0) {
      const randomAnalytical = analyticalWords[Math.floor(Math.random() * analyticalWords.length)];
      response += `Это ${randomAnalytical} `;
      
      // Добавляем контекстные слова
      response += contextWords.slice(0, 3).join(', ');
      
      if (contextWords.length > 1) {
        const connector = connectionWords[Math.floor(Math.random() * connectionWords.length)];
        response += `. ${connector} важно понимать связи между этими концепциями.`;
      }
    }
    
    return response;
  }

  /**
   * Строит описательный ответ
   */
  buildDescriptiveResponse(contextWords) {
    const descriptiveWords = ['интересный', 'важный', 'полезный', 'актуальный', 'значимый'];
    
    if (contextWords.length > 0) {
      const randomDescriptive = descriptiveWords[Math.floor(Math.random() * descriptiveWords.length)];
      return `${randomDescriptive} вопрос о ${contextWords.slice(0, 2).join(' и ')}.`;
    }
    
    return 'Понятно.';
  }

  /**
   * Получает качественные слова из словаря по теме
   */
  getQualityWordsByTopic(topic) {
    const topicWords = [];
    
    for (const [word, tokenId] of this.vocabulary.entries()) {
      if (word.endsWith('</w>') && word.length > 3 && word.length < 15) {
        const cleanWord = word.replace('</w>', '');
        
        // Простая тематическая фильтрация
        if (this.isTopicRelevant(cleanWord, topic)) {
          topicWords.push(cleanWord);
        }
      }
    }
    
    return topicWords.slice(0, 20); // Ограничиваем количество
  }

  /**
   * Проверяет релевантность слова теме
   */
  isTopicRelevant(word, topic) {
    const topicKeywords = {
      science: ['исследован', 'анализ', 'изучен', 'метод', 'наук', 'теори'],
      nature: ['природ', 'животн', 'растени', 'экологи', 'биологи'],
      technology: ['технологи', 'компьютер', 'цифров', 'данн', 'алгоритм'],
      art: ['искусств', 'культур', 'творчеств', 'художеств', 'музык'],
      general: ['важн', 'интересн', 'полезн', 'хорош', 'нов']
    };
    
    const keywords = topicKeywords[topic] || topicKeywords.general;
    return keywords.some(keyword => word.includes(keyword));
  }
}

module.exports = { IntelligentResponseGenerator };