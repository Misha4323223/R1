/**
 * ОТЛАДКА СЕМАНТИЧЕСКОГО ПОТОКА
 * Пошаговое отслеживание всего процесса от семантического ввода до финального ответа
 */

async function debugSemanticFlow() {
  console.log('🔍 [DEBUG] ===== ОТЛАДКА СЕМАНТИЧЕСКОГО ПОТОКА =====\n');
  
  // ЭТАП 1: Проверяем работу Singleton
  console.log('📋 [ЭТАП 1] ПРОВЕРКА NEURAL CORE SINGLETON');
  console.log('=' .repeat(50));
  
  const { neuralCoreSingleton } = require('./server/neural-core-singleton.cjs');
  
  console.log('🔄 [DEBUG] Получаем экземпляр Neural Core...');
  const neuralInstance = await neuralCoreSingleton.getInstance();
  
  const stats = neuralCoreSingleton.getStats();
  console.log(`📊 [DEBUG] Статистика Singleton: ${JSON.stringify(stats)}`);
  
  if (neuralInstance.semanticMappings) {
    console.log(`🧠 [DEBUG] Размер semanticMappings: ${neuralInstance.semanticMappings.size}`);
    
    // Показываем первые несколько ассоциаций
    let count = 0;
    for (const [key, value] of neuralInstance.semanticMappings.entries()) {
      if (count < 3) {
        console.log(`🔑 [DEBUG] Ключ: "${key.substring(0, 30)}..."`);
        console.log(`📝 [DEBUG] Значение: responseText="${value.responseText}", type="${value.responseType}"`);
        count++;
      }
    }
  } else {
    console.log('❌ [DEBUG] semanticMappings не существует!');
  }
  
  // ЭТАП 2: Тестируем токенизацию
  console.log('\n📋 [ЭТАП 2] ПРОВЕРКА ТОКЕНИЗАЦИИ');
  console.log('=' .repeat(50));
  
  const bpeModule = require('./server/bpe-tokenizer.cjs');
  const BPETokenizer = bpeModule.BPETokenizer;
  const tokenizer = new BPETokenizer();
  await tokenizer.initialize();
  
  const testInput = '#intent:greeting|#emotion:positive|#context:social|#complexity:low|привет';
  console.log(`📝 [DEBUG] Тестовый ввод: "${testInput}"`);
  
  const tokens = tokenizer.tokenize(testInput);
  console.log(`🔤 [DEBUG] Токены: [${tokens.slice(0, 10).join(', ')}...] (всего: ${tokens.length})`);
  
  // ЭТАП 3: Тестируем поиск ассоциаций
  console.log('\n📋 [ЭТАП 3] ПОИСК СЕМАНТИЧЕСКИХ АССОЦИАЦИЙ');
  console.log('=' .repeat(50));
  
  const association = await neuralInstance.findSemanticAssociation(tokens);
  if (association) {
    console.log(`✅ [DEBUG] Ассоциация найдена!`);
    console.log(`📝 [DEBUG] responseText: "${association.responseText}"`);
    console.log(`🏷️ [DEBUG] responseType: "${association.responseType}"`);
    console.log(`📊 [DEBUG] frequency: ${association.frequency}`);
  } else {
    console.log(`❌ [DEBUG] Ассоциация НЕ найдена!`);
    
    // Проверяем хеши
    const inputHash = neuralInstance.hashTokenSequence(tokens);
    console.log(`🔍 [DEBUG] Hash входа: "${inputHash}"`);
    
    // Показываем доступные хеши
    if (neuralInstance.semanticMappings) {
      console.log('🗝️ [DEBUG] Доступные хеши в системе:');
      let count = 0;
      for (const key of neuralInstance.semanticMappings.keys()) {
        if (count < 5) {
          console.log(`   - "${key}"`);
          count++;
        }
      }
    }
  }
  
  // ЭТАП 4: Тестируем генерацию
  console.log('\n📋 [ЭТАП 4] ПРОВЕРКА ГЕНЕРАЦИИ');
  console.log('=' .repeat(50));
  
  try {
    console.log('🚀 [DEBUG] Запускаем generateWithAdvancedSampling...');
    const result = await neuralInstance.generateWithAdvancedSampling(tokens, {
      maxTokens: 20,
      temperature: 0.7,
      generationType: 'conversational'
    }, testInput);
    
    console.log(`✅ [DEBUG] Результат генерации: "${result}"`);
    
  } catch (error) {
    console.log(`❌ [DEBUG] Ошибка генерации: ${error.message}`);
  }
  
  // ЭТАП 5: Проверяем другие паттерны
  console.log('\n📋 [ЭТАП 5] ПРОВЕРКА ДРУГИХ ПАТТЕРНОВ');
  console.log('=' .repeat(50));
  
  const otherPatterns = [
    '#intent:information_request|#emotion:curious|#context:general|#complexity:medium|как дела',
    '#intent:greeting|#emotion:neutral|#context:formal|#complexity:low|здравствуйте'
  ];
  
  for (let i = 0; i < otherPatterns.length; i++) {
    const pattern = otherPatterns[i];
    console.log(`\n🔍 [ПАТТЕРН ${i+1}] "${pattern.substring(0, 50)}..."`);
    
    const patternTokens = tokenizer.tokenize(pattern);
    const patternAssociation = await neuralInstance.findSemanticAssociation(patternTokens);
    
    if (patternAssociation) {
      console.log(`✅ [ПАТТЕРН ${i+1}] Найдена ассоциация: "${patternAssociation.responseText}"`);
    } else {
      console.log(`❌ [ПАТТЕРН ${i+1}] Ассоциация не найдена`);
      const patternHash = neuralInstance.hashTokenSequence(patternTokens);
      console.log(`🔍 [ПАТТЕРН ${i+1}] Hash: "${patternHash}"`);
    }
  }
  
  console.log('\n🎉 [РЕЗУЛЬТАТ] ОТЛАДКА СЕМАНТИЧЕСКОГО ПОТОКА ЗАВЕРШЕНА');
}

// Запускаем отладку
debugSemanticFlow().catch(err => {
  console.error('❌ [КРИТИЧЕСКАЯ ОШИБКА]:', err.message);
  console.error(err.stack);
});