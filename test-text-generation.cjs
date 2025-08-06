/**
 * Тестирование функций генерации текста
 * Проверяем работу tokenize и generateText
 */

const { tokenize, generateText, generateTextWithBPE, generateTextWithNeuralCore } = require('./server/text-generation.cjs');

async function testTokenization() {
  console.log('🧪 [TEST] Тестируем функцию tokenize');
  
  // Создаем простой тестовый словарь
  const testVocab = {
    'привет': 1,
    'как': 2,
    'дела': 3,
    'что': 4,
    'это': 5,
    'система': 6,
    'анализ': 7,
    'данные': 8,
    '<unk>': 0
  };
  
  // Тестируем токенизацию
  const testText = "привет как дела";
  const tokens = tokenize(testText, testVocab);
  
  console.log(`✅ [TEST] Результат токенизации: [${tokens.join(', ')}]`);
  console.log(`📊 [TEST] Ожидаемый результат: [1, 2, 3]`);
  
  return tokens;
}

async function testTextGeneration() {
  console.log('🧪 [TEST] Тестируем функции генерации текста');
  
  try {
    console.log('\n--- Тест 1: generateTextWithBPE ---');
    const result1 = await generateTextWithBPE("привет как дела", 5);
    console.log(`✅ [TEST-BPE] Результат: "${result1}"`);
    
    console.log('\n--- Тест 2: generateTextWithNeuralCore ---');
    const result2 = await generateTextWithNeuralCore("привет как дела", 5);
    console.log(`✅ [TEST-NEURAL] Результат: "${result2}"`);
    
  } catch (error) {
    console.error('❌ [TEST] Ошибка при тестировании:', error.message);
  }
}

async function runAllTests() {
  console.log('🚀 [TEST-SUITE] Запускаем тесты генерации текста');
  console.log('=' * 50);
  
  // Тест 1: Токенизация
  await testTokenization();
  
  console.log('\n' + '=' * 50);
  
  // Тест 2: Генерация текста
  await testTextGeneration();
  
  console.log('\n' + '=' * 50);
  console.log('✅ [TEST-SUITE] Все тесты завершены');
}

// Запускаем тесты
if (require.main === module) {
  runAllTests().catch(console.error);
}

module.exports = {
  testTokenization,
  testTextGeneration,
  runAllTests
};