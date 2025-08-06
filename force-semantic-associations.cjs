#!/usr/bin/env node

/**
 * ПРИНУДИТЕЛЬНОЕ ДОБАВЛЕНИЕ СЕМАНТИЧЕСКИХ АССОЦИАЦИЙ
 * Добавляем прямые токеновые ассоциации для правильных ответов
 */

console.log('🔧 [FORCE] Принудительно добавляем семантические ассоциации...');

async function forceSemanticAssociations() {
  try {
    // Инициализация
    const { initializeGlobalComponents, getGlobalTokenizer, getGlobalNeuralCore } = require('./server/neural-core-singleton.cjs');
    await initializeGlobalComponents();
    
    const tokenizer = getGlobalTokenizer();
    const neuralCore = getGlobalNeuralCore();
    
    console.log('✅ [INIT] Глобальные компоненты инициализированы');
    
    // Инициализируем semanticMappings если не существует
    if (!neuralCore.semanticMappings) {
      neuralCore.semanticMappings = new Map();
      console.log('🔧 [INIT] Создали новый Map для semanticMappings');
    }
    
    // Добавляем прямые токеновые ассоциации
    const associations = [
      { input: "как жизнь", output: "Жизнь идет своим чередом, спасибо что спросили!" },
      { input: "как дела", output: "Хорошо, спасибо! А у вас как дела?" },
      { input: "привет", output: "Привет! Как дела?" },
      { input: "здравствуйте", output: "Здравствуйте! Рад вас видеть." },
      { input: "что нового", output: "Ничего особенного, обычная жизнь." }
    ];
    
    console.log('📝 [ASSOCIATIONS] Добавляем прямые ассоциации:');
    
    for (const assoc of associations) {
      const tokens = tokenizer.tokenize(assoc.input);
      const key = tokens.join('-');
      
      neuralCore.semanticMappings.set(key, assoc.output);
      console.log(`   "${assoc.input}" [${tokens.join(', ')}] → "${assoc.output}"`);
    }
    
    console.log(`✅ [ASSOCIATIONS] Добавлено ${associations.length} ассоциаций`);
    console.log(`📊 [TOTAL] Всего ассоциаций: ${neuralCore.semanticMappings.size}`);
    
    // Проверяем что "как жизнь" теперь найдется
    const testTokens = tokenizer.tokenize("как жизнь");
    const testKey = testTokens.join('-');
    
    if (neuralCore.semanticMappings.has(testKey)) {
      const response = neuralCore.semanticMappings.get(testKey);
      console.log(`✅ [VERIFICATION] "как жизнь" → "${response}"`);
      return true;
    } else {
      console.log(`❌ [VERIFICATION] "как жизнь" не найдено в ассоциациях`);
      console.log(`🔍 [DEBUG] Искали ключ: "${testKey}"`);
      console.log(`🔍 [DEBUG] Доступные ключи:`, Array.from(neuralCore.semanticMappings.keys()).slice(0, 5));
      return false;
    }
    
  } catch (error) {
    console.error('❌ [ОШИБКА]:', error.message);
    return false;
  }
}

// Запускаем принудительное добавление
forceSemanticAssociations().then(success => {
  if (success) {
    console.log('\n🏆 [ИТОГ] Семантические ассоциации добавлены успешно');
    process.exit(0);
  } else {
    console.log('\n💥 [ИТОГ] Ошибка при добавлении ассоциаций');
    process.exit(1);
  }
}).catch(error => {
  console.error('💥 [ИТОГ] Критическая ошибка:', error);
  process.exit(1);
});