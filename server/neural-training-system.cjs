/**
 * ЭТАП 1: СИСТЕМА ОБУЧЕНИЯ НЕЙРОСЕТИ
 * Полная реализация подготовки данных и обучения 3-LSTM + Attention модели
 */

const tf = require('@tensorflow/tfjs-node');
const fs = require('fs');
const path = require('path');

class NeuralTrainingSystem {
  constructor() {
    this.model = null;
    this.bpeTokenizer = null;
    this.trainingData = [];
    this.validationData = [];
    this.vocabSize = 4182;
    this.sequenceLength = 128;
    this.batchSize = 32;
    this.epochs = 10;
    
    console.log('🎓 Система обучения нейросети инициализирована');
  }

  /**
   * Инициализация с загрузкой модели и токенизатора
   */
  async initialize() {
    console.log('🚀 Инициализация системы обучения...');
    
    try {
      // Загружаем BPE токенизатор
      console.log('📚 Загрузка BPE токенизатора...');
      const { BPETokenizer } = require('./bpe-tokenizer.cjs');
      this.bpeTokenizer = new BPETokenizer();
      await this.bpeTokenizer.initialize();
      
      if (!this.bpeTokenizer.isInitialized) {
        throw new Error('BPE токенизатор не инициализирован');
      }
      
      console.log(`✅ BPE токенизатор готов (${this.bpeTokenizer.vocabulary.size} токенов)`);
      
      // Загружаем или создаем модель
      console.log('🧠 Загрузка модели...');
      const { createThreeLSTMModel } = require('./neural-models/three-lstm-attention-model.cjs');
      this.model = createThreeLSTMModel();
      
      // Компилируем модель для обучения
      console.log('🔧 Компиляция модели для обучения...');
      this.model.compile({
        optimizer: tf.train.adam(0.001),
        loss: 'sparseCategoricalCrossentropy',
        metrics: ['accuracy']
      });
      
      console.log('✅ Модель готова к обучению');
      console.log(`📊 Параметров: ${this.model.countParams()}`);
      
      return true;
    } catch (error) {
      console.error('❌ Ошибка инициализации:', error.message);
      throw error;
    }
  }

  /**
   * Подготовка тренировочных данных из текстового корпуса
   */
  async prepareTrainingData(textCorpus) {
    console.log('📝 Подготовка тренировочных данных...');
    
    if (!Array.isArray(textCorpus)) {
      throw new Error('textCorpus должен быть массивом строк');
    }
    
    const sequences = [];
    const targets = [];
    
    // Объединяем все тексты в один большой массив токенов
    let allTokens = [];
    
    for (const text of textCorpus) {
      if (typeof text !== 'string' || text.trim().length === 0) {
        continue;
      }
      
      // Токенизируем текст
      const tokens = this.bpeTokenizer.tokenize(text);
      
      if (Array.isArray(tokens) && tokens.length > 0) {
        allTokens.push(...tokens);
        allTokens.push(2); // Добавляем разделитель между текстами
      }
    }
    
    console.log(`📊 Общий массив токенов: ${allTokens.length}`);
    
    if (allTokens.length < this.sequenceLength + 1) {
      // Если данных мало, создаем повторяющиеся последовательности
      console.log('⚠️ Мало данных, создаем расширенный корпус...');
      
      const originalTokens = [...allTokens];
      while (allTokens.length < this.sequenceLength * 100) {
        allTokens.push(...originalTokens);
      }
      
      console.log(`📊 Расширенный массив токенов: ${allTokens.length}`);
    }
    
    // Создаем последовательности скользящим окном
    for (let i = 0; i <= allTokens.length - this.sequenceLength - 1; i++) {
      const sequence = allTokens.slice(i, i + this.sequenceLength);
      const target = allTokens[i + this.sequenceLength];
      
      // Проверяем валидность
      if (sequence.length === this.sequenceLength && 
          typeof target === 'number' && 
          target >= 0 && target < this.vocabSize) {
        sequences.push(sequence);
        targets.push(target);
      }
      
      // Ограничиваем количество примеров для первого тестирования
      if (sequences.length >= 1000) {
        break;
      }
    }
    
    console.log(`📊 Подготовлено ${sequences.length} тренировочных примеров`);
    
    if (sequences.length === 0) {
      throw new Error('Не удалось создать тренировочные данные');
    }
    
    // Разделяем на тренировочную и валидационную выборки
    const splitIndex = Math.floor(sequences.length * 0.9);
    
    this.trainingData = {
      x: sequences.slice(0, splitIndex),
      y: targets.slice(0, splitIndex)
    };
    
    this.validationData = {
      x: sequences.slice(splitIndex),
      y: targets.slice(splitIndex)
    };
    
    console.log(`✅ Тренировочная выборка: ${this.trainingData.x.length} примеров`);
    console.log(`✅ Валидационная выборка: ${this.validationData.x.length} примеров`);
    
    return {
      training: this.trainingData.x.length,
      validation: this.validationData.x.length,
      total: sequences.length
    };
  }

