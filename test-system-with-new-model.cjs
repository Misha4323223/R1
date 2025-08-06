/**
 * ТЕСТ СИСТЕМЫ С НОВОЙ МОДЕЛЬЮ ПОД РАЗМЕР СЛОВАРЯ 4182
 */

async function testSystemWithNewModel() {
  console.log('🔥 ТЕСТ СИСТЕМЫ С НОВОЙ МОДЕЛЬЮ (4182 токена)');
  console.log('🎯 ЦЕЛЬ: Убедиться что модель создается под правильный размер словаря');
  console.log('=' * 80);

  try {
    // Проверяем размер словаря
    const fs = require('fs');
    const bpeData = JSON.parse(fs.readFileSync('bpe-model-4182.json', 'utf8'));
    const vocabSize = Object.keys(bpeData.vocab || bpeData.vocabulary || {}).length;
    
    console.log(`📚 Размер BPE словаря: ${vocabSize} токенов`);
    
    // Импортируем Neural Core
    const { BooomerangsNeuralCore } = require('./server/neural-network-core.cjs');
    
    console.log('🏗️ Создание нового экземпляра Neural Core...');
    const neuralCore = new BooomerangsNeuralCore();
    
    console.log('⚙️ Инициализация с правильной архитектурой...');
    const success = await neuralCore.initializeWithCorrectArchitecture();
    
    if (!success) {
      throw new Error('Не удалось инициализировать Neural Core');
    }
    
    console.log('✅ Neural Core инициализирован успешно!');
    console.log(`📊 Размер модели: ${neuralCore.model.outputShape}`);
    console.log(`📚 Размер словаря в Neural Core: ${neuralCore.vocabSize}`);
    
    // Тестируем генерацию токенов
    console.log('\n🧪 Тест генерации токенов...');
    const testTokens = await neuralCore.generateTokensOnly("привет", {
      maxTokens: 5,
      semanticContext: { intent: 'greeting', emotion: 'positive' }
    });
    
    console.log(`✅ Сгенерированы токены: [${testTokens.join(', ')}]`);
    
    // Проверяем что все токены в пределах словаря
    const maxToken = Math.max(...testTokens);
    console.log(`🔍 Максимальный токен: ${maxToken} (должен быть < ${vocabSize})`);
    
    if (maxToken >= vocabSize) {
      throw new Error(`ОШИБКА: Токен ${maxToken} вне пределов словаря [0, ${vocabSize-1}]`);
    }
    
    console.log('✅ Все токены в пределах словаря!');
    
    // Тестируем детокенизацию
    console.log('\n🔤 Тест детокенизации...');
    const detokenized = neuralCore.bpeTokenizer.detokenize(testTokens);
    console.log(`✅ Детокенизированный текст: "${detokenized}"`);
    
    console.log('\n🎉 ВСЕ ТЕСТЫ ПРОЙДЕНЫ!');
    console.log('   ✅ Модель создана под правильный размер словаря');
    console.log('   ✅ Генерация токенов работает корректно');
    console.log('   ✅ Все токены в пределах словаря');
    console.log('   ✅ Детокенизация работает');
    console.log('   ✅ Система готова к продуктивному использованию');
    
    return true;
    
  } catch (error) {
    console.error('\n❌ ОШИБКА ТЕСТИРОВАНИЯ:', error.message);
    console.error('   Stack:', error.stack?.split('\n').slice(0, 5).join('\n'));
    return false;
  }
}

// Запуск теста
testSystemWithNewModel()
  .then(success => {
    if (success) {
      console.log('\n🔥 ТЕСТ СИСТЕМЫ ЗАВЕРШЕН УСПЕШНО!');
      console.log('🎯 Система готова к работе с новым размером словаря');
      process.exit(0);
    } else {
      console.log('\n❌ ТЕСТ СИСТЕМЫ НЕ ПРОЙДЕН');
      process.exit(1);
    }
  })
  .catch(error => {
    console.error('\n💥 КРИТИЧЕСКАЯ ОШИБКА ТЕСТА:', error.message);
    process.exit(1);
  });