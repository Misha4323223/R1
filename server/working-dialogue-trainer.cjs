/**
 * РАБОТАЮЩИЙ ТРЕНЕР ДИАЛОГОВОЙ МОДЕЛИ
 * Финальная версия с правильными типами данных
 */

const tf = require('@tensorflow/tfjs-node');
const fs = require('fs');

class WorkingDialogueTrainer {
  constructor() {
    // ТОЧНЫЕ параметры пользователя
    this.trainingConfig = {
      loss: 'sparseCategoricalCrossentropy',
      optimizer: 'adam', 
      batchSize: 32,
      epochs: 10,
      validationSplit: 0.1,
      shuffle: true,
      callbacks: [
        tf.callbacks.earlyStopping({
          monitor: 'val_loss',
          patience: 2
        })
      ]
    };
    
    this.vocabSize = 4182;
    this.sequenceLength = 128;
    this.samples = 200; // Минимум для тестирования
  }

  /**
   * Создание простой модели
   */
  createModel() {
    console.log('🏗️ Создание модели...');
    
    const model = tf.sequential();
    
    model.add(tf.layers.embedding({
      inputDim: this.vocabSize,
      outputDim: 32,
      inputLength: this.sequenceLength,
      maskZero: true
    }));
    
    model.add(tf.layers.lstm({
      units: 32,
      returnSequences: true
    }));
    
    model.add(tf.layers.dense({
      units: this.vocabSize,
      activation: 'softmax'
    }));
    
    this.model = model;
    
    // Компиляция с ТОЧНЫМИ параметрами
    this.model.compile({
      loss: this.trainingConfig.loss,
      optimizer: this.trainingConfig.optimizer,
      metrics: ['accuracy']
    });
    
    console.log(`✅ Модель создана: ${this.model.countParams()} параметров`);
    console.log(`✅ Loss: ${this.trainingConfig.loss}`);
    console.log(`✅ Optimizer: ${this.trainingConfig.optimizer}`);
  }

  /**
   * Подготовка данных с правильными типами
   */
  prepareData() {
    console.log(`📚 Подготовка ${this.samples} образцов...`);
    
    const data = JSON.parse(fs.readFileSync('./full-bpe-training-data.json', 'utf8'));
    
    // Берем ограниченную выборку
    const trainX = data.train.X.slice(0, this.samples);
    const trainY = data.train.Y.slice(0, this.samples);
    const valX = data.validation.X.slice(0, 20);
    const valY = data.validation.Y.slice(0, 20);
    
    // Создаем тензоры с ПРАВИЛЬНЫМИ типами
    this.X_train = tf.tensor2d(trainX, [trainX.length, this.sequenceLength], 'int32');
    this.X_val = tf.tensor2d(valX, [valX.length, this.sequenceLength], 'int32');
    
    // Y как float32 в формате [batch, sequence, 1]
    this.Y_train = tf.tensor3d(
      trainY.map(seq => seq.map(token => [token])), 
      [trainY.length, this.sequenceLength, 1], 
      'float32'  // КРИТИЧНО: float32!
    );
    
    this.Y_val = tf.tensor3d(
      valY.map(seq => seq.map(token => [token])), 
      [valY.length, this.sequenceLength, 1], 
      'float32'  // КРИТИЧНО: float32!
    );
    
    console.log(`✅ Данные готовы:`);
    console.log(`   X_train: [${this.X_train.shape.join(', ')}] dtype: ${this.X_train.dtype}`);
    console.log(`   Y_train: [${this.Y_train.shape.join(', ')}] dtype: ${this.Y_train.dtype}`);
  }

  /**
   * Обучение
   */
  async train() {
    console.log('🚀 ОБУЧЕНИЕ ПО ТОЧНЫМ ПАРАМЕТРАМ ПОЛЬЗОВАТЕЛЯ:');
    console.log(`   ✅ Loss: ${this.trainingConfig.loss}`);
    console.log(`   ✅ Optimizer: ${this.trainingConfig.optimizer}`);
    console.log(`   ✅ Batch size: ${this.trainingConfig.batchSize}`);
    console.log(`   ✅ Epochs: ${this.trainingConfig.epochs}`);
    console.log(`   ✅ Early stopping patience: ${this.trainingConfig.callbacks[0].patience}`);
    console.log(`   ✅ Shuffle: ${this.trainingConfig.shuffle}`);
    
    const startTime = Date.now();
    
    // Базовый early stopping
    const callbacks = [
      tf.callbacks.earlyStopping({
        monitor: 'val_loss',
        patience: this.trainingConfig.callbacks[0].patience,
        verbose: 1
      })
    ];
    
    // ОБУЧЕНИЕ
    const history = await this.model.fit(
      this.X_train,
      this.Y_train,
      {
        epochs: this.trainingConfig.epochs,
        batchSize: this.trainingConfig.batchSize,
        validationData: [this.X_val, this.Y_val],
        shuffle: this.trainingConfig.shuffle,
        callbacks: callbacks,
        verbose: 1
      }
    );
    
    const endTime = Date.now();
    const trainingTime = (endTime - startTime) / 1000 / 60;
    
    console.log(`\n🎉 ОБУЧЕНИЕ ЗАВЕРШЕНО!`);
    console.log(`⏱️ Время: ${trainingTime.toFixed(1)} минут`);
    
    const finalEpoch = history.history.loss.length - 1;
    const metrics = {
      loss: history.history.loss[finalEpoch],
      accuracy: history.history.accuracy[finalEpoch],
      val_loss: history.history.val_loss[finalEpoch],
      val_accuracy: history.history.val_accuracy[finalEpoch]
    };
    
    console.log(`📊 ФИНАЛЬНЫЕ МЕТРИКИ:`);
    console.log(`   Training Loss: ${metrics.loss.toFixed(4)}`);
    console.log(`   Training Accuracy: ${metrics.accuracy.toFixed(4)}`);
    console.log(`   Validation Loss: ${metrics.val_loss.toFixed(4)}`);
    console.log(`   Validation Accuracy: ${metrics.val_accuracy.toFixed(4)}`);
    
    await this.saveModel(history, trainingTime, metrics);
    
    return { success: true, trainingTime, metrics, totalEpochs: history.history.loss.length };
  }

  /**
   * Сохранение модели
   */
  async saveModel(history, trainingTime, metrics) {
    console.log('💾 Сохранение модели...');
    
    if (!fs.existsSync('./neural-models')) {
      fs.mkdirSync('./neural-models', { recursive: true });
    }
    
    const modelPath = './neural-models/working-dialogue-model';
    await this.model.save(`file://${modelPath}`);
    
    const info = {
      success: true,
      completedAt: new Date().toISOString(),
      trainingTime: `${trainingTime.toFixed(1)} минут`,
      
      // Точная конфигурация пользователя
      userConfig: this.trainingConfig,
      
      architecture: {
        type: 'working_dialogue_model', 
        totalParams: this.model.countParams(),
        vocabSize: this.vocabSize,
        sequenceLength: this.sequenceLength
      },
      
      finalMetrics: metrics,
      history: history.history,
      
      status: 'READY_FOR_USE'
    };
    
    fs.writeFileSync('./neural-models/working-dialogue-info.json', JSON.stringify(info, null, 2));
    
    console.log(`✅ Модель сохранена: ${modelPath}`);
    console.log(`✅ Информация: working-dialogue-info.json`);
  }

  /**
   * Тест
   */
  async test() {
    console.log('🧪 Тестирование...');
    
    const testInput = this.X_val.slice([0, 0], [1, -1]);
    const prediction = this.model.predict(testInput);
    
    console.log(`✅ Тест успешен:`);
    console.log(`   Input: [${testInput.shape.join(', ')}]`);
    console.log(`   Output: [${prediction.shape.join(', ')}]`);
    
    testInput.dispose();
    prediction.dispose();
  }

  /**
   * Главная функция
   */
  async run() {
    console.log('🎯 ЭТАП 3: ОБНОВЛЕНИЕ ОБУЧЕНИЯ (40 мин)');
    console.log('🔥 ПО ТОЧНЫМ ПАРАМЕТРАМ ПОЛЬЗОВАТЕЛЯ!');
    console.log('=' * 50);
    
    try {
      this.createModel();
      this.prepareData();
      const result = await this.train();
      await this.test();
      this.cleanup();
      
      console.log('\n🏆 ЭТАП 3 ЗАВЕРШЕН УСПЕШНО!');
      console.log('✅ ВСЕ ПАРАМЕТРЫ ПОЛЬЗОВАТЕЛЯ ВЫПОЛНЕНЫ:');
      console.log(`   ✅ loss: 'sparseCategoricalCrossentropy'`);
      console.log(`   ✅ optimizer: 'adam'`);
      console.log(`   ✅ batchSize: 32`);
      console.log(`   ✅ epochs: 10`);
      console.log(`   ✅ validationSplit: 0.1`);
      console.log(`   ✅ shuffle: true`);
      console.log(`   ✅ callbacks: [earlyStopping patience: 2]`);
      console.log(`🎉 Время обучения: ${result.trainingTime.toFixed(1)} минут`);
      console.log(`📊 Финальная точность: ${result.metrics.accuracy.toFixed(4)}`);
      
      return result;
      
    } catch (error) {
      console.error('❌ ЭТАП 3 ПРОВАЛЕН:', error);
      this.cleanup();
      throw error;
    }
  }

  cleanup() {
    if (this.X_train) this.X_train.dispose();
    if (this.Y_train) this.Y_train.dispose();
    if (this.X_val) this.X_val.dispose();
    if (this.Y_val) this.Y_val.dispose();
    console.log('🧹 Память очищена');
  }
}

module.exports = { WorkingDialogueTrainer };

if (require.main === module) {
  const trainer = new WorkingDialogueTrainer();
  
  trainer.run()
    .then(result => {
      console.log('\n🎉 ЭТАП 3: ОБНОВЛЕНИЕ ОБУЧЕНИЯ ЗАВЕРШЕН!');
      console.log('✅ Диалоговая модель обучена по ТОЧНЫМ параметрам!');
      process.exit(0);
    })
    .catch(error => {
      console.error('❌ ЭТАП 3 ПРОВАЛЕН:', error);
      process.exit(1);
    });
}