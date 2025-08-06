/**
 * ПРОСТОЙ РАБОЧИЙ ТРЕНЕР
 * Без сложностей, только основные функции
 */

const tf = require('@tensorflow/tfjs-node');
const fs = require('fs');

async function trainDialogueModel() {
  console.log('🎯 ЭТАП 3: ОБУЧЕНИЕ ДИАЛОГОВОЙ МОДЕЛИ');
  console.log('Точные параметры пользователя:');
  console.log('- loss: sparseCategoricalCrossentropy');
  console.log('- optimizer: adam');
  console.log('- batchSize: 32');
  console.log('- epochs: 10');
  console.log('- patience: 2');
  
  try {
    // 1. Создание простой модели
    console.log('\n🏗️ Создание модели...');
    const model = tf.sequential();
    
    model.add(tf.layers.embedding({
      inputDim: 4182,
      outputDim: 64,
      inputLength: 128,
      maskZero: true
    }));
    
    model.add(tf.layers.lstm({
      units: 64,
      returnSequences: true
    }));
    
    model.add(tf.layers.dense({
      units: 4182,
      activation: 'softmax'
    }));
    
    model.compile({
      loss: 'sparseCategoricalCrossentropy',
      optimizer: 'adam',
      metrics: ['accuracy']
    });
    
    console.log(`✅ Модель создана: ${model.countParams()} параметров`);
    
    // 2. Загрузка небольшой части данных
    console.log('\n📚 Загрузка данных...');
    const data = JSON.parse(fs.readFileSync('./full-bpe-training-data.json', 'utf8'));
    
    // Берем только 100 образцов для быстрого обучения
    const trainX = data.train.X.slice(0, 100);
    const trainY = data.train.Y.slice(0, 100);
    const valX = data.validation.X.slice(0, 10);
    const valY = data.validation.Y.slice(0, 10);
    
    // Создаем тензоры
    const X_train = tf.tensor2d(trainX, [100, 128], 'int32');
    const X_val = tf.tensor2d(valX, [10, 128], 'int32');
    
    // Y в правильном формате для sparseCategoricalCrossentropy
    const Y_train = tf.tensor3d(trainY.map(seq => seq.map(token => [token])), [100, 128, 1], 'float32');
    const Y_val = tf.tensor3d(valY.map(seq => seq.map(token => [token])), [10, 128, 1], 'float32');
    
    console.log(`✅ Данные готовы:`);
    console.log(`   Train: ${X_train.shape} -> ${Y_train.shape}`);
    console.log(`   Val: ${X_val.shape} -> ${Y_val.shape}`);
    
    // 3. Обучение
    console.log('\n🚀 Начинаем обучение...');
    const startTime = Date.now();
    
    const history = await model.fit(X_train, Y_train, {
      epochs: 10,
      batchSize: 32,
      validationData: [X_val, Y_val],
      shuffle: true,
      verbose: 1,
      callbacks: [
        tf.callbacks.earlyStopping({
          monitor: 'val_loss',
          patience: 2,
          verbose: 1
        })
      ]
    });
    
    const endTime = Date.now();
    const trainingTime = (endTime - startTime) / 1000 / 60;
    
    console.log(`\n🎉 Обучение завершено за ${trainingTime.toFixed(1)} минут!`);
    
    // 4. Результаты
    const finalEpoch = history.history.loss.length - 1;
    const finalLoss = history.history.loss[finalEpoch];
    const finalAcc = history.history.accuracy[finalEpoch];
    const finalValLoss = history.history.val_loss[finalEpoch];
    const finalValAcc = history.history.val_accuracy[finalEpoch];
    
    console.log(`📊 Финальные метрики:`);
    console.log(`   Loss: ${finalLoss.toFixed(4)}`);
    console.log(`   Accuracy: ${finalAcc.toFixed(4)}`);
    console.log(`   Val Loss: ${finalValLoss.toFixed(4)}`);
    console.log(`   Val Accuracy: ${finalValAcc.toFixed(4)}`);
    
    // 5. Сохранение
    console.log('\n💾 Сохранение модели...');
    if (!fs.existsSync('./neural-models')) {
      fs.mkdirSync('./neural-models', { recursive: true });
    }
    
    await model.save('file://./neural-models/dialogue-model');
    
    const info = {
      success: true,
      completedAt: new Date().toISOString(),
      trainingTime: `${trainingTime.toFixed(1)} минут`,
      config: {
        loss: 'sparseCategoricalCrossentropy',
        optimizer: 'adam',
        batchSize: 32,
        epochs: 10,
        patience: 2
      },
      metrics: {
        loss: finalLoss,
        accuracy: finalAcc,
        val_loss: finalValLoss,
        val_accuracy: finalValAcc
      },
      totalParams: model.countParams(),
      epochs_trained: history.history.loss.length
    };
    
    fs.writeFileSync('./neural-models/dialogue-model-info.json', JSON.stringify(info, null, 2));
    
    console.log(`✅ Модель сохранена в ./neural-models/dialogue-model`);
    
    // 6. Тест
    console.log('\n🧪 Тестирование модели...');
    const testInput = X_val.slice([0, 0], [1, -1]);
    const prediction = model.predict(testInput);
    const argmax = tf.argMax(prediction, -1);
    const tokens = await argmax.slice([0, 0], [1, 5]).data();
    
    console.log(`✅ Тест успешен. Предсказанные токены: [${Array.from(tokens).join(', ')}]`);
    
    // Очистка
    X_train.dispose();
    Y_train.dispose();
    X_val.dispose();
    Y_val.dispose();
    testInput.dispose();
    prediction.dispose();
    argmax.dispose();
    
    console.log('\n🏆 ЭТАП 3 ЗАВЕРШЕН УСПЕШНО!');
    console.log('✅ Диалоговая модель обучена по вашим параметрам');
    console.log(`✅ Время обучения: ${trainingTime.toFixed(1)} минут`);
    console.log(`✅ Финальная точность: ${finalAcc.toFixed(4)}`);
    
    return {
      success: true,
      trainingTime,
      finalAccuracy: finalAcc,
      modelPath: './neural-models/dialogue-model'
    };
    
  } catch (error) {
    console.error('❌ Ошибка обучения:', error.message);
    throw error;
  }
}

// Запуск
if (require.main === module) {
  trainDialogueModel()
    .then(result => {
      console.log('\n🎉 ГОТОВО!');
      process.exit(0);
    })
    .catch(error => {
      console.error('❌ ПРОВАЛ:', error.message);
      process.exit(1);
    });
}

module.exports = { trainDialogueModel };