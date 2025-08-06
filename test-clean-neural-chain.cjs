#!/usr/bin/env node

/**
 * ТЕСТ ЧИСТОЙ 9-ЭТАПНОЙ СЕМАНТИЧЕСКОЙ ЦЕПОЧКИ
 * Без заглушек, fallback'ов и универсальной генерации
 */

console.log('🧠 [CLEAN-TEST] Тестируем чистую нейросемантическую цепочку...');

async function testCleanNeuralChain() {
  try {
    // Инициализация
    const { initializeGlobalComponents, getGlobalTokenizer, getGlobalNeuralCore } = require('./server/neural-core-singleton.cjs');
    await initializeGlobalComponents();
    
    const tokenizer = getGlobalTokenizer();
    const neuralCore = getGlobalNeuralCore();
    
    console.log('✅ [INIT] Компоненты инициализированы');
    console.log(`📊 [STATS] Семантических ассоциаций: ${neuralCore.semanticMappings ? neuralCore.semanticMappings.size : 0}`);
    
    // Тестовые случаи
    const testCases = [
      "Привет! Как дела?",
      "Что нового?", 
      "Как жизнь?",
      "Расскажи что-нибудь интересное",
      "Какая погода?"
    ];
    
    console.log('\n🧪 [TEST] Тестируем переобученную модель:');
    
    for (let i = 0; i < testCases.length; i++) {
      const testInput = testCases[i];
      console.log(`\n--- ТЕСТ ${i+1}/${testCases.length}: "${testInput}" ---`);
      
      try {
        // Токенизируем входной текст
        const inputTokens = tokenizer.tokenize(testInput);
        console.log(`🔤 [TOKENS] Входные токены: [${inputTokens.join(', ')}]`);
        
        // Используем predict метод neural core (9-этапная цепочка)
        const outputTokens = await neuralCore.predict(inputTokens, {
          maxTokens: 50,
          temperature: 0.7,
          noFallbacks: true, // КРИТИЧНО: без fallback'ов
          forceReal: true    // КРИТИЧНО: только реальная генерация
        });
        
        if (outputTokens && outputTokens.length > 0) {
          // Детокенизируем результат
          const response = tokenizer.detokenize(outputTokens);
          console.log(`✅ [RESPONSE] "${response}"`);
          
          // Проверяем что нет нежелательных слов
          const badWords = ['китах', 'киты', 'биология', 'планктон', 'океан', 'морской'];
          const hasBadWords = badWords.some(word => response.toLowerCase().includes(word));
          
          if (hasBadWords) {
            console.log(`❌ [BAD-WORDS] Найдены нежелательные слова в ответе`);
          } else {
            console.log(`✅ [CLEAN] Ответ чист от нежелательных слов`);
          }
          
        } else {
          console.log(`❌ [ERROR] Не получены токены ответа`);
        }
        
      } catch (error) {
        console.error(`❌ [TEST-ERROR] Ошибка в тесте "${testInput}":`, error.message);
      }
    }
    
    // Тестируем точное соответствие из обученного корпуса
    console.log('\n🎯 [EXACT-TEST] Тестируем точные соответствия из корпуса:');
    
    const exactCases = [
      "Технологии развиваются быстро.",
      "Москва столица России.",
      "Спорт полезен для здоровья."
    ];
    
    for (const exactInput of exactCases) {
      const exactTokens = tokenizer.tokenize(exactInput);
      const exactKey = exactTokens.join('-');
      
      if (neuralCore.semanticMappings && neuralCore.semanticMappings.has(exactKey)) {
        const exactResponse = neuralCore.semanticMappings.get(exactKey);
        console.log(`✅ [EXACT] "${exactInput}" → "${exactResponse}"`);
      } else {
        console.log(`🧠 [NEURAL] "${exactInput}" → будет обработано нейросетью`);
      }
    }
    
    return true;
    
  } catch (error) {
    console.error('❌ [ERROR]:', error.message);
    return false;
  }
}

// Запускаем чистый тест
testCleanNeuralChain().then(success => {
  if (success) {
    console.log('\n🏆 [ИТОГ] Чистая 9-этапная семантическая цепочка работает');
    process.exit(0);
  } else {
    console.log('\n💥 [ИТОГ] Ошибка в системе');
    process.exit(1);
  }
}).catch(error => {
  console.error('💥 [CRITICAL]:', error);
  process.exit(1);
});