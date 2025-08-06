/**
 * Демонстрация функций генерации текста
 * Показывает работу примитивного токенизатора и генерации текста
 */

const { tokenize, generateText, generateTextWithNeuralCore } = require('./server/text-generation.cjs');

// Пример 1: Простой токенизатор (как в вашем примере)
function demonstrateSimpleTokenizer() {
  console.log('🔤 ДЕМОНСТРАЦИЯ: Простой токенизатор');
  console.log('=' * 50);
  
  // Создаем простой словарь
  const vocab = {
    'привет': 1,
    'как': 2,
    'дела': 3,
    'что': 4,
    'нового': 5,
    'система': 6,
    'работает': 7,
    'хорошо': 8,
    '<unk>': 0
  };
  
  // Тестируем токенизацию
  const texts = [
    "привет как дела",
    "что нового",
    "система работает хорошо",
    "неизвестное слово" // это слово не в словаре
  ];
  
  texts.forEach(text => {
    console.log(`\nТекст: "${text}"`);
    const tokens = tokenize(text, vocab);
    console.log(`Токены: [${tokens.join(', ')}]`);
    
    // Показываем обратное преобразование
    const reverseVocab = {};
    Object.keys(vocab).forEach(word => {
      reverseVocab[vocab[word]] = word;
    });
    
    const words = tokens.map(id => reverseVocab[id] || '<unk>');
    console.log(`Обратно в слова: [${words.join(', ')}]`);
  });
}

// Пример 2: Генерация текста с использованием натренированной модели
async function demonstrateTextGeneration() {
  console.log('\n🧠 ДЕМОНСТРАЦИЯ: Генерация текста с натренированной моделью');
  console.log('=' * 50);
  
  const inputTexts = [
    "привет как дела",
    "система анализ",
    "что это"
  ];
  
  for (const inputText of inputTexts) {
    console.log(`\n➤ Генерируем продолжение для: "${inputText}"`);
    
    try {
      // Генерируем короткий текст (5 токенов)
      const result = await generateTextWithNeuralCore(inputText, 5);
      console.log(`✅ Результат: "${result}"`);
      
    } catch (error) {
      console.error(`❌ Ошибка: ${error.message}`);
    }
  }
}

// Пример 3: Реализация как из вашего сообщения
async function demonstrateExampleFromMessage() {
  console.log('\n🚀 ДЕМОНСТРАЦИЯ: Как в вашем сообщении');
  console.log('=' * 50);
  
  try {
    // Получаем компоненты системы
    const globalCache = require('./server/global-components-cache.cjs');
    const globalBPE = await globalCache.getGlobalBPE();
    const globalNeural = await globalCache.getGlobalNeuralCore();
    
    if (!globalBPE || !globalNeural) {
      console.error('❌ Система не готова');
      return;
    }
    
    // Создаем словари как в вашем примере
    const vocab = {};
    const reverseVocab = {};
    
    // Заполняем из BPE токенизатора
    for (const [word, id] of globalBPE.vocabulary.entries()) {
      vocab[word] = id;
    }
    
    for (const [id, word] of globalBPE.reverseVocabulary.entries()) {
      reverseVocab[id] = word;
    }
    
    console.log(`📚 Словарь содержит ${Object.keys(vocab).length} токенов`);
    
    // Тестируем токенизацию как в вашем примере
    const inputText = "система анализ";
    console.log(`\n🔤 Токенизируем: "${inputText}"`);
    
    const tokens = tokenize(inputText, vocab);
    console.log(`Токены: [${tokens.slice(0, 10).join(', ')}...]`);
    
    // Генерируем текст как в вашем примере
    console.log(`\n🧠 Генерируем продолжение...`);
    const model = globalNeural.model;
    
    if (model) {
      const generatedText = await generateText(inputText, model, vocab, reverseVocab, 5);
      console.log(`✅ Сгенерированный текст: "${generatedText}"`);
    } else {
      console.error('❌ Модель не загружена');
    }
    
  } catch (error) {
    console.error(`❌ Ошибка демонстрации: ${error.message}`);
  }
}

// Запуск всех демонстраций
async function runAllDemonstrations() {
  console.log('🎯 ЗАПУСК ВСЕХ ДЕМОНСТРАЦИЙ ГЕНЕРАЦИИ ТЕКСТА');
  console.log('=' * 80);
  
  try {
    // Демонстрация 1: Простой токенизатор
    demonstrateSimpleTokenizer();
    
    // Демонстрация 2: Генерация с натренированной моделью
    await demonstrateTextGeneration();
    
    // Демонстрация 3: Как в вашем сообщении
    await demonstrateExampleFromMessage();
    
    console.log('\n🎉 ВСЕ ДЕМОНСТРАЦИИ ЗАВЕРШЕНЫ');
    
  } catch (error) {
    console.error('❌ Ошибка во время демонстраций:', error);
  }
}

// Запускаем демонстрации
if (require.main === module) {
  runAllDemonstrations().catch(console.error);
}

module.exports = {
  demonstrateSimpleTokenizer,
  demonstrateTextGeneration,
  demonstrateExampleFromMessage,
  runAllDemonstrations
};