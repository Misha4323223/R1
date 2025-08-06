/**
 * СЕМАНТИЧЕСКИЙ ТРЕНЕР НЕЙРОСЕТИ
 * Обучает нейросеть понимать семантические метки и связывать вход с выходом
 */

class SemanticNeuralTrainer {
  constructor(neuralCore, bpeTokenizer) {
    this.neuralCore = neuralCore;
    this.bpeTokenizer = bpeTokenizer;
    this.vocabulary = bpeTokenizer.vocabulary;
    this.reverseVocabulary = bpeTokenizer.reverseVocabulary;
    
    // Обучающие примеры: semantic input -> expected response text (не токены!)
    this.trainingExamples = [
      // Приветствия
      {
        semanticInput: '#intent:greeting|#emotion:positive|#context:social|#complexity:low|привет',
        expectedResponse: 'Привет! Как дела?',
        responseType: 'greeting'
      },
      {
        semanticInput: '#intent:greeting|#emotion:neutral|#context:formal|#complexity:low|здравствуйте',
        expectedResponse: 'Здравствуйте! Рад вас видеть.',
        responseType: 'greeting'
      },
      
      // Вопросы
      {
        semanticInput: '#intent:information_request|#emotion:curious|#context:general|#complexity:medium|как дела',
        expectedResponse: 'Хорошо, спасибо! А у вас как дела?',
        responseType: 'response'
      },
      {
        semanticInput: '#intent:information_request|#emotion:curious|#context:general|#complexity:medium|как жизнь',
        expectedResponse: 'Жизнь идет своим чередом, спасибо что спросили!',
        responseType: 'response'
      },
      {
        semanticInput: '#intent:information_request|#emotion:curious|#context:science|#complexity:high|что такое биология',
        expectedResponse: 'Биология - это наука, которая изучает живые организмы.',
        responseType: 'explanation'
      },
      
      // Общие запросы
      {
        semanticInput: '#intent:conversation|#emotion:neutral|#context:general|#complexity:medium|расскажи что-то',
        expectedResponse: 'С удовольствием расскажу! О чем именно вас интересует?',
        responseType: 'informational'
      }
    ];
  }

  /**
   * Основной метод обучения нейросети семантическому пониманию
   */
  async trainSemanticUnderstanding() {
    console.log('🧠 [SEMANTIC-TRAINER] Начинаем обучение семантическому пониманию...');
    
    for (let example of this.trainingExamples) {
      try {
        await this.trainOnExample(example);
      } catch (error) {
        console.log(`⚠️ [SEMANTIC-TRAINER] Ошибка на примере: ${error.message}`);
      }
    }
    
    console.log('✅ [SEMANTIC-TRAINER] Обучение завершено');
  }

  /**
   * Обучает на одном примере
   */
  async trainOnExample(example) {
    console.log(`🎓 [TRAINING] Обучаем на: "${example.semanticInput.substring(0, 50)}..."`);
    
    // КРИТИЧНО: Извлекаем чистый русский текст из семантических меток
    const cleanUserInput = this.extractOriginalMessage(example.semanticInput);
    const semanticContext = this.extractSemanticContext(example.semanticInput);
    
    console.log(`📝 [TRAINING] Чистый текст пользователя: "${cleanUserInput}"`);
    console.log(`🧠 [TRAINING] Семантика: ${JSON.stringify(semanticContext)}`);
    
    // Токенизируем ТОЛЬКО чистый русский текст пользователя
    const inputTokens = this.bpeTokenizer.tokenize(cleanUserInput);
    
    // Токенизируем ожидаемый ответ целиком
    const targetTokens = this.bpeTokenizer.tokenize(example.expectedResponse);
    
    if (targetTokens.length === 0) {
      console.log(`⚠️ [TRAINING] Не удалось токенизировать ответ: "${example.expectedResponse}"`);
      return;
    }
    
    console.log(`🔤 [TRAINING] Токены входа: [${inputTokens.slice(0, 5).join(', ')}...] (${inputTokens.length})`);
    console.log(`🔤 [TRAINING] Токены ответа: [${targetTokens.slice(0, 5).join(', ')}...] (${targetTokens.length})`);
    
    // Обучаем нейросеть связывать чистый русский вход с выходом
    await this.neuralCore.trainOnSequence(inputTokens, {
      responseText: example.expectedResponse,
      targetTokens: targetTokens,
      responseType: example.responseType,
      semanticContext: semanticContext,
      originalInput: cleanUserInput  // Сохраняем оригинальный чистый ввод
    });
    
    console.log(`✅ [TRAINING] Обучен паттерн: ${example.responseType}`);
  }

