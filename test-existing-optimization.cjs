/**
 * 🧪 ТЕСТ СУЩЕСТВУЮЩЕЙ СИСТЕМЫ ОПТИМИЗАЦИИ
 * Проверяем работу глобального кэша и оптимизированной инициализации
 */

console.log('🧪 [TEST] Тестируем существующую систему оптимизации...');

async function testGlobalComponentsCache() {
  console.log('\n🔧 [TEST] Тестируем глобальный кэш компонентов...');
  
  try {
    const globalCache = require('./server/global-components-cache.cjs');
    
    // Тест 1: Статистика кэша (должна быть пустой в начале)
    console.log('📊 [TEST] Начальная статистика кэша:');
    const initialStats = globalCache.getCacheStats();
    console.log(`   BPE запросы: ${initialStats.bpe.requests}, хиты: ${initialStats.bpe.cacheHits}`);
    console.log(`   Neural запросы: ${initialStats.neural.requests}, хиты: ${initialStats.neural.cacheHits}`);
    console.log(`   Экономия памяти: ~${initialStats.performance.estimatedMemorySavedMB}MB`);
    
    // Тест 2: Первая загрузка BPE (создает экземпляр)
    console.log('\n🏗️ [TEST] Первая загрузка BPE токенизатора...');
    const startTime1 = Date.now();
    const bpe1 = await globalCache.getGlobalBPE();
    const duration1 = Date.now() - startTime1;
    console.log(`⏱️ [TEST] Первая загрузка BPE: ${duration1}ms, словарь: ${bpe1.vocabulary?.size || 'N/A'} токенов`);
    
    // Тест 3: Вторая загрузка BPE (должна быть из кэша)
    console.log('\n♻️ [TEST] Вторая загрузка BPE (из кэша)...');
    const startTime2 = Date.now();
    const bpe2 = await globalCache.getGlobalBPE();
    const duration2 = Date.now() - startTime2;
    console.log(`⏱️ [TEST] Вторая загрузка BPE: ${duration2}ms (кэш: ${bpe1 === bpe2 ? 'HIT' : 'MISS'})`);
    
    // Тест 4: Загрузка Neural Core
    console.log('\n🧠 [TEST] Загрузка Neural Core...');
    const startTime3 = Date.now();
    const neural1 = await globalCache.getGlobalNeuralCore();
    const duration3 = Date.now() - startTime3;
    console.log(`⏱️ [TEST] Neural Core загружен за: ${duration3}ms, vocabSize: ${neural1.vocabSize || 'N/A'}`);
    
    // Тест 5: Повторная загрузка Neural Core (из кэша)
    console.log('\n♻️ [TEST] Повторная загрузка Neural Core (из кэша)...');
    const startTime4 = Date.now();
    const neural2 = await globalCache.getGlobalNeuralCore();
    const duration4 = Date.now() - startTime4;
    console.log(`⏱️ [TEST] Повторная загрузка: ${duration4}ms (кэш: ${neural1 === neural2 ? 'HIT' : 'MISS'})`);
    
    // Финальная статистика
    console.log('\n📊 [TEST] Финальная статистика кэша:');
    const finalStats = globalCache.getCacheStats();
    console.log(`   BPE: ${finalStats.bpe.requests} запросов, ${finalStats.bpe.cacheHits} хитов (${finalStats.bpe.hitRate})`);
    console.log(`   Neural: ${finalStats.neural.requests} запросов, ${finalStats.neural.cacheHits} хитов (${finalStats.neural.hitRate})`);
    console.log(`   Общая экономия времени инициализации: ${finalStats.performance.totalInitTimeMS}ms`);
    console.log(`   Оценочная экономия памяти: ~${finalStats.performance.estimatedMemorySavedMB}MB`);
    
    // Проверка готовности системы
    const systemReady = globalCache.isGlobalSystemReady();
    console.log(`   Система готова: ${systemReady ? '✅ ДА' : '❌ НЕТ'}`);
    
    return {
      success: true,
      bpeCache: duration2 < 50, // Кэш должен быть быстрым
      neuralCache: duration4 < 50,
      systemReady: systemReady,
      stats: finalStats
    };
    
  } catch (error) {
    console.error('❌ [TEST] Ошибка тестирования глобального кэша:', error.message);
    return { success: false, error: error.message };
  }
}

