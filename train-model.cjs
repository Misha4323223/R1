/**
 * Скрипт для обучения нейронной модели BOOOMERANGS на качественном корпусе
 */

const fs = require('fs');
const tf = require('@tensorflow/tfjs-node');

class ModelTrainer {
  constructor() {
    this.neuralCore = null;
    this.bpeTokenizer = null;
    this.trainingData = [];
    this.validationData = [];
  }

  async initialize() {
    console.log('🚀 Инициализация системы обучения...');
    
    // Инициализируем BPE токенизатор
    const { BPETokenizer } = require('./server/bpe-tokenizer.cjs');
    this.bpeTokenizer = new BPETokenizer();
    await this.bpeTokenizer.initialize();
    
    // Инициализируем нейронное ядро
    const { BooomerangsNeuralCore } = require('./server/neural-network-core.cjs');
    this.neuralCore = new BooomerangsNeuralCore();
    await this.neuralCore.initialize();
    
    console.log('✅ Система обучения готова');
  }

  loadTrainingCorpus() {
    console.log('📚 Загрузка обучающего корпуса...');
    
    const corpusText = fs.readFileSync('./training-corpus.txt', 'utf8');
    const sentences = corpusText.split('\n').filter(line => line.trim().length > 0);
    
    console.log(`📊 Загружено ${sentences.length} предложений`);
    
    // Создаем пары вход-выход для обучения
    const pairs = [];
    
    for (let i = 0; i < sentences.length - 1; i++) {
      const input = sentences[i];
      const target = sentences[i + 1];
      
      if (input.length > 10 && target.length > 10) {
        pairs.push({ input, target });
      }
    }
    
    // Разделяем на обучающую и валидационную выборки (80/20)
    const splitIndex = Math.floor(pairs.length * 0.8);
    this.trainingData = pairs.slice(0, splitIndex);
    this.validationData = pairs.slice(splitIndex);
    
    console.log(`✅ Обучающих пар: ${this.trainingData.length}`);
    console.log(`✅ Валидационных пар: ${this.validationData.length}`);
  }

  prepareTrainingBatch(pairs, batchSize = 8) {
    const batch = pairs.slice(0, batchSize);
    const maxLength = this.neuralCore.maxSequenceLength;
    
    const inputTokens = [];
    const targetTokens = [];
    
    for (const pair of batch) {
      // Токенизируем входную последовательность
      const inputIds = this.bpeTokenizer.tokenize(pair.input);
      const targetIds = this.bpeTokenizer.tokenize(pair.target);
      
      // Обрезаем или дополняем до maxLength
      const paddedInput = this.padSequence(inputIds, maxLength);
      const paddedTarget = this.padSequence(targetIds, maxLength);
      
      inputTokens.push(paddedInput);
      targetTokens.push(paddedTarget);
    }
    
    // Конвертируем в тензоры с правильным типом
    const inputTensor = tf.tensor2d(inputTokens, undefined, 'int32');
    const targetTensor = tf.tensor2d(targetTokens, undefined, 'int32');
    
    // Создаем one-hot векторы для целей
    const targetOneHot = tf.oneHot(targetTensor, this.neuralCore.vocabSize);
    
    return { inputs: inputTensor, targets: targetOneHot };
  }

  padSequence(sequence, maxLength) {
    const padToken = this.bpeTokenizer.specialTokens['<PAD>'];
    
    if (sequence.length >= maxLength) {
      return sequence.slice(0, maxLength);
    }
    
    const padded = [...sequence];
    while (padded.length < maxLength) {
      padded.push(padToken);
    }
    
    return padded;
  }

  async trainModel() {
    console.log('🎓 Начинаем обучение модели...');
    
    const batchSize = 4; // Маленький batch для стабильности
    const epochs = 10;
    const stepsPerEpoch = Math.floor(this.trainingData.length / batchSize);
    
    for (let epoch = 0; epoch < epochs; epoch++) {
      console.log(`\n📚 Эпоха ${epoch + 1}/${epochs}`);
      
      let totalLoss = 0;
      let stepCount = 0;
      
      // Перемешиваем данные
      const shuffledData = [...this.trainingData].sort(() => Math.random() - 0.5);
      
      for (let step = 0; step < stepsPerEpoch; step++) {
        const batchStart = step * batchSize;
        const batchEnd = Math.min(batchStart + batchSize, shuffledData.length);
        const batchData = shuffledData.slice(batchStart, batchEnd);
        
        if (batchData.length === 0) break;
        
        try {
          const { inputs, targets } = this.prepareTrainingBatch(batchData, batchSize);
          
          // Обучаем модель на батче
          const history = await this.neuralCore.model.fit(inputs, targets, {
            epochs: 1,
            verbose: 0,
            batchSize: batchData.length
          });
          
          const loss = history.history.loss[0];
          totalLoss += loss;
          stepCount++;
          
          // Очищаем тензоры
          inputs.dispose();
          targets.dispose();
          
          if (step % 10 === 0) {
            console.log(`   Шаг ${step}/${stepsPerEpoch}, Loss: ${loss.toFixed(4)}`);
          }
          
        } catch (error) {
          console.error(`❌ Ошибка на шаге ${step}:`, error.message);
          continue;
        }
      }
      
      const avgLoss = totalLoss / stepCount;
      console.log(`📊 Средняя потеря за эпоху: ${avgLoss.toFixed(4)}`);
      
      // Валидация каждые 2 эпохи
      if ((epoch + 1) % 2 === 0) {
        await this.validateModel();
      }
    }
    
    console.log('✅ Обучение завершено!');
  }

  async validateModel() {
    console.log('🔍 Валидация модели...');
    
    try {
      // Тестируем генерацию без сложной валидации
      const testResponse = await this.neuralCore.generateText('Привет, как дела?', {
        maxLength: 20,
        temperature: 0.8
      });
      
      console.log('🧪 Тестовая генерация:', testResponse);
      
    } catch (error) {
      console.error('❌ Ошибка валидации:', error.message);
    }
  }

  async saveModel() {
    console.log('💾 Сохранение обученной модели...');
    
    try {
      await this.neuralCore.saveModel('./neural-models/booomerangs-model');
      console.log('✅ Модель сохранена успешно');
    } catch (error) {
      console.error('❌ Ошибка сохранения:', error.message);
    }
  }

  async run() {
    try {
      await this.initialize();
      this.loadTrainingCorpus();
      await this.trainModel();
      await this.saveModel();
      
      console.log('\n🎉 Обучение модели завершено успешно!');
      console.log('🔄 Перезапустите сервер для загрузки новой модели');
      
    } catch (error) {
      console.error('❌ Критическая ошибка обучения:', error);
    }
  }
}

// Запускаем обучение
const trainer = new ModelTrainer();
trainer.run().then(() => {
  console.log('🏁 Скрипт обучения завершен');
  process.exit(0);
}).catch(error => {
  console.error('💥 Фатальная ошибка:', error);
  process.exit(1);
});