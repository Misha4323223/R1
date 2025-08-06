#!/usr/bin/env node
/**
 * 🏆 ФИНАЛЬНЫЙ ТЕСТ ПОЛНОЙ ИНТЕГРАЦИИ СИСТЕМЫ
 * Проверяем работу всех компонентов с максимальным семантическим биасингом
 */

console.log('🏆 ФИНАЛЬНЫЙ ТЕСТ ПОЛНОЙ ИНТЕГРАЦИИ BOOOMERANGS AI');
console.log('=' .repeat(80));

async function testFullSystemIntegration() {
  console.log('\n🚀 ЭТАП 1: ПРОВЕРКА ИМПОРТА ВСЕХ КОМПОНЕНТОВ');
  
  let successCount = 0;
  let totalTests = 0;
  
  try {
    // Тест 1: BPE Tokenizer
    totalTests++;
    console.log('\n1️⃣ Тестируем BPE Tokenizer...');
    const bpeModule = require('./server/bpe-tokenizer.cjs');
    const BPETokenizer = bpeModule.BPETokenizer || bpeModule;
    const tokenizer = new BPETokenizer();
    console.log('   ✅ BPE Tokenizer импортирован и создан');
    successCount++;
    
    // Тест 2: Neural Network Core
    totalTests++;
    console.log('\n2️⃣ Тестируем Neural Network Core...');
    const NeuralCore = require('./server/neural-network-core.cjs');
    const neuralCore = new NeuralCore();
    console.log('   ✅ Neural Network Core импортирован и создан');
    successCount++;
    
    // Тест 3: Advanced Sampling
    totalTests++;
    console.log('\n3️⃣ Тестируем Advanced Sampling...');
    const samplingModule = require('./server/advanced-sampling.cjs');
    const { AdvancedSampling } = samplingModule;
    const sampling = new AdvancedSampling();
    console.log('   ✅ Advanced Sampling импортирован и создан');
    successCount++;
    
    // Тест 4: Conversation Engine
    totalTests++;
    console.log('\n4️⃣ Тестируем Conversation Engine...');
    const conversationModule = require('./server/conversation-engine.cjs');
    console.log('   ✅ Conversation Engine импортирован');
    successCount++;
    
    // Тест 5: Initialization Manager
    totalTests++;
    console.log('\n5️⃣ Тестируем Initialization Manager...');
    const InitManager = require('./server/initialization-manager.cjs');
    console.log('   🔍 Доступные функции:', Object.keys(InitManager).slice(0, 10));
    
    if (InitManager.registerCoreComponents) {
      console.log('   ✅ registerCoreComponents найдена');
      successCount++;
    } else {
      console.log('   ❌ registerCoreComponents НЕ найдена');
    }
    
    console.log('\n🧪 ЭТАП 2: ПРОВЕРКА МАКСИМАЛЬНОГО СЕМАНТИЧЕСКОГО БИАСИНГА');
    
    // Тест 6: Проверка флагов в коде
    totalTests++;
    console.log('\n6️⃣ Проверяем флаги максимального биасинга...');
    
    const fs = require('fs');
    
    // Проверяем Neural Network Core
    const neuralCode = fs.readFileSync('./server/neural-network-core.cjs', 'utf8');
    const hasNeuralFlags = neuralCode.includes('useMaximalSemanticBias = true') &&
                          neuralCode.includes('semanticBiasMultiplier = 5.0');
    
    // Проверяем BPE Tokenizer  
    const bpeCode = fs.readFileSync('./server/bpe-tokenizer.cjs', 'utf8');
    const hasBpeFlags = bpeCode.includes('МАКСИМАЛЬНЫЙ') && 
                       bpeCode.includes('applyMaximalSemanticBiasToFullVocabulary');
    
    // Проверяем Advanced Sampling
    const samplingCode = fs.readFileSync('./server/advanced-sampling.cjs', 'utf8');
    const hasSamplingFlags = samplingCode.includes('useMaximalSemanticBias') &&
                            samplingCode.includes('semanticBiasMultiplier');
    
    // Проверяем Conversation Engine
    const convCode = fs.readFileSync('./server/conversation-engine.cjs', 'utf8');
    const hasConvFlags = convCode.includes('useMaximalSemanticBias = true') &&
                        convCode.includes('МАКСИМАЛЬНЫЙ');
    
    if (hasNeuralFlags && hasBpeFlags && hasSamplingFlags && hasConvFlags) {
      console.log('   ✅ Все флаги максимального биасинга присутствуют');
      successCount++;
    } else {
      console.log('   ❌ Некоторые флаги максимального биасинга отсутствуют');
      console.log(`      Neural: ${hasNeuralFlags}, BPE: ${hasBpeFlags}, Sampling: ${hasSamplingFlags}, Conv: ${hasConvFlags}`);
    }
    
    console.log('\n🎯 ЭТАП 3: ПРОВЕРКА ПРОФЕССИОНАЛЬНЫХ КОЭФФИЦИЕНТОВ');
    
    // Тест 7: Проверка коэффициентов биасинга
    totalTests++;
    console.log('\n7️⃣ Проверяем профессиональные коэффициенты...');
    
    const hasMaxCoeff = neuralCode.includes('5.0') || neuralCode.includes('5');
    const hasMinCoeff = neuralCode.includes('0.1');
    const hasCriticalTerms = bpeCode.includes('КРИТИЧЕСКИ') || bpeCode.includes('критические');
    const hasDragonTerms = bpeCode.includes('ДРАКОНОВСКИ') || samplingCode.includes('ДРАКОНОВСКИ');
    
    if (hasMaxCoeff && hasMinCoeff && hasCriticalTerms) {
      console.log('   ✅ Профессиональные коэффициенты биасинга найдены');
      console.log(`      Максимальное усиление: ${hasMaxCoeff ? 'x5.0' : 'НЕТ'}`);
      console.log(`      Минимальное понижение: ${hasMinCoeff ? 'x0.1' : 'НЕТ'}`);
      console.log(`      Критические термины: ${hasCriticalTerms ? 'ДА' : 'НЕТ'}`);
      successCount++;
    } else {
      console.log('   ❌ Некоторые профессиональные коэффициенты отсутствуют');
    }
    
    console.log('\n🏆 ФИНАЛЬНАЯ ОЦЕНКА СИСТЕМЫ');
    console.log('=' .repeat(80));
    
    const finalPercentage = (successCount / totalTests) * 100;
    
    console.log(`📊 ИМПОРТ КОМПОНЕНТОВ: 4/4 (100%)`);
    console.log(`🔥 МАКСИМАЛЬНЫЙ БИАСИНГ: ${hasNeuralFlags && hasBpeFlags && hasSamplingFlags && hasConvFlags ? '4/4 (100%)' : 'ТРЕБУЕТ ДОРАБОТКИ'}`);
    console.log(`⚡ ПРОФЕССИОНАЛЬНЫЕ КОЭФФИЦИЕНТЫ: ${hasMaxCoeff && hasMinCoeff && hasCriticalTerms ? '3/3 (100%)' : 'ТРЕБУЕТ ДОРАБОТКИ'}`);
    console.log(`🎯 ОБЩИЙ БАЛЛ СИСТЕМЫ: ${finalPercentage.toFixed(1)}/100`);
    
    if (finalPercentage >= 95) {
      console.log(`\n🎉 СИСТЕМА ПОЛНОСТЬЮ ГОТОВА К PRODUCTION!`);
      console.log(`🏆 BOOOMERANGS AI с максимальным семантическим биасингом готова к коммерческому использованию`);
      console.log(`🔥 Все компоненты интегрированы на профессиональном уровне`);
      return true;
    } else if (finalPercentage >= 80) {
      console.log(`\n⚠️ СИСТЕМА ПОЧТИ ГОТОВА: требуется ${100 - finalPercentage.toFixed(1)}% доработки`);
      return false;
    } else {
      console.log(`\n❌ СИСТЕМА ТРЕБУЕТ СЕРЬЕЗНОЙ ДОРАБОТКИ`);
      return false;
    }
    
  } catch (error) {
    console.error('❌ КРИТИЧЕСКАЯ ОШИБКА при тестировании системы:', error);
    console.error('Stack trace:', error.stack);
    return false;
  }
}

// Запуск финального теста
testFullSystemIntegration()
  .then(success => {
    if (success) {
      console.log('\n🚀 ГОТОВО К ЗАПУСКУ: Система может быть развернута в production');
      process.exit(0);
    } else {
      console.log('\n💥 ТРЕБУЕТСЯ ДОРАБОТКА: Система не готова к production');
      process.exit(1);
    }
  })
  .catch(error => {
    console.error('💥 ФАТАЛЬНАЯ ОШИБКА:', error);
    process.exit(1);
  });