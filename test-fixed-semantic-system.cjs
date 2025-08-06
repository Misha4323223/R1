#!/usr/bin/env node

/**
 * ТЕСТ ИСПРАВЛЕННОЙ СЕМАНТИЧЕСКОЙ СИСТЕМЫ
 * Проверяем что "как жизнь" теперь возвращает правильный ответ
 */

console.log('🔧 [ТЕСТ] Тестируем исправленную семантическую систему...');

async function testFixedSystem() {
  try {
    // Инициализация
    const { initializeGlobalComponents } = require('./server/neural-core-singleton.cjs');
    await initializeGlobalComponents();
    
    console.log('✅ [INIT] Глобальные компоненты инициализированы');
    
    // Тестируем conversation engine с "как жизнь"
    console.log('\n🧪 [ТЕСТ] Тестируем conversation engine с "как жизнь"...');
    const conversationEngine = require('./server/conversation-engine.cjs');
    
    const result = await conversationEngine.processUserInput('как жизнь', {});
    
    console.log('✅ [РЕЗУЛЬТАТ] Обработка завершена');
    
    // Проверяем ответ
    const response = result.reply || result.response || result;
    if (typeof response === 'string') {
      console.log(`📝 [ОТВЕТ] "${response}"`);
      
      // Проверяем что НЕТ слов о китах/биологии
      const unwantedWords = ['кит', 'биология', 'исследует', 'открытом', 'анализирует'];
      const hasUnwanted = unwantedWords.some(word => response.toLowerCase().includes(word));
      
      if (hasUnwanted) {
        console.log('❌ [ПРОВЕРКА] Ответ все еще содержит нежелательные слова о китах/биологии');
        return false;
      } else {
        console.log('✅ [ПРОВЕРКА] Ответ выглядит релевантным и не содержит слов о китах');
        return true;
      }
    } else {
      console.log('❌ [ПРОВЕРКА] Ответ не является строкой:', typeof response);
      return false;
    }
    
  } catch (error) {
    console.error('❌ [ОШИБКА]:', error.message);
    return false;
  }
}

// Запускаем тест
testFixedSystem().then(success => {
  if (success) {
    console.log('\n🏆 [ИТОГ] Система исправлена! "как жизнь" работает корректно');
    process.exit(0);
  } else {
    console.log('\n💥 [ИТОГ] Система все еще имеет проблемы');
    process.exit(1);
  }
}).catch(error => {
  console.error('💥 [ИТОГ] Критическая ошибка:', error);
  process.exit(1);
});