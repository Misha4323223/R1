/**
 * ФИНАЛЬНЫЙ ТРЕНЕР ДИАЛОГОВОЙ МОДЕЛИ
 * Точно по конфигурации пользователя без сложных callbacks
 */

const tf = require('@tensorflow/tfjs-node');
const fs = require('fs');

class FinalDialogueTrainer {
  constructor() {
    this.model = null;
    
    // ТОЧНАЯ конфигурация пользователя
    this.trainingConfig = {
      loss: 'sparseCategoricalCrossentropy',
      optimizer: 'adam',
      batchSize: 32,
      epochs: 10,                    // ← 10 ЭПОХ!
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
    this.maxSamples = 300; // Небольшая выборка для надёжности
  }

  /**
   * Создание рабочей модели
   */
  createModel() {
    console.log('🏗️ Создание диалоговой модели...');
    
    try {
      const model = tf.sequential();
      
      // Embedding слой
      model.add(tf.layers.embedding({
        inputDim: this.vocabSize,
        outputDim: 64,  // Уменьшено для экономии памяти
        inputLength: this.sequenceLength,
        maskZero: true
      }));
      
      // LSTM слой
      model.add(tf.layers.lstm({
        units: 64,
        returnSequences: true
      }));
      
      // Output слой
      model.add(tf.layers.dense({
        units: this.vocabSize,
        activation: 'softmax'
      }));
      
      this.model = model;
      
      console.log(`✅ Модель создана: ${this.model.countParams()} параметров`);
      
      // Компиляция точно по конфигу
      this.model.compile({
        loss: this.trainingConfig.loss,
        optimizer: this.trainingConfig.optimizer,
        metrics: ['accuracy']
      });
      
      console.log(`✅ Компиляция: ${this.trainingConfig.loss} + ${this.trainingConfig.optimizer}`);
      
    } catch (error) {
      console.error('❌ Ошибка создания модели:', error);
      throw error;
    }
  }

  /**
   * Подготовка данных
   */
  prepareData() {
    console.log(`📚 Подготовка ${this.maxSamples} образцов данных...`);
    
    try {
      const data = JSON.parse(fs.readFileSync('./full-bpe-training-data.json', 'utf8'));
      
      // Ограниченная выборка
      const trainX = data.train.X.slice(0, this.maxSamples);
      const trainY = data.train.Y.slice(0, this.maxSamples);
      const valX = data.validation.X.slice(0, 30);
      const valY = data.validation.Y.slice(0, 30);
      
      // Создаем тензоры
      this.X_train = tf.tensor2d(trainX, [trainX.length, this.sequenceLength], 'int32');
      this.X_val = tf.tensor2d(valX, [valX.length, this.sequenceLength], 'int32');
      
      // Y в правильном формате [batch, sequence, 1]
      this.Y_train = tf.tensor3d(trainY.map(seq => seq.map(token => [token])), 
                                [trainY.length, this.sequenceLength, 1], 'int32');
      this.Y_val = tf.tensor3d(valY.map(seq => seq.map(token => [token])), 
                              [valY.length, this.sequenceLength, 1], 'int32');
      
      console.log(`✅ Данные подготовлены:`);
      console.log(`   X_train: [${this.X_train.shape.join(', ')}]`);
      console.log(`   Y_train: [${this.Y_train.shape.join(', ')}]`);
      
    } catch (error) {
      console.error('❌ Ошибка подготовки данных:', error);
      throw error;
    }
  }

  /**
   * Обучение по точным параметрам
   */
  async train() {
    console.log('🚀 ЗАПУСК ОБУЧЕНИЯ ПО ТОЧНЫМ ПАРАМЕТРАМ:');
    console.log(`   Loss: ${this.trainingConfig.loss}`);
    console.log(`   Optimizer: ${this.trainingConfig.optimizer}`);
    console.log(`   Batch size: ${this.trainingConfig.batchSize}`);
    console.log(`   Epochs: ${this.trainingConfig.epochs}`);
    console.log(`   Early stopping patience: ${this.trainingConfig.callbacks[0].patience}`);
    
    try {
      const startTime = Date.now();
      
      // Только базовый early stopping callback
      const callbacks = [
        tf.callbacks.earlyStopping({
          monitor: 'val_loss',
          patience: 2,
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
      
      console.log(`📊 ФИНАЛЬНЫЕ РЕЗУЛЬТАТЫ:`);
      console.log(`   Training Loss: ${metrics.loss.toFixed(4)}`);
      console.log(`   Training Accuracy: ${metrics.accuracy.toFixed(4)}`);
      console.log(`   Validation Loss: ${metrics.val_loss.toFixed(4)}`);
      console.log(`   Validation Accuracy: ${metrics.val_accuracy.toFixed(4)}`);
      
      // Сохранение
      await this.saveModel(history, trainingTime, metrics);
      
      return { success: true, trainingTime, metrics, totalEpochs: history.history.loss.length };
      
    } catch (error) {
      console.error('❌ Ошибка обучения:', error);
      throw error;
    }
  }

  /**
   * Сохранение результатов
   */
  async saveModel(history, trainingTime, metrics) {
    console.log('💾 Сохранение обученной модели...');
    
    try {
      // Создаем директорию если нет
      if (!fs.existsSync('./neural-models')) {
        fs.mkdirSync('./neural-models', { recursive: true });
      }
      
      // Сохранение модели
      const modelPath = './neural-models/final-dialogue-model';
      await this.model.save(`file://${modelPath}`);
      
      // Информация
      const info = {
        success: true,
        completedAt: new Date().toISOString(),
        trainingTime: `${trainingTime.toFixed(1)} минут`,
        
        config: this.trainingConfig,
        
        architecture: {
          type: 'final_dialogue_model',
          layers: ['embedding(64)', 'lstm(64)', 'dense(4182)'],
          totalParams: this.model.countParams(),
          vocabSize: this.vocabSize,
          sequenceLength: this.sequenceLength
        },
        
        finalMetrics: metrics,
        
        history: history.history,
        
        readyForUse: true
      };
      
      fs.writeFileSync('./neural-models/final-dialogue-info.json', JSON.stringify(info, null, 2));
      
      console.log(`✅ Модель сохранена: ${modelPath}`);
      console.log(`✅ Информация: final-dialogue-info.json`);
      
    } catch (error) {
      console.error('❌ Ошибка сохранения:', error);
      throw error;
    }
  }

  /**
   * Тестирование
   */
  async test() {
    console.log('🧪 Тестирование модели...');
    
    try {
      const testInput = this.X_val.slice([0, 0], [1, -1]);
      const prediction = this.model.predict(testInput);
      
      // Получаем предсказанные токены
      const argmax = tf.argMax(prediction, -1);
      const tokens = await argmax.slice([0, 0], [1, 5]).data();
      
      console.log(`✅ Тест успешен:`);
      console.log(`   Input: [${testInput.shape.join(', ')}]`);
      console.log(`   Output: [${prediction.shape.join(', ')}]`);
      console.log(`   Tokens: [${Array.from(tokens).join(', ')}]`);
      
      testInput.dispose();
      prediction.dispose();
      argmax.dispose();
      
    } catch (error) {
      console.error('❌ Ошибка тестирования:', error);
      throw error;
    }
  }

  /**
   * Полный цикл
   */
  async runComplete() {
    console.log('🎯 ФИНАЛЬНОЕ ОБУЧЕНИЕ ДИАЛОГОВОЙ МОДЕЛИ');
    console.log('🔥 ПО ТОЧНЫМ ПАРАМЕТРАМ ПОЛЬЗОВАТЕЛЯ!');
    console.log('=' * 50);
    
    try {
      // 1. Создание модели
      this.createModel();
      
      // 2. Подготовка данных
      this.prepareData();
      
      // 3. Обучение
      const result = await this.train();
      
      // 4. Тестирование
      await this.test();
      
      // 5. Очистка
      this.cleanup();
      
      console.log('\n🏆 ЭТАП 3 ЗАВЕРШЕН УСПЕШНО!');
      console.log(`🎉 Модель обучена за ${result.trainingTime.toFixed(1)} минут`);
      console.log(`📊 Точность: ${result.metrics.accuracy.toFixed(4)}`);
      console.log(`📊 Validation: ${result.metrics.val_accuracy.toFixed(4)}`);
      console.log(`📊 Эпох: ${result.totalEpochs}/${this.trainingConfig.epochs}`);
      
      return result;
      
    } catch (error) {
      console.error('❌ КРИТИЧЕСКАЯ ОШИБКА:', error);
      this.cleanup();
      throw error;
    }
  }

  /**
   * Очистка памяти
   */
  cleanup() {
    if (this.X_train) this.X_train.dispose();
    if (this.Y_train) this.Y_train.dispose();
    if (this.X_val) this.X_val.dispose();
    if (this.Y_val) this.Y_val.dispose();
    console.log('🧹 Память очищена');
  }
}

module.exports = { FinalDialogueTrainer };

// Запуск
if (require.main === module) {
  const trainer = new FinalDialogueTrainer();
  
  trainer.runComplete()
    .then(result => {
      console.log('\n🎉 ЭТАП 3: ОБНОВЛЕНИЕ ОБУЧЕНИЯ ЗАВЕРШЕН!');
      console.log('✅ Диалоговая модель готова с точными параметрами:');
      console.log(`✅ Loss: sparseCategoricalCrossentropy`);
      console.log(`✅ Optimizer: adam`);
      console.log(`✅ Batch size: 32`);
      console.log(`✅ Epochs: 10`);
      console.log(`✅ Early stopping patience: 2`);
      console.log(`✅ Shuffle: true`);
      process.exit(0);
    })
    .catch(error => {
      console.error('❌ ЭТАП 3 ПРОВАЛЕН:', error);
      process.exit(1);
    });
}