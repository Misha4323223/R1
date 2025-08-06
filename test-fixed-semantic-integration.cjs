#!/usr/bin/env node

/**
 * ТЕСТ ИСПРАВЛЕННОЙ СЕМАНТИКО-НЕЙРОСЕТЕВОЙ ИНТЕГРАЦИИ
 * Проверяет что семантическая цепочка работает без fallback'ов
 */

console.log('🔧 [ТЕСТ] Запуск проверки исправленной интеграции...');

async function testFixedIntegration() {
  try {
    // 1. Инициализация глобальных компонентов
    console.log('📚 [ТЕСТ] Инициализация глобальных компонентов...');
    
    const { initializeGlobalComponents } = require('./server/neural-core-singleton.cjs');
    await initializeGlobalComponents();
    
    console.log('✅ [ТЕСТ] Глобальные компоненты инициализированы');
    
    // 2. Загрузка conversation engine
    console.log('🔗 [ТЕСТ] Загрузка conversation engine...');
    const conversationEngine = require('./server/conversation-engine.cjs');
    
    // 3. Тестирование с простым запросом
    console.log('💬 [ТЕСТ] Тестируем запрос "привет"...');
    
    const result = await conversationEngine.processUserInput('привет', {});
    
    console.log('✅ [ТЕСТ] Результат получен:');
    console.log(`📝 Ответ: "${result.reply.substring(0, 100)}..."`);
    console.log(`🎯 Confidence: ${result.confidence}`);
    console.log(`⭐ Quality: ${result.quality}`);
    console.log(`🔧 Обработано токенов: ${result.metadata.tokensProcessed}`);
    console.log(`⏱️ Время обработки: ${result.metadata.processingTime}мс`);
    
    // 4. Проверяем что нет fallback'ов
    if (result.metadata.processingChain !== 'full_semantic_chain') {
      throw new Error(`Используется fallback! Chain: ${result.metadata.processingChain}`);
    }
    
    console.log('✅ [ТЕСТ] Система работает БЕЗ fallback\'ов');
    
    // 5. Тестируем еще один запрос
    console.log('💬 [ТЕСТ] Тестируем запрос "что такое биология"...');
    
    const result2 = await conversationEngine.processUserInput('что такое биология', {});
    
    console.log('✅ [ТЕСТ] Второй результат получен:');
    console.log(`📝 Ответ: "${result2.reply.substring(0, 100)}..."`);
    console.log(`🎯 Confidence: ${result2.confidence}`);
    console.log(`⭐ Quality: ${result2.quality}`);
    
    console.log('🎉 [ТЕСТ] ВСЕ ТЕСТЫ ПРОШЛИ! Система работает корректно');
    
    return true;
    
  } catch (error) {
    console.error('❌ [ТЕСТ] ОШИБКА:', error.message);
    console.error('❌ [ТЕСТ] Stack:', error.stack);
    return false;
  }
}

// Запускаем тест
testFixedIntegration().then(success => {
  if (success) {
    console.log('🏆 [ИТОГ] Семантико-нейросетевая интеграция ИСПРАВЛЕНА и работает!');
    process.exit(0);
  } else {
    console.log('💥 [ИТОГ] Интеграция НЕ работает, требуются дополнительные исправления');
    process.exit(1);
  }
}).catch(error => {
  console.error('💥 [ИТОГ] Критическая ошибка при тестировании:', error);
  process.exit(1);
});