  /**
   * Загрузка русского текстового корпуса
   */
  async loadRussianCorpus() {
    console.log('📖 Загрузка русского корпуса...');
    
    const corpusFiles = [
      './clean-russian-corpus.txt',
      './server/russian-training-corpus-mega.txt',
      './server/extended-russian-corpus.cjs'
    ];
    
    const corpus = [];
    
    for (const filePath of corpusFiles) {
      try {
        if (fs.existsSync(filePath)) {
          console.log(`📂 Загружается ${filePath}...`);
          
          if (filePath.endsWith('.txt')) {
            const content = fs.readFileSync(filePath, 'utf8');
            const lines = content.split('\n')
              .filter(line => line.trim().length > 10)
              .slice(0, 10000); // Ограничиваем для начала
            
            corpus.push(...lines);
            console.log(`✅ Загружено ${lines.length} строк из ${path.basename(filePath)}`);
          }
        }
      } catch (error) {
        console.log(`⚠️ Не удалось загрузить ${filePath}: ${error.message}`);
      }
    }
    
    // Добавляем базовые примеры если корпус пустой
    if (corpus.length === 0) {
      console.log('📝 Создаем расширенный тренировочный корпус...');
      const baseTexts = [
        'Привет, как дела? Все хорошо, спасибо за вопрос.',
        'Что такое машинное обучение? Это область искусственного интеллекта, которая позволяет компьютерам учиться.',
        'Сегодня хорошая погода. Да, солнечно и тепло, прекрасный день для прогулки.',
        'Какой твой любимый цвет? Мне нравится синий цвет, он успокаивает и вдохновляет.',
        'Спасибо за помощь. Пожалуйста, обращайтесь еще, всегда готов помочь.',
        'Как работает нейронная сеть? Она обучается на данных и находит закономерности.',
        'Время обедать. Да, уже довольно поздно, пора подкрепиться.',
        'Хорошего дня! Спасибо, и вам всего самого хорошего.',
        'Изучение языков очень важно. Это расширяет кругозор и развивает мышление.',
        'Книги помогают развиваться. Чтение учит нас думать и анализировать информацию.',
        'Спорт укрепляет здоровье. Регулярные тренировки делают нас сильнее и выносливее.',
        'Музыка влияет на настроение. Хорошая мелодия может поднять дух и вдохновить.',
        'Путешествия обогащают опыт. Новые места дают новые впечатления и знания.',
        'Друзья очень важны в жизни. Настоящая дружба поддерживает в трудные моменты.',
        'Работа должна приносить удовольствие. Любимое дело делает жизнь осмысленной.',
        'Семья - это основа жизни. Близкие люди дают нам силы и поддержку.',
        'Образование открывает возможности. Знания помогают достигать поставленных целей.',
        'Технологии меняют мир. Инновации делают нашу жизнь удобнее и интереснее.',
        'Природа нуждается в защите. Экология важна для будущих поколений.',
        'Искусство вдохновляет людей. Творчество показывает красоту и глубину человеческой души.'
      ];
      
      // Повторяем базовые тексты несколько раз для увеличения корпуса
      for (let i = 0; i < 5; i++) {
        corpus.push(...baseTexts);
      }
    }
    
    console.log(`✅ Загружен корпус: ${corpus.length} текстов`);
    return corpus;
  }

