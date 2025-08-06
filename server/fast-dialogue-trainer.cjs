/**
 * БЫСТРОЕ ОБУЧЕНИЕ ДИАЛОГОВОЙ МОДЕЛИ 
 * Использует меньший объем данных и упрощенную архитектуру для избежания проблем с памятью
 */

const tf = require('@tensorflow/tfjs-node');
const fs = require('fs');

class FastDialogueTrainer {
  constructor() {
    this.model = null;
    
    // Конфигурация как запросил пользователь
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
    this.maxSamples = 1000; // Ограничиваем для быстрого обучения
  }

  /**
   * Создание упрощенной модели для тестирования
   */
  createSimpleModel() {
    console.log('🏗️ Создание упрощенной модели для обучения...');
    
    try {
      const input = tf.input({ shape: [this.sequenceLength], name: 'input' });
      
      // Embedding слой с mask_zero
      const embedding = tf.layers.embedding({
        inputDim: this.vocabSize,
        outputDim: 256,
        inputLength: this.sequenceLength,
        maskZero: true,
        name: 'embedding'
      }).apply(input);
      
      // Один LSTM слой
      const lstm = tf.layers.lstm({
        units: 256,
        returnSequences: true,
        name: 'lstm'
      }).apply(embedding);
      
      // TimeDistributed Dense для каждого временного шага
      const timeDistributed = tf.layers.timeDistributed({
        layer: tf.layers.dense({
          units: this.vocabSize,
          activation: 'softmax',
          name: 'output_dense'
        }),
        name: 'time_distributed'
      }).apply(lstm);
      
      this.model = tf.model({ inputs: input, outputs: timeDistributed });
      
      console.log(`✅ Упрощенная модель создана: ${this.model.countParams()} параметров`);
      
      // Компилируем
      this.model.compile({
        loss: this.trainingConfig.loss,
        optimizer: this.trainingConfig.optimizer,
        metrics: ['accuracy']
      });
      
      console.log(`✅ Модель скомпилирована с loss: ${this.trainingConfig.loss}`);
      return true;
      
    } catch (error) {
      console.error('❌ Ошибка создания модели:', error);
      throw error;
    }
  }

  /**
   * Загрузка ограниченного набора данных
   */
  loadLimitedData() {
    console.log(`📚 Загрузка ${this.maxSamples} образцов для быстрого обучения...`);
    
    try {
      const data = JSON.parse(fs.readFileSync('./full-bpe-training-data.json', 'utf8'));
      
      // Берем только первые N образцов
      const limitedTrainX = data.train.X.slice(0, this.maxSamples);
      const limitedTrainY = data.train.Y.slice(0, this.maxSamples);
      
      const limitedValX = data.validation.X.slice(0, Math.floor(this.maxSamples * 0.1));
      const limitedValY = data.validation.Y.slice(0, Math.floor(this.maxSamples * 0.1));
      
      console.log(`📊 Ограниченные данные:`);
      console.log(`   Train: ${limitedTrainX.length} образцов`);
      console.log(`   Validation: ${limitedValX.length} образцов`);
      
      // Создаем тензоры
      this.trainX = tf.tensor2d(limitedTrainX, [limitedTrainX.length, this.sequenceLength], 'int32');
      this.trainY = tf.tensor2d(limitedTrainY, [limitedTrainY.length, this.sequenceLength], 'int32');
      this.valX = tf.tensor2d(limitedValX, [limitedValX.length, this.sequenceLength], 'int32');
      this.valY = tf.tensor2d(limitedValY, [limitedValY.length, this.sequenceLength], 'int32');
      
      console.log(`✅ Тензоры созданы:`);
      console.log(`   Train X: [${this.trainX.shape.join(', ')}]`);
      console.log(`   Train Y: [${this.trainY.shape.join(', ')}]`);
      console.log(`   Val X: [${this.valX.shape.join(', ')}]`);
      console.log(`   Val Y: [${this.valY.shape.join(', ')}]`);
      
      return true;
      
    } catch (error) {
      console.error('❌ Ошибка загрузки данных:', error);
      throw error;
    }
  }

