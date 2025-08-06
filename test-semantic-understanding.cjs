/**
 * ТЕСТ: Что нейросеть НЕ ПОНИМАЕТ
 * Проверяем основные проблемы понимания смысла
 */

const { getGlobalBPE, getGlobalNeuralCore } = require('./server/global-components-cache.cjs');

async function testSemanticUnderstanding() {
  console.log('🧪 ТЕСТ: Анализ семантического понимания нейросети');
  console.log('=====================================');

  try {
    // Инициализируем компоненты
    const bpe = await getGlobalBPE();
    const neural = await getGlobalNeuralCore();
    
    console.log('✅ Компоненты загружены');
    
    // ТЕСТ 1: Базовые токены понимания
    console.log('\n🔤 ТЕСТ 1: Токенизация базовых слов');
    const testWords = ['привет', 'как', 'дела', 'что', 'такое', 'биология', 'спасибо'];
    
    for (const word of testWords) {
      const tokens = bpe.tokenize(word);
      const backToText = bpe.detokenize(tokens);
      console.log(`"${word}" → токены: [${tokens.join(', ')}] → обратно: "${backToText.text || backToText}"`);
    }
    
    // ТЕСТ 2: Фразы и их понимание
    console.log('\n💬 ТЕСТ 2: Токенизация фраз');
    const testPhrases = [
      'привет как дела',
      'что такое биология', 
      'спасибо за помощь',
      'объясни мне пожалуйста'
    ];
    
    for (const phrase of testPhrases) {
      const tokens = bpe.tokenize(phrase);
      console.log(`"${phrase}" → ${tokens.length} токенов: [${tokens.slice(0, 10).join(', ')}...]`);
    }
    
    // ТЕСТ 3: Семантические ассоциации (если есть)
    console.log('\n🧠 ТЕСТ 3: Существующие семантические ассоциации');
    if (neural.semanticMappings && neural.semanticMappings.size > 0) {
      console.log(`Найдено ${neural.semanticMappings.size} ассоциаций:`);
      let count = 0;
      for (const [hash, data] of neural.semanticMappings.entries()) {
        if (count < 5) { // Показываем первые 5
          console.log(`  ${hash} → "${data.responseText}" (использовано ${data.frequency} раз)`);
          count++;
        }
      }
    } else {
      console.log('❌ Семантических ассоциаций НЕТ - нейросеть ничему не обучена');
    }
    
    // ТЕСТ 4: Проверка понимания контекста
    console.log('\n🎯 ТЕСТ 4: Что нейросеть ДОЛЖНА понимать но НЕ понимает');
    
    const criticalConcepts = [
      'привет -> приветствие в ответ',
      'как дела -> статус и вопрос в ответ', 
      'что такое X -> определение X',
      'спасибо -> благодарность и готовность помочь',
      'биология -> наука о живых организмах',
      'помоги -> готовность оказать помощь'
    ];
    
    console.log('КРИТИЧЕСКИЕ КОНЦЕПТЫ ДЛЯ ОБУЧЕНИЯ:');
    criticalConcepts.forEach((concept, i) => {
      console.log(`${i + 1}. ${concept}`);
    });
    
    // ТЕСТ 5: Проверка словаря на русские слова
    console.log('\n📚 ТЕСТ 5: Покрытие русского языка в словаре');
    
    const russianWords = ['привет', 'как', 'дела', 'что', 'такое', 'спасибо', 'пожалуйста', 'да', 'нет', 'хорошо'];
    let foundWords = 0;
    
    for (const word of russianWords) {
      const wordWithEnd = word + '</w>';
      if (neural.vocabulary && neural.vocabulary.has(wordWithEnd)) {
        foundWords++;
        const tokenId = neural.vocabulary.get(wordWithEnd);
        console.log(`✅ "${word}" найдено в словаре (ID: ${tokenId})`);
      } else {
        console.log(`❌ "${word}" НЕ найдено в словаре`);
      }
    }
    
    console.log(`\n📊 ПОКРЫТИЕ: ${foundWords}/${russianWords.length} (${(foundWords/russianWords.length*100).toFixed(1)}%)`);
    
    // ЗАКЛЮЧЕНИЕ
    console.log('\n🎯 ЗАКЛЮЧЕНИЕ: Что нейросеть НЕ ПОНИМАЕТ');
    console.log('==========================================');
    
    if (neural.semanticMappings && neural.semanticMappings.size === 0) {
      console.log('❌ ГЛАВНАЯ ПРОБЛЕМА: Нейросеть НЕ ОБУЧЕНА семантическим связям');
      console.log('   Она знает слова, но НЕ знает КАК на них отвечать');
      console.log('   Нужно: создать базовые ассоциации для частых запросов');
    }
    
    if (foundWords < russianWords.length * 0.8) {
      console.log('❌ ПРОБЛЕМА СЛОВАРЯ: Недостаточное покрытие русского языка');
      console.log('   Нужно: расширить словарь или улучшить токенизацию');
    }
    
    console.log('\n✅ СЛЕДУЮЩИЕ ШАГИ:');
    console.log('1. Создать базовые семантические ассоциации');
    console.log('2. Обучить на частых диалоговых паттернах');
    console.log('3. Проверить что обучение срабатывает при генерации');
    
  } catch (error) {
    console.error('❌ Ошибка тестирования:', error.message);
    console.error('Stack:', error.stack);
  }
}

// Запускаем тест
testSemanticUnderstanding().catch(console.error);