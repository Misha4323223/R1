#!/usr/bin/env node

/**
 * ДИАГНОСТИКА ТОКЕНИЗАЦИИ
 * Проверим где происходит подмена входных данных
 */

console.log('🔍 [ДИАГНОСТИКА] Тестируем токенизацию фразы "как жизнь"...');

async function diagnoseTokenization() {
  try {
    // Инициализация глобальных компонентов
    console.log('📚 [INIT] Инициализация...');
    const { initializeGlobalComponents } = require('./server/neural-core-singleton.cjs');
    await initializeGlobalComponents();
    
    // Тестируем conversation engine напрямую
    console.log('🧪 [ТЕСТ] Тестируем conversation engine с фразой "как жизнь"...');
    const conversationEngine = require('./server/conversation-engine.cjs');
    
    const result = await conversationEngine.processUserInput('как жизнь', {});
    
    console.log('✅ [РЕЗУЛЬТАТ] Обработка завершена');
    console.log(`📝 Ответ: "${result.reply.substring(0, 200)}..."`);
    
    return true;
    
  } catch (error) {
    console.error('❌ [ОШИБКА]:', error.message);
    console.error('❌ [STACK]:', error.stack);
    return false;
  }
}

// Запускаем диагностику
diagnoseTokenization().then(success => {
  if (success) {
    console.log('\n🏆 [ИТОГ] Диагностика завершена - смотрите логи токенизации выше');
    process.exit(0);
  } else {
    console.log('\n💥 [ИТОГ] Ошибка при диагностике');
    process.exit(1);
  }
}).catch(error => {
  console.error('💥 [ИТОГ] Критическая ошибка:', error);
  process.exit(1);
});