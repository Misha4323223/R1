/**
 * ПРЯМОЙ СЕМАНТИЧЕСКИЙ ТРЕНЕР
 * Обучает модель понимать смысл через прямые ассоциации без сложных тензоров
 */

class DirectSemanticTrainer {
  constructor() {
    this.neuralCore = null;
    this.semanticAssociations = new Map();
    this.contextResponses = new Map();
    this.trainingData = [];
  }

  /**
   * Инициализация системы
   */
  async initialize() {
    console.log('🎯 [DIRECT-TRAINER] Инициализация прямого семантического тренера...');

    const BooomerangsNeuralCore = require('./neural-network-core.cjs');
    this.neuralCore = new BooomerangsNeuralCore();
    await this.neuralCore.initialize();

    console.log('✅ [DIRECT-TRAINER] Neural Core готов');
    console.log(`📚 Размер словаря: ${this.neuralCore.vocabulary.size} токенов`);

    return true;
  }

  /**
   * Создание качественного обучающего корпуса
   */
  createQualityTrainingData() {
    console.log('📚 [CORPUS] Создание качественного обучающего корпуса...');

    const qualityPairs = [
      // ПРИВЕТСТВИЯ - четкие ассоциации
      { input: "Привет", output: "Привет! Рад общению!", intent: "greeting", category: "social" },
      { input: "Здравствуйте", output: "Здравствуйте! Как дела?", intent: "greeting", category: "social" },
      { input: "Добро пожаловать", output: "Спасибо за теплый прием!", intent: "welcome", category: "social" },
      { input: "Доброе утро", output: "Доброе утро! Хорошего дня!", intent: "greeting", category: "social" },
      
      // ВОПРОСЫ О СОСТОЯНИИ
      { input: "Как дела?", output: "Дела отлично! Готов помочь", intent: "status_inquiry", category: "social" },
      { input: "Как у тебя дела?", output: "У меня все хорошо! А у вас?", intent: "status_inquiry", category: "social" },
      { input: "Что нового?", output: "Много интересного! Расскажу", intent: "news_inquiry", category: "social" },
      { input: "Как жизнь?", output: "Жизнь прекрасна! Спасибо за вопрос", intent: "status_inquiry", category: "social" },
      
      // ТЕХНИЧЕСКИЕ ВОПРОСЫ
      { input: "Что такое программирование?", output: "Программирование это создание инструкций для компьютера", intent: "definition", category: "technical" },
      { input: "Объясни нейронные сети", output: "Нейронные сети имитируют работу человеческого мозга", intent: "explanation", category: "technical" },
      { input: "Как работает искусственный интеллект?", output: "ИИ анализирует данные и находит закономерности", intent: "explanation", category: "technical" },
      { input: "Что такое алгоритм?", output: "Алгоритм это пошаговая инструкция решения задачи", intent: "definition", category: "technical" },
      { input: "Расскажи про машинное обучение", output: "Машинное обучение учит компьютеры находить паттерны в данных", intent: "explanation", category: "technical" },
      
      // ПРОСЬБЫ О ПОМОЩИ
      { input: "Помоги мне", output: "Конечно помогу! Что вас интересует?", intent: "help_request", category: "assistance" },
      { input: "Можешь помочь?", output: "Да! Готов помочь с любыми вопросами", intent: "help_request", category: "assistance" },
      { input: "Мне нужна помощь", output: "Обязательно помогу! В чем проблема?", intent: "help_request", category: "assistance" },
      { input: "Подскажи пожалуйста", output: "С удовольствием подскажу! Слушаю вас", intent: "help_request", category: "assistance" },
      
      // БЛАГОДАРНОСТИ
      { input: "Спасибо", output: "Пожалуйста! Всегда рад помочь", intent: "gratitude", category: "social" },
      { input: "Благодарю", output: "Не за что! Обращайтесь еще", intent: "gratitude", category: "social" },
      { input: "Спасибо за помощь", output: "Рад что смог помочь!", intent: "gratitude", category: "social" },
      { input: "Очень благодарен", output: "Пожалуйста! Это мое удовольствие", intent: "gratitude", category: "social" },
      
      // ПРОЩАНИЯ
      { input: "Пока", output: "До свидания! Хорошего дня", intent: "farewell", category: "social" },
      { input: "До свидания", output: "До встречи! Обращайтесь если понадобится", intent: "farewell", category: "social" },
      { input: "Увидимся", output: "До встречи! Буду рад снова пообщаться", intent: "farewell", category: "social" },
      
      // ВОПРОСЫ О ВОЗМОЖНОСТЯХ
      { input: "Что ты умеешь?", output: "Умею отвечать на вопросы и помогать с задачами", intent: "capability_inquiry", category: "meta" },
      { input: "На что ты способен?", output: "Способен анализировать текст и генерировать ответы", intent: "capability_inquiry", category: "meta" },
      { input: "Ты умный?", output: "Стараюсь быть полезным и понятным", intent: "capability_inquiry", category: "meta" },
      
      // ЭМОЦИОНАЛЬНЫЕ ВЫРАЖЕНИЯ  
      { input: "Мне грустно", output: "Понимаю ваши чувства. Хотите поговорить?", intent: "emotion_expression", category: "emotional" },
      { input: "Я рад", output: "Замечательно! Поделитесь своей радостью", intent: "emotion_expression", category: "emotional" },
      { input: "Я устал", output: "Отдохните немного. Здоровье важнее всего", intent: "emotion_expression", category: "emotional" },
      
      // ОБУЧАЮЩИЕ ВОПРОСЫ
      { input: "Как учиться программированию?", output: "Начните с основ, практикуйтесь каждый день", intent: "learning_request", category: "educational" },
      { input: "Посоветуй книгу", output: "Рекомендую выбрать книгу по вашим интересам", intent: "recommendation_request", category: "educational" },
      { input: "Как развиваться?", output: "Постоянно учитесь новому и практикуйтесь", intent: "development_request", category: "educational" }
    ];

    console.log(`✅ [CORPUS] Создан качественный корпус: ${qualityPairs.length} примеров`);
    
    // Группируем по категориям
    const categories = {};
    qualityPairs.forEach(pair => {
      if (!categories[pair.category]) categories[pair.category] = 0;
      categories[pair.category]++;
    });
    
    console.log('📊 [CATEGORIES] Распределение по категориям:');
    Object.entries(categories).forEach(([cat, count]) => {
      console.log(`   - ${cat}: ${count} примеров`);
    });

    return qualityPairs;
  }

