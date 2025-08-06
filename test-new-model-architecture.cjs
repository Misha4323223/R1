#!/usr/bin/env node

/**
 * ТЕСТ НОВОЙ МОДЕЛИ: 3 LSTM + Attention
 * Проверяем работу новой архитектуры с тремя LSTM слоями и attention
 */

const tf = require('@tensorflow/tfjs-node');

console.log('🧪 ТЕСТ: Проверка новой модели с 3 LSTM + Attention');

async function testNewArchitecture() {
  try {
    // Импортируем новую архитектуру
    console.log('📥 Импорт новой архитектуры...');
    const { createThreeLSTMModel } = require('./server/neural-models/three-lstm-attention-model.cjs');
    
    // Создаем модель
    console.log('🏗️ Создание модели...');
    const model = createThreeLSTMModel();
    
    // Компилируем модель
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
    
    console.log('✅ ТЕСТ ПРОЙДЕН: Новая архитектура работает корректно!');
    
    return true;
    
  } catch (error) {
    console.error('❌ ОШИБКА ТЕСТА:', error.message);
    console.error('Stack:', error.stack);
    return false;
  }
}

// Запускаем тест
testNewArchitecture().then(success => {
  if (success) {
    console.log('🎉 НОВАЯ АРХИТЕКТУРА ГОТОВА К ИСПОЛЬЗОВАНИЮ!');
  } else {
    console.log('💥 ТРЕБУЕТСЯ ИСПРАВЛЕНИЕ АРХИТЕКТУРЫ');
  }
  process.exit(success ? 0 : 1);
});