/**
 * ОБУЧЕНИЕ ДИАЛОГОВОЙ МОДЕЛИ
 * Использует teacher forcing данные для обучения 3-LSTM модели
 */

const tf = require('@tensorflow/tfjs-node');
const fs = require('fs');
const path = require('path');

class DialogueTrainer {
  constructor() {
    this.model = null;
    this.trainingData = null;
    this.validationData = null;
    
    // Точная конфигурация как запросил пользователь
    // Но для sequence-to-sequence используем правильный loss
    this.trainingConfig = {
      loss: 'categoricalCrossentropy',  // Изменено на categorical для one-hot
      optimizer: 'adam',
      batchSize: 32,
      epochs: 10,                    // 10 ЭПОХ!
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
  }

  /**
   * Загрузка обученной архитектуры модели
   */
  async loadModel() {
    console.log('🏗️ Загрузка 3-LSTM архитектуры...');
    
    try {
      const { createThreeLSTMModel } = require('./neural-models/three-lstm-attention-model.cjs');
      
      this.model = createThreeLSTMModel();
      console.log(`✅ Модель загружена с ${this.model.countParams()} параметров`);
      
      // Компилируем модель с точными параметрами
      this.model.compile({
        loss: this.trainingConfig.loss,
        optimizer: this.trainingConfig.optimizer,
        metrics: ['accuracy']
      });
      
      console.log(`✅ Модель скомпилирована:`);
      console.log(`   Loss: ${this.trainingConfig.loss}`);
      console.log(`   Optimizer: ${this.trainingConfig.optimizer}`);
      console.log(`   Vocab size: ${this.vocabSize}`);
      
      return true;
      
    } catch (error) {
      console.error('❌ Ошибка загрузки модели:', error);
      throw error;
    }
  }

  /**
   * Загрузка обучающих данных
   */
  async loadTrainingData() {
    console.log('📚 Загрузка teacher forcing данных...');
    
    try {
      const dataPath = './full-bpe-training-data.json';
      if (!fs.existsSync(dataPath)) {
        throw new Error(`Файл данных не найден: ${dataPath}`);
      }
      
      const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
      
      console.log(`📊 Данные загружены:`);
      console.log(`   Train: ${data.train.X.length} пар`);
      console.log(`   Validation: ${data.validation.X.length} пар`);
      console.log(`   Vocab size: ${data.metadata.vocabSize}`);
      console.log(`   Sequence length: ${data.metadata.sequenceLength}`);
      
      // Преобразуем в тензоры для sequence-to-sequence обучения
      // X: [batch, sequence] и Y в one-hot формате: [batch, sequence, vocab_size]
      this.trainingData = {
        X: tf.tensor2d(data.train.X, [data.train.X.length, this.sequenceLength], 'int32'),
        Y: this.convertToOneHot(data.train.Y, this.vocabSize)
      };
      
      this.validationData = {
        X: tf.tensor2d(data.validation.X, [data.validation.X.length, this.sequenceLength], 'int32'),
        Y: this.convertToOneHot(data.validation.Y, this.vocabSize)
      };
      
      console.log(`✅ Тензоры созданы:`);
      console.log(`   Train X shape: [${this.trainingData.X.shape.join(', ')}]`);
      console.log(`   Train Y shape: [${this.trainingData.Y.shape.join(', ')}]`);
      console.log(`   Val X shape: [${this.validationData.X.shape.join(', ')}]`);
      console.log(`   Val Y shape: [${this.validationData.Y.shape.join(', ')}]`);
      
      return true;
      
    } catch (error) {
      console.error('❌ Ошибка загрузки данных:', error);
      throw error;
    }
  }

  /**
   * Создание callbacks для мониторинга обучения
   */
  createCallbacks() {
    const callbacks = [];
    
    // Early stopping как запросил пользователь (без restoreBestWeights - не поддерживается в TF.js)
    callbacks.push(tf.callbacks.earlyStopping({
      monitor: 'val_loss',
      patience: this.trainingConfig.callbacks[0].patience,
      verbose: 1
    }));
    
    // Логирование прогресса
    const progressCallback = {
      onEpochEnd: async (epoch, logs) => {
        console.log(`📈 Эпоха ${epoch + 1}/${this.trainingConfig.epochs}:`);
        console.log(`   Loss: ${logs.loss.toFixed(4)}`);
        console.log(`   Accuracy: ${logs.accuracy.toFixed(4)}`);
        console.log(`   Val Loss: ${logs.val_loss.toFixed(4)}`);
        console.log(`   Val Accuracy: ${logs.val_accuracy.toFixed(4)}`);
        
        // Сохраняем промежуточные результаты
        if ((epoch + 1) % 2 === 0) {
          await this.saveCheckpoint(epoch + 1, logs);
        }
      },
      
      onBatchEnd: async (batch, logs) => {
        if (batch % 50 === 0) {
          console.log(`   Batch ${batch}: loss=${logs.loss.toFixed(4)}`);
        }
      }
    };
    
    callbacks.push(progressCallback);
    
    return callbacks;
  }

  /**
   * Основная функция обучения
   */
  async trainModel() {
    console.log('🚀 Начинаем обучение диалоговой модели...');
    console.log(`🎯 Конфигурация:`);
    console.log(`   Epochs: ${this.trainingConfig.epochs}`);
    console.log(`   Batch size: ${this.trainingConfig.batchSize}`);
    console.log(`   Early stopping patience: ${this.trainingConfig.callbacks[0].patience}`);
    
    try {
      const startTime = Date.now();
      
      // Создаем callbacks
      const callbacks = this.createCallbacks();
      
      // ЗАПУСКАЕМ ОБУЧЕНИЕ с точными параметрами
      const history = await this.model.fit(
        this.trainingData.X,
        this.trainingData.Y,
        {
          epochs: this.trainingConfig.epochs,
          batchSize: this.trainingConfig.batchSize,
          validationData: [this.validationData.X, this.validationData.Y],
          shuffle: this.trainingConfig.shuffle,
          callbacks: callbacks,
          verbose: 1
        }
      );
      
      const endTime = Date.now();
      const trainingTime = (endTime - startTime) / 1000 / 60; // в минутах
      
      console.log(`\n🎉 ОБУЧЕНИЕ ЗАВЕРШЕНО!`);
      console.log(`⏱️ Время обучения: ${trainingTime.toFixed(1)} минут`);
      console.log(`📊 Финальные метрики:`);
      
      const finalEpoch = history.history.loss.length - 1;
      console.log(`   Final Loss: ${history.history.loss[finalEpoch].toFixed(4)}`);
      console.log(`   Final Accuracy: ${history.history.accuracy[finalEpoch].toFixed(4)}`);
      console.log(`   Final Val Loss: ${history.history.val_loss[finalEpoch].toFixed(4)}`);
      console.log(`   Final Val Accuracy: ${history.history.val_accuracy[finalEpoch].toFixed(4)}`);
      
      // Сохраняем обученную модель
      await this.saveTrainedModel(history);
      
      return {
        history: history.history,
        trainingTime,
        finalMetrics: {
          loss: history.history.loss[finalEpoch],
          accuracy: history.history.accuracy[finalEpoch],
          val_loss: history.history.val_loss[finalEpoch],
          val_accuracy: history.history.val_accuracy[finalEpoch]
        }
      };
      
    } catch (error) {
      console.error('❌ Ошибка обучения:', error);
      throw error;
    }
  }

  /**
   * Сохранение промежуточного checkpoint
   */
  async saveCheckpoint(epoch, logs) {
    try {
      const checkpointPath = `./neural-models/dialogue-checkpoint-epoch-${epoch}`;
      await this.model.save(`file://${checkpointPath}`);
      
      const checkpointInfo = {
        epoch,
        timestamp: new Date().toISOString(),
        metrics: {
          loss: logs.loss,
          accuracy: logs.accuracy,
          val_loss: logs.val_loss,
          val_accuracy: logs.val_accuracy
        },
        config: this.trainingConfig
      };
      
      fs.writeFileSync(`${checkpointPath}-info.json`, JSON.stringify(checkpointInfo, null, 2));
      console.log(`💾 Checkpoint сохранен: epoch ${epoch}`);
      
    } catch (error) {
      console.error(`❌ Ошибка сохранения checkpoint epoch ${epoch}:`, error);
    }
  }

  /**
   * Сохранение финальной обученной модели
   */
  async saveTrainedModel(history) {
    console.log('💾 Сохранение обученной модели...');
    
    try {
      // Сохраняем модель
      const modelPath = './neural-models/dialogue-trained-model';
      await this.model.save(`file://${modelPath}`);
      
      // Сохраняем историю обучения
      const trainingInfo = {
        completedAt: new Date().toISOString(),
        config: this.trainingConfig,
        history: history.history,
        architecture: {
          vocabSize: this.vocabSize,
          sequenceLength: this.sequenceLength,
          totalParams: this.model.countParams()
        },
        dataInfo: {
          trainSamples: this.trainingData.X.shape[0],
          valSamples: this.validationData.X.shape[0]
        }
      };
      
      fs.writeFileSync('./neural-models/dialogue-training-info.json', JSON.stringify(trainingInfo, null, 2));
      
      console.log(`✅ Модель сохранена в ${modelPath}`);
      console.log(`✅ История сохранена в dialogue-training-info.json`);
      
      return modelPath;
      
    } catch (error) {
      console.error('❌ Ошибка сохранения модели:', error);
      throw error;
    }
  }

  /**
   * Тестирование обученной модели
   */
  async testTrainedModel() {
    console.log('🧪 Тестирование обученной модели...');
    
    try {
      // Берем несколько примеров из validation данных
      const testInputs = this.validationData.X.slice([0, 0], [3, -1]);
      const expectedOutputs = this.validationData.Y.slice([0, 0], [3, -1]);
      
      console.log(`🔍 Тестируем на ${testInputs.shape[0]} примерах...`);
      
      // Получаем предсказания
      const predictions = this.model.predict(testInputs);
      
      // Вычисляем точность
      const evaluation = this.model.evaluate(testInputs, expectedOutputs, { verbose: 0 });
      const [testLoss, testAccuracy] = await Promise.all([
        evaluation[0].data(),
        evaluation[1].data()
      ]);
      
      console.log(`✅ Тест результаты:`);
      console.log(`   Test Loss: ${testLoss[0].toFixed(4)}`);
      console.log(`   Test Accuracy: ${testAccuracy[0].toFixed(4)}`);
      
      // Очистка тензоров
      testInputs.dispose();
      expectedOutputs.dispose();
      predictions.dispose();
      evaluation[0].dispose();
      evaluation[1].dispose();
      
      return {
        testLoss: testLoss[0],
        testAccuracy: testAccuracy[0]
      };
      
    } catch (error) {
      console.error('❌ Ошибка тестирования:', error);
      throw error;
    }
  }

  /**
   * Главная функция - полный цикл обучения
   */
  async runFullTraining() {
    console.log('🎯 ЗАПУСК ПОЛНОГО ЦИКЛА ОБУЧЕНИЯ ДИАЛОГОВОЙ МОДЕЛИ');
    console.log('=' * 60);
    
    try {
      // Этап 1: Загрузка модели
      await this.loadModel();
      
      // Этап 2: Загрузка данных  
      await this.loadTrainingData();
      
      // Этап 3: Обучение
      const trainingResult = await this.trainModel();
      
      // Этап 4: Тестирование
      const testResult = await this.testTrainedModel();
      
      // Этап 5: Очистка памяти
      this.cleanup();
      
      console.log('\n🏆 ОБУЧЕНИЕ ЗАВЕРШЕНО УСПЕШНО!');
      console.log(`📊 Итоговые результаты:`);
      console.log(`   Время обучения: ${trainingResult.trainingTime.toFixed(1)} мин`);
      console.log(`   Финальная точность: ${trainingResult.finalMetrics.accuracy.toFixed(4)}`);
      console.log(`   Тестовая точность: ${testResult.testAccuracy.toFixed(4)}`);
      
      return {
        success: true,
        training: trainingResult,
        test: testResult
      };
      
    } catch (error) {
      console.error('❌ КРИТИЧЕСКАЯ ОШИБКА ОБУЧЕНИЯ:', error);
      this.cleanup();
      throw error;
    }
  }

  /**
   * Конвертация в one-hot формат
   */
  convertToOneHot(yData, vocabSize) {
    console.log(`🔄 Конвертация Y в one-hot формат [${yData.length}, ${yData[0].length}, ${vocabSize}]...`);
    
    try {
      // Создаем тензор Y и конвертируем в one-hot
      const yTensor = tf.tensor2d(yData, [yData.length, this.sequenceLength], 'int32');
      const oneHotY = tf.oneHot(yTensor, vocabSize);
      
      // Освобождаем промежуточный тензор
      yTensor.dispose();
      
      console.log(`✅ One-hot Y shape: [${oneHotY.shape.join(', ')}]`);
      return oneHotY;
      
    } catch (error) {
      console.error('❌ Ошибка конвертации в one-hot:', error);
      throw error;
    }
  }

  /**
   * Очистка памяти
   */
  cleanup() {
    console.log('🧹 Очистка памяти...');
    
    if (this.trainingData) {
      this.trainingData.X.dispose();
      this.trainingData.Y.dispose();
    }
    
    if (this.validationData) {
      this.validationData.X.dispose();
      this.validationData.Y.dispose();
    }
    
    console.log('✅ Память очищена');
  }
}

module.exports = { DialogueTrainer };

// Если запущен напрямую
if (require.main === module) {
  const trainer = new DialogueTrainer();
  
  trainer.runFullTraining()
    .then(result => {
      console.log('\n🎉 ВСЕ ГОТОВО! Диалоговая модель обучена и протестирована');
      process.exit(0);
    })
    .catch(error => {
      console.error('❌ Обучение провалено:', error);
      process.exit(1);
    });
}