/**
 * ТОЧНЫЙ поиск места ошибки "Assignment to constant variable"
 */

console.log('🔍 ТОЧНЫЙ поиск ошибки Assignment to constant variable...');

// Перехватываем все ошибки с детальным анализом
process.on('uncaughtException', (error) => {
  if (error.message.includes('Assignment to constant variable')) {
    console.error('🚨 НАЙДЕНА ОШИБКА Assignment to constant variable!');
    console.error('📍 Полный стек:', error.stack);
    
    // Анализируем стек для поиска точного файла и строки
    const stackLines = error.stack.split('\n');
    console.error('📍 Анализ стека:');
    stackLines.forEach((line, index) => {
      if (line.includes('.cjs:') || line.includes('.js:')) {
        console.error(`   🎯 ${index}: ${line}`);
      }
    });
    
    process.exit(1);
  }
});

// Детальный тест с пошаговой загрузкой
console.log('🧪 Тестируем semantic-memory/index.cjs пошагово...');

try {
  // Шаг 1: Очистка кэша
  console.log('🧹 Шаг 1: Очистка кэша модулей...');
  Object.keys(require.cache).forEach(key => {
    if (key.includes('semantic-memory') || key.includes('natural-language')) {
      delete require.cache[key];
    }
  });
  
  // Шаг 2: Загрузка semantic-memory
  console.log('📥 Шаг 2: Загрузка semantic-memory/index.cjs...');
  const semanticMemory = require('./server/semantic-memory/index.cjs');
  console.log('✅ Semantic-memory загружен без ошибок');
  
  // Шаг 3: Попытка инициализации модулей
  console.log('🔄 Шаг 3: Попытка активации модулей...');
  if (semanticMemory && typeof semanticMemory.activateModules === 'function') {
    console.log('🎯 Вызываем activateModules...');
    semanticMemory.activateModules(['natural-language-generator']).then(() => {
      console.log('✅ Модули активированы успешно');
    }).catch(activationError => {
      console.error('❌ Ошибка при активации модулей:', activationError.message);
      if (activationError.message.includes('Assignment to constant variable')) {
        console.error('🚨 ОШИБКА В АКТИВАЦИИ МОДУЛЕЙ!');
        throw activationError;
      }
    });
  } else {
    console.log('⚠️ activateModules функция недоступна');
  }
  
} catch (error) {
  console.error('❌ Ошибка в основном тесте:', error.message);
  if (error.message.includes('Assignment to constant variable')) {
    console.error('🚨 ОШИБКА НАЙДЕНА В ОСНОВНОМ ТЕСТЕ!');
    throw error;
  }
}

console.log('🎉 Тест завершен без критических ошибок');