  /**
   * Запуск обучения модели
   */
  async trainModel() {
    console.log('🎯 Начинается обучение модели...');
    
    if (!this.model || !this.trainingData.x.length) {
      throw new Error('Модель или данные не готовы');
    }
    
    // Конвертируем данные в тензоры с правильными типами
    console.log('🔄 Конвертация данных в тензоры...');
    
    // КРИТИЧЕСКОЕ ИСПРАВЛЕНИЕ: входные данные должны быть int32, цели - int32
    const xTrain = tf.tensor2d(this.trainingData.x, [this.trainingData.x.length, this.sequenceLength], 'int32');
    const yTrain = tf.tensor1d(this.trainingData.y, 'int32');
    
    const xVal = tf.tensor2d(this.validationData.x, [this.validationData.x.length, this.sequenceLength], 'int32');
    const yVal = tf.tensor1d(this.validationData.y, 'int32');
    
    console.log(`📊 X train shape: ${xTrain.shape}`);
    console.log(`📊 Y train shape: ${yTrain.shape}`);
    console.log(`📊 X val shape: ${xVal.shape}`);
    console.log(`📊 Y val shape: ${yVal.shape}`);
    
    // Настройки обучения согласно рекомендациям
    const trainingConfig = {
      epochs: this.epochs,
      batchSize: 64, // Оптимальный размер батча
      validationSplit: 0.1, // 10% данных для валидации
      shuffle: true, // Перемешивание данных
      callbacks: {
        onEpochEnd: async (epoch, logs) => {
          const loss = logs.loss.toFixed(4);
          const valLoss = logs.val_loss.toFixed(4);
          const accuracy = logs.accuracy ? logs.accuracy.toFixed(4) : 'N/A';
          
          console.log(`📈 Эпоха ${epoch + 1}/${this.epochs} завершена:`);
          console.log(`   loss=${loss}, val_loss=${valLoss}, accuracy=${accuracy}`);
          
          // Сохраняем модель каждые 2 эпохи
          if ((epoch + 1) % 2 === 0) {
            await this.saveModel(`epoch_${epoch + 1}`);
          }
        },
        onTrainEnd: async () => {
          console.log('🎉 Обучение завершено!');
          await this.saveModel('final');
        }
      }
    };
    
    console.log('🚀 Запуск обучения...');
    console.log(`⚙️ Эпохи: ${this.epochs}, Batch Size: 64, Validation Split: 10%`);
    
    try {
      // Используем все данные для обучения с validationSplit
      const allX = tf.tensor2d([...this.trainingData.x, ...this.validationData.x], 
                               [this.trainingData.x.length + this.validationData.x.length, this.sequenceLength], 'int32');
      const allY = tf.tensor1d([...this.trainingData.y, ...this.validationData.y], 'int32');
      
      const history = await this.model.fit(allX, allY, trainingConfig);
      
      // Очищаем тензоры
      xTrain.dispose();
      yTrain.dispose();
      xVal.dispose();
      yVal.dispose();
      allX.dispose();
      allY.dispose();
      
      return {
        history: history.history,
        finalLoss: history.history.loss[history.history.loss.length - 1],
        finalValLoss: history.history.val_loss[history.history.val_loss.length - 1]
      };
      
    } catch (error) {
      // Очищаем тензоры в случае ошибки
      xTrain.dispose();
      yTrain.dispose();
      xVal.dispose();
      yVal.dispose();
      
      throw error;
    }
  }

