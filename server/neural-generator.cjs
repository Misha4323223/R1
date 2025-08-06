/**
 * NEURAL LANGUAGE GENERATOR
 * Нейросетевая генерация естественного языка на основе трансформера
 */

const tf = require('@tensorflow/tfjs-node');
const { NeuralTokenizer, BPETokenizer } = require('./neural-tokenizer.cjs');
const fs = require('fs');
const path = require('path');

class NeuralLanguageGenerator {
  constructor(config = {}) {
    this.config = {
      vocabSize: config.vocabSize || 1500,
      maxLength: config.maxLength || 50,
      dModel: config.dModel || 256,
      numHeads: config.numHeads || 8,
      numLayers: config.numLayers || 4,
      feedForwardDim: config.feedForwardDim || 512,
      dropoutRate: config.dropoutRate || 0.1,
      learningRate: config.learningRate || 0.001,
      ...config
    };
    
    this.tokenizer = new BPETokenizer(this.config.vocabSize);
    this.model = null;
    this.initialized = false;
  }

  /**
   * Инициализация модели
   */
  async initialize() {
    console.log('🧠 Инициализация нейросетевой модели...');
    
    // Попытка загрузки существующей модели
    if (await this.loadModel()) {
      this.initialized = true;
      return true;
    }
    
    // Создание новой модели
    this.buildModel();
    this.initialized = true;
    console.log('✅ Модель инициализирована');
    return true;
  }

  /**
   * Построение новой архитектуры: три LSTM слоя с Attention механизмом
   */
  buildModel() {
    console.log('🏗️ Создание новой архитектуры: 3 LSTM + Attention...');
    
    // Импортируем новую архитектуру
    const { createThreeLSTMModel } = require('./neural-models/three-lstm-attention-model.cjs');
    
    // Создаем модель с новой архитектурой
    this.model = createThreeLSTMModel();
    
    // Компиляция модели
    this.model.compile({
      optimizer: tf.train.adam(this.config.learningRate),
      loss: 'sparseCategoricalCrossentropy',
      metrics: ['accuracy']
    });
    
    console.log('✅ Новая архитектура создана: 3 LSTM + Attention');
    console.log(`📊 Модель содержит ${this.model.countParams()} параметров`);
    this.model.summary();
  }



  /**
   * Обучение модели
   */
  async train(trainingTexts, epochs = 10, batchSize = 32) {
    if (!this.initialized) {
      await this.initialize();
    }
    
    console.log('🎯 Начинаем обучение модели...');
    
    // Построение словаря если еще не построен
    if (!this.tokenizer.initialized) {
      this.tokenizer.buildBPEVocabulary(trainingTexts);
    }
    
    // Создание тренировочных данных
    const trainingPairs = this.tokenizer.createTrainingPairs(trainingTexts, this.config.maxLength);
    console.log(`📊 Создано ${trainingPairs.length} тренировочных пар`);
    
    // Преобразование в тензоры
    const xs = tf.tensor2d(trainingPairs.map(pair => pair.context));
    const ys = tf.tensor1d(trainingPairs.map(pair => pair.target));
    
    // Обучение
    const history = await this.model.fit(xs, ys, {
      epochs,
      batchSize,
      validationSplit: 0.2,
      callbacks: {
        onEpochEnd: (epoch, logs) => {
          console.log(`Эпоха ${epoch + 1}: loss=${logs.loss.toFixed(4)}, accuracy=${logs.acc.toFixed(4)}`);
        }
      }
    });
    
    // Очистка памяти
    xs.dispose();
    ys.dispose();
    
    console.log('✅ Обучение завершено');
    return history;
  }

  /**
   * Генерация текста
   */
  async generate(prompt, options = {}) {
    if (!this.initialized) {
      await this.initialize();
    }
    
    const {
      maxTokens = 50,
      temperature = 0.8,
      topK = 40,
      topP = 0.9
    } = options;
    
    // Кодирование промпта
    let tokens = this.tokenizer.encode(prompt);
    
    // Генерация токенов
    for (let i = 0; i < maxTokens; i++) {
      // Подготовка контекста
      const context = tokens.slice(-this.config.maxLength);
      while (context.length < this.config.maxLength) {
        context.unshift(this.tokenizer.specialTokens.PAD);
      }
      
      // Создание тензора
      const input = tf.tensor2d([context]);
      
      // Предсказание
      const prediction = this.model.predict(input);
      const logits = prediction.dataSync();
      
      // Применение temperature
      const scaledLogits = logits.map(logit => logit / temperature);
      
      // Сэмплирование следующего токена
      const nextToken = this.sampleToken(scaledLogits, topK, topP);
      
      // Очистка памяти
      input.dispose();
      prediction.dispose();
      
      // Проверка на конец генерации
      if (nextToken === this.tokenizer.specialTokens.EOS) {
        break;
      }
      
      tokens.push(nextToken);
    }
    
    // Декодирование результата
    const generated = this.tokenizer.decode(tokens);
    return generated;
  }

  /**
   * Сэмплирование токена с учетом temperature, top-k и top-p
   */
  sampleToken(logits, topK, topP) {
    // Применение softmax
    const expLogits = logits.map(Math.exp);
    const sumExp = expLogits.reduce((a, b) => a + b, 0);
    const probabilities = expLogits.map(exp => exp / sumExp);
    
    // Top-K фильтрация
    const topKIndices = probabilities
      .map((prob, index) => ({ prob, index }))
      .sort((a, b) => b.prob - a.prob)
      .slice(0, topK);
    
    // Top-P фильтрация
    let cumulativeProb = 0;
    const topPIndices = [];
    
    for (const item of topKIndices) {
      cumulativeProb += item.prob;
      topPIndices.push(item);
      if (cumulativeProb >= topP) break;
    }
    
    // Сэмплирование
    const totalProb = topPIndices.reduce((sum, item) => sum + item.prob, 0);
    let random = Math.random() * totalProb;
    
    for (const item of topPIndices) {
      random -= item.prob;
      if (random <= 0) {
        return item.index;
      }
    }
    
    return topPIndices[0].index;
  }

  /**
   * Сохранение модели
   */
  async saveModel(modelPath = 'neural-models/booomerangs-model') {
    if (!this.model) {
      throw new Error('Модель не инициализирована');
    }
    
    // Создание директории если не существует
    if (!fs.existsSync(modelPath)) {
      fs.mkdirSync(modelPath, { recursive: true });
    }
    
    // Сохранение модели
    await this.model.save(`file://${modelPath}/model.json`);
    
    // Сохранение токенизатора
    this.tokenizer.save(path.join(modelPath, 'tokenizer.json'));
    
    // Сохранение конфигурации
    fs.writeFileSync(
      path.join(modelPath, 'config.json'),
      JSON.stringify(this.config, null, 2)
    );
    
    console.log(`💾 Модель сохранена: ${modelPath}`);
  }

  /**
   * Загрузка модели
   */
  async loadModel(modelPath = 'neural-models/booomerangs-model') {
    try {
      const configPath = path.join(modelPath, 'config.json');
      const tokenizerPath = path.join(modelPath, 'tokenizer.json');
      const modelFile = path.join(modelPath, 'model.json');
      
      if (!fs.existsSync(configPath) || !fs.existsSync(tokenizerPath) || !fs.existsSync(modelFile)) {
        console.log('⚠️ Файлы модели не найдены, создаем новую');
        return false;
      }
      
      // Загрузка конфигурации
      const config = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
      this.config = { ...this.config, ...config };
      
      // Загрузка токенизатора
      this.tokenizer = new BPETokenizer(this.config.vocabSize);
      this.tokenizer.load(tokenizerPath);
      
      // Загрузка модели
      this.model = await tf.loadLayersModel(`file://${modelFile}`);
      
      console.log('✅ Модель загружена успешно');
      return true;
      
    } catch (error) {
      console.error('❌ Ошибка загрузки модели:', error);
      return false;
    }
  }

  /**
   * Получение статистики модели
   */
  getStats() {
    return {
      config: this.config,
      tokenizerStats: this.tokenizer.getStats(),
      modelLoaded: !!this.model,
      initialized: this.initialized
    };
  }
}

module.exports = { NeuralLanguageGenerator };