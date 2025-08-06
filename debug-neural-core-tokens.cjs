#!/usr/bin/env node

/**
 * ДИАГНОСТИКА NEURAL CORE ТОКЕНИЗАЦИИ
 * Проверяем как токены [62, 103] для "как жизнь" обрабатываются нейросетью
 */

console.log('🔍 [ДИАГНОСТИКА] Тестируем обработку токенов в Neural Core...');

async function diagnoseNeuralCore() {
  try {
    // Инициализация
    const { initializeGlobalComponents, getGlobalTokenizer, getGlobalNeuralCore } = require('./server/neural-core-singleton.cjs');
    await initializeGlobalComponents();
    
    const tokenizer = getGlobalTokenizer();
    const neuralCore = getGlobalNeuralCore();
    
    console.log('✅ [INIT] Глобальные компоненты инициализированы');
    
    // Проверяем правильные токены для "как жизнь"  
    const correctTokens = tokenizer.tokenize("как жизнь");
    console.log(`📝 [CORRECT] Правильные токены для "как жизнь": [${correctTokens.join(', ')}]`);
    
    // Проверяем что возвращают токены
    correctTokens.forEach((token, index) => {
      const word = tokenizer.reverseVocabulary.get(token);
      console.log(`   Токен ${index + 1}: ${token} → "${word}"`);
    });
    
    // Тестируем ПРЯМУЮ генерацию с токенами [62, 103]
    console.log('\n🧠 [NEURAL] Тестируем нейросетевую генерацию с правильными токенами...');
    const generatedTokens = await neuralCore.generateTokensOnly(correctTokens, {
      maxTokens: 20,
      temperature: 0.7,
      topK: 25
    });
    
    console.log(`🔢 [NEURAL] Сгенерированные токены: [${generatedTokens.slice(0, 10).join(', ')}...]`);
    
    // Детокенизируем результат
    generatedTokens.forEach((token, index) => {
      const word = tokenizer.reverseVocabulary.get(token);
      console.log(`   Генерированный токен ${index + 1}: ${token} → "${word}"`);
    });
    
    const detokenizedResult = tokenizer.detokenize(generatedTokens);
    console.log(`📝 [RESULT] Детокенизированный результат: "${detokenizedResult}"`);
    
    // Проверяем семантические ассоциации
    console.log('\n🔍 [SEMANTIC] Проверяем семантические ассоциации...');
    if (neuralCore.semanticMappings && neuralCore.semanticMappings.size > 0) {
      console.log(`📊 [SEMANTIC] Найдено ${neuralCore.semanticMappings.size} семантических ассоциаций:`);
      
      let count = 0;
      for (let [key, value] of neuralCore.semanticMappings) {
        if (count < 5) { // Показываем первые 5
          console.log(`   Ассоциация ${count + 1}: "${key}" → "${value}"`);
        }
        count++;
      }
    } else {
      console.log('❌ [SEMANTIC] Семантические ассоциации не найдены');
    }
    
    return true;
    
  } catch (error) {
    console.error('❌ [ОШИБКА]:', error.message);
    return false;
  }
}

// Запускаем диагностику
diagnoseNeuralCore().then(success => {
  if (success) {
    console.log('\n🏆 [ИТОГ] Диагностика Neural Core завершена');
    process.exit(0);
  } else {
    console.log('\n💥 [ИТОГ] Ошибка при диагностике');
    process.exit(1);
  }
}).catch(error => {
  console.error('💥 [ИТОГ] Критическая ошибка:', error);
  process.exit(1);
});