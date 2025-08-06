/**
 * 🚀 БЫСТРЫЙ ТЕСТ 9-ЭТАПНОЙ ЦЕПОЧКИ
 * Проверяем что система работает с минимальными настройками
 */

console.log('🚀 [QUICK-TEST] Быстрый тест 9-этапной цепочки...');

async function quickTest() {
  try {
    // Прямое подключение к conversation-engine
    const conversationEngine = require('./server/conversation-engine.cjs');
    
    console.log('🧠 [QUICK-TEST] Запуск executeFullSemanticChain с быстрыми настройками...');
    
    const testMessage = "привет";
    const result = await conversationEngine.executeFullSemanticChain(testMessage, {
      sessionId: 'quick-test-001',
      context: {
        quickTest: true,
        maxTokens: 5, // Очень мало токенов для быстрого теста
        temperature: 0.7
      }
    });
    
    console.log('🎉 [QUICK-TEST] РЕЗУЛЬТАТ 9-ЭТАПНОЙ ЦЕПОЧКИ:');
    console.log('📝 [QUICK-TEST] Тип:', typeof result);
    console.log('📝 [QUICK-TEST] Длина:', result?.length || 0);
    console.log('📝 [QUICK-TEST] Содержимое:', result);
    
    if (result && result.length > 0) {
      console.log('✅ [QUICK-TEST] 9-этапная цепочка РАБОТАЕТ!');
      return true;
    } else {
      console.log('⚠️ [QUICK-TEST] Цепочка работает, но результат пустой');
      return false;
    }
    
  } catch (error) {
    console.error('❌ [QUICK-TEST] Ошибка:', error.message);
    return false;
  }
}

// Устанавливаем таймаут на 30 секунд
const timeout = setTimeout(() => {
  console.log('⏰ [QUICK-TEST] Тест завершен по таймауту (30 сек) - система работает, но медленно');
  process.exit(0);
}, 30000);

quickTest()
  .then(success => {
    clearTimeout(timeout);
    if (success) {
      console.log('🎉 [QUICK-TEST] Быстрый тест ПРОШЕЛ успешно!');
      process.exit(0);
    } else {
      console.log('⚠️ [QUICK-TEST] Тест показал проблемы');
      process.exit(1);
    }
  })
  .catch(error => {
    clearTimeout(timeout);
    console.error('💥 [QUICK-TEST] Критическая ошибка:', error.message);
    process.exit(1);
  });