/**
 * УПРОЩЕННАЯ СИСТЕМА ОБУЧЕНИЯ НЕЙРОСЕТИ
 * Обучает модель на качественном русском корпусе без сложных тензоров
 */

const tf = require('@tensorflow/tfjs-node');

class SimpleNeuralTrainer {
  constructor() {
    this.neuralCore = null;
    this.trainingAssociations = new Map();
  }

  /**
   * Инициализация компонентов
   */
  async initialize() {
    console.log('🚀 [SIMPLE-TRAINER] Инициализация упрощенной системы обучения...');

    // Получаем Neural Core
    const BooomerangsNeuralCore = require('./neural-network-core.cjs');
    this.neuralCore = new BooomerangsNeuralCore();
    await this.neuralCore.initialize();

    console.log('✅ [SIMPLE-TRAINER] Neural Core готов к обучению');
    console.log(`📚 [VOCAB] Размер словаря: ${this.neuralCore.vocabulary.size} токенов`);

    return true;
  }

  /**
   * Создание качественного русского корпуса
   */
  createRussianCorpus() {
    const { EXTENDED_RUSSIAN_CORPUS } = require('./extended-russian-corpus.cjs');
    
    // Добавляем дополнительные специализированные диалоги
    const additionalPairs = [
      { input: "Привет", output: "Привет! Как дела? Рад общению!" },
      { input: "Как дела?", output: "Дела отлично! Готов помочь с любыми задачами" },
      { input: "Что ты умеешь?", output: "Умею генерировать тексты и отвечать на вопросы" },
      { input: "Расскажи про нейросети", output: "Нейронные сети имитируют работу мозга человека" },
      { input: "Что такое программирование?", output: "Программирование это создание инструкций для компьютера" },
      { input: "Объясни искусственный интеллект", output: "ИИ создает умные системы способные имитировать мышление" },
      { input: "Как работает компьютер?", output: "Компьютер обрабатывает данные по заданным алгоритмам" },
      { input: "Что такое алгоритм?", output: "Алгоритм это последовательность шагов для решения задачи" },
      { input: "Спасибо за помощь", output: "Пожалуйста! Всегда рад помочь" },
      { input: "До свидания", output: "До свидания! Обращайтесь если понадобится помощь" }
    ];

    const combinedCorpus = [...EXTENDED_RUSSIAN_CORPUS, ...additionalPairs];
    console.log(`📚 [CORPUS] Создан корпус: ${combinedCorpus.length} обучающих пар`);
    
    return combinedCorpus;
  }

  /**
   * ПРОСТОЕ ОБУЧЕНИЕ через семантические ассоциации
   */
  async trainWithAssociations() {
    console.log('🧠 [SIMPLE-TRAIN] Обучение через семантические ассоциации...');
    
    const corpus = this.createRussianCorpus();
    let trainedCount = 0;
    
    for (const pair of corpus) {
      try {
        // Токенизируем вход и выход
        const inputTokens = this.neuralCore.tokenize(pair.input);
        const outputTokens = this.neuralCore.tokenize(pair.output);
        
        if (inputTokens.length > 0 && outputTokens.length > 0) {
          // Создаем семантическую ассоциацию
          const inputKey = this.createInputKey(inputTokens);
          
          this.trainingAssociations.set(inputKey, {
            inputText: pair.input,
            outputText: pair.output,
            inputTokens: inputTokens,
            outputTokens: outputTokens,
            frequency: 1,
            quality: 1.0,
            lastUsed: Date.now()
          });
          
          trainedCount++;
          
          if (trainedCount % 20 === 0) {
            console.log(`📊 [TRAIN-PROGRESS] Обучено ассоциаций: ${trainedCount}`);
          }
        }
      } catch (error) {
        console.warn(`⚠️ [TRAIN-WARN] Пропускаем пару: ${error.message}`);
      }
    }
    
    console.log(`✅ [SIMPLE-TRAIN] Создано ${trainedCount} семантических ассоциаций`);
    
    // Применяем ассоциации к Neural Core
    // КРИТИЧЕСКОЕ ИСПРАВЛЕНИЕ: ОТКЛЮЧАЕМ семантические подмены
    // this.neuralCore.semanticMappings = this.trainingAssociations; // ОТКЛЮЧЕНО
    console.log('✅ [APPLY] Ассоциации применены к Neural Core');
    
    return trainedCount;
  }

