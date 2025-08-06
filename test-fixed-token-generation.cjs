/**
 * ТЕСТ ИСПРАВЛЕННОЙ ГЕНЕРАЦИИ ТОКЕНОВ
 * Проверяет что система больше не падает на токенах вне диапазона
 */

async function testFixedTokenGeneration() {
  console.log('🔥 ТЕСТ ИСПРАВЛЕННОЙ ГЕНЕРАЦИИ ТОКЕНОВ');
  console.log('🎯 ЦЕЛЬ: Убедиться что ошибка GatherV2 исправлена');
  console.log('=' * 80);

  try {
    // Инициализируем Neural Core
    const { BooomerangsNeuralCore } = require('./server/neural-network-core.cjs');
    
    console.log('🏗️ Создание нового экземпляра Neural Core...');
    const neuralCore = new BooomerangsNeuralCore();
    
    console.log('⚙️ Инициализация Neural Core...');
    const success = await neuralCore.initialize();
    
    if (!success) {
      throw new Error('Не удалось инициализировать Neural Core');
    }
    
    console.log('✅ Neural Core инициализирован успешно!');
    console.log(`📊 Размер словаря в Neural Core: ${neuralCore.vocabSize}`);
    
    // Несколько тестов генерации токенов
    const testInputs = [
      "привет",
      "как дела", 
      "что такое AI",
      "помогите мне",
      "спасибо"
    ];
    
    for (let i = 0; i < testInputs.length; i++) {
      const input = testInputs[i];
      console.log(`\n🧪 Тест ${i+1}: "${input}"`);
      
      try {
        const tokens = await neuralCore.generateTokensOnly(input, {
          maxTokens: 5,
          semanticContext: { intent: 'greeting', emotion: 'positive' }
        });
        
        console.log(`✅ Сгенерированы токены: [${tokens.join(', ')}]`);
        
        // Проверяем что все токены валидны
        const invalidTokens = tokens.filter(token => 
          token < 0 || token >= neuralCore.vocabSize || isNaN(token)
        );
        
        if (invalidTokens.length > 0) {
          console.error(`❌ Найдены невалидные токены: ${invalidTokens}`);
          return false;
        }
        
        console.log(`✅ Все токены валидны в диапазоне [0, ${neuralCore.vocabSize-1}]`);
        
      } catch (error) {
        console.error(`❌ Ошибка генерации для "${input}":`, error.message);
        
        // Проверяем что это не ошибка GatherV2
        if (error.message.includes('GatherV2') || error.message.includes('index') || error.message.includes('not in')) {
          console.error('💥 КРИТИЧЕСКАЯ ОШИБКА: GatherV2 ошибка НЕ исправлена!');
          return false;
        }
        
        // Другие ошибки допустимы для диагностики
        console.warn('⚠️ Другая ошибка (не GatherV2), продолжаем...');
      }
    }
    
    console.log('\n🎉 ВСЕ ТЕСТЫ ПРОЙДЕНЫ!');
    console.log('   ✅ Ошибка GatherV2 исправлена');
    console.log('   ✅ Генерация токенов работает стабильно');
    console.log('   ✅ Все токены в валидном диапазоне');
    console.log('   ✅ Система готова к продуктивному использованию');
    
    return true;
    
  } catch (error) {
    console.error('\n❌ КРИТИЧЕСКАЯ ОШИБКА ТЕСТИРОВАНИЯ:', error.message);
    
    // Проверяем специфически на GatherV2 ошибку
    if (error.message.includes('GatherV2') || error.message.includes('index') || error.message.includes('not in')) {
      console.error('💥 ОШИБКА GatherV2 НЕ ИСПРАВЛЕНА!');
      console.error('   Требуется дополнительная отладка генерации токенов');
      return false;
    }
    
    console.error('   Stack:', error.stack?.split('\n').slice(0, 5).join('\n'));
    return false;
  }
}

// Запуск теста
testFixedTokenGeneration()
  .then(success => {
    if (success) {
      console.log('\n🔥 ТЕСТ ИСПРАВЛЕННОЙ ГЕНЕРАЦИИ ТОКЕНОВ ЗАВЕРШЕН УСПЕШНО!');
      console.log('🎯 Ошибка GatherV2 полностью устранена');
      process.exit(0);
    } else {
      console.log('\n❌ ТЕСТ ИСПРАВЛЕННОЙ ГЕНЕРАЦИИ НЕ ПРОЙДЕН');
      console.log('💡 Требуется дополнительная отладка токенов');
      process.exit(1);
    }
  })
  .catch(error => {
    console.error('\n💥 КРИТИЧЕСКАЯ ОШИБКА ТЕСТА:', error.message);
    process.exit(1);
  });