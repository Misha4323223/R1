/**
 * ТЕСТ ЗАГРУЗКИ ОБУЧЕННОЙ МОДЕЛИ
 * Проверяем, что обученная модель корректно загружается с кастомными слоями
 */

const tf = require('@tensorflow/tfjs-node');

// Импортируем кастомные слои (с регистрацией)
const { AttentionSumLayer, ContextRepeatLayer, LastStepLayer } = require('./server/neural-models/three-lstm-attention-model.cjs');

async function testTrainedModelLoading() {
  console.log('🧪 ТЕСТ: Загрузка обученной модели с кастомными слоями');
  
  try {
    // Проверяем существование файлов
    const fs = require('fs');
    const modelPath = './server/neural-models/trained-three-lstm-model/model.json';
    
    if (!fs.existsSync(modelPath)) {
      console.error('❌ Файл обученной модели не найден:', modelPath);
      return false;
    }
    
    console.log('✅ Файл модели найден');
    
    // Загружаем модель
    console.log('🔄 Загружаем обученную модель...');
    const model = await tf.loadLayersModel('file://' + require('path').resolve(modelPath));
    
    console.log('✅ УСПЕХ: Обученная модель загружена!');
    console.log(`📊 Входная форма: [${model.inputs[0].shape}]`);
    console.log(`📤 Выходная форма: [${model.outputs[0].shape}]`);
    console.log(`🔢 Параметры: ${model.countParams()}`);
    
    // Проверяем генерацию
    console.log('🧠 Тестируем генерацию токенов...');
    const testInput = tf.randomUniform([1, 128], 0, 4182, 'int32');
    
    const prediction = model.predict(testInput);
    console.log(`✅ Генерация успешна: форма выхода ${prediction.shape}`);
    
    // Очищаем память
    testInput.dispose();
    prediction.dispose();
    model.dispose();
    
    console.log('🎯 ТЕСТ ПРОЙДЕН: Обученная модель работает корректно!');
    return true;
    
  } catch (error) {
    console.error('❌ ОШИБКА при загрузке обученной модели:', error.message);
    console.error('Stack:', error.stack);
    return false;
  }
}

// Запускаем тест
testTrainedModelLoading().then(success => {
  if (success) {
    console.log('🎉 ВСЕ ТЕСТЫ ПРОЙДЕНЫ - обученная модель готова к использованию!');
  } else {
    console.log('💥 ТЕСТЫ НЕ ПРОЙДЕНЫ - требуется исправление');
  }
  process.exit(success ? 0 : 1);
});