#!/usr/bin/env node

/**
 * 🧠 ПРЯМОЙ ТЕСТ CONVERSATION ENGINE
 * Проверяем что именно происходит в ЭТАП 3
 */

console.log('🧠 ===== ПРЯМОЙ ТЕСТ CONVERSATION ENGINE =====');

async function testConversationEngineDirect() {
  try {
    console.log('\n🔍 1. Очищаем require cache...');
    
    // Очищаем require cache чтобы получить свежие модули
    delete require.cache[require.resolve('./server/conversation-engine.cjs')];
    delete require.cache[require.resolve('./server/semantic-memory/meta-semantic-engine.cjs')];
    
    console.log('🔍 2. Загружаем conversation-engine и запускаем цепочку...');
    
    const conversationEngine = require('./server/conversation-engine.cjs');
    
    console.log('🧠 Вызываем executeFullSemanticChain напрямую...');
    const result = await conversationEngine.executeFullSemanticChain('привет', { sessionId: 'direct-test' });
    
    console.log('\n📊 РЕЗУЛЬТАТ ПОЛНОЙ ЦЕПОЧКИ:');
    console.log(`✅ Успех: ${result.success ? 'ДА' : 'НЕТ'}`);
    console.log(`📝 Текст: ${result.text?.substring(0, 100) || 'ОТСУТСТВУЕТ'}...`);
    console.log(`🧠 Провайдер: ${result.provider || 'ОТСУТСТВУЕТ'}`);
    console.log(`📊 Категория: ${result.category || 'ОТСУТСТВУЕТ'}`);

    console.log('\n🎯 ПРОВЕРЯЕМ ДЕТАЛИ ОТВЕТА:');
    if (result.text && result.text.length > 0) {
      console.log('✅ Текст присутствует');
      console.log(`📏 Длина: ${result.text.length} символов`);
      console.log(`📝 Начало: "${result.text.substring(0, 50)}..."`);
    } else {
      console.log('❌ Текст отсутствует или пустой');
    }

    return result;

  } catch (error) {
    console.error('❌ КРИТИЧЕСКАЯ ОШИБКА при тестировании conversation-engine:', error.message);
    console.error('📄 Stack trace:', error.stack?.substring(0, 500));
    throw error;
  }
}

// Запускаем тест
testConversationEngineDirect()
  .then(result => {
    console.log('\n🎊 ПРЯМОЙ ТЕСТ ЗАВЕРШЕН');
    console.log('📊 Основные результаты:');
    console.log(`   - Успех: ${result.success ? 'ДА' : 'НЕТ'}`);
    console.log(`   - Есть текст: ${result.text ? 'ДА' : 'НЕТ'}`);
    console.log(`   - Провайдер: ${result.provider || 'НЕТ'}`);
    process.exit(0);
  })
  .catch(error => {
    console.error('\n💥 ПРЯМОЙ ТЕСТ ПРОВАЛЕН:', error.message);
    process.exit(1);
  });