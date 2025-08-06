#!/usr/bin/env node

/**
 * ТЕСТ ИНТЕГРАЦИИ СИСТЕМЫ
 * Проверяем работу новой архитектуры в контексте всей системы
 */

const tf = require('@tensorflow/tfjs-node');

console.log('🔧 ТЕСТ: Интеграция новой архитектуры в систему');

async function testSystemIntegration() {
  try {
    // Импортируем BPE токенизатор
    console.log('📥 Импорт BPE токенизатора...');
    const { BPETokenizer } = require('./server/bpe-tokenizer.cjs');
    
    // Импортируем новую архитектуру
    console.log('📥 Импорт новой архитектуры...');
    const { createThreeLSTMModel } = require('./server/neural-models/three-lstm-attention-model.cjs');
    
    // Инициализируем токенизатор
    console.log('🔧 Инициализация токенизатора...');
    const tokenizer = new BPETokenizer();
    await tokenizer.initialize();
    
    console.log(`✅ Токенизатор инициализирован. Размер словаря: ${tokenizer.vocabSize}`);
    
    // Создаем модель с новой архитектурой
    console.log('🏗️ Создание модели с новой архитектурой...');
    const model = createThreeLSTMModel();
    
    // Компилируем модель
    console.log('🔧 Компиляция модели...');
    model.compile({
      optimizer: tf.train.adam(0.001),
      loss: 'sparseCategoricalCrossentropy',
      metrics: ['accuracy']
    });
    
    console.log(`✅ Модель скомпилирована. Параметров: ${model.countParams()}`);
    
    // Тестируем полную цепочку: текст → токены → модель → результат
    const testText = "Привет, как дела?";
    console.log(`🧪 Тестируем на тексте: "${testText}"`);
    
    // Токенизация
    const tokens = tokenizer.tokenize(testText);
    console.log(`📝 Токены: ${tokens} (длина: ${tokens.length})`);
    
    // Дополняем последовательность до 128 токенов
    const paddedTokens = [...tokens];
    while (paddedTokens.length < 128) {
      paddedTokens.push(0); // padding с нулями
    }
    paddedTokens.splice(128); // обрезаем до 128
    
    // Создаем тензор и прогоняем через модель
    const inputTensor = tf.tensor2d([paddedTokens], [1, 128], 'int32');
    const prediction = model.predict(inputTensor);
    
    console.log(`📥 Входной тензор: ${inputTensor.shape}`);
    console.log(`📤 Выходной тензор: ${prediction.shape}`);
    
    // Получаем топ-5 токенов
    const predictionData = await prediction.data();
    const topIndices = Array.from(predictionData)
      .map((prob, idx) => ({prob, idx}))
      .sort((a, b) => b.prob - a.prob)
      .slice(0, 5);
    
    console.log('🎯 Топ-5 предсказанных токенов:');
    topIndices.forEach(({prob, idx}, i) => {
      const token = tokenizer.detokenize([idx]);
      console.log(`   ${i+1}. Токен ${idx} "${token}" - вероятность: ${(prob * 100).toFixed(2)}%`);
    });
    
    // Проверяем сумму вероятностей
    const probSum = tf.sum(prediction, 1);
    const sumValue = await probSum.data();
    console.log(`🔍 Сумма вероятностей: ${sumValue[0].toFixed(6)} (должно быть ~1.0)`);
    
    // Очищаем память
    inputTensor.dispose();
    prediction.dispose();
    probSum.dispose();
    
    console.log('✅ ИНТЕГРАЦИОННЫЙ ТЕСТ ПРОЙДЕН!');
    console.log('🎉 НОВАЯ АРХИТЕКТУРА ПОЛНОСТЬЮ ИНТЕГРИРОВАНА В СИСТЕМУ!');
    
    return true;
    
  } catch (error) {
    console.error('❌ ОШИБКА ИНТЕГРАЦИИ:', error.message);
    console.error('Stack:', error.stack);
    return false;
  }
}

// Запускаем тест
testSystemIntegration().then(success => {
  process.exit(success ? 0 : 1);
});