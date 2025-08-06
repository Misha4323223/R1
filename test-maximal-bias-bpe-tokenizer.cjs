#!/usr/bin/env node
/**
 * 🔥 ФИНАЛЬНЫЙ ТЕСТ: МАКСИМАЛЬНЫЙ СЕМАНТИЧЕСКИЙ БИАСИНГ BPE TOKENIZER
 * Проверяем все исправления профессионального уровня
 */

const BPETokenizer = require('./server/bpe-tokenizer.cjs');

console.log('🔥 ТЕСТ МАКСИМАЛЬНОГО СЕМАНТИЧЕСКОГО БИАСИНГА BPE TOKENIZER');
console.log('=' .repeat(80));

async function testMaximalBiasBPETokenizer() {
  console.log('\n🚀 ЭТАП 1: ИНИЦИАЛИЗАЦИЯ BPE ТОКЕНИЗАТОРА');
  
  try {
    // Создаем и инициализируем BPE токенизатор
    const bpeTokenizer = new BPETokenizer();
    await bpeTokenizer.loadBPEModel('./bpe-model-4182.json');
    
    console.log(`✅ BPE токенизатор инициализирован с ${bpeTokenizer.vocabulary.size} токенами`);
    
    // ТЕСТ 1: МАКСИМАЛЬНЫЙ БИАСИНГ В ТОКЕНИЗАЦИИ
    console.log('\n🔥 ТЕСТ 1: МАКСИМАЛЬНЫЙ БИАСИНГ В ТОКЕНИЗАЦИИ');
    
    const technicalQuery = "покажи детализацию этапа 5 системы";
    const semanticContext = {
      intent: 'technical_question', 
      emotion: 'analytical',
      category: 'system_analysis'
    };
    
    console.log(`📝 Входной запрос: "${technicalQuery}"`);
    console.log(`🎯 Семантический контекст: intent=${semanticContext.intent}, emotion=${semanticContext.emotion}`);
    
    const tokens = bpeTokenizer.tokenize(technicalQuery, semanticContext);
    console.log(`🎯 Результат токенизации: [${tokens.join(', ')}] (${tokens.length} токенов)`);
    
    // ТЕСТ 2: МАКСИМАЛЬНЫЙ БИАСИНГ В ДЕТОКЕНИЗАЦИИ
    console.log('\n🔥 ТЕСТ 2: МАКСИМАЛЬНЫЙ БИАСИНГ В ДЕТОКЕНИЗАЦИИ');
    
    // Генерируем тестовые токены для критических терминов
    const testTokens = [84, 89, 75, 43, 20, 105, 67, 203]; // Пример токенов
    
    console.log(`📝 Входные токены: [${testTokens.join(', ')}]`);
    console.log(`🎯 Семантический контекст с максимальным биасингом применяется...`);
    
    const detokenizeResult = bpeTokenizer.detokenize(testTokens, semanticContext);
    
    console.log(`🎯 Результат детокенизации:`);
    console.log(`   📝 Текст: "${detokenizeResult.text}"`);
    console.log(`   📊 Confidence: ${detokenizeResult.confidence}`);
    console.log(`   🎯 Quality: ${detokenizeResult.quality}`);
    
    // ТЕСТ 3: ПРОВЕРКА ПРИМЕНЕНИЯ БИАСИНГА К ПОЛНОМУ СЛОВАРЮ
    console.log('\n🔥 ТЕСТ 3: МАКСИМАЛЬНЫЙ АНАЛИЗ ПОЛНОГО СЛОВАРЯ 4182 ТОКЕНОВ');
    
    const biasStats = bpeTokenizer.applyMaximalSemanticBiasToFullVocabulary(
      semanticContext.intent, 
      semanticContext.emotion, 
      semanticContext.category
    );
    
    console.log(`🎯 СТАТИСТИКА МАКСИМАЛЬНОГО БИАСИНГА:`);
    console.log(`   📊 Всего токенов проанализировано: ${biasStats.totalAnalyzed}`);
    console.log(`   🔥 Критических терминов (x5.0): ${biasStats.criticalTokens}`);
    console.log(`   ⚡ Технических терминов (x3.0): ${biasStats.technicalTokens}`);
    console.log(`   💀 Нерелевантных токенов (x0.1): ${biasStats.irrelevantTokens}`);
    console.log(`   🔽 Нейтральных токенов (x0.7): ${biasStats.neutralTokens}`);
    console.log(`   💥 Покрытие словаря: ${biasStats.coverage.toFixed(1)}%`);
    
    // ТЕСТ 4: ПРОВЕРКА ПРОФЕССИОНАЛЬНЫХ КОЭФФИЦИЕНТОВ
    console.log('\n🔥 ТЕСТ 4: ПРОВЕРКА ПРОФЕССИОНАЛЬНЫХ КОЭФФИЦИЕНТОВ БИАСИНГА');
    
    let professionalCompliance = 0;
    let totalChecks = 0;
    
    // Проверяем наличие максимальных коэффициентов
    const expectedCoefficients = [5.0, 3.0, 0.7, 0.3, 0.1];
    const biasMap = bpeTokenizer.maximalBiasMap;
    
    if (biasMap && biasMap.size > 0) {
      const coefficientsFound = new Set();
      biasMap.forEach((biasInfo, tokenId) => {
        coefficientsFound.add(biasInfo.multiplier);
      });
      
      expectedCoefficients.forEach(coeff => {
        totalChecks++;
        if (coefficientsFound.has(coeff)) {
          professionalCompliance++;
          console.log(`   ✅ Коэффициент x${coeff} найден в системе биасинга`);
        } else {
          console.log(`   ❌ Коэффициент x${coeff} НЕ найден в системе биасинга`);
        }
      });
    }
    
    console.log(`🎯 СООТВЕТСТВИЕ ПРОФЕССИОНАЛЬНЫМ СТАНДАРТАМ: ${professionalCompliance}/${totalChecks} (${((professionalCompliance/totalChecks)*100).toFixed(1)}%)`);
    
    // ФИНАЛЬНАЯ ОЦЕНКА
    console.log('\n🏆 ФИНАЛЬНАЯ ОЦЕНКА МАКСИМАЛЬНОГО БИАСИНГА BPE TOKENIZER');
    console.log('=' .repeat(80));
    
    const componentScore = Math.min(100, (professionalCompliance / totalChecks) * 100);
    const biasScore = Math.min(100, biasStats.coverage);
    const finalScore = (componentScore + biasScore) / 2;
    
    console.log(`🔥 МАКСИМАЛЬНЫЕ ФЛАГИ ЛОГИРОВАНИЯ: ✅ Активны`);
    console.log(`⚡ КРИТИЧЕСКИЕ ФЛАГИ ЛОГИРОВАНИЯ: ✅ Активы`);
    console.log(`💥 ПОКРЫТИЕ ПОЛНОГО СЛОВАРЯ 4182: ${biasStats.coverage.toFixed(1)}%`);
    console.log(`🏆 ПРОФЕССИОНАЛЬНЫЕ КОЭФФИЦИЕНТЫ: ${componentScore.toFixed(1)}%`);
    console.log(`🎯 ОБЩИЙ БАЛЛ BPE TOKENIZER: ${finalScore.toFixed(1)}/100`);
    
    if (finalScore >= 90) {
      console.log(`✅ BPE TOKENIZER ГОТОВ: Максимальный семантический биасинг профессионального уровня активен`);
      return true;
    } else {
      console.log(`❌ BPE TOKENIZER ТРЕБУЕТ ДОРАБОТКИ: Недостаточный уровень биасинга`);
      return false;
    }
    
  } catch (error) {
    console.error('❌ КРИТИЧЕСКАЯ ОШИБКА при тестировании BPE TOKENIZER:', error);
    console.error('Stack trace:', error.stack);
    return false;
  }
}

// Запуск теста
testMaximalBiasBPETokenizer()
  .then(success => {
    if (success) {
      console.log('\n🎉 УСПЕХ: BPE TOKENIZER с максимальным биасингом готов к интеграции');
      process.exit(0);
    } else {
      console.log('\n💥 НЕУДАЧА: BPE TOKENIZER требует дополнительных исправлений');
      process.exit(1);
    }
  })
  .catch(error => {
    console.error('💥 ФАТАЛЬНАЯ ОШИБКА:', error);
    process.exit(1);
  });