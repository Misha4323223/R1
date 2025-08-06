/**
 * Тест ЧИСТОЙ функции generateText() без примесей Neural Core
 * Тестируем именно ту функцию, которую запросил пользователь
 */

const { tokenize, generateText, createVocabulariesFromBPE } = require('./server/text-generation.cjs');

async function testPureGenerateFunction() {
  console.log('🧪 [PURE-TEST] Тестируем ЧИСТУЮ функцию generateText()');
  console.log('=' * 60);
  
  try {
    // Получаем компоненты системы
    const globalCache = require('./server/global-components-cache.cjs');
    const globalBPE = await globalCache.getGlobalBPE();
    const globalNeural = await globalCache.getGlobalNeuralCore();
    
    if (!globalBPE || !globalNeural) {
      console.error('❌ Система не готова');
      return;
    }
    
    // Создаем словари
    const { vocab, reverseVocab } = createVocabulariesFromBPE(globalBPE);
    console.log(`📚 [PURE-TEST] Словари готовы: ${Object.keys(vocab).length} токенов`);
    
    // Получаем модель напрямую
    const model = globalNeural.model;
    if (!model) {
      console.error('❌ Модель не загружена');
      return;
    }
    
    console.log('✅ [PURE-TEST] Модель получена, размер выхода:', model.outputShape);
    
    // Тестируем разные длины генерации
    const testCases = [
      { text: "привет как дела", maxLength: 3 },
      { text: "привет как дела", maxLength: 10 },
      { text: "привет как дела", maxLength: 20 },
      { text: "система анализ", maxLength: 5 },
      { text: "что это", maxLength: 8 }
    ];
    
    for (const testCase of testCases) {
      console.log(`\n🔥 [PURE-TEST] Тест: "${testCase.text}" с maxLength=${testCase.maxLength}`);
      
      // Используем ЧИСТУЮ функцию generateText (не через Neural Core)
      const result = await generateText(testCase.text, model, vocab, reverseVocab, testCase.maxLength);
      
      console.log(`✅ [PURE-TEST] Результат (${testCase.maxLength} токенов): "${result}"`);
      console.log(`📏 [PURE-TEST] Длина результата: ${result.length} символов`);
      
      // Показываем токенизацию для анализа
      const tokens = tokenize(testCase.text, vocab);
      console.log(`🔤 [PURE-TEST] Исходные токены: [${tokens.slice(0, 5).join(', ')}...] (${tokens.length})`);
    }
    
    console.log('\n🎉 [PURE-TEST] Все тесты завершены');
    
  } catch (error) {
    console.error('❌ [PURE-TEST] Ошибка:', error);
  }
}

// Запуск
if (require.main === module) {
  testPureGenerateFunction().catch(console.error);
}

module.exports = { testPureGenerateFunction };