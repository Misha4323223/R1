/**
 * Отладочный файл для поиска точного места ошибки "Assignment to constant variable"
 */

console.log('🔍 Начинаем поиск ошибки Assignment to constant variable...');

// Функция для безопасного тестирования модулей  
async function testModule(moduleName, modulePath) {
  try {
    console.log(`🧪 Тестируем ${moduleName}...`);
    
    // Очищаем кэш
    delete require.cache[require.resolve(modulePath)];
    
    const module = require(modulePath);
    console.log(`✅ ${moduleName} загружен успешно`);
    return { success: true, module };
  } catch (error) {
    console.error(`❌ Ошибка в ${moduleName}: ${error.message}`);
    if (error.message.includes('Assignment to constant variable')) {
      console.error(`🚨 НАЙДЕНА ОШИБКА В ${moduleName}!`);
      console.error('Stack trace:', error.stack.split('\n').slice(0, 10).join('\n'));
    }
    return { success: false, error: error.message };
  }
}

// Тестируем все подозрительные модули по очереди
async function runTests() {
  const testModules = [
    ['natural-language-generator', './server/semantic-memory/natural-language-generator.cjs'],
    ['semantic-memory/index', './server/semantic-memory/index.cjs'],
    ['conversation-engine', './server/conversation-engine.cjs'],
    ['semantic-integration-layer', './server/semantic-integration-layer.cjs'],
    ['neural-integration', './server/neural-integration.cjs'],
    ['initialization-manager', './server/initialization-manager.cjs']
  ];
  
  console.log('📋 Запускаем последовательные тесты...\n');
  
  for (const [name, path] of testModules) {
    await testModule(name, path);
    console.log(''); // Пустая строка для разделения
  }
  
  console.log('🏁 Тестирование завершено');
}

runTests().catch(console.error);