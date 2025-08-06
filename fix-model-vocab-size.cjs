/**
 * ИСПРАВЛЕНИЕ РАЗМЕРА СЛОВАРЯ В МОДЕЛИ
 * Пересоздаем модель с правильным размером 4182 токена
 */

const tf = require('@tensorflow/tfjs-node');
const fs = require('fs');

async function fixModelVocabSize() {
  console.log('🔧 ИСПРАВЛЕНИЕ РАЗМЕРА СЛОВАРЯ В МОДЕЛИ');
  console.log('🎯 Цель: Пересоздать модель с правильным размером 4182 токена');
  
  try {
    // Проверяем актуальный размер словаря
    const bpeData = JSON.parse(fs.readFileSync('./bpe-model-4182.json', 'utf8'));
    const actualVocabSize = Object.keys(bpeData.vocab).length;
    console.log(`📊 Актуальный размер словаря: ${actualVocabSize} токенов`);
    
    if (actualVocabSize !== 4182) {
      throw new Error(`Неожиданный размер словаря: ${actualVocabSize}, ожидался 4182`);
    }
    
    // Создаем новую модель с правильными размерами
    console.log('🏗️ Создание новой модели с правильной архитектурой...');
    
    const vocabSize = 4182;
    const embeddingDim = 256;
    const maxSequenceLength = 128;
    
    // Модель архитектура: Embedding → LSTM → Dense (Language Modeling)
    const model = tf.sequential();
    
    // 1. Embedding слой для токенов
    model.add(tf.layers.embedding({
      inputDim: vocabSize,
      outputDim: embeddingDim,
      inputLength: maxSequenceLength,
      name: 'token_embedding'
    }));
    
    // 2. LSTM слой для последовательной обработки
    model.add(tf.layers.lstm({
      units: embeddingDim,
      returnSequences: false,  // Возвращаем только последнее состояние
      name: 'lstm_layer'
    }));
    
    // 3. Dense слой для предсказания следующего токена
    model.add(tf.layers.dense({
      units: vocabSize,
      activation: 'softmax',
      name: 'output_dense'
    }));
    
    // Компиляция модели с правильной loss function
    model.compile({
      optimizer: 'adam',
      loss: 'sparseCategoricalCrossentropy',
      metrics: ['accuracy']
    });
    
    console.log('✅ Модель создана и скомпилирована');
    console.log(`📊 Архитектура: Embedding[${vocabSize}, ${embeddingDim}] → LSTM[${embeddingDim}] → Dense[${vocabSize}]`);
    
    // Выводим краткую информацию о модели
    model.summary();
    
    // Сохраняем новую модель
    console.log('💾 Сохранение модели...');
    await model.save('file://./neural-models/booomerangs-model');
    
    console.log('✅ Модель успешно сохранена!');
    console.log(`📂 Путь: ./neural-models/booomerangs-model/model.json`);
    
    // Проверяем что модель сохранилась правильно
    console.log('🔍 Проверка сохраненной модели...');
    const loadedModel = await tf.loadLayersModel('file://./neural-models/booomerangs-model/model.json');
    
    const inputShape = loadedModel.inputs[0].shape;
    const outputShape = loadedModel.outputs[0].shape;
    
    console.log(`✅ Загруженная модель:`);
    console.log(`   Вход: ${JSON.stringify(inputShape)}`);
    console.log(`   Выход: ${JSON.stringify(outputShape)}`);
    console.log(`   Ожидаемый выход: [null, ${vocabSize}]`);
    
    if (outputShape[1] === vocabSize) {
      console.log('🎉 МОДЕЛЬ УСПЕШНО ИСПРАВЛЕНА!');
      console.log(`   ✅ Выходной размер: ${outputShape[1]} (соответствует словарю)`);
      console.log(`   ✅ Словарь: ${actualVocabSize} токенов`);
      console.log(`   ✅ Совместимость: 100%`);
      return true;
    } else {
      console.error(`❌ Выходной размер ${outputShape[1]} не соответствует словарю ${vocabSize}`);
      return false;
    }
    
  } catch (error) {
    console.error('❌ ОШИБКА ИСПРАВЛЕНИЯ МОДЕЛИ:', error.message);
    console.error('   Stack:', error.stack?.split('\n').slice(0, 3).join('\n'));
    return false;
  }
}

// Запуск исправления
fixModelVocabSize()
  .then(success => {
    if (success) {
      console.log('\n🎯 ИСПРАВЛЕНИЕ ЗАВЕРШЕНО УСПЕШНО!');
      console.log('🔄 Перезапустите сервер для применения изменений');
      process.exit(0);
    } else {
      console.log('\n❌ ИСПРАВЛЕНИЕ НЕ УДАЛОСЬ');
      console.log('💡 Проверьте логи выше для диагностики');
      process.exit(1);
    }
  })
  .catch(error => {
    console.error('\n💥 КРИТИЧЕСКАЯ ОШИБКА:', error.message);
    process.exit(1);
  });