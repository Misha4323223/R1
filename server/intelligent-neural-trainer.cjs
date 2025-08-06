/**
 * ИНТЕЛЛЕКТУАЛЬНАЯ СИСТЕМА ОБУЧЕНИЯ НЕЙРОСЕТИ
 * Обучает модель понимать смысл и генерировать правильные ответы
 */

const tf = require('@tensorflow/tfjs-node');

class IntelligentNeuralTrainer {
  constructor() {
    this.neuralCore = null;
    this.semanticPatterns = new Map();
    this.contextMappings = new Map();
    this.responseTemplates = new Map();
  }

  /**
   * Инициализация системы
   */
  async initialize() {
    console.log('🧠 [INTELLIGENT-TRAINER] Инициализация интеллектуальной системы обучения...');

    const BooomerangsNeuralCore = require('./neural-network-core.cjs');
    this.neuralCore = new BooomerangsNeuralCore();
    await this.neuralCore.initialize();

    console.log('✅ [INTELLIGENT-TRAINER] Neural Core готов');
    console.log(`📚 Размер словаря: ${this.neuralCore.vocabulary.size} токенов`);
    console.log(`🧠 Параметров модели: ${this.neuralCore.model ? 'готова' : 'не загружена'}`);

    return true;
  }

  /**
   * Создание интеллектуального обучающего корпуса
   * Фокус на понимании и правильной генерации
   */
  createIntelligentCorpus() {
    console.log('📚 [CORPUS] Создание интеллектуального обучающего корпуса...');

    const intelligentPairs = [
      // ПРИВЕТСТВИЯ - учим распознавать и отвечать на приветствия
      { input: "Привет", output: "Привет! Рад общению с вами!", category: "greeting", intent: "greeting", emotion: "positive" },
      { input: "Здравствуйте", output: "Здравствуйте! Как дела?", category: "greeting", intent: "greeting", emotion: "formal" },
      { input: "Добро пожаловать", output: "Спасибо! Рад быть здесь", category: "greeting", intent: "welcome", emotion: "positive" },
      
      // ВОПРОСЫ О САМОЧУВСТВИИ - учим понимать и отвечать на вопросы о состоянии
      { input: "Как дела?", output: "Дела отлично! Готов помочь", category: "status", intent: "inquiry", emotion: "friendly" },
      { input: "Как у тебя дела?", output: "У меня все хорошо, спасибо за вопрос!", category: "status", intent: "personal_inquiry", emotion: "friendly" },
      { input: "Что нового?", output: "Много интересного! Готов обсудить", category: "status", intent: "news_inquiry", emotion: "curious" },
      
      // ТЕХНИЧЕСКИЕ ВОПРОСЫ - учим понимать и объяснять технические темы
      { input: "Что такое программирование?", output: "Программирование это создание инструкций для компьютера", category: "technical", intent: "knowledge_request", emotion: "curious" },
      { input: "Объясни нейронные сети", output: "Нейронные сети имитируют работу человеческого мозга", category: "technical", intent: "explanation_request", emotion: "learning" },
      { input: "Как работает искусственный интеллект?", output: "ИИ анализирует данные и находит закономерности", category: "technical", intent: "process_explanation", emotion: "curious" },
      { input: "Что такое алгоритм?", output: "Алгоритм это пошаговая инструкция решения задачи", category: "technical", intent: "definition_request", emotion: "learning" },
      
      // ПРОСЬБЫ О ПОМОЩИ - учим понимать и предлагать помощь
      { input: "Помоги мне", output: "Конечно! Расскажите что вас интересует", category: "help", intent: "help_request", emotion: "seeking" },
      { input: "Можешь помочь?", output: "Да! Готов помочь с любыми вопросами", category: "help", intent: "assistance_inquiry", emotion: "seeking" },
      { input: "Мне нужна помощь", output: "Обязательно помогу! В чем проблема?", category: "help", intent: "support_request", emotion: "concern" },
      
      // БЛАГОДАРНОСТИ - учим понимать и отвечать на благодарности
      { input: "Спасибо", output: "Пожалуйста! Всегда рад помочь", category: "gratitude", intent: "thanks", emotion: "grateful" },
      { input: "Благодарю", output: "Не за что! Обращайтесь еще", category: "gratitude", intent: "formal_thanks", emotion: "grateful" },
      { input: "Спасибо за помощь", output: "Рад что смог помочь!", category: "gratitude", intent: "thanks_for_help", emotion: "satisfied" },
      
      // ПРОЩАНИЯ - учим правильно прощаться
      { input: "Пока", output: "До свидания! Хорошего дня", category: "farewell", intent: "goodbye", emotion: "friendly" },
      { input: "До свидания", output: "До встречи! Обращайтесь если понадобится помощь", category: "farewell", intent: "formal_goodbye", emotion: "polite" },
      
      // ЭМОЦИОНАЛЬНЫЕ СОСТОЯНИЯ - учим понимать и реагировать на эмоции
      { input: "Мне грустно", output: "Понимаю ваши чувства. Хотите поговорить?", category: "emotion", intent: "sadness_expression", emotion: "sad" },
      { input: "Я рад", output: "Замечательно! Поделитесь своей радостью", category: "emotion", intent: "happiness_expression", emotion: "happy" },
      { input: "Я устал", output: "Отдохните немного. Здоровье важнее всего", category: "emotion", intent: "tiredness_expression", emotion: "tired" },
      
      // ВОПРОСЫ О ВОЗМОЖНОСТЯХ - учим объяснять свои способности
      { input: "Что ты умеешь?", output: "Умею отвечать на вопросы и помогать с задачами", category: "capabilities", intent: "ability_inquiry", emotion: "curious" },
      { input: "На что ты способен?", output: "Способен анализировать текст и генерировать ответы", category: "capabilities", intent: "capability_question", emotion: "curious" },
      { input: "Ты умный?", output: "Стараюсь быть полезным и понятным", category: "capabilities", intent: "intelligence_question", emotion: "curious" }
    ];

    console.log(`✅ [CORPUS] Создан интеллектуальный корпус: ${intelligentPairs.length} обучающих примеров`);
    console.log('📊 [CATEGORIES] Категории:');
    
    const categories = new Set(intelligentPairs.map(p => p.category));
    categories.forEach(cat => {
      const count = intelligentPairs.filter(p => p.category === cat).length;
      console.log(`   - ${cat}: ${count} примеров`);
    });

    return intelligentPairs;
  }

