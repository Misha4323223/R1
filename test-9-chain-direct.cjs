/**
 * 🧠 ПРЯМОЕ ТЕСТИРОВАНИЕ 9-ЭТАПНОЙ НЕЙРОСЕМАНТИЧЕСКОЙ ЦЕПОЧКИ
 * Проверяем работу executeFullSemanticChain напрямую
 */

console.log('🚀 [ТЕСТ] Запуск тестирования 9-этапной цепочки...');

async function testFullSemanticChain() {
  try {
    // Прямое подключение к conversation-engine
    const conversationEngine = require('./server/conversation-engine.cjs');
    
    console.log('🔧 [ТЕСТ] Проверяем доступность executeFullSemanticChain...');
    console.log('📋 [ТЕСТ] Методы в модуле:', Object.keys(conversationEngine));
    
    if (!conversationEngine.executeFullSemanticChain) {
      console.error('❌ [ТЕСТ] executeFullSemanticChain метод недоступен!');
      return false;
    }
    
    console.log('✅ [ТЕСТ] executeFullSemanticChain найден, запускаем тест...');
    
    // Тестовый запрос
    const testMessage = "Привет! Как дела?";
    console.log(`🎯 [ТЕСТ] Тестируем сообщение: "${testMessage}"`);
    
    // Вызываем 9-этапную цепочку
    const result = await conversationEngine.executeFullSemanticChain(testMessage, {
      sessionId: 'test-session-001',
      context: {
        test: true,
        source: 'direct-test'
      }
    });
    
    console.log('🎉 [ТЕСТ] Результат 9-этапной цепочки:');
    console.log('📊 [ТЕСТ] Тип результата:', typeof result);
    console.log('📝 [ТЕСТ] Содержимое:', result);
    
    return true;
    
  } catch (error) {
    console.error('❌ [ТЕСТ] Ошибка при тестировании цепочки:', error.message);
    console.error('🔍 [ТЕСТ] Стек ошибки:', error.stack);
    return false;
  }
}

// Запускаем тест
testFullSemanticChain()
  .then(success => {
    if (success) {
      console.log('🎉 [ТЕСТ] Тестирование 9-этапной цепочки завершено УСПЕШНО!');
      process.exit(0);
    } else {
      console.log('❌ [ТЕСТ] Тестирование 9-этапной цепочки ПРОВАЛЕНО!');
      process.exit(1);
    }
  })
  .catch(error => {
    console.error('💥 [ТЕСТ] Критическая ошибка тестирования:', error);
    process.exit(1);
  });