  /**
   * Сохранение обученной модели
   */
  async saveModel(suffix = 'trained') {
    console.log(`💾 Сохранение модели (${suffix})...`);
    
    try {
      const modelPath = `./server/neural-models/trained-model-${suffix}`;
      
      // Создаем директорию если не существует
      const dir = path.dirname(modelPath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      
      await this.model.save(`file://${modelPath}`);
      
      // Сохраняем метаданные
      const metadata = {
        timestamp: new Date().toISOString(),
        parameters: this.model.countParams(),
        vocabSize: this.vocabSize,
        sequenceLength: this.sequenceLength,
        architecture: 'three-lstm-attention',
        trainingExamples: this.trainingData.x.length,
        validationExamples: this.validationData.x.length
      };
      
      fs.writeFileSync(`${modelPath}_metadata.json`, JSON.stringify(metadata, null, 2));
      
      console.log(`✅ Модель сохранена: ${modelPath}`);
      return modelPath;
      
    } catch (error) {
      console.error('❌ Ошибка сохранения модели:', error.message);
      throw error;
    }
  }

  /**
   * Тестирование обученной модели
   */
  async testModel(inputText = 'Привет, как дела?') {
    console.log('🧪 Тестирование обученной модели...');
    
    if (!this.model || !this.bpeTokenizer) {
      throw new Error('Модель или токенизатор не готовы');
    }
    
    try {
      // Токенизируем входной текст
      const tokens = this.bpeTokenizer.tokenize(inputText);
      
      // Дополняем до нужной длины
      const paddedTokens = [...tokens];
      while (paddedTokens.length < this.sequenceLength) {
        paddedTokens.unshift(0); // Паддинг в начале
      }
      
      // Берем последние 128 токенов
      const inputSequence = paddedTokens.slice(-this.sequenceLength);
      
      // Создаем тензор
      const inputTensor = tf.tensor2d([inputSequence]);
      
      // Предсказание
      const prediction = this.model.predict(inputTensor);
      const probabilities = await prediction.data();
      
      // Находим топ-5 токенов
      const topTokens = [];
      const probArray = Array.from(probabilities);
      
      for (let i = 0; i < 5; i++) {
        const maxIndex = probArray.indexOf(Math.max(...probArray));
        const probability = probArray[maxIndex];
        
        if (this.bpeTokenizer.reverseVocabulary.has(maxIndex)) {
          const token = this.bpeTokenizer.reverseVocabulary.get(maxIndex);
          topTokens.push({ token, probability, index: maxIndex });
        }
        
        probArray[maxIndex] = -1; // Исключаем из следующих итераций
      }
      
      // Очищаем тензоры
      inputTensor.dispose();
      prediction.dispose();
      
      console.log(`📝 Входной текст: "${inputText}"`);
      console.log(`🔢 Токены: [${inputSequence.slice(0, 10).join(', ')}...]`);
      console.log('🎯 Топ-5 предсказанных токенов:');
      
      topTokens.forEach((item, i) => {
        console.log(`   ${i + 1}. "${item.token}" (${(item.probability * 100).toFixed(2)}%)`);
      });
      
      return {
        inputText,
        inputTokens: inputSequence,
        topPredictions: topTokens
      };
      
    } catch (error) {
      console.error('❌ Ошибка тестирования:', error.message);
      throw error;
    }
  }

  /**
   * Полный цикл обучения
   */
  async runFullTraining() {
    console.log('🎓 ЗАПУСК ПОЛНОГО ЦИКЛА ОБУЧЕНИЯ');
    console.log('=====================================');
    
    try {
      // 1. Инициализация
      await this.initialize();
      
      // 2. Загрузка корпуса
      const corpus = await this.loadRussianCorpus();
      
      // 3. Подготовка данных
      const dataStats = await this.prepareTrainingData(corpus);
      
      // 4. Обучение
      const trainingResults = await this.trainModel();
      
      // 5. Тестирование
      const testResults = await this.testModel();
      
      // 6. Итоговый отчет
      const report = {
        timestamp: new Date().toISOString(),
        dataStats,
        trainingResults,
        testResults,
        modelParams: this.model.countParams(),
        vocabSize: this.vocabSize
      };
      
      // Сохраняем отчет
      fs.writeFileSync('./training-report.json', JSON.stringify(report, null, 2));
      
      console.log('🎉 ОБУЧЕНИЕ ЗАВЕРШЕНО УСПЕШНО!');
      console.log('=====================================');
      console.log(`📊 Финальная loss: ${trainingResults.finalLoss.toFixed(4)}`);
      console.log(`📊 Валидационная loss: ${trainingResults.finalValLoss.toFixed(4)}`);
      console.log(`💾 Отчет сохранен: training-report.json`);
      
      return report;
      
    } catch (error) {
      console.error('❌ КРИТИЧЕСКАЯ ОШИБКА ОБУЧЕНИЯ:', error);
      throw error;
    }
  }
}

module.exports = { NeuralTrainingSystem };