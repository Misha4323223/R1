#!/usr/bin/env node

/**
 * ТЕСТ ПРОСТОЙ МОДЕЛИ: 3 LSTM без Attention
 * Проверяем базовую архитектуру без кастомных слоев
 */

const tf = require('@tensorflow/tfjs-node');

console.log('🧪 ТЕСТ: Проверка простой модели без attention');

async function testSimpleModel() {
  try {
    console.log('🏗️ Создание простой модели...');
    
    const input = tf.input({shape: [128], dtype: 'int32', name: 'input_tokens'});

    // Embedding слой
    const embedding = tf.layers.embedding({
      inputDim: 4182,
      outputDim: 256,
      embeddingsInitializer: 'randomUniform',
      inputLength: 128,
      name: 'language_embedding'
    }).apply(input);

    // Первый LSTM слой
    const lstm1 = tf.layers.lstm({
      units: 256,
      returnSequences: true,
      dropout: 0.1,
      recurrentDropout: 0.1,
      name: 'language_lstm_1'
    }).apply(embedding);

    // Второй LSTM слой
    const lstm2 = tf.layers.lstm({
      units: 256,
      returnSequences: true,
      dropout: 0.1,
      recurrentDropout: 0.1,
      name: 'language_lstm_2'
    }).apply(lstm1);

    // Global Average Pooling вместо attention
    const pooled = tf.layers.globalAveragePooling1d({
      name: 'pooling_layer'
    }).apply(lstm2);

    // Третий LSTM слой
    const expandedContext = tf.layers.reshape({targetShape: [1, 256]}).apply(pooled);
    const lstm3 = tf.layers.lstm({
      units: 256,
      returnSequences: false,
      name: 'language_lstm_3'
    }).apply(expandedContext);

    // Выходной Dense слой с softmax
    const output = tf.layers.dense({
      units: 4182,
      activation: 'softmax',
      name: 'language_output'
    }).apply(lstm3);

    const model = tf.model({inputs: input, outputs: output, name: 'simple_three_lstm_model'});
    
    console.log('🔧 Компиляция модели...');
    model.compile({
      optimizer: tf.train.adam(0.001),
      loss: 'sparseCategoricalCrossentropy',
      metrics: ['accuracy']
    });
    
    console.log('✅ Модель создана успешно!');
    console.log(`📊 Количество параметров: ${model.countParams()}`);
    
    // Тестируем предсказание
    console.log('🧪 Тестирование предсказания...');
    const testInput = tf.randomUniform([1, 128], 0, 4182, 'int32');
    const prediction = model.predict(testInput);
    
    console.log(`📥 Входной тензор: ${testInput.shape}`);
    console.log(`📤 Выходной тензор: ${prediction.shape}`);
    
    // Проверяем сумму вероятностей
    const probSum = tf.sum(prediction, 1);
    const sumValue = await probSum.data();
    console.log(`🎯 Сумма вероятностей: ${sumValue[0].toFixed(6)} (должно быть ~1.0)`);
    
    // Очищаем память
    testInput.dispose();
    prediction.dispose();
    probSum.dispose();
    
    console.log('✅ ТЕСТ ПРОСТОЙ МОДЕЛИ ПРОЙДЕН!');
    model.summary();
    
    return true;
    
  } catch (error) {
    console.error('❌ ОШИБКА ТЕСТА:', error.message);
    console.error('Stack:', error.stack);
    return false;
  }
}

// Запускаем тест
testSimpleModel().then(success => {
  if (success) {
    console.log('🎉 БАЗОВАЯ АРХИТЕКТУРА РАБОТАЕТ!');
  } else {
    console.log('💥 ПРОБЛЕМА В БАЗОВОЙ АРХИТЕКТУРЕ');
  }
  process.exit(success ? 0 : 1);
});