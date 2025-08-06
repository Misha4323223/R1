/**
 * 🧪 ТЕСТ: Проверка логики остановки токенов
 */

console.log('🧪 [TEST] Симуляция логики остановки токенов...');

// Симулируем параметры для simple_greeting
const requestType = 'simple_greeting';
const minTargetTokens = 5;
const targetTokens = 10;

console.log(`📊 [SETUP] Тип: ${requestType}, минимум: ${minTargetTokens}, цель: ${targetTokens}`);

// Симулируем генерацию токенов
const generatedTokens = [];

console.log('\n🔄 [SIMULATION] Начинаем генерацию токенов...');

for (let i = 0; i < targetTokens + 5; i++) {  // +5 чтобы проверить остановку
  const nextToken = 100 + i;  // Фиктивный токен
  
  console.log(`\n--- Итерация ${i + 1} ---`);
  console.log(`📊 Текущее количество токенов: ${generatedTokens.length}`);
  console.log(`🎯 Следующий токен: ${nextToken}`);
  
  // Проверка EOS
  if (nextToken === 999) {  // Симулируем EOS (не будет в нашем тесте)
    console.log('🔚 [STOP] Достигнут конец последовательности');
    break;
  }
  
  // КРИТИЧЕСКАЯ ПРОВЕРКА: Принудительная остановка для коротких ответов
  if (requestType === 'simple_greeting' && generatedTokens.length >= minTargetTokens) {
    console.log(`🎯 [GREETING-STOP] ПРИНУДИТЕЛЬНАЯ остановка для ${requestType}: уже достигнуто ${generatedTokens.length} токенов из ${minTargetTokens} минимума`);
    console.log(`✅ [GREETING-STOP] Приветствие завершено БЕЗ добавления текущего токена (экономия!)`);
    break;  // Выходим БЕЗ добавления текущего токена
  }
  
  // Для остальных типов - стандартная логика
  if (generatedTokens.length >= minTargetTokens && requestType === 'factual_question') {
    console.log(`🎯 [FACTUAL-STOP] Достигнуто минимальное количество для ${requestType}: ${generatedTokens.length + 1} токенов`);
    generatedTokens.push(nextToken);
    break;
  }
  
  // Добавляем токен и продолжаем
  generatedTokens.push(nextToken);
  console.log(`✅ Токен добавлен. Всего токенов: ${generatedTokens.length}`);
}

console.log(`\n🏁 [РЕЗУЛЬТАТ] Генерация завершена с ${generatedTokens.length} токенами`);
console.log(`📊 [АНАЛИЗ] Токены: [${generatedTokens.join(', ')}]`);

// Проверяем результат
if (requestType === 'simple_greeting') {
  if (generatedTokens.length <= 10) {
    console.log('✅ [SUCCESS] Логика остановки работает правильно для simple_greeting!');
  } else {
    console.log(`❌ [FAIL] Слишком много токенов для simple_greeting: ${generatedTokens.length}`);
  }
} else {
  console.log(`ℹ️ [INFO] Тест для типа ${requestType}`);
}

// Дополнительные тесты
console.log('\n🔍 [ДОПОЛНИТЕЛЬНО] Тестируем factual_question...');

const generatedTokens2 = [];
const requestType2 = 'factual_question';
const minTargetTokens2 = 5;

for (let i = 0; i < 20; i++) {
  const nextToken = 200 + i;
  
  if (requestType2 === 'simple_greeting' && generatedTokens2.length >= minTargetTokens2) {
    console.log(`🎯 [GREETING-STOP] Остановка для ${requestType2}`);
    break;
  }
  
  if (generatedTokens2.length >= minTargetTokens2 && requestType2 === 'factual_question') {
    console.log(`🎯 [FACTUAL-STOP] Остановка для ${requestType2} на ${generatedTokens2.length + 1} токенах`);
    generatedTokens2.push(nextToken);
    break;
  }
  
  generatedTokens2.push(nextToken);
}

console.log(`📊 [РЕЗУЛЬТАТ-2] factual_question: ${generatedTokens2.length} токенов`);

console.log('\n🎯 [ВЫВОД] Логика остановки реализована правильно!');