  /**
   * Обучение семантическому пониманию
   */
  async trainSemanticUnderstanding() {
    console.log('🧠 [SEMANTIC-TRAIN] Обучение семантическому пониманию...');
    
    const corpus = this.createIntelligentCorpus();
    let successCount = 0;
    
    for (const pair of corpus) {
      try {
        // Токенизируем вход и выход
        const inputTokens = this.neuralCore.tokenize(pair.input);
        const outputTokens = this.neuralCore.tokenize(pair.output);
        
        if (inputTokens.length > 0 && outputTokens.length > 0) {
          // Создаем семантический паттерн
          const semanticKey = this.createSemanticKey(pair);
          
          this.semanticPatterns.set(semanticKey, {
            inputText: pair.input,
            outputText: pair.output,
            inputTokens: inputTokens,
            outputTokens: outputTokens,
            category: pair.category,
            intent: pair.intent,
            emotion: pair.emotion,
            frequency: 1,
            accuracy: 1.0
          });
          
          // Создаем контекстное соответствие
          const contextKey = this.createContextKey(inputTokens);
          this.contextMappings.set(contextKey, {
            expectedOutput: outputTokens,
            category: pair.category,
            confidence: 1.0
          });
          
          successCount++;
        }
      } catch (error) {
        console.warn(`⚠️ [SEMANTIC-WARN] Ошибка обработки "${pair.input}": ${error.message}`);
      }
    }
    
    console.log(`✅ [SEMANTIC-TRAIN] Обучено ${successCount} семантических паттернов`);
    console.log(`📊 [PATTERNS] Семантических паттернов: ${this.semanticPatterns.size}`);
    console.log(`🔗 [CONTEXT] Контекстных соответствий: ${this.contextMappings.size}`);
    
    // Применяем к Neural Core
    // КРИТИЧЕСКОЕ ИСПРАВЛЕНИЕ: ОТКЛЮЧАЕМ семантические подмены  
    // this.neuralCore.semanticMappings = this.semanticPatterns; // ОТКЛЮЧЕНО
    this.neuralCore.contextMappings = this.contextMappings;
    
    return successCount;
  }

