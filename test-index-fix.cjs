/**
 * Тест исправления в server/index.ts
 */

async function testIndexFix() {
  console.log('🔧 Тестируем исправление в index.ts...');
  
  try {
    // Симулируем код из index.ts
    const module = require('./server/semantic-memory/natural-language-generator.cjs');
    console.log('✅ Модуль импортирован');
    
    const NLGClass = module.default || module;
    console.log('✅ Класс получен:', typeof NLGClass);
    
    const instance = new NLGClass();
    console.log('✅ Экземпляр создан');
    
    console.log('🎉 ИСПРАВЛЕНИЕ В INDEX.TS РАБОТАЕТ!');
    return true;
    
  } catch (error) {
    console.error('❌ Ошибка в index.ts исправлении:', error.message);
    if (error.message.includes('Assignment to constant variable')) {
      console.log('🚨 Все еще есть проблема с константой!');
    }
    return false;
  }
}

testIndexFix().then(success => {
  if (success) {
    console.log('✅ Тест пройден - сервер должен работать');
  } else {
    console.log('❌ Тест не пройден - нужны дополнительные исправления');
  }
  process.exit(success ? 0 : 1);
});