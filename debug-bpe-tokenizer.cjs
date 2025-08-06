/**
 * ОТЛАДКА BPE ТОКЕНИЗАТОРА
 * Проверяем почему токенизатор возвращает только токены [1,1,1...]
 */

async function debugBPETokenizer() {
  console.log('🔍 [BPE-DEBUG] ===== ОТЛАДКА BPE ТОКЕНИЗАТОРА =====\n');
  
  // Инициализируем токенизатор
  const bpeModule = require('./server/bpe-tokenizer.cjs');
  const BPETokenizer = bpeModule.BPETokenizer;
  const tokenizer = new BPETokenizer();
  await tokenizer.initialize();
  
  console.log(`📊 [BPE-DEBUG] Размер словаря: ${tokenizer.vocabulary.size}`);
  console.log(`📊 [BPE-DEBUG] vocabSize: ${tokenizer.vocabSize}`);
  
  // Тестируем простые слова
  const testWords = ['привет', 'как', 'дела', 'hello', 'world'];
  
  console.log('\n📋 [ТЕСТ ПРОСТЫХ СЛОВ]');
  console.log('=' .repeat(40));
  
  for (const word of testWords) {
    console.log(`\n🔤 [СЛОВО] "${word}"`);
    const tokens = tokenizer.tokenize(word);
    console.log(`📊 [ТОКЕНЫ] [${tokens.join(', ')}] (длина: ${tokens.length})`);
    
    // Проверяем детокенизацию
    const detokenized = tokenizer.detokenize(tokens);
    console.log(`🔄 [ДЕТОКЕН] "${detokenized}"`);
    
    // Показываем что означают токены
    for (let i = 0; i < Math.min(tokens.length, 5); i++) {
      const token = tokens[i];
      const word = tokenizer.reverseVocabulary.get(token);
      console.log(`   токен ${token} -> "${word}"`);
    }
  }
  
  // Тестируем семантические строки
  console.log('\n📋 [ТЕСТ СЕМАНТИЧЕСКИХ СТРОК]');
  console.log('=' .repeat(40));
  
  const semanticTests = [
    '#intent:greeting|привет',
    'просто привет',
    'hello world',
    'как дела'
  ];
  
  for (const test of semanticTests) {
    console.log(`\n🧠 [СЕМАНТИКА] "${test}"`);
    const tokens = tokenizer.tokenize(test);
    console.log(`📊 [ТОКЕНЫ] [${tokens.slice(0, 10).join(', ')}...] (всего: ${tokens.length})`);
    
    // Проверяем есть ли разнообразие в токенах
    const uniqueTokens = [...new Set(tokens)];
    console.log(`🎯 [УНИКАЛЬНЫЕ] ${uniqueTokens.length} уникальных из ${tokens.length} токенов`);
    console.log(`📝 [ПЕРВЫЕ 10] [${uniqueTokens.slice(0, 10).join(', ')}]`);
  }
  
  // Проверяем словарь
  console.log('\n📋 [ПРОВЕРКА СЛОВАРЯ]');
  console.log('=' .repeat(40));
  
  console.log('🔍 [СЛОВАРЬ] Первые 20 записей:');
  let count = 0;
  for (const [word, tokenId] of tokenizer.vocabulary.entries()) {
    if (count < 20) {
      console.log(`   "${word}" -> ${tokenId}`);
      count++;
    }
  }
  
  // Ищем русские слова
  console.log('\n🔍 [РУССКИЕ СЛОВА] Поиск русских слов в словаре:');
  const russianWords = [];
  for (const [word, tokenId] of tokenizer.vocabulary.entries()) {
    if (word && /[а-яё]/i.test(word)) {
      russianWords.push({ word, tokenId });
      if (russianWords.length >= 10) break;
    }
  }
  
  russianWords.forEach(item => {
    console.log(`   "${item.word}" -> ${item.tokenId}`);
  });
  
  // Проверяем специальные токены
  console.log('\n🔍 [СПЕЦИАЛЬНЫЕ ТОКЕНЫ]');
  const specialTokens = ['<UNK>', '<PAD>', '<BOS>', '<EOS>'];
  for (const special of specialTokens) {
    if (tokenizer.vocabulary.has(special)) {
      console.log(`   "${special}" -> ${tokenizer.vocabulary.get(special)}`);
    } else {
      console.log(`   "${special}" -> НЕ НАЙДЕН`);
    }
  }
  
  console.log('\n🎉 [РЕЗУЛЬТАТ] ОТЛАДКА BPE ТОКЕНИЗАТОРА ЗАВЕРШЕНА');
}

// Запускаем отладку
debugBPETokenizer().catch(err => {
  console.error('❌ [КРИТИЧЕСКАЯ ОШИБКА]:', err.message);
  console.error(err.stack);
});