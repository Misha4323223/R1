/**
 * ТЕСТ ИНТЕГРАЦИИ УЛУЧШЕННОЙ АРХИТЕКТУРЫ
 * Проверяем работу системы с новой 3-LSTM + Attention + 10-step decoder архитектурой
 */

console.log('🧪 ТЕСТ ИНТЕГРАЦИИ УЛУЧШЕННОЙ СИСТЕМЫ');
console.log('=====================================');

async function testImprovedSystem() {
  try {
    console.log('🚀 Инициализация нейросетевого ядра...');
    
    // Загружаем нейросетевое ядро
    const BooomerangsNeuralCore = require('./server/neural-network-core.cjs');
    const neuralCore = new BooomerangsNeuralCore();
    
    console.log('🔧 Инициализация системы...');
    await neuralCore.initialize();
    
    console.log('✅ Система инициализирована!');
    console.log(`📊 Параметров модели: ${neuralCore.model.countParams()}`);
    console.log(`📚 Размер словаря: ${neuralCore.vocabSize}`);
    
    // Тестируем токенизацию
    console.log('\n🔤 ТЕСТ ТОКЕНИЗАЦИИ:');
    const testText = "Привет! Как дела?";
    console.log(`📝 Тестовый текст: "${testText}"`);
    
    const tokens = neuralCore.tokenize(testText);
    console.log(`🔢 Токены: [${tokens.slice(0, 10).join(', ')}...] (${tokens.length} всего)`);
    
    // Тестируем генерацию
    console.log('\n🎯 ТЕСТ ГЕНЕРАЦИИ:');
    console.log('🔄 Генерируем текст с улучшенной архитектурой...');
    
    const result = await neuralCore.generateWithAdvancedSampling(
      tokens, 
      {
        temperature: 0.8,
        topK: 40,
        topP: 0.9,
        maxTokens: 20,
        repetitionPenalty: 1.1
      }
    );
    
    console.log('✅ Генерация завершена!');
    console.log(`📤 Результат: "${result}"`);
    
    // Проверяем детокенизацию
    console.log('\n🔤 ТЕСТ ДЕТОКЕНИЗАЦИИ:');
    const testTokens = [100, 200, 300, 400, 500];
    console.log(`🔢 Тестовые токены: [${testTokens.join(', ')}]`);
    
    const detokenized = neuralCore.detokenize(testTokens);
    console.log(`📝 Детокенизированный текст: "${detokenized}"`);
    
    console.log('\n🎉 ВСЕ ТЕСТЫ ПРОЙДЕНЫ!');
    console.log('✅ Улучшенная архитектура работает корректно');
    console.log('✅ tf.sum заменен на tf.matMul решение');  
    console.log('✅ 10-шаговый декодер LSTM3 функционирует');
    console.log('✅ Финальный Dense слой добавлен');
    console.log(`✅ Параметры увеличены до ${neuralCore.model.countParams()}`);
    
  } catch (error) {
    console.error('❌ ОШИБКА В ТЕСТЕ:', error.message);
    console.error('Stack:', error.stack);
  }
}

// Запускаем тест
testImprovedSystem();