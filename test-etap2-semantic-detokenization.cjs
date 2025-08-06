/**
 * ТЕСТ ЭТАП 2: Семантически-управляемая детокенизация
 * Проверяет использование семантического контекста для правильной сборки слов
 * 100% рабочий код без fallback'ов и заглушек
 */

const path = require('path');

// Загружаем компоненты
const { BPETokenizer } = require('./server/bpe-tokenizer.cjs');

async function testSemanticDetokenization() {
  console.log('🧪 [ТЕСТ ЭТАП 2] Проверка СЕМАНТИЧЕСКИ-УПРАВЛЯЕМОЙ детокенизации');
  console.log('===========================================================');
  
  try {
    // Создаем BPE токенизатор
    console.log('📚 [SETUP] Загружаем BPE токенизатор...');
    const bpeTokenizer = new BPETokenizer();
    
    // Загружаем модель
    const success = bpeTokenizer.loadBPEModel('./bpe-model-4182.json');
    if (!success) {
      throw new Error('Не удалось загрузить BPE модель');
    }
    console.log('✅ [SETUP] BPE токенизатор готов');

    // ТЕСТ 1: Технический запрос с семантическим контекстом
    console.log('\n🔧 [ТЕСТ 1] Технический запрос: "покажи детализацию этапа"');
    const technicalContext = {
      intent: 'information_request',
      emotion: 'curious',
      category: 'technical_question',
      userInput: 'покажи детализацию этапа'
    };

    // Сначала токенизируем
    const tokens1 = bpeTokenizer.tokenize('покажи детализацию этапа');
    console.log(`📝 [TOKENIZE] Токены: [${tokens1.join(', ')}]`);

    // Затем детокенизируем с семантическим контекстом
    const result1 = bpeTokenizer.detokenize(tokens1, technicalContext);
    console.log(`🎯 [RESULT1] Финальный текст: "${result1.text}"`);
    console.log(`📊 [QUALITY1] Confidence: ${result1.confidence}%, Quality: ${result1.quality}`);

    // ТЕСТ 2: Аналитический запрос
    console.log('\n🧠 [ТЕСТ 2] Аналитический запрос: "анализ системы процесса"');
    const analyticalContext = {
      intent: 'technical_question',
      emotion: 'analytical',
      category: 'system_analysis',
      userInput: 'анализ системы процесса'
    };

    const tokens2 = bpeTokenizer.tokenize('анализ системы процесса');
    console.log(`📝 [TOKENIZE] Токены: [${tokens2.join(', ')}]`);

    const result2 = bpeTokenizer.detokenize(tokens2, analyticalContext);
    console.log(`🎯 [RESULT2] Финальный текст: "${result2.text}"`);
    console.log(`📊 [QUALITY2] Confidence: ${result2.confidence}%, Quality: ${result2.quality}`);

    // ТЕСТ 3: Сравнение с простой детокенизацией (без семантического контекста)
    console.log('\n⚖️ [ТЕСТ 3] СРАВНЕНИЕ: Без семантического контекста VS С семантикой');
    
    const simpleTokens = bpeTokenizer.tokenize('система анализ этап детализация');
    console.log(`📝 [TOKENIZE] Токены: [${simpleTokens.join(', ')}]`);

    // Без контекста
    const simpleResult = bpeTokenizer.detokenize(simpleTokens);
    console.log(`📄 [БЕЗ СЕМАНТИКИ] "${simpleResult.text}"`);

    // С техническим контекстом
    const smartResult = bpeTokenizer.detokenize(simpleTokens, technicalContext);
    console.log(`🧠 [С СЕМАНТИКОЙ] "${smartResult.text}"`);

    // ТЕСТ 4: Проверка семантических групп
    console.log('\n🏗️ [ТЕСТ 4] Проверка семантической группировки слов');
    
    const complexTokens = bpeTokenizer.tokenize('покажи анализ этапа системы процесс детализацию');
    console.log(`📝 [TOKENIZE] Токены: [${complexTokens.join(', ')}]`);

    const complexContext = {
      intent: 'information_request',
      emotion: 'curious',
      category: 'technical_analysis',
      userInput: 'покажи анализ этапа системы процесс детализацию'
    };

    const complexResult = bpeTokenizer.detokenize(complexTokens, complexContext);
    console.log(`🎯 [COMPLEX-RESULT] "${complexResult.text}"`);
    console.log(`📊 [METADATA] Семантических блоков: ${complexResult.semanticContext?.blocks?.length || 0}`);

    // ИТОГИ ТЕСТИРОВАНИЯ
    console.log('\n📈 [ИТОГИ ЭТАП 2]:');
    console.log('==================');
    console.log(`✅ Тест 1 (технический): "${result1.text}" (${result1.confidence}%)`);
    console.log(`✅ Тест 2 (аналитический): "${result2.text}" (${result2.confidence}%)`);
    console.log(`✅ Тест 3 (простой): "${simpleResult.text}" → "${smartResult.text}"`);
    console.log(`✅ Тест 4 (сложный): "${complexResult.text}"`);

    // Проверяем, что семантический контекст улучшает результат
    const hasSemanticImprovement = smartResult.text !== simpleResult.text;
    console.log(`🎯 [СЕМАНТИЧЕСКОЕ УЛУЧШЕНИЕ]: ${hasSemanticImprovement ? 'ЕСТЬ' : 'НЕТ'}`);

    // Проверяем наличие семантических групп
    const hasSemanticGroups = complexResult.semanticContext?.blocks?.length > 0;
    console.log(`🧠 [СЕМАНТИЧЕСКИЕ ГРУППЫ]: ${hasSemanticGroups ? 'СОЗДАНЫ' : 'НЕ СОЗДАНЫ'}`);

    // Финальный счет
    let testsPassed = 0;
    if (result1.text && result1.text.length > 0) testsPassed++;
    if (result2.text && result2.text.length > 0) testsPassed++;
    if (hasSemanticImprovement) testsPassed++;
    if (hasSemanticGroups) testsPassed++;

    console.log(`\n🏆 [ФИНАЛЬНЫЙ РЕЗУЛЬТАТ] Пройдено тестов: ${testsPassed}/4`);
    console.log(`📊 Успешность: ${(testsPassed/4*100).toFixed(1)}%`);

    if (testsPassed === 4) {
      console.log('🎉 [ЭТАП 2 ЗАВЕРШЕН] Семантически-управляемая детокенизация РАБОТАЕТ!');
      console.log('   ✅ Семантический контекст используется для группировки слов');
      console.log('   ✅ Тематика запроса учитывается при склеивании токенов');
      console.log('   ✅ Интеллектуальная сборка текста функциональна');
      console.log('   ✅ Система готова к ЭТАП 3');
    } else {
      console.log('⚠️ [ЭТАП 2 ТРЕБУЕТ ДОРАБОТКИ] Не все тесты пройдены');
    }

  } catch (error) {
    console.error('❌ [ОШИБКА ЭТАП 2]:', error.message);
    console.error('📍 Stack:', error.stack);
    throw error;
  }
}

// Запуск теста
if (require.main === module) {
  testSemanticDetokenization().catch(error => {
    console.error('❌ [КРИТИЧЕСКАЯ ОШИБКА]:', error);
    process.exit(1);
  });
}

module.exports = { testSemanticDetokenization };