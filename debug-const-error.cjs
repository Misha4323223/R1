/**
 * Отладочный скрипт для поиска ошибки "Assignment to constant variable" в natural-language-generator
 */

console.log('🔍 Анализируем natural-language-generator на ошибки переопределения const...');

async function runTest() {
try {
  // Попытка 1: Прямая загрузка
  console.log('🧪 Попытка 1: Прямая загрузка natural-language-generator...');
  const NLG1 = require('./server/semantic-memory/natural-language-generator.cjs');
  console.log('✅ Попытка 1 успешна');
  
  // Попытка 2: Повторная загрузка
  console.log('🧪 Попытка 2: Повторная загрузка того же модуля...');
  const NLG2 = require('./server/semantic-memory/natural-language-generator.cjs');
  console.log('✅ Попытка 2 успешна');
  
  // Попытка 3: Создание экземпляров
  console.log('🧪 Попытка 3: Создание экземпляра 1...');
  const nlg1 = new NLG1();
  console.log('✅ Экземпляр 1 создан');
  
  console.log('🧪 Попытка 4: Создание экземпляра 2...');
  const nlg2 = new NLG2();
  console.log('✅ Экземпляр 2 создан');
  
  // Попытка 5: Инициализация
  console.log('🧪 Попытка 5: Инициализация первого экземпляра...');
  await nlg1.initializeGenerator();
  console.log('✅ Первый экземпляр инициализирован');
  
  console.log('🧪 Попытка 6: Инициализация второго экземпляра...');
  await nlg2.initializeGenerator();
  console.log('✅ Второй экземпляр инициализирован');
  
  console.log('🎉 Все тесты пройдены! Проблема НЕ в прямой загрузке natural-language-generator');
  
} catch (error) {
  console.error('❌ НАЙДЕНА ОШИБКА!');
  console.error('📍 Тип ошибки:', error.name);
  console.error('📍 Сообщение:', error.message);
  
  if (error.message.includes('Assignment to constant variable')) {
    console.error('🚨 ЭТО ОШИБКА Assignment to constant variable!');
    console.error('📍 Полный стек:');
    console.error(error.stack);
  }
}
}

runTest().catch(console.error);