/**
 * ДЕТАЛЬНЫЙ ПОИСК ошибки "Assignment to constant variable"
 */

console.log('🔍 ДЕТАЛЬНЫЙ поиск ошибки Assignment to constant variable...');

// Перехватываем и анализируем все ошибки
process.on('uncaughtException', (error) => {
  if (error.message.includes('Assignment to constant variable')) {
    console.error('🚨 НАЙДЕНА ОШИБКА Assignment to constant variable!');
    console.error('📍 Детальный стек:', error.stack);
    console.error('📍 Сообщение:', error.message);
    
    // Извлекаем информацию о строке и файле
    const stackLines = error.stack.split('\n');
    console.error('📍 Первые 10 строк стека:');
    stackLines.slice(0, 10).forEach((line, index) => {
      console.error(`   ${index}: ${line}`);
    });
    
    process.exit(1);
  }
});

// Попытка провоцирования ошибки через semantic-memory
async function testSemanticMemoryLoad() {
  try {
    console.log('🧪 Пробуем загрузить semantic-memory/index.cjs через инициализацию...');
    
    // Очищаем весь кэш модулей
    Object.keys(require.cache).forEach(key => {
      if (key.includes('semantic-memory') || key.includes('natural-language')) {
        delete require.cache[key];
        console.log(`🧹 Очищен кэш: ${key.split('/').pop()}`);
      }
    });
    
    // Загружаем semantic-memory
    const semanticMemory = require('./server/semantic-memory/index.cjs');
    console.log('✅ semantic-memory загружен');
    
    // Пробуем активировать модули (тут может быть ошибка)
    if (semanticMemory.activateModules) {
      console.log('🔄 Активируем модули...');
      await semanticMemory.activateModules(['natural-language-generator']);
      console.log('✅ Модули активированы');
    }
    
  } catch (error) {
    console.error('❌ Ошибка при тестировании semantic-memory:', error.message);
    if (error.message.includes('Assignment to constant variable')) {
      console.error('🚨 ЭТО ИСКОМАЯ ОШИБКА!');
      throw error;
    }
  }
}

testSemanticMemoryLoad().catch(error => {
  console.error('❌ Финальная ошибка:', error.message);
});