  /**
   * Конвертирует слова в токены
   */
  convertWordsToTokens(words) {
    const tokens = [];
    
    for (const word of words) {
      // Проверяем есть ли слово в словаре
      if (this.vocabulary.has(word)) {
        tokens.push(this.vocabulary.get(word));
      } else {
        // Ищем похожие токены
        const similarToken = this.findSimilarToken(word);
        if (similarToken !== null) {
          tokens.push(similarToken);
        }
      }
    }
    
    return tokens;
  }

  /**
   * Находит похожий токен в словаре
   */
  findSimilarToken(word) {
    const cleanWord = word.replace('</w>', '');
    
    // Ищем точное совпадение с </w>
    const withEndMarker = cleanWord + '</w>';
    if (this.vocabulary.has(withEndMarker)) {
      return this.vocabulary.get(withEndMarker);
    }
    
    // Ищем частичное совпадение
    for (const [vocabWord, tokenId] of this.vocabulary.entries()) {
      if (vocabWord.includes(cleanWord) && vocabWord.endsWith('</w>')) {
        return tokenId;
      }
    }
    
    return null;
  }

  /**
   * Извлекает семантический контекст из обогащенного ввода
   */
  extractSemanticContext(semanticInput) {
    const context = {};
    
    // Парсим семантические метки
    const intentMatch = semanticInput.match(/#intent:([^|]+)/);
    if (intentMatch) context.intent = intentMatch[1];
    
    const emotionMatch = semanticInput.match(/#emotion:([^|]+)/);
    if (emotionMatch) context.emotion = emotionMatch[1];
    
    const contextMatch = semanticInput.match(/#context:([^|]+)/);
    if (contextMatch) context.domain = contextMatch[1];
    
    const complexityMatch = semanticInput.match(/#complexity:([^|]+)/);
    if (complexityMatch) context.complexity = complexityMatch[1];
    
    return context;
  }

  /**
   * Извлекает оригинальное сообщение пользователя из семантической строки
   */
  extractOriginalMessage(semanticInput) {
    // Ищем последний символ | который разделяет семантические теги от текста пользователя
    const lastPipeIndex = semanticInput.lastIndexOf('|');
    
    if (lastPipeIndex !== -1 && lastPipeIndex < semanticInput.length - 1) {
      // Извлекаем текст после последнего |
      const userMessage = semanticInput.substring(lastPipeIndex + 1);
      return userMessage.trim();
    }
    
    // Если паттерн не найден, возвращаем весь текст
    return semanticInput;
  }

  /**
   * Создает контекстуально-осведомленный ответ
   */
  async generateContextAwareResponse(semanticInput) {
    console.log('🎯 [CONTEXT-AWARE] Генерируем контекстуальный ответ...');
    
    const context = this.extractSemanticContext(semanticInput);
    const originalMessage = this.extractOriginalMessage(semanticInput);
    
    // Ищем подходящий обучающий пример
    const matchingExample = this.findMatchingExample(context);
    
    if (matchingExample) {
      console.log(`✅ [CONTEXT-AWARE] Найден паттерн: ${matchingExample.responseType}`);
      
      // Генерируем ответ на основе найденного паттерна
      const targetTokens = this.convertWordsToTokens(matchingExample.expectedTokens);
      return this.bpeTokenizer.detokenize(targetTokens);
    }
    
    // Если не найден паттерн, используем интеллектуальную генерацию
    return this.generateIntelligentFallback(context, originalMessage);
  }

  /**
   * Находит подходящий обучающий пример
   */
  findMatchingExample(context) {
    for (const example of this.trainingExamples) {
      const exampleContext = this.extractSemanticContext(example.semanticInput);
      
      // Проверяем совпадение по intent
      if (context.intent === exampleContext.intent) {
        return example;
      }
    }
    
    return null;
  }

  /**
   * Извлекает оригинальное сообщение пользователя
   */
  extractOriginalMessage(semanticInput) {
    const parts = semanticInput.split('|');
    return parts[parts.length - 1] || '';
  }

  /**
   * Генерирует интеллектуальный fallback ответ
   */
  generateIntelligentFallback(context, originalMessage) {
    console.log('🔄 [INTELLIGENT-FALLBACK] Создаем интеллектуальный ответ...');
    
    // Базовые ответы в зависимости от intent
    const intentResponses = {
      greeting: 'Привет! Рад тебя видеть!',
      information_request: 'Интересный вопрос. Давайте разберемся.',
      conversation: 'Понятно. Расскажите больше.',
      help_request: 'Конечно, помогу вам с этим.',
      farewell: 'До свидания! Удачи!'
    };
    
    const baseResponse = intentResponses[context.intent] || 'Понимаю.';
    
    // Адаптируем под эмоции
    if (context.emotion === 'positive') {
      return baseResponse + ' Здорово!';
    } else if (context.emotion === 'curious') {
      return 'Хороший вопрос! ' + baseResponse;
    }
    
    return baseResponse;
  }
}

module.exports = { SemanticNeuralTrainer };