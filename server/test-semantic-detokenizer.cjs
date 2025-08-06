/**
 * ТЕСТ СЕМАНТИЧЕСКОЙ ДЕТОКЕНИЗАЦИИ
 * Проверка работы ЭТАП 3 и ЭТАП 4: GrammarReconstructor + улучшенный detokenize()
 */

const { BPETokenizer } = require('./bpe-tokenizer.cjs');

async function testSemanticDetokenizer() {
  console.log('🧪 [TEST] ЭТАП 3+4: Тестирование семантической детокенизации...');
  
  // Инициализируем BPE токенизатор
  const bpeTokenizer = new BPETokenizer();
  
  try {
    await bpeTokenizer.initialize();
    console.log('✅ [TEST] BPE токенизатор инициализирован');
  } catch (error) {
    console.error('❌ [TEST] Ошибка инициализации BPE:', error.message);
    return;
  }
  
  // Тестовые данные
  const testCases = [
    {
      input: "Как правильно рисовать",
      expectedType: "question about action"
    },
    {
      input: "Биология изучает китов",
      expectedType: "scientific statement"
    },
    {
      input: "Нейросети анализируют данные",
      expectedType: "technology statement"
    }
  ];
  
  for (const testCase of testCases) {
    console.log(`\n🔍 [TEST] Тестируем: "${testCase.input}"`);
    
    // Токенизируем
    const tokens = bpeTokenizer.tokenize(testCase.input);
    console.log('📝 [TEST] Токены:', tokens.slice(0, 10) + (tokens.length > 10 ? '...' : ''));
    
    // Применяем НОВУЮ семантическую детокенизацию
    const context = { 
      userInput: testCase.input,
      expectedType: testCase.expectedType
    };
    
    console.log('🧠 [TEST] Запускаем семантическую детокенизацию...');
    const result = bpeTokenizer.detokenize(tokens, context);
    
    console.log('📊 [TEST] Результат:');
    console.log(`  Исходный текст: "${testCase.input}"`);
    console.log(`  Детокенизация: "${result}"`);
    console.log(`  Длина: ${result.length} символов`);
    console.log(`  Качество: ${result.length > 0 && result !== testCase.input ? 'ИЗМЕНЕН' : 'СОХРАНЕН'}`);
  }
  
  // Тест с длинными токенами (проверяем что убрали ограничение в 20 токенов)
  console.log('\n🔄 [TEST] Тест без ограничения длины...');
  const longTokens = Array.from({length: 50}, (_, i) => i % 100 + 1); // 50 токенов
  const longResult = bpeTokenizer.detokenize(longTokens, { userInput: "Длинный тест" });
  console.log(`📏 [TEST] Результат для 50 токенов: "${longResult.substring(0, 100)}..."`);
  console.log(`   Длина результата: ${longResult.length} символов`);
  
  console.log('\n✅ [TEST] Тестирование ЭТАП 3+4 завершено');
}

// Запускаем тест если файл вызван напрямую
if (require.main === module) {
  testSemanticDetokenizer().catch(console.error);
}

module.exports = { testSemanticDetokenizer };