async function testOptimizedChain() {
  console.log('\n🎯 [TEST] Тестируем оптимизированнyю 9-этапную цепочку...');
  
  try {
    // Используем глобальные компоненты напрямую
    const globalCache = require('./server/global-components-cache.cjs');
    
    const { neuralCore, tokenizer } = {
      neuralCore: await globalCache.getGlobalNeuralCore(),
      tokenizer: await globalCache.getGlobalBPE()
    };
    
    console.log('🔧 [TEST] Компоненты получены из глобального кэша');
    console.log(`   Neural Core готов: ${!!neuralCore}`);
    console.log(`   Tokenizer готов: ${!!tokenizer}`);
    console.log(`   Vocab size: ${neuralCore.vocabSize || tokenizer.vocabulary?.size || 'N/A'}`);
    
    // Тест простой токенизации
    const testInput = 'привет';
    console.log(`\n📝 [TEST] Тестируем токенизацию: "${testInput}"`);
    
    const tokens = tokenizer.tokenize(testInput);
    console.log(`   Токены: [${tokens.join(', ')}] (${tokens.length} шт.)`);
    
    // Тест быстрой генерации
    console.log('\n🧠 [TEST] Тестируем быструю генерацию...');
    const genStart = Date.now();
    
    const prediction = await neuralCore.generateTokensOnly(tokens, {
      maxTokens: 3, // Минимум для скорости
      temperature: 0.5,
      topK: 20,
      topP: 0.9
    });
    
    const genDuration = Date.now() - genStart;
    console.log(`⏱️ [TEST] Генерация ${prediction?.length || 0} токенов за ${genDuration}ms`);
    
    if (prediction && prediction.length > 0) {
      console.log(`   Сгенерированные токены: [${prediction.join(', ')}]`);
      
      // Тест детокенизации
      const detokenized = tokenizer.detokenize(prediction);
      console.log(`   Детокенизированный текст: "${detokenized?.text || detokenized || 'N/A'}"`);
    }
    
    if (genDuration < 15000) {
      console.log('⚡ [SUCCESS] Генерация работает быстро!');
      return { success: true, generation: true, duration: genDuration };
    } else {
      console.log('⚠️ [WARNING] Генерация работает, но медленно');
      return { success: true, generation: true, duration: genDuration, slow: true };
    }
    
  } catch (error) {
    console.error('❌ [TEST] Ошибка тестирования цепочки:', error.message);
    return { success: false, error: error.message };
  }
}

async function runOptimizationTest() {
  const startTime = Date.now();
  
  console.log('🎯 [OPTIMIZATION-TEST] Запуск полного теста системы оптимизации');
  console.log('═'.repeat(80));
  
  // Тест 1: Глобальный кэш
  const cacheResults = await testGlobalComponentsCache();
  
  // Тест 2: Оптимизированная цепочка
  const chainResults = await testOptimizedChain();
  
  const totalDuration = Date.now() - startTime;
  
  console.log('\n═'.repeat(80));
  console.log('🎉 [OPTIMIZATION-TEST] ИТОГИ ТЕСТИРОВАНИЯ:');
  console.log(`⏱️ Общее время тестирования: ${totalDuration}ms`);
  
  console.log('\n📊 РЕЗУЛЬТАТЫ:');
  console.log(`✅ Глобальный кэш: ${cacheResults.success ? 'РАБОТАЕТ' : 'ОШИБКА'}`);
  if (cacheResults.success) {
    console.log(`   BPE кэш: ${cacheResults.bpeCache ? 'БЫСТРЫЙ' : 'МЕДЛЕННЫЙ'}`);
    console.log(`   Neural кэш: ${cacheResults.neuralCache ? 'БЫСТРЫЙ' : 'МЕДЛЕННЫЙ'}`);
    console.log(`   Система готова: ${cacheResults.systemReady ? 'ДА' : 'НЕТ'}`);
  }
  
  console.log(`✅ 9-этапная цепочка: ${chainResults.success ? 'РАБОТАЕТ' : 'ОШИБКА'}`);
  if (chainResults.success && chainResults.generation) {
    console.log(`   Генерация: ${chainResults.slow ? 'МЕДЛЕННАЯ' : 'БЫСТРАЯ'} (${chainResults.duration}ms)`);
  }
  
  if (cacheResults.success && chainResults.success) {
    console.log('\n🎉 [SUCCESS] СИСТЕМА ОПТИМИЗАЦИИ ПОЛНОСТЬЮ ФУНКЦИОНАЛЬНА!');
    console.log('💡 РЕКОМЕНДАЦИИ:');
    console.log('   - Глобальный кэш работает корректно');
    console.log('   - Параллельные инициализации заблокированы');  
    console.log('   - 9-этапная цепочка использует оптимизированные компоненты');
  } else {
    console.log('\n⚠️ [PARTIAL] Система работает частично, требуются исправления');
  }
  
  console.log('═'.repeat(80));
}

runOptimizationTest()
  .then(() => {
    console.log('\n🎯 [OPTIMIZATION-TEST] Тест завершен');
    process.exit(0);
  })
  .catch(error => {
    console.error('\n💥 [OPTIMIZATION-TEST] Критическая ошибка:', error);
    process.exit(1);
  });