#!/usr/bin/env node

/**
 * ПРОВЕРКА ВХОДНЫХ ТОКЕНОВ
 * Проверяем соответствуют ли токены фразе "как жизнь"
 */

console.log('🔍 [ПРОВЕРКА] Анализируем входные токены...');

async function checkInputTokens() {
  try {
    // 1. Инициализируем глобальные компоненты
    console.log('📚 [INIT] Инициализируем глобальные компоненты...');
    const { initializeGlobalComponents, getGlobalTokenizer } = require('./server/neural-core-singleton.cjs');
    await initializeGlobalComponents();
    
    // Получаем токенизатор
    const tokenizer = getGlobalTokenizer();
    console.log('✅ [BPE] Токенизатор инициализирован');
    
    // 2. Проверяем токенизацию фразы "как жизнь"
    const inputText = "как жизнь";
    console.log(`📝 [ТЕСТ] Токенизируем фразу: "${inputText}"`);
    
    const tokens = tokenizer.tokenize(inputText);
    console.log(`🔢 [РЕЗУЛЬТАТ] Полученные токены: [${tokens.join(', ')}]`);
    
    // 3. Проверяем каждый токен
    console.log('\n🔍 [АНАЛИЗ] Проверяем каждый токен:');
    tokens.forEach((token, index) => {
      const word = tokenizer.reverseVocabulary.get(token) || `<UNK:${token}>`;
      console.log(`   Токен ${index + 1}: ${token} → "${word}"`);
    });
    
    // 4. Детокенизируем обратно
    console.log('\n🔄 [ДЕТОКЕНИЗАЦИЯ] Проверяем обратное преобразование:');
    const detokenized = tokenizer.detokenize(tokens);
    console.log(`📝 [РЕЗУЛЬТАТ] Детокенизация: "${detokenized}"`);
    
    // 5. Сравниваем с проблемными токенами
    const problematicTokens = [54, 48, 51, 53, 46, 44, 45, 2548, 58, 1136];
    console.log('\n🚨 [СРАВНЕНИЕ] Анализируем проблемные токены из лога:');
    console.log(`🔢 Проблемные токены: [${problematicTokens.join(', ')}]`);
    
    problematicTokens.forEach((token, index) => {
      const word = tokenizer.reverseVocabulary.get(token) || `<UNK:${token}>`;
      console.log(`   Токен ${index + 1}: ${token} → "${word}"`);
    });
    
    const problematicDetokenized = tokenizer.detokenize(problematicTokens);
    console.log(`📝 [РЕЗУЛЬТАТ] Детокенизация проблемных: "${problematicDetokenized}"`);
    
    // 6. Сравнение
    console.log('\n📊 [ИТОГ] Сравнение результатов:');
    console.log(`✅ Правильные токены для "${inputText}": [${tokens.join(', ')}]`);
    console.log(`❌ Токены из лога: [${problematicTokens.join(', ')}]`);
    console.log(`✅ Правильная детокенизация: "${detokenized}"`);
    console.log(`❌ Детокенизация из лога: "${problematicDetokenized}"`);
    
    if (tokens.join(',') === problematicTokens.join(',')) {
      console.log('🎯 [ВЫВОД] Токены СОВПАДАЮТ - все работает правильно!');
    } else {
      console.log('⚠️ [ВЫВОД] Токены НЕ СОВПАДАЮТ - есть проблема с токенизацией!');
    }
    
    return true;
    
  } catch (error) {
    console.error('❌ [ОШИБКА]:', error.message);
    return false;
  }
}

// Запускаем проверку
checkInputTokens().then(success => {
  if (success) {
    console.log('\n🏆 [ИТОГ] Проверка токенов завершена');
    process.exit(0);
  } else {
    console.log('\n💥 [ИТОГ] Ошибка при проверке токенов');
    process.exit(1);
  }
}).catch(error => {
  console.error('💥 [ИТОГ] Критическая ошибка:', error);
  process.exit(1);
});