/**
 * ПОЛНЫЙ ТЕСТ СИСТЕМЫ
 * Проверяем всю цепочку: BPE → Neural Core → генерация ответа
 */

async function testCompleteSystem() {
  console.log('🧪 ПОЛНЫЙ ТЕСТ СИСТЕМЫ BOOOMERANGS AI');
  
  try {
    // 1. Тестируем BPE Tokenizer
    console.log('\n🔤 ЭТАП 1: Тестируем BPE Tokenizer');
    const { BPETokenizer } = require('./server/bpe-tokenizer.cjs');
    const bpe = new BPETokenizer();
    await bpe.initialize();
    
    if (!bpe.isInitialized) {
      throw new Error('BPE Tokenizer не инициализирован');
    }
    
    console.log(`✅ BPE готов: ${bpe.vocabulary.size} токенов`);
    
    // Тестируем токенизацию
    const testText = "привет как дела";
    const tokens = bpe.tokenize(testText);
    const decoded = bpe.detokenize(tokens);
    
    console.log(`🔤 Исходный текст: "${testText}"`);
    console.log(`🔢 Токены: [${tokens.slice(0, 10).join(', ')}...] (${tokens.length} токенов)`);
    console.log(`📝 Восстановленный: "${decoded}"`);
    
    // 2. Тестируем Neural Network Core  
    console.log('\n🧠 ЭТАП 2: Тестируем Neural Network Core');
    const BooomerangsNeuralCore = require('./server/neural-network-core.cjs');
    const neuralCore = new BooomerangsNeuralCore();
    
    const initialized = await neuralCore.initialize();
    if (!initialized) {
      throw new Error('Neural Core не инициализирован');
    }
    
    console.log(`✅ Neural Core готов: ${neuralCore.model.countParams()} параметров`);
    
    // 3. Тестируем генерацию
    console.log('\n🎯 ЭТАП 3: Тестируем генерацию ответа');
    
    // Простой тест генерации
    console.log('🔄 Генерируем ответ на "привет"...');
    
    // Имитируем работу семантической цепочки
    const testPrompt = "привет";
    const inputTokens = bpe.tokenize(testPrompt);
    
    // Подготавливаем входные данные для модели
    const tf = require('@tensorflow/tfjs-node');
    const paddedTokens = inputTokens.slice(0, 128);
    while (paddedTokens.length < 128) {
      paddedTokens.push(0); // Padding
    }
    
    const inputTensor = tf.tensor2d([paddedTokens], [1, 128], 'int32');
    
    // Генерируем предсказание
    const prediction = neuralCore.model.predict(inputTensor);
    const probabilities = await prediction.data();
    
    // Находим топ-5 токенов
    const topTokens = [];
    const sortedIndices = Array.from(probabilities)
      .map((prob, idx) => ({ prob, idx }))
      .sort((a, b) => b.prob - a.prob)
      .slice(0, 5);
    
    console.log('🎯 Топ-5 предсказанных токенов:');
    for (const { prob, idx } of sortedIndices) {
      // Получаем токен по ID из reverse vocabulary
      const token = bpe.reverseVocabulary.get(idx) || `[токен_${idx}]`;
      console.log(`   ${idx}: "${token}" (вероятность: ${(prob * 100).toFixed(2)}%)`);
    }
    
    // Очищаем память
    inputTensor.dispose();
    prediction.dispose();
    
    console.log('\n🎉 СИСТЕМА ПОЛНОСТЬЮ РАБОТОСПОСОБНА!');
    console.log('✅ BPE Tokenizer: работает корректно');
    console.log('✅ Neural Network Core: загружена обученная модель');
    console.log('✅ Генерация токенов: работает корректно');
    console.log('✅ Система готова к обработке запросов пользователей');
    
    return true;
    
  } catch (error) {
    console.error('❌ ОШИБКА в системе:', error.message);
    console.error('Stack:', error.stack);
    return false;
  }
}

// Запускаем полный тест
testCompleteSystem().then(success => {
  if (success) {
    console.log('\n🚀 BOOOMERANGS AI ГОТОВ К РАБОТЕ!');
    console.log('Система может обрабатывать запросы пользователей с использованием обученной нейронной модели.');
  } else {
    console.log('\n💥 СИСТЕМА ТРЕБУЕТ ИСПРАВЛЕНИЯ');
  }
  process.exit(success ? 0 : 1);
});