  /**
   * Быстрое обучение модели
   */
  async trainFast() {
    console.log('🚀 Начинаем быстрое обучение...');
    console.log(`🎯 Параметры:`);
    console.log(`   Epochs: ${this.trainingConfig.epochs}`);
    console.log(`   Batch size: ${this.trainingConfig.batchSize}`);
    console.log(`   Early stopping patience: ${this.trainingConfig.callbacks[0].patience}`);
    
    try {
      const startTime = Date.now();
      
      // Создаем callback только для early stopping (без restoreBestWeights)
      const callbacks = [
        tf.callbacks.earlyStopping({
          monitor: 'val_loss',
          patience: this.trainingConfig.callbacks[0].patience,
          verbose: 1
        }),
        {
          onEpochEnd: async (epoch, logs) => {
            console.log(`📈 Эпоха ${epoch + 1}/${this.trainingConfig.epochs}:`);
            console.log(`   Loss: ${logs.loss.toFixed(4)}`);
            console.log(`   Accuracy: ${logs.accuracy.toFixed(4)}`);
            console.log(`   Val Loss: ${logs.val_loss.toFixed(4)}`);
            console.log(`   Val Accuracy: ${logs.val_accuracy.toFixed(4)}`);
          }
        }
      ];
      
      // ЗАПУСК ОБУЧЕНИЯ
      const history = await this.model.fit(
        this.trainX,
        this.trainY,
        {
          epochs: this.trainingConfig.epochs,
          batchSize: this.trainingConfig.batchSize,
          validationData: [this.valX, this.valY],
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
      console.log(`📊 Финальные метрики:`);
      console.log(`   Loss: ${history.history.loss[finalEpoch].toFixed(4)}`);
      console.log(`   Accuracy: ${history.history.accuracy[finalEpoch].toFixed(4)}`);
      console.log(`   Val Loss: ${history.history.val_loss[finalEpoch].toFixed(4)}`);
      console.log(`   Val Accuracy: ${history.history.val_accuracy[finalEpoch].toFixed(4)}`);
      
      // Сохраняем модель
      await this.saveModel(history, trainingTime);
      
      return {
        success: true,
        trainingTime,
        finalMetrics: {
          loss: history.history.loss[finalEpoch],
          accuracy: history.history.accuracy[finalEpoch],
          val_loss: history.history.val_loss[finalEpoch],
          val_accuracy: history.history.val_accuracy[finalEpoch]
        },
        history: history.history
      };
      
    } catch (error) {
      console.error('❌ Ошибка обучения:', error);
      throw error;
    }
  }

  /**
   * Сохранение обученной модели
   */
  async saveModel(history, trainingTime) {
    console.log('💾 Сохранение обученной модели...');
    
    try {
      // Сохраняем модель
      const modelPath = './neural-models/fast-dialogue-model';
      await this.model.save(`file://${modelPath}`);
      
      // Информация об обучении
      const trainingInfo = {
        completedAt: new Date().toISOString(),
        trainingTime: `${trainingTime.toFixed(1)} минут`,
        config: this.trainingConfig,
        architecture: {
          type: 'simplified_sequence_model',
          vocabSize: this.vocabSize,
          sequenceLength: this.sequenceLength,
          totalParams: this.model.countParams(),
          layers: ['embedding', 'lstm', 'timeDistributed']
        },
        dataInfo: {
          trainSamples: this.maxSamples,
          valSamples: Math.floor(this.maxSamples * 0.1)
        },
        history: history.history
      };
      
      fs.writeFileSync('./neural-models/fast-dialogue-info.json', JSON.stringify(trainingInfo, null, 2));
      
      console.log(`✅ Модель сохранена в ${modelPath}`);
      console.log(`✅ Информация сохранена в fast-dialogue-info.json`);
      
    } catch (error) {
      console.error('❌ Ошибка сохранения:', error);
      throw error;
    }
  }

  /**
   * Тест генерации
   */
  async testGeneration() {
    console.log('🧪 Тест генерации диалога...');
    
    try {
      // Берем один пример из validation
      const testInput = this.valX.slice([0, 0], [1, -1]);
      const prediction = this.model.predict(testInput);
      
      console.log(`✅ Тест прошел успешно:`);
      console.log(`   Input shape: [${testInput.shape.join(', ')}]`);
      console.log(`   Output shape: [${prediction.shape.join(', ')}]`);
      
      // Получаем argmax для первых 10 токенов
      const argmaxPrediction = tf.argMax(prediction, -1);
      const tokens = await argmaxPrediction.slice([0, 0], [1, 10]).data();
      console.log(`   Первые 10 предсказанных токенов: [${Array.from(tokens).join(', ')}]`);
      
      testInput.dispose();
      prediction.dispose();
      argmaxPrediction.dispose();
      
      return true;
      
    } catch (error) {
      console.error('❌ Ошибка тестирования:', error);
      throw error;
    }
  }

  /**
   * Главная функция быстрого обучения
   */
  async runFastTraining() {
    console.log('⚡ БЫСТРОЕ ОБУЧЕНИЕ ДИАЛОГОВОЙ МОДЕЛИ');
    console.log('=' * 50);
    
    try {
      // Этап 1: Создание модели
      await this.createSimpleModel();
      
      // Этап 2: Загрузка ограниченных данных
      await this.loadLimitedData();
      
      // Этап 3: Быстрое обучение
      const result = await this.trainFast();
      
      // Этап 4: Тест генерации
      await this.testGeneration();
      
      // Этап 5: Очистка
      this.cleanup();
      
      console.log('\n🏆 БЫСТРОЕ ОБУЧЕНИЕ ЗАВЕРШЕНО УСПЕШНО!');
      console.log(`📊 Результаты:`);
      console.log(`   Время обучения: ${result.trainingTime.toFixed(1)} мин`);
      console.log(`   Финальная точность: ${result.finalMetrics.accuracy.toFixed(4)}`);
      console.log(`   Validation точность: ${result.finalMetrics.val_accuracy.toFixed(4)}`);
      
      return result;
      
    } catch (error) {
      console.error('❌ ОШИБКА БЫСТРОГО ОБУЧЕНИЯ:', error);
      this.cleanup();
      throw error;
    }
  }

  /**
   * Очистка памяти
   */
  cleanup() {
    if (this.trainX) this.trainX.dispose();
    if (this.trainY) this.trainY.dispose();
    if (this.valX) this.valX.dispose();
    if (this.valY) this.valY.dispose();
    console.log('🧹 Память очищена');
  }
}

module.exports = { FastDialogueTrainer };

// Если запущен напрямую
if (require.main === module) {
  const trainer = new FastDialogueTrainer();
  
  trainer.runFastTraining()
    .then(result => {
      console.log('\n🎉 ГОТОВО! Быстрая модель обучена и протестирована');
      process.exit(0);
    })
    .catch(error => {
      console.error('❌ Быстрое обучение провалено:', error);
      process.exit(1);
    });
}