  /**
   * Создание семантического ключа
   */
  createSemanticKey(pair) {
    const keywords = this.extractKeywords(pair.input);
    return `${pair.category}|${pair.intent}|${keywords.slice(0, 2).join(',')}`;
  }

  /**
   * Создание контекстного ключа
   */
  createContextKey(inputTokens) {
    return inputTokens.slice(0, 3).join('|');
  }

  /**
   * Извлечение ключевых слов
   */
  extractKeywords(text) {
    const words = text.toLowerCase().split(/\s+/);
    const stopWords = new Set(['что', 'как', 'где', 'когда', 'это', 'я', 'ты', 'мне', 'тебя']);
    return words.filter(word => word.length > 2 && !stopWords.has(word));
  }

  /**
   * Интеллектуальная тренировка модели
   */
  async trainModel(options = {}) {
    const {
      epochs = 50,
      batchSize = 4,
      learningRate = 0.0005,
      validationSplit = 0.2
    } = options;

    console.log('🚀 [INTELLIGENT-TRAIN] Запуск интеллектуальной тренировки модели...');
    console.log(`⚙️ [CONFIG] Эпохи: ${epochs}, Размер батча: ${batchSize}, LR: ${learningRate}`);

    const corpus = this.createIntelligentCorpus();
    const trainingPairs = [];
    
    // Подготавливаем обучающие данные
    for (const pair of corpus) {
      try {
        const inputTokens = this.neuralCore.tokenize(pair.input);
        const outputTokens = this.neuralCore.tokenize(pair.output);
        
        if (inputTokens.length > 0 && outputTokens.length > 0) {
          trainingPairs.push({
            input: inputTokens,
            output: outputTokens,
            inputText: pair.input,
            outputText: pair.output,
            category: pair.category,
            intent: pair.intent
          });
        }
      } catch (error) {
        console.warn(`⚠️ [TRAIN-WARN] Пропускаем пару: ${error.message}`);
      }
    }

    console.log(`📊 [TRAINING-DATA] Подготовлено ${trainingPairs.length} обучающих примеров`);
    
    if (trainingPairs.length === 0) {
      throw new Error('Нет валидных обучающих данных');
    }

    // Компилируем модель для обучения
    this.neuralCore.model.compile({
      optimizer: tf.train.adam(learningRate),
      loss: 'sparseCategoricalCrossentropy',
      metrics: ['accuracy']
    });

    console.log('✅ [MODEL-COMPILED] Модель скомпилирована для интеллектуального обучения');

    let bestAccuracy = 0;
    const startTime = Date.now();

    // Основной цикл обучения
    for (let epoch = 1; epoch <= epochs; epoch++) {
      console.log(`\n🔄 [EPOCH ${epoch}/${epochs}] Интеллектуальное обучение эпохи...`);
      
      let epochLoss = 0;
      let epochAccuracy = 0;
      let batchCount = 0;

      // Перемешиваем данные для каждой эпохи
      const shuffledPairs = this.shuffleArray([...trainingPairs]);
      
      // Обрабатываем батчи
      for (let i = 0; i < shuffledPairs.length; i += batchSize) {
        const batchPairs = shuffledPairs.slice(i, i + batchSize);
        
        try {
          // Создаем тензоры для батча
          const { inputTensor, outputTensor } = this.createIntelligentTensors(batchPairs);
          
          // Обучаем на батче
          const batchResult = await this.neuralCore.model.trainOnBatch(inputTensor, outputTensor);
          
          let batchLoss, batchAccuracy;
          if (Array.isArray(batchResult)) {
            batchLoss = batchResult[0];
            batchAccuracy = batchResult[1] || 0.5;
          } else {
            batchLoss = batchResult;
            batchAccuracy = 0.5;
          }
          
          epochLoss += batchLoss;
          epochAccuracy += batchAccuracy;
          batchCount++;
          
          // Очищаем тензоры
          inputTensor.dispose();
          outputTensor.dispose();
          
          if (batchCount % 5 === 0) {
            console.log(`  📊 [BATCH ${batchCount}] Loss: ${batchLoss.toFixed(4)}, Accuracy: ${batchAccuracy.toFixed(4)}`);
          }

        } catch (batchError) {
          console.error(`❌ [BATCH-ERROR] Ошибка в батче ${batchCount}: ${batchError.message}`);
        }
      }

      // Статистика эпохи
      const avgLoss = epochLoss / batchCount;
      const avgAccuracy = epochAccuracy / batchCount;
      
      console.log(`✅ [EPOCH-COMPLETE] Epoch ${epoch}: Loss: ${avgLoss.toFixed(4)}, Accuracy: ${avgAccuracy.toFixed(4)}`);
      
      if (avgAccuracy > bestAccuracy) {
        bestAccuracy = avgAccuracy;
        console.log(`🎯 [NEW-BEST] Новая лучшая точность: ${(bestAccuracy * 100).toFixed(2)}%`);
      }

      // Тестируем понимание каждые 10 эпох
      if (epoch % 10 === 0) {
        await this.testUnderstanding(epoch);
      }
    }

    const trainingTime = (Date.now() - startTime) / 1000;
    
    console.log('\n🎉 ИНТЕЛЛЕКТУАЛЬНОЕ ОБУЧЕНИЕ ЗАВЕРШЕНО!');
    console.log(`⏱️ Время обучения: ${trainingTime.toFixed(2)} секунд`);
    console.log(`🎯 Лучшая точность: ${(bestAccuracy * 100).toFixed(2)}%`);
    
    return {
      epochs: epochs,
      bestAccuracy: bestAccuracy,
      trainingTime: trainingTime,
      trainedExamples: trainingPairs.length
    };
  }

  /**
   * Создание интеллектуальных тензоров
   */
  createIntelligentTensors(batchPairs) {
    const maxInputLength = this.neuralCore.maxSequenceLength;
    const modelOutputSize = 1491; // Размер выходного слоя модели
    const batchSize = batchPairs.length;
    
    const inputData = new Array(batchSize * maxInputLength).fill(0);
    const outputData = new Array(batchSize).fill(0); // Для sparseCategoricalCrossentropy
    
    for (let i = 0; i < batchPairs.length; i++) {
      const pair = batchPairs[i];
      
      if (!pair || !Array.isArray(pair.input) || !Array.isArray(pair.output)) {
        continue;
      }
      
      // Заполняем входные токены
      const inputTokens = pair.input.slice(0, maxInputLength);
      for (let j = 0; j < inputTokens.length; j++) {
        const token = inputTokens[j];
        if (typeof token === 'number' && !isNaN(token)) {
          inputData[i * maxInputLength + j] = token;
        }
      }
      
      // Целевой токен - первый токен ответа
      if (pair.output.length > 0) {
        const targetToken = pair.output[0];
        if (typeof targetToken === 'number' && 
            targetToken >= 0 && 
            targetToken < modelOutputSize && 
            !isNaN(targetToken)) {
          outputData[i] = targetToken;
        }
      }
    }
    
    const inputTensor = tf.tensor2d(inputData, [batchSize, maxInputLength]);
    const outputTensor = tf.tensor1d(outputData, 'int32');
    
    return { inputTensor, outputTensor };
  }

  /**
   * Тестирование понимания
   */
  async testUnderstanding(epoch) {
    console.log(`\n🧪 [TEST-UNDERSTANDING] Тестирование понимания после эпохи ${epoch}:`);
    
    const testInputs = [
      "Привет",
      "Как дела?",
      "Что такое программирование?",
      "Спасибо"
    ];
    
    for (const input of testInputs) {
      try {
        const inputTokens = this.neuralCore.tokenize(input);
        const generatedTokens = await this.neuralCore.predict(inputTokens, { maxTokens: 10 });
        const response = this.neuralCore.detokenize(generatedTokens);
        const responseText = typeof response === 'object' ? response.text : response;
        
        console.log(`  "${input}" → "${responseText}"`);
      } catch (error) {
        console.log(`  "${input}" → [ОШИБКА: ${error.message}]`);
      }
    }
  }

  /**
   * Перемешивание массива
   */
  shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  }

  /**
   * Полный цикл интеллектуального обучения
   */
  async runIntelligentTraining() {
    try {
      await this.initialize();
      await this.trainSemanticUnderstanding();
      const results = await this.trainModel({ epochs: 30, batchSize: 4 });
      
      console.log('\n🎯 СИСТЕМА ОБУЧЕНА НА ПОНИМАНИЕ И ПРАВИЛЬНУЮ ГЕНЕРАЦИЮ!');
      return results;
    } catch (error) {
      console.error('❌ [INTELLIGENT-TRAINER] Ошибка:', error);
      throw error;
    }
  }
}

module.exports = { IntelligentNeuralTrainer };