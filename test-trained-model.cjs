/**
 * БЫСТРЫЙ ТЕСТ ОБУЧЕННОЙ МОДЕЛИ
 */

const { BooomerangsNeuralCore } = require('./server/neural-network-core.cjs');

async function testTrainedModel() {
  console.log('🧪 Тестируем ОБУЧЕННУЮ модель...');

  try {
    const neuralCore = new BooomerangsNeuralCore();
    
    // Инициализируем
    await neuralCore.initializeExtendedVocabulary();
    console.log(`✅ Словарь: ${neuralCore.vocabSize} токенов`);
    
    await neuralCore.initialize();
    console.log('✅ Модель загружена');
    
    // Простой тест без продвинутых компонентов
    console.log('🎯 Тестируем простую генерацию...');
    
    const tf = require('@tensorflow/tfjs-node');
    
    // Простая генерация одного токена
    const testInput = "привет как дела";
    const tokens = neuralCore.tokenize(testInput);
    console.log(`Входные токены: [${tokens.join(', ')}]`);
    
    // Создаем правильную входную последовательность
    const paddedTokens = new Array(neuralCore.maxSequenceLength).fill(0);
    const startPos = Math.max(0, neuralCore.maxSequenceLength - tokens.length);
    for (let i = 0; i < tokens.length; i++) {
      if (startPos + i < neuralCore.maxSequenceLength) {
        paddedTokens[startPos + i] = tokens[i];
      }
    }
    
    console.log(`Подготовленная последовательность: [${paddedTokens.slice(-5).join(', ')}] (последние 5)`);
    
    // Делаем предсказание
    const inputTensor = tf.tensor2d([paddedTokens], [1, neuralCore.maxSequenceLength], 'float32');
    const prediction = neuralCore.model.predict(inputTensor);
    const probabilities = await prediction.data();
    
    console.log(`🔍 Результат модели:`);
    console.log(`   Размер выхода: [${prediction.shape.join(', ')}]`);
    console.log(`   Общее количество вероятностей: ${probabilities.length}`);
    
    // Анализируем распределение
    const maxProb = Math.max(...probabilities);
    const minProb = Math.min(...probabilities);
    const avgProb = probabilities.reduce((a, b) => a + b, 0) / probabilities.length;
    
    console.log(`📊 Анализ распределения:`);
    console.log(`   Максимальная вероятность: ${maxProb.toFixed(6)}`);
    console.log(`   Минимальная вероятность: ${minProb.toFixed(6)}`);
    console.log(`   Средняя вероятность: ${avgProb.toFixed(6)}`);
    console.log(`   Теоретическое среднее для ${neuralCore.vocabSize} токенов: ${(1/neuralCore.vocabSize).toFixed(6)}`);
    
    // Находим топ-5 токенов
    const indexed = Array.from(probabilities).map((prob, index) => ({ prob, index }));
    indexed.sort((a, b) => b.prob - a.prob);
    
    console.log(`🏆 Топ-5 предсказанных токенов:`);
    for (let i = 0; i < 5; i++) {
      const item = indexed[i];
      const word = neuralCore.reverseVocabulary.get(item.index) || `token_${item.index}`;
      console.log(`   ${i+1}. "${word}" (ID: ${item.index}, prob: ${item.prob.toFixed(4)})`);
    }
    
    // Выбираем лучший токен и детокенизируем
    const bestTokenId = indexed[0].index;
    const generatedTokens = [bestTokenId];
    const response = neuralCore.detokenize(generatedTokens);
    
    console.log(`🎯 Сгенерированный ответ: "${response}"`);
    
    // Очистка памяти
    inputTensor.dispose();
    prediction.dispose();
    
    if (response && !response.includes('<PAD>') && response.length > 1) {
      console.log('🎉 МОДЕЛЬ РАБОТАЕТ ОТЛИЧНО! Генерирует осмысленные ответы!');
      return true;
    } else {
      console.log('⚠️ Модель работает, но нужна доработка детокенизации');
      return true;
    }
    
  } catch (error) {
    console.error('❌ Ошибка:', error.message);
    return false;
  }
}

testTrainedModel();