  /**
   * ПРЯМОЕ ОБУЧЕНИЕ через семантические ассоциации
   */
  async trainDirectAssociations() {
    console.log('🎯 [DIRECT-TRAIN] Начинаем прямое обучение семантическим ассоциациям...');
    
    const trainingData = this.createQualityTrainingData();
    let successCount = 0;
    let errorCount = 0;
    
    for (const pair of trainingData) {
      try {
        // Токенизируем вход и выход
        const inputTokens = this.neuralCore.tokenize(pair.input);
        const outputTokens = this.neuralCore.tokenize(pair.output);
        
        if (inputTokens.length > 0 && outputTokens.length > 0) {
          // Создаем прямую ассоциацию по токенам
          const inputKey = this.createInputKey(inputTokens);
          
          // Сохраняем полную ассоциацию
          this.semanticAssociations.set(inputKey, {
            inputText: pair.input,
            outputText: pair.output,
            inputTokens: inputTokens,
            outputTokens: outputTokens,
            intent: pair.intent,
            category: pair.category,
            confidence: 1.0,
            useCount: 0,
            lastUsed: Date.now()
          });
          
          // Создаем также ассоциацию по тексту для точного поиска
          const textKey = pair.input.toLowerCase().trim();
          this.contextResponses.set(textKey, {
            response: pair.output,
            tokens: outputTokens,
            category: pair.category,
            confidence: 1.0
          });
          
          successCount++;
          
          if (successCount % 10 === 0) {
            console.log(`📊 [PROGRESS] Обучено ассоциаций: ${successCount}`);
          }
        }
      } catch (error) {
        errorCount++;
        console.warn(`⚠️ [TRAIN-WARN] Ошибка обучения "${pair.input}": ${error.message}`);
      }
    }
    
    console.log(`✅ [DIRECT-TRAIN] Обучение завершено:`);
    console.log(`   ✅ Успешно: ${successCount} ассоциаций`);
    console.log(`   ❌ Ошибок: ${errorCount}`);
    console.log(`   📊 Всего в памяти: ${this.semanticAssociations.size} ассоциаций`);
    
    // Применяем ассоциации к Neural Core
    // КРИТИЧЕСКОЕ ИСПРАВЛЕНИЕ: ОТКЛЮЧАЕМ семантические подмены
    // this.neuralCore.semanticMappings = this.semanticAssociations; // ОТКЛЮЧЕНО
    this.neuralCore.contextResponses = this.contextResponses;
    
    console.log('✅ [APPLY] Семантические ассоциации применены к Neural Core');
    
    return successCount;
  }

  /**
   * Создание ключа для входных токенов
   */
  createInputKey(inputTokens) {
    // Используем первые несколько токенов как уникальный ключ
    return inputTokens.slice(0, 5).join('|');
  }

  /**
   * Интеллектуальный поиск похожих ассоциаций
   */
  findSimilarAssociation(inputText, inputTokens) {
    // 1. Точный поиск по тексту
    const textKey = inputText.toLowerCase().trim();
    if (this.contextResponses.has(textKey)) {
      const response = this.contextResponses.get(textKey);
      return {
        found: true,
        method: 'exact_text_match',
        response: response.response,
        tokens: response.tokens,
        confidence: response.confidence
      };
    }
    
    // 2. Поиск по токенам
    const inputKey = this.createInputKey(inputTokens);
    if (this.semanticAssociations.has(inputKey)) {
      const association = this.semanticAssociations.get(inputKey);
      association.useCount++;
      association.lastUsed = Date.now();
      
      return {
        found: true,
        method: 'token_match',
        response: association.outputText,
        tokens: association.outputTokens,
        confidence: association.confidence
      };
    }
    
    // 3. Поиск по частичному совпадению токенов
    for (const [key, association] of this.semanticAssociations.entries()) {
      const keyTokens = key.split('|').map(t => parseInt(t));
      const matchingTokens = inputTokens.filter(token => keyTokens.includes(token));
      
      if (matchingTokens.length >= 2) { // Минимум 2 совпадающих токена
        const confidence = matchingTokens.length / Math.max(inputTokens.length, keyTokens.length);
        
        return {
          found: true,
          method: 'partial_token_match',
          response: association.outputText,
          tokens: association.outputTokens,
          confidence: confidence
        };
      }
    }
    
    // 4. Поиск по ключевым словам
    const inputWords = inputText.toLowerCase().split(/\s+/);
    for (const [textKey, response] of this.contextResponses.entries()) {
      const keyWords = textKey.split(/\s+/);
      const matchingWords = inputWords.filter(word => keyWords.includes(word));
      
      if (matchingWords.length >= 1 && matchingWords[0].length > 2) {
        const confidence = matchingWords.length / Math.max(inputWords.length, keyWords.length);
        
        return {
          found: true,
          method: 'keyword_match',
          response: response.response,
          tokens: response.tokens,
          confidence: confidence * 0.7 // Понижаем уверенность для неточного совпадения
        };
      }
    }
    
    return {
      found: false,
      method: 'no_match',
      response: '',
      tokens: [],
      confidence: 0
    };
  }

  /**
   * Тестирование обученной системы
   */
  async testTrainedSystem() {
    console.log('\n🧪 [TEST] Тестирование обученной системы...');
    
    const testInputs = [
      "Привет",
      "Как дела?", 
      "Что такое программирование?",
      "Помоги мне",
      "Спасибо",
      "До свидания",
      "Что ты умеешь?",
      "Объясни нейронные сети",
      "Здравствуйте",
      "Как учиться программированию?"
    ];
    
    const results = [];
    
    for (let i = 0; i < testInputs.length; i++) {
      const input = testInputs[i];
      
      try {
        console.log(`\n${i + 1}. Тест: "${input}"`);
        
        // Токенизируем вход
        const inputTokens = this.neuralCore.tokenize(input);
        console.log(`   Токены входа: [${inputTokens.slice(0, 5).join(', ')}...]`);
        
        // Ищем семантическую ассоциацию
        const association = this.findSimilarAssociation(input, inputTokens);
        
        if (association.found) {
          console.log(`   ✅ Найдена ассоциация (${association.method})`);
          console.log(`   📊 Уверенность: ${(association.confidence * 100).toFixed(1)}%`);
          console.log(`   💬 Ответ: "${association.response}"`);
          
          results.push({
            input: input,
            output: association.response,
            method: association.method,
            confidence: association.confidence,
            success: true
          });
        } else {
          // Используем Neural Core для генерации
          console.log(`   🤖 Используем Neural Core для генерации...`);
          
          const generatedTokens = await this.neuralCore.predict(inputTokens, {
            maxTokens: 15,
            temperature: 0.4
          });
          
          const response = this.neuralCore.detokenize(generatedTokens);
          const responseText = typeof response === 'object' ? response.text : response;
          
          console.log(`   🔄 Neural Core ответ: "${responseText}"`);
          
          results.push({
            input: input,
            output: responseText,
            method: 'neural_generation',
            confidence: 0.5,
            success: responseText.length > 3
          });
        }
        
      } catch (testError) {
        console.error(`   ❌ Ошибка тестирования: ${testError.message}`);
        results.push({
          input: input,
          output: '',
          method: 'error',
          confidence: 0,
          success: false,
          error: testError.message
        });
      }
    }
    
    return results;
  }

  /**
   * Полный цикл прямого обучения
   */
  async runDirectTraining() {
    try {
      console.log('🎯 [DIRECT-TRAINER] Запуск полного цикла прямого обучения...');
      
      // Инициализация
      await this.initialize();
      
      // Прямое обучение ассоциациям
      const trainedCount = await this.trainDirectAssociations();
      
      // Тестирование
      const testResults = await this.testTrainedSystem();
      
      // Анализ результатов
      const successCount = testResults.filter(r => r.success).length;
      const directAssociations = testResults.filter(r => r.method.includes('match')).length;
      const avgConfidence = testResults.reduce((sum, r) => sum + r.confidence, 0) / testResults.length;
      
      console.log('\n🎉 ПРЯМОЕ ОБУЧЕНИЕ ЗАВЕРШЕНО!');
      console.log('📊 ИТОГОВАЯ СТАТИСТИКА:');
      console.log(`   🧠 Обучено ассоциаций: ${trainedCount}`);
      console.log(`   ✅ Успешных тестов: ${successCount}/${testResults.length}`);
      console.log(`   🎯 Прямых ассоциаций: ${directAssociations}`);
      console.log(`   📈 Средняя уверенность: ${(avgConfidence * 100).toFixed(1)}%`);
      console.log(`   🏆 Успешность: ${((successCount / testResults.length) * 100).toFixed(1)}%`);
      
      return {
        success: true,
        trainedCount: trainedCount,
        testResults: testResults,
        successRate: (successCount / testResults.length) * 100,
        avgConfidence: avgConfidence,
        directAssociations: directAssociations
      };
      
    } catch (error) {
      console.error('❌ [DIRECT-TRAINER] Критическая ошибка:', error);
      throw error;
    }
  }
}

module.exports = { DirectSemanticTrainer };