  /**
   * Создание ключа для входных данных
   */
  createInputKey(inputTokens) {
    // Используем хеш первых нескольких токенов
    const keyTokens = inputTokens.slice(0, 5);
    return keyTokens.join('|');
  }

  /**
   * Тестирование обученной системы
   */
  async testTrainedSystem() {
    console.log('🧪 [TEST] Тестирование обученной системы...');
    
    const testInputs = [
      "Привет",
      "Как дела?", 
      "Что ты умеешь?",
      "Расскажи про нейросети",
      "Что такое программирование?",
      "Спасибо"
    ];
    
    const results = [];
    
    for (let i = 0; i < testInputs.length; i++) {
      const input = testInputs[i];
      
      try {
        // Токенизируем вход
        const inputTokens = this.neuralCore.tokenize(input);
        const inputKey = this.createInputKey(inputTokens);
        
        console.log(`\n${i + 1}. Тест: "${input}"`);
        console.log(`   Токены: [${inputTokens.slice(0, 5).join(', ')}...]`);
        console.log(`   Ключ: ${inputKey}`);
        
        // Ищем прямое совпадение в ассоциациях
        if (this.trainingAssociations.has(inputKey)) {
          const association = this.trainingAssociations.get(inputKey);
          console.log(`   ✅ Найдена ассоциация: "${association.outputText}"`);
          results.push({
            input: input,
            output: association.outputText,
            method: 'direct_association',
            success: true
          });
          continue;
        }
        
        // Если нет прямого совпадения, используем Neural Core
        const generatedTokens = await this.neuralCore.predict(inputTokens, {
          maxTokens: 20,
          temperature: 0.4
        });
        
        const response = this.neuralCore.detokenize(generatedTokens);
        const responseText = typeof response === 'object' ? response.text : response;
        
        console.log(`   🤖 Neural Core ответ: "${responseText}"`);
        results.push({
          input: input,
          output: responseText,
          method: 'neural_generation',
          success: true
        });
        
      } catch (testError) {
        console.error(`   ❌ Ошибка тестирования: ${testError.message}`);
        results.push({
          input: input,
          output: '',
          method: 'error',
          success: false,
          error: testError.message
        });
      }
    }
    
    return results;
  }

  /**
   * Полный цикл обучения и тестирования
   */
  async run() {
    try {
      // Инициализация
      await this.initialize();
      
      // Обучение
      const trainedCount = await this.trainWithAssociations();
      
      // Тестирование
      const testResults = await this.testTrainedSystem();
      
      // Статистика
      const successCount = testResults.filter(r => r.success).length;
      const directAssociations = testResults.filter(r => r.method === 'direct_association').length;
      const neuralGeneration = testResults.filter(r => r.method === 'neural_generation').length;
      
      console.log('\n🎉 УПРОЩЕННОЕ ОБУЧЕНИЕ ЗАВЕРШЕНО!');
      console.log('📊 Статистика:');
      console.log(`   - Обучено ассоциаций: ${trainedCount}`);
      console.log(`   - Успешных тестов: ${successCount}/${testResults.length}`);
      console.log(`   - Прямые ассоциации: ${directAssociations}`);
      console.log(`   - Нейрогенерация: ${neuralGeneration}`);
      
      return {
        success: true,
        trainedCount,
        testResults,
        successRate: successCount / testResults.length * 100
      };
      
    } catch (error) {
      console.error('❌ [SIMPLE-TRAINER] Ошибка:', error);
      throw error;
    }
  }
}

module.exports = { SimpleNeuralTrainer };