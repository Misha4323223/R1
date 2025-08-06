#!/usr/bin/env node

/**
 * БЫСТРАЯ ПРОВЕРКА ТОКЕНОВ
 * Проверим что значат токены [54, 48, 51, 53, 46, 44, 45, 2548, 58, 1136]
 */

console.log('🔍 [ПРОВЕРКА] Быстрая проверка входных токенов...');

async function quickTokenCheck() {
  try {
    // Загружаем BPE словарь напрямую
    const fs = require('fs');
    console.log('📚 [BPE] Загружаем BPE словарь из файла...');
    
    const bpeData = JSON.parse(fs.readFileSync('./bpe-model-4182.json', 'utf8'));
    console.log(`✅ [BPE] Словарь загружен: ${Object.keys(bpeData.vocab).length} токенов`);
    
    // Создаем reverseVocabulary
    const reverseVocab = new Map();
    for (const [word, id] of Object.entries(bpeData.vocab)) {
      reverseVocab.set(id, word);
    }
    
    // Проверяем токены пользователя для "как жизнь"
    console.log('\n🧪 [ТЕСТ] Проверяем что должно быть для "как жизнь":');
    
    // Ищем токены для слов "как" и "жизнь"
    const kakToken = bpeData.vocab['как</w>'];
    const zhiznToken = bpeData.vocab['жизнь</w>'];
    
    console.log(`   "как</w>" → токен ${kakToken}`);
    console.log(`   "жизнь</w>" → токен ${zhiznToken}`);
    
    if (kakToken && zhiznToken) {
      console.log(`✅ [ОЖИДАЕМЫЕ] Правильные токены для "как жизнь": [${kakToken}, ${zhiznToken}]`);
    }
    
    // Проверяем проблемные токены из лога
    const problematicTokens = [54, 48, 51, 53, 46, 44, 45, 2548, 58, 1136];
    console.log('\n🚨 [АНАЛИЗ] Анализируем токены из лога:');
    console.log(`🔢 Токены: [${problematicTokens.join(', ')}]`);
    
    console.log('\n🔍 [ДЕТАЛИ] Каждый токен означает:');
    problematicTokens.forEach((token, index) => {
      const word = reverseVocab.get(token) || `<НЕИЗВЕСТЕН:${token}>`;
      console.log(`   Токен ${index + 1}: ${token} → "${word}"`);
    });
    
    // Попробуем детокенизировать
    console.log('\n🔄 [ДЕТОКЕНИЗАЦИЯ] Пытаемся восстановить текст:');
    const words = problematicTokens.map(token => {
      const word = reverseVocab.get(token);
      if (word) {
        return word.replace('</w>', '');
      }
      return `<UNK:${token}>`;
    });
    
    const reconstructed = words.join(' ');
    console.log(`📝 [РЕЗУЛЬТАТ] Восстановленный текст: "${reconstructed}"`);
    
    // Сравнение
    console.log('\n📊 [СРАВНЕНИЕ]:');
    console.log(`🎯 Ожидали: "как жизнь"`);
    console.log(`❓ Получили: "${reconstructed}"`);
    
    if (reconstructed.includes('как') && reconstructed.includes('жизнь')) {
      console.log('✅ [ВЫВОД] Текст содержит правильные слова, но есть лишние токены');
    } else {
      console.log('❌ [ВЫВОД] Токены НЕ соответствуют фразе "как жизнь"');
    }
    
    return true;
    
  } catch (error) {
    console.error('❌ [ОШИБКА]:', error.message);
    return false;
  }
}

// Запускаем проверку
quickTokenCheck().then(success => {
  if (success) {
    console.log('\n🏆 [ИТОГ] Быстрая проверка завершена');
    process.exit(0);
  } else {
    console.log('\n💥 [ИТОГ] Ошибка при проверке');
    process.exit(1);
  }
}).catch(error => {
  console.error('💥 [ИТОГ] Критическая ошибка:', error);
  process.exit(1);
});