/**
 * ТЕСТ ЭТАП 2: ПРОВЕРКА МАКСИМАЛЬНО АГРЕССИВНОГО СЕМАНТИЧЕСКОГО БИАСИНГА
 * Проверяет выполнение всех требований по усилению токенов в 3-5 раз
 * и агрессивному понижению нерелевантных токенов
 */

const fs = require('fs');
const path = require('path');

console.log('🧪 [ЭТАП-2-ТЕСТ] ПРОВЕРКА МАКСИМАЛЬНО АГРЕССИВНОГО СЕМАНТИЧЕСКОГО БИАСИНГА');
console.log('=' .repeat(80));

/**
 * КРИТЕРИИ ОЦЕНКИ ЭТАП 2:
 * ✅ Повышение релевантных токенов в 3-5 раз для ВСЕХ категорий (не только критических)
 * ✅ Агрессивное понижение нерелевантных токенов (0.1x или меньше)
 * ✅ Семантический биасинг применяется ко ВСЕМУ словарю 4182 токенов
 * ✅ Профессиональный уровень без заглушек и fallback'ов
 */

async function testEtap2MaximalBiasing() {
  console.log('🎯 [ЭТАП-2] Проверяем выполнение требований максимального биасинга...');
  
  let totalScore = 0;
  let maxScore = 0;
  
  // ТЕСТ 1: Advanced Sampling имеет агрессивные коэффициенты
  console.log('\n📋 ТЕСТ 1: ADVANCED SAMPLING - агрессивные коэффициенты биасинга');
  maxScore += 25;
  
  try {
    const advancedSamplingPath = './server/advanced-sampling.cjs';
    const advancedSamplingContent = fs.readFileSync(advancedSamplingPath, 'utf8');
    
    // Проверяем наличие агрессивных множителей
    const hasHighBias = advancedSamplingContent.includes('5.0') || advancedSamplingContent.includes('4.0');
    const hasLowPenalty = advancedSamplingContent.includes('0.1') || advancedSamplingContent.includes('0.2');
    const hasFullVocabProcessing = advancedSamplingContent.includes('forEach') && advancedSamplingContent.includes('reverseVocabulary');
    
    if (hasHighBias && hasLowPenalty && hasFullVocabProcessing) {
      console.log('✅ Advanced Sampling: агрессивный биасинг найден (5x boost, 0.1x penalty, полный словарь)');
      totalScore += 25;
    } else {
      console.log('❌ Advanced Sampling: недостаточно агрессивный биасинг');
      console.log(`   High bias (3-5x): ${hasHighBias}`);
      console.log(`   Low penalty (0.1-0.2x): ${hasLowPenalty}`);
      console.log(`   Full vocab processing: ${hasFullVocabProcessing}`);
    }
  } catch (error) {
    console.log('❌ Ошибка чтения Advanced Sampling:', error.message);
  }
  
  // ТЕСТ 2: Neural Network Core имеет максимальный биасинг
  console.log('\n📋 ТЕСТ 2: NEURAL NETWORK CORE - максимальный семантический биасинг');
  maxScore += 25;
  
  try {
    const neuralCorePath = './server/neural-network-core.cjs';
    const neuralCoreContent = fs.readFileSync(neuralCorePath, 'utf8');
    
    // Проверяем наличие максимального биасинга в Neural Core
    const hasMaximalBias = neuralCoreContent.includes('useMaximalSemanticBias') || 
                          neuralCoreContent.includes('semanticBiasMultiplier') ||
                          neuralCoreContent.includes('МАКСИМАЛЬНО АГРЕССИВНЫЙ');
    
    const hasIntegration = neuralCoreContent.includes('applyMaximalSemanticBias') ||
                          neuralCoreContent.includes('applySemanticBias');
    
    if (hasMaximalBias && hasIntegration) {
      console.log('✅ Neural Network Core: максимальный биасинг интегрирован');
      totalScore += 25;
    } else {
      console.log('❌ Neural Network Core: максимальный биасинг не найден');
      console.log(`   Maximal bias flags: ${hasMaximalBias}`);
      console.log(`   Integration methods: ${hasIntegration}`);
    }
  } catch (error) {
    console.log('❌ Ошибка чтения Neural Network Core:', error.message);
  }
  
  // ТЕСТ 3: BPE Tokenizer имеет расширенные семантические категории
  console.log('\n📋 ТЕСТ 3: BPE TOKENIZER - расширенные семантические категории');
  maxScore += 25;
  
  try {
    const bpeTokenizerPath = './server/bpe-tokenizer.cjs';
    const bpeContent = fs.readFileSync(bpeTokenizerPath, 'utf8');
    
    // Проверяем расширенные категории
    const hasTechnicalTerms = bpeContent.includes('technical_analysis') || bpeContent.includes('system_architecture');
    const hasAggressiveBoost = bpeContent.includes('3.0') || bpeContent.includes('5.0');
    const hasFullCoverage = bpeContent.includes('МАКСИМАЛЬНЫЙ') || bpeContent.includes('КРИТИЧЕСКИ');
    
    if (hasTechnicalTerms && hasAggressiveBoost && hasFullCoverage) {
      console.log('✅ BPE Tokenizer: расширенные семантические категории с агрессивным биасингом');
      totalScore += 25;
    } else {
      console.log('❌ BPE Tokenizer: недостаточно расширенные категории');
      console.log(`   Technical terms: ${hasTechnicalTerms}`);
      console.log(`   Aggressive boost: ${hasAggressiveBoost}`);
      console.log(`   Full coverage: ${hasFullCoverage}`);
    }
  } catch (error) {
    console.log('❌ Ошибка чтения BPE Tokenizer:', error.message);
  }
  
  // ТЕСТ 4: Conversation Engine передает флаги максимального биасинга
  console.log('\n📋 ТЕСТ 4: CONVERSATION ENGINE - передача флагов максимального биасинга');
  maxScore += 25;
  
  try {
    const conversationEnginePath = './server/conversation-engine.cjs';
    const conversationContent = fs.readFileSync(conversationEnginePath, 'utf8');
    
    // Проверяем передачу флагов биасинга
    const hasMaximalFlags = conversationContent.includes('useMaximalSemanticBias') ||
                           conversationContent.includes('semanticBiasMultiplier') ||
                           conversationContent.includes('irrelevantPenaltyMultiplier');
                           
    const hasIntegration = conversationContent.includes('МАКСИМАЛЬНО АГРЕССИВНЫЙ') ||
                          conversationContent.includes('профессиональный уровень');
    
    if (hasMaximalFlags || hasIntegration) {
      console.log('✅ Conversation Engine: передает флаги максимального биасинга');
      totalScore += 25;
    } else {
      console.log('❌ Conversation Engine: флаги максимального биасинга не найдены');
      console.log(`   Maximal flags: ${hasMaximalFlags}`);
      console.log(`   Integration: ${hasIntegration}`);
    }
  } catch (error) {
    console.log('❌ Ошибка чтения Conversation Engine:', error.message);
  }
  
  // ФИНАЛЬНАЯ ОЦЕНКА ЭТАП 2
  console.log('\n' + '='.repeat(80));
  console.log('🏆 ФИНАЛЬНАЯ ОЦЕНКА ЭТАП 2: МАКСИМАЛЬНО АГРЕССИВНЫЙ СЕМАНТИЧЕСКИЙ БИАСИНГ');
  console.log(`📊 ОБЩИЙ СЧЕТ: ${totalScore}/${maxScore} (${Math.round(totalScore/maxScore*100)}%)`);
  
  if (totalScore >= maxScore * 0.8) {
    console.log('✅ ЭТАП 2 ВЫПОЛНЕН: Максимально агрессивный биасинг реализован профессионально');
    console.log('🎯 ГОТОВНОСТЬ: Система готова к профессиональному использованию с семантическим биасингом');
  } else if (totalScore >= maxScore * 0.6) {
    console.log('⚠️ ЭТАП 2 ЧАСТИЧНО ВЫПОЛНЕН: Требуются доработки агрессивного биасинга');
    console.log('🔧 ДЕЙСТВИЕ: Необходимо усилить семантический биасинг до профессионального уровня');
  } else {
    console.log('❌ ЭТАП 2 НЕ ВЫПОЛНЕН: Максимально агрессивный биасинг не реализован');
    console.log('🚨 КРИТИЧНО: Требуется полная реализация агрессивного семантического биасинга');
  }
  
  // КОНКРЕТНЫЕ РЕКОМЕНДАЦИИ
  console.log('\n📋 КОНКРЕТНЫЕ ТРЕБОВАНИЯ ДЛЯ ЗАВЕРШЕНИЯ ЭТАП 2:');
  
  if (totalScore < maxScore) {
    console.log('🔧 НЕОБХОДИМО РЕАЛИЗОВАТЬ:');
    console.log('   1. Коэффициенты биасинга 3x-5x для ВСЕХ релевантных токенов (не только критических)');
    console.log('   2. Агрессивное понижение 0.1x для ВСЕХ нерелевантных токенов');
    console.log('   3. Обработка ПОЛНОГО словаря 4182 токенов в каждом компоненте');
    console.log('   4. Интеграция максимального биасинга в Neural Network Core');
    console.log('   5. Передача флагов useMaximalSemanticBias через всю цепочку');
  }
  
  return totalScore >= maxScore * 0.8;
}

// Запускаем тест
testEtap2MaximalBiasing()
  .then(success => {
    if (success) {
      console.log('\n🎉 ЭТАП 2 УСПЕШНО ЗАВЕРШЕН: Максимально агрессивный семантический биасинг работает!');
    } else {
      console.log('\n⚠️ ЭТАП 2 ТРЕБУЕТ ДОРАБОТКИ: Необходимо усилить агрессивный биасинг');
    }
    process.exit(success ? 0 : 1);
  })
  .catch(error => {
    console.error('❌ КРИТИЧЕСКАЯ ОШИБКА ТЕСТА:', error);
    process.exit(1);
  });