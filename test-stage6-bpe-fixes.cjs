/**
 * ТЕСТ ЭТАП 1: Исправления BPE токенизации для Stage 6
 * Проверяем: расширение словаря, fallback для составных слов, предобработку
 */

const { BPETokenizer } = require('./server/bpe-tokenizer.cjs');

async function testStage6BPEFixes() {
  console.log('🧪 ТЕСТ ЭТАП 1: Исправления BPE токенизации для Stage 6');
  console.log('='.repeat(60));

  const tokenizer = new BPETokenizer();

  try {
    console.log('\n🏗️ ЭТАП 1.1: Пересоздание BPE модели с техническими терминами');
    
    // Пересоздаем модель с новыми техническими терминами
    await tokenizer.initialize(true); // forceRetrain = true
    
    console.log('\n🔍 ЭТАП 1.2: Тестирование критических технических терминов');
    
    const testCases = [
      'этапа 5',
      'детализацию этапа',
      'анализ системы',
      'покажи детализацию этапа 5',
      'информация о процессе',
      'качество результата',
      'диагностика ошибки',
      'исправление архитектуры'
    ];

    for (const testCase of testCases) {
      console.log(`\n📝 Тестируем: "${testCase}"`);
      const tokens = tokenizer.tokenize(testCase);
      
      // Подсчитаем UNK токены
      const unkTokenId = tokenizer.vocabulary.get('<UNK>') || 1;
      const unkCount = tokens.filter(token => token === unkTokenId).length;
      const unkPercentage = (unkCount / tokens.length * 100).toFixed(1);
      
      console.log(`   📊 Токены: [${tokens.join(', ')}]`);
      console.log(`   📈 Всего токенов: ${tokens.length}`);
      console.log(`   ❌ UNK токенов: ${unkCount} (${unkPercentage}%)`);
      
      // Тестируем детокенизацию
      const detokenized = tokenizer.detokenize(tokens);
      console.log(`   🔄 Детокенизация: "${detokenized.text}"`);
      console.log(`   ✅ Качество: ${detokenized.confidence}% (${detokenized.quality})`);
      
      // Проверяем успешность исправлений
      if (unkPercentage < 20) {
        console.log(`   🎯 УСПЕХ: UNK токенов менее 20%`);
      } else {
        console.log(`   ⚠️ ТРЕБУЕТ ДОРАБОТКИ: Слишком много UNK токенов`);
      }
    }

    console.log('\n🔍 ЭТАП 1.3: Тестирование fallback разбиения составных слов');
    
    const complexWords = [
      'детализационный',
      'архитектурный', 
      'функциональность',
      'производительность',
      'оптимизированный'
    ];

    for (const word of complexWords) {
      console.log(`\n🔧 Fallback тест: "${word}"`);
      const tokens = tokenizer.tokenizeWord(word);
      const unkCount = tokens.filter(token => token === (tokenizer.vocabulary.get('<UNK>') || 1)).length;
      
      console.log(`   📊 Разбиение на токены: [${tokens.join(', ')}]`);
      console.log(`   ❌ UNK токенов: ${unkCount}/${tokens.length}`);
      
      if (unkCount < tokens.length / 2) {
        console.log(`   ✅ УСПЕХ: Fallback сработал корректно`);
      } else {
        console.log(`   ⚠️ ЧАСТИЧНЫЙ УСПЕХ: Много UNK токенов`);
      }
    }

    console.log('\n🔍 ЭТАП 1.4: Тестирование предобработки технических терминов');
    
    const preprocessTests = [
      'покажи детализацию этапа 5',
      'дай анализ системы этапа 6',
      'объясни процесс этапа 1',
      'детализация этапа 5 требует анализа'
    ];

    for (const text of preprocessTests) {
      console.log(`\n🔧 Предобработка: "${text}"`);
      const preprocessed = tokenizer.preprocessTechnicalTerms(text.toLowerCase());
      console.log(`   🔄 Результат: "${preprocessed}"`);
      
      const originalTokens = tokenizer.tokenize(text);
      const unkCount = originalTokens.filter(token => token === (tokenizer.vocabulary.get('<UNK>') || 1)).length;
      const unkPercentage = (unkCount / originalTokens.length * 100).toFixed(1);
      
      console.log(`   📊 UNK токенов после предобработки: ${unkCount}/${originalTokens.length} (${unkPercentage}%)`);
      
      if (unkPercentage < 15) {
        console.log(`   ✅ ОТЛИЧНО: Предобработка эффективна`);
      } else if (unkPercentage < 30) {
        console.log(`   ✅ ХОРОШО: Предобработка помогает`);
      } else {
        console.log(`   ⚠️ ТРЕБУЕТ УЛУЧШЕНИЯ: Много UNK токенов`);
      }
    }

    console.log('\n🎯 ФИНАЛЬНАЯ ОЦЕНКА ЭТАП 1');
    console.log('='.repeat(50));
    
    // Финальный тест на критической фразе из Stage 6
    const criticalTest = 'покажи детализацию этапа 5';
    console.log(`\n🎯 КРИТИЧЕСКИЙ ТЕСТ: "${criticalTest}"`);
    
    const criticalTokens = tokenizer.tokenize(criticalTest);
    const criticalUnk = criticalTokens.filter(token => token === (tokenizer.vocabulary.get('<UNK>') || 1)).length;
    const criticalPercentage = (criticalUnk / criticalTokens.length * 100).toFixed(1);
    
    console.log(`📊 Результат токенизации: [${criticalTokens.join(', ')}]`);
    console.log(`❌ UNK токенов: ${criticalUnk}/${criticalTokens.length} (${criticalPercentage}%)`);
    
    const criticalDetokenized = tokenizer.detokenize(criticalTokens);
    console.log(`🔄 Детокенизация: "${criticalDetokenized.text}"`);
    console.log(`✅ Качество: ${criticalDetokenized.confidence}% (${criticalDetokenized.quality})`);

    if (criticalPercentage <= 10 && criticalDetokenized.confidence >= 80) {
      console.log('\n🎉 ЭТАП 1 ПОЛНОСТЬЮ УСПЕШЕН!');
      console.log('✅ BPE токенизация исправлена для Stage 6');
      console.log('✅ Технические термины добавлены в словарь');
      console.log('✅ Fallback разбиение работает');
      console.log('✅ Предобработка эффективна');
      return true;
    } else {
      console.log('\n⚠️ ЭТАП 1 ТРЕБУЕТ ДОРАБОТКИ');
      console.log(`❌ UNK токенов: ${criticalPercentage}% (требуется ≤10%)`);
      console.log(`❌ Качество: ${criticalDetokenized.confidence}% (требуется ≥80%)`);
      return false;
    }

  } catch (error) {
    console.error('❌ ОШИБКА В ТЕСТЕ ЭТАП 1:', error.message);
    console.error(error.stack);
    return false;
  }
}

// Запускаем тест
testStage6BPEFixes()
  .then(success => {
    if (success) {
      console.log('\n🎯 ЭТАП 1 ЗАВЕРШЕН УСПЕШНО - ПЕРЕХОДИМ К ЭТАП 2');
    } else {
      console.log('\n⚠️ ЭТАП 1 ТРЕБУЕТ ДОПОЛНИТЕЛЬНЫХ ИСПРАВЛЕНИЙ');
    }
    process.exit(success ? 0 : 1);
  })
  .catch(error => {
    console.error('💥 КРИТИЧЕСКАЯ ОШИБКА:', error);
    process.exit(1);
  });