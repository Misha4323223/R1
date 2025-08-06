/**
 * 🚀 ТЕСТ ОПТИМИЗИРОВАННОЙ СИСТЕМЫ
 * Проверяет работу глобального кэширования и предотвращение множественных загрузок
 */

const fs = require('fs');

async function testOptimizedSystem() {
  console.log('🚀 ========== ТЕСТ ОПТИМИЗИРОВАННОЙ СИСТЕМЫ ==========');
  console.log('🎯 Цель: Проверить предотвращение множественных загрузок');
  
  const startTime = Date.now();
  
  try {
    // Импортируем глобальный кэш
    const globalCache = require('./server/global-components-cache.cjs');
    
    console.log('\n📊 ЭТАП 1: Первая инициализация BPE токенизатора');
    const bpe1 = await globalCache.getGlobalBPE();
    console.log(`✅ BPE 1 готов: ${bpe1.vocabulary.size} токенов`);
    
    console.log('\n📊 ЭТАП 2: Повторный запрос BPE (должен использовать кэш)');
    const bpe2 = await globalCache.getGlobalBPE();
    console.log(`✅ BPE 2 готов: ${bpe2.vocabulary.size} токенов`);
    
    // Проверяем, что это тот же экземпляр
    const sameInstance = bpe1 === bpe2;
    console.log(`🔍 Один экземпляр: ${sameInstance ? '✅ ДА' : '❌ НЕТ'}`);
    
    console.log('\n📊 ЭТАП 3: Первая инициализация Neural Core');
    const neural1 = await globalCache.getGlobalNeuralCore();
    console.log(`✅ Neural Core 1 готов: vocabSize=${neural1.vocabSize}`);
    
    console.log('\n📊 ЭТАП 4: Повторный запрос Neural Core (должен использовать кэш)');
    const neural2 = await globalCache.getGlobalNeuralCore();
    console.log(`✅ Neural Core 2 готов: vocabSize=${neural2.vocabSize}`);
    
    // Проверяем единство экземпляров
    const sameNeuralInstance = neural1 === neural2;
    console.log(`🔍 Один Neural Core: ${sameNeuralInstance ? '✅ ДА' : '❌ НЕТ'}`);
    
    // Проверяем связность BPE и Neural Core
    const linkedBPE = neural1.bpeTokenizer === bpe1;
    console.log(`🔗 Neural Core использует кэшированный BPE: ${linkedBPE ? '✅ ДА' : '❌ НЕТ'}`);
    
    console.log('\n📊 ЭТАП 5: Множественные запросы (имитация реальной работы)');
    const requests = [];
    for (let i = 0; i < 10; i++) {
      // Имитируем 10 параллельных запросов
      requests.push(globalCache.getGlobalBPE());
      requests.push(globalCache.getGlobalNeuralCore());
    }
    
    const results = await Promise.all(requests);
    console.log(`✅ Обработано ${results.length} запросов`);
    
    // Проверяем, что все BPE экземпляры одинаковы
    const bpeResults = results.filter((_, index) => index % 2 === 0);
    const allSameBPE = bpeResults.every(bpe => bpe === bpe1);
    console.log(`🔍 Все BPE экземпляры идентичны: ${allSameBPE ? '✅ ДА' : '❌ НЕТ'}`);
    
    // Проверяем, что все Neural Core экземпляры одинаковы
    const neuralResults = results.filter((_, index) => index % 2 === 1);
    const allSameNeural = neuralResults.every(neural => neural === neural1);
    console.log(`🔍 Все Neural Core экземпляры идентичны: ${allSameNeural ? '✅ ДА' : '❌ НЕТ'}`);
    
    console.log('\n📊 ЭТАП 6: Статистика кэширования');
    const stats = globalCache.getCacheStats();
    
    console.log('📈 Статистика производительности:');
    console.log(`   🔸 BPE запросы: ${stats.bpe.requests}, попадания в кэш: ${stats.bpe.cacheHits} (${stats.bpe.hitRate})`);
    console.log(`   🔸 Neural запросы: ${stats.neural.requests}, попадания в кэш: ${stats.neural.cacheHits} (${stats.neural.hitRate})`);
    console.log(`   🔸 Время инициализации: ${stats.performance.totalInitTimeMS}ms`);
    console.log(`   🔸 Экономия памяти: ~${stats.performance.estimatedMemorySavedMB}MB`);
    console.log(`   🔸 Всего попаданий в кэш: ${stats.performance.totalCacheHits}`);
    
    console.log('\n📊 ЭТАП 7: Тест функциональности');
    
    // Тестируем токенизацию
    const testText = "привет как дела";
    const tokens = bpe1.tokenize(testText);
    console.log(`🔤 Токенизация "${testText}": [${tokens.slice(0, 5).join(', ')}...] (${tokens.length} токенов)`);
    
    // Тестируем детокенизацию
    const decoded = bpe1.detokenize(tokens.slice(0, 10));
    console.log(`🔤 Детокенизация первых 10 токенов: "${decoded.text || decoded}"`);
    
    // Тестируем генерацию Neural Core
    try {
      const prediction = await neural1.predict(tokens.slice(0, 5));
      console.log(`🧠 Neural Core генерация: ${prediction ? prediction.length : 0} токенов`);
    } catch (neuralError) {
      console.log(`⚠️ Neural Core генерация: ${neuralError.message}`);
    }
    
    const totalTime = Date.now() - startTime;
    
    console.log('\n🎉 ========== РЕЗУЛЬТАТЫ ОПТИМИЗАЦИИ ==========');
    console.log(`⏱️ Общее время тестирования: ${totalTime}ms`);
    console.log(`🎯 Singleton BPE: ${sameInstance ? '✅ РАБОТАЕТ' : '❌ НЕ РАБОТАЕТ'}`);
    console.log(`🎯 Singleton Neural Core: ${sameNeuralInstance ? '✅ РАБОТАЕТ' : '❌ НЕ РАБОТАЕТ'}`);
    console.log(`🎯 Связность компонентов: ${linkedBPE ? '✅ РАБОТАЕТ' : '❌ НЕ РАБОТАЕТ'}`);
    console.log(`🎯 Параллельные запросы: ${allSameBPE && allSameNeural ? '✅ РАБОТАЕТ' : '❌ НЕ РАБОТАЕТ'}`);
    
    // Оценка эффективности
    const efficiency = stats.performance.totalCacheHits / (stats.bpe.requests + stats.neural.requests) * 100;
    console.log(`📊 Эффективность кэширования: ${efficiency.toFixed(1)}%`);
    
    if (efficiency > 50) {
      console.log('🚀 ОПТИМИЗАЦИЯ УСПЕШНА: Система работает эффективно!');
    } else {
      console.log('⚠️ ТРЕБУЕТСЯ ДОРАБОТКА: Низкая эффективность кэширования');
    }
    
    // Проверяем готовность системы
    const systemReady = globalCache.isGlobalSystemReady();
    console.log(`🔋 Система готова к production: ${systemReady ? '✅ ДА' : '❌ НЕТ'}`);
    
    return {
      success: true,
      singletonBPE: sameInstance,
      singletonNeural: sameNeuralInstance,
      linkedComponents: linkedBPE,
      parallelRequests: allSameBPE && allSameNeural,
      cacheEfficiency: efficiency,
      systemReady: systemReady,
      totalTime: totalTime,
      stats: stats
    };
    
  } catch (error) {
    console.error('❌ Ошибка тестирования оптимизированной системы:', error.message);
    console.error('❌ Stack trace:', error.stack);
    return {
      success: false,
      error: error.message,
      totalTime: Date.now() - startTime
    };
  }
}

// Запуск теста
if (require.main === module) {
  testOptimizedSystem().then(result => {
    console.log('\n📋 Итоговый результат:', JSON.stringify(result, null, 2));
    process.exit(result.success ? 0 : 1);
  }).catch(error => {
    console.error('Критическая ошибка теста:', error);
    process.exit(1);
  });
}

module.exports = { testOptimizedSystem };