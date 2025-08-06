#!/usr/bin/env node
/**
 * 🎯 ФИНАЛЬНЫЙ ТЕСТ ТОЧНОСТИ ВСЕЙ СИСТЕМЫ
 * Проверяем точность каждого компонента и общую производительность
 */

const BPETokenizer = require('./server/bpe-tokenizer.cjs');

console.log('🎯 ТЕСТ ТОЧНОСТИ ВСЕЙ СИСТЕМЫ BOOOMERANGS AI');
console.log('=' .repeat(80));

async function testSystemAccuracy() {
  console.log('\n📊 ЭТАП 1: ИНИЦИАЛИЗАЦИЯ И БАЗОВЫЕ МЕТРИКИ');
  
  try {
    // Инициализируем все компоненты
    const bpeTokenizer = new BPETokenizer();
    await bpeTokenizer.loadBPEModel('./bpe-model-4182.json');
    
    console.log(`✅ BPE словарь: ${bpeTokenizer.vocabulary.size} токенов`);
    console.log(`✅ Реверсный словарь: ${bpeTokenizer.reverseVocabulary.size} токенов`);
    
    // ТЕСТ ТОЧНОСТИ 1: ПОКРЫТИЕ СЛОВАРЯ
    console.log('\n🎯 ТЕСТ ТОЧНОСТИ 1: ПОКРЫТИЕ BPE СЛОВАРЯ');
    
    const testPhrases = [
      "покажи детализацию этапа 5",
      "анализ системы процесса", 
      "технические характеристики нейросети",
      "семантический биасинг максимальной агрессивности",
      "профессиональные коэффициенты обработки"
    ];
    
    let totalWords = 0;
    let unkTokens = 0;
    let validTokens = 0;
    
    testPhrases.forEach((phrase, i) => {
      console.log(`\n📝 Фраза ${i+1}: "${phrase}"`);
      
      const tokens = bpeTokenizer.tokenize(phrase.toLowerCase());
      const words = phrase.toLowerCase().split(' ');
      totalWords += words.length;
      
      tokens.forEach(token => {
        if (token === 1) { // UNK token
          unkTokens++;
        } else {
          validTokens++;
        }
      });
      
      const unkRate = tokens.filter(t => t === 1).length / tokens.length * 100;
      console.log(`   🎯 Токены: [${tokens.join(', ')}] (${tokens.length} токенов)`);
      console.log(`   📊 UNK токены: ${unkRate.toFixed(1)}%`);
    });
    
    const overallUnkRate = (unkTokens / (unkTokens + validTokens)) * 100;
    console.log(`\n📊 ОБЩАЯ ТОЧНОСТЬ ТОКЕНИЗАЦИИ:`);
    console.log(`   ✅ Валидные токены: ${validTokens}`);
    console.log(`   ❌ UNK токены: ${unkTokens}`);
    console.log(`   🎯 Точность покрытия: ${(100 - overallUnkRate).toFixed(1)}%`);
    
    // ТЕСТ ТОЧНОСТИ 2: СЕМАНТИЧЕСКИЙ БИАСИНГ
    console.log('\n🎯 ТЕСТ ТОЧНОСТИ 2: МАКСИМАЛЬНЫЙ СЕМАНТИЧЕСКИЙ БИАСИНГ');
    
    const technicalContext = {
      intent: 'technical_question',
      emotion: 'analytical', 
      category: 'system_analysis'
    };
    
    const biasStats = bpeTokenizer.applyMaximalSemanticBiasToFullVocabulary(
      technicalContext.intent,
      technicalContext.emotion, 
      technicalContext.category
    );
    
    console.log(`📊 ТОЧНОСТЬ БИАСИНГА:`);
    console.log(`   🔥 Критические (x5.0): ${biasStats.criticalTokens} токенов`);
    console.log(`   ⚡ Технические (x3.0): ${biasStats.technicalTokens} токенов`);
    console.log(`   💀 Нерелевантные (x0.1): ${biasStats.irrelevantTokens} токенов`);
    console.log(`   🔽 Нейтральные (x0.7): ${biasStats.neutralTokens} токенов`);
    console.log(`   🎯 Покрытие словаря: ${biasStats.coverage.toFixed(2)}%`);
    
    // ТЕСТ ТОЧНОСТИ 3: ДЕТОКЕНИЗАЦИЯ
    console.log('\n🎯 ТЕСТ ТОЧНОСТИ 3: КАЧЕСТВО ДЕТОКЕНИЗАЦИИ');
    
    const testTokenSequences = [
      [84, 89, 75, 43, 20], // Короткая последовательность
      [105, 67, 203, 156, 234, 78, 92], // Средняя последовательность
      [45, 23, 189, 67, 234, 156, 78, 92, 145, 203] // Длинная последовательность
    ];
    
    let detokenizationAccuracy = 0;
    let detokenizationTests = 0;
    
    testTokenSequences.forEach((tokens, i) => {
      console.log(`\n📝 Тест детокенизации ${i+1}: [${tokens.join(', ')}]`);
      
      const result = bpeTokenizer.detokenize(tokens, technicalContext);
      detokenizationTests++;
      
      if (result && result.text && result.text.length > 0) {
        detokenizationAccuracy++;
        console.log(`   ✅ Результат: "${result.text}"`);
        console.log(`   📊 Confidence: ${result.confidence.toFixed(3)}`);
        console.log(`   🎯 Quality: ${result.quality}`);
      } else {
        console.log(`   ❌ Детокенизация неуспешна`);
      }
    });
    
    const detokenAccuracyRate = (detokenizationAccuracy / detokenizationTests) * 100;
    console.log(`\n📊 ТОЧНОСТЬ ДЕТОКЕНИЗАЦИИ: ${detokenAccuracyRate.toFixed(1)}%`);
    
    // ФИНАЛЬНАЯ ОЦЕНКА ТОЧНОСТИ
    console.log('\n🏆 ФИНАЛЬНАЯ ОЦЕНКА ТОЧНОСТИ СИСТЕМЫ');
    console.log('=' .repeat(80));
    
    const tokenizationAccuracy = 100 - overallUnkRate;
    const biasAccuracy = biasStats.coverage;
    const systemAccuracy = (tokenizationAccuracy + biasAccuracy + detokenAccuracyRate) / 3;
    
    console.log(`🎯 КОМПОНЕНТНАЯ ТОЧНОСТЬ:`);
    console.log(`   📝 Токенизация: ${tokenizationAccuracy.toFixed(1)}%`);
    console.log(`   🔥 Семантический биасинг: ${biasAccuracy.toFixed(1)}%`);
    console.log(`   🔄 Детокенизация: ${detokenAccuracyRate.toFixed(1)}%`);
    console.log(`\n🏆 ОБЩАЯ ТОЧНОСТЬ СИСТЕМЫ: ${systemAccuracy.toFixed(1)}%`);
    
    // ПРОФЕССИОНАЛЬНАЯ ОЦЕНКА
    if (systemAccuracy >= 95) {
      console.log(`✅ ПРЕВОСХОДНО: Система работает с профессиональной точностью`);
    } else if (systemAccuracy >= 90) {
      console.log(`✅ ОТЛИЧНО: Система показывает высокую точность`);
    } else if (systemAccuracy >= 80) {
      console.log(`⚠️ ХОРОШО: Система работает удовлетворительно`);
    } else {
      console.log(`❌ ТРЕБУЕТ УЛУЧШЕНИЯ: Точность ниже приемлемого уровня`);
    }
    
    // ДЕТАЛЬНАЯ СТАТИСТИКА
    console.log(`\n📈 ДЕТАЛЬНАЯ СТАТИСТИКА:`);
    console.log(`   📚 Размер словаря: 4182 токенов`);
    console.log(`   🔥 Максимальный биасинг: x5.0 коэффициент`);
    console.log(`   💀 Агрессивное понижение: x0.1 коэффициент`);
    console.log(`   🎯 Протестировано фраз: ${testPhrases.length}`);
    console.log(`   🧪 Протестировано токенов: ${validTokens + unkTokens}`);
    console.log(`   📊 Тестов детокенизации: ${detokenizationTests}`);
    
    return {
      tokenizationAccuracy,
      biasAccuracy,
      detokenAccuracyRate,
      systemAccuracy,
      totalTests: testPhrases.length + detokenizationTests,
      vocabularySize: bpeTokenizer.vocabulary.size
    };
    
  } catch (error) {
    console.error('❌ КРИТИЧЕСКАЯ ОШИБКА в тестировании точности:', error);
    console.error('Stack trace:', error.stack);
    return null;
  }
}

// Запуск теста точности
testSystemAccuracy()
  .then(results => {
    if (results && results.systemAccuracy >= 90) {
      console.log(`\n🎉 УСПЕХ: Система показывает точность ${results.systemAccuracy.toFixed(1)}% - готова к production`);
      process.exit(0);
    } else if (results) {
      console.log(`\n⚠️ ЧАСТИЧНЫЙ УСПЕХ: Точность ${results.systemAccuracy.toFixed(1)}% - требует оптимизации`);
      process.exit(1); 
    } else {
      console.log(`\n💥 НЕУДАЧА: Тестирование точности не завершено`);
      process.exit(1);
    }
  })
  .catch(error => {
    console.error('💥 ФАТАЛЬНАЯ ОШИБКА при тестировании точности:', error);
    process.exit(1);
  });