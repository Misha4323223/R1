#!/usr/bin/env node

/**
 * ПРЯМОЙ ТЕСТ НОВОЙ ПЕРЕОБУЧЕННОЙ МОДЕЛИ
 * Проверяем качество новой BPE модели напрямую, минуя все кэши и синглтоны
 */

async function testNewModel() {
  console.log('🧪 ПРЯМОЙ ТЕСТ НОВОЙ ПЕРЕОБУЧЕННОЙ МОДЕЛИ');
  
  try {
    // 1. Принудительно очищаем кэш BPE
    delete require.cache[require.resolve('./server/bpe-tokenizer.cjs')];
    
    // 2. Загружаем чистый BPE токенизатор
    const { BPETokenizer } = require('./server/bpe-tokenizer.cjs');
    const tokenizer = new BPETokenizer();
    
    // 3. Принудительно инициализируем с новым корпусом
    console.log('⚡ Инициализация нового BPE токенизатора...');
    await tokenizer.initialize();
    console.log(`✅ Токенизатор готов: ${tokenizer.vocabulary.size} токенов`);
    
    // 4. Тестируем детокенизацию
    console.log('\n🔤 ТЕСТИРОВАНИЕ ДЕТОКЕНИЗАЦИИ:');
    
    const testPhrases = [
      'привет как дела',
      'что такое машинное обучение', 
      'расскажи про искусственный интеллект',
      'помоги создать красивое приложение',
      'объясни как работает нейросеть'
    ];
    
    for (const phrase of testPhrases) {
      console.log(`\n📝 Тест: "${phrase}"`);
      
      // Токенизация
      const tokens = tokenizer.tokenize(phrase);
      console.log(`🔢 Токены: [${tokens.slice(0, 10).join(', ')}${tokens.length > 10 ? '...' : ''}] (${tokens.length} шт.)`);
      
      // Детокенизация
      const result = tokenizer.detokenize(tokens);
      console.log(`✅ Результат: "${result}"`);
      
      // Оценка качества
      const originalWords = phrase.split(' ');
      const resultWords = result.toLowerCase().split(/\s+/);
      let readableWords = 0;
      
      for (const word of originalWords) {
        if (resultWords.some(rw => rw.includes(word.substring(0, 3)) || word.includes(rw.substring(0, 3)))) {
          readableWords++;
        }
      }
      
      const quality = Math.round((readableWords / originalWords.length) * 100);
      console.log(`📊 Качество: ${quality}% (${readableWords}/${originalWords.length} слов читаемы)`);
    }
    
    // 5. Создаем тестовое сообщение для neural core
    console.log('\n🧠 ТЕСТИРОВАНИЕ NEURAL CORE:');
    
    // Очищаем кэш neural core
    delete require.cache[require.resolve('./server/neural-network-core.cjs')];
    const { BooomerangsNeuralCore } = require('./server/neural-network-core.cjs');
    
    const core = new BooomerangsNeuralCore();
    console.log('⚡ Инициализация neural core...');
    await core.initialize();
    
    // Тестируем генерацию
    const testInput = "привет";
    console.log(`\n🎯 Генерация ответа на: "${testInput}"`);
    
    const generated = await core.generateResponse(testInput);
    console.log(`🤖 Сгенерированный ответ: "${generated}"`);
    
    return true;
    
  } catch (error) {
    console.error('❌ Ошибка тестирования:', error);
    console.error(error.stack);
    return false;
  }
}

// Запускаем тест
if (require.main === module) {
  testNewModel()
    .then(success => {
      if (success) {
        console.log('\n🎉 ТЕСТ НОВОЙ МОДЕЛИ ЗАВЕРШЕН!');
        process.exit(0);
      } else {
        console.log('\n💥 ТЕСТ НЕУДАЧЕН!');
        process.exit(1);
      }
    });
}

module.exports = { testNewModel };