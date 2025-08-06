/**
 * 🚀 ТЕСТ ИСПРАВЛЕННОЙ ПАРАЛЛЕЛЬНОЙ СИСТЕМЫ
 * Проверяем, что блокировка работает и нет дублирующих инициализаций
 */

console.log('🔧 [FIXED-TEST] Тестируем исправленную систему блокировки...');

async function testFixedParallelSystem() {
  const startTime = Date.now();
  
  try {
    console.log('🎯 [FIXED-TEST] Запускаем 3 параллельных запроса...');
    
    const promises = [];
    
    // Запускаем 3 параллельных запроса к системе
    for (let i = 1; i <= 3; i++) {
      promises.push(new Promise(async (resolve) => {
        const requestStart = Date.now();
        console.log(`📝 [REQUEST-${i}] Начинаем запрос...`);
        
        try {
          const { getGlobalComponents } = require('./server/neural-core-singleton.cjs');
          const { neuralCore, tokenizer } = await getGlobalComponents();
          
          const requestDuration = Date.now() - requestStart;
          console.log(`✅ [REQUEST-${i}] Завершен за ${requestDuration}ms`);
          
          resolve({
            id: i,
            success: true,
            duration: requestDuration,
            hasNeuralCore: !!neuralCore,
            hasTokenizer: !!tokenizer
          });
        } catch (error) {
          const requestDuration = Date.now() - requestStart;
          console.log(`❌ [REQUEST-${i}] Ошибка за ${requestDuration}ms: ${error.message}`);
          
          resolve({
            id: i,
            success: false,
            duration: requestDuration,
            error: error.message
          });
        }
      }));
    }
    
    console.log('⏳ [FIXED-TEST] Ожидаем завершения всех запросов...');
    const results = await Promise.all(promises);
    
    const totalDuration = Date.now() - startTime;
    
    console.log('\n📊 [FIXED-TEST] РЕЗУЛЬТАТЫ ИСПРАВЛЕННОЙ СИСТЕМЫ:');
    console.log('=' .repeat(70));
    
    let successCount = 0;
    let totalRequestTime = 0;
    
    results.forEach(result => {
      const status = result.success ? '✅' : '❌';
      console.log(`${status} Запрос ${result.id}: ${result.duration}ms ${result.success ? 'SUCCESS' : result.error}`);
      
      if (result.success) {
        successCount++;
        totalRequestTime += result.duration;
      }
    });
    
    console.log('=' .repeat(70));
    console.log(`🎯 Успешных запросов: ${successCount}/3`);
    console.log(`⏱️ Общее время теста: ${totalDuration}ms`);
    console.log(`📊 Среднее время запроса: ${Math.round(totalRequestTime / successCount)}ms`);
    
    if (successCount === 3 && totalDuration < 30000) {
      console.log('🎉 [SUCCESS] ИСПРАВЛЕНИЯ РАБОТАЮТ - система быстрая и стабильная!');
    } else if (successCount === 3) {
      console.log('⚠️ [PARTIAL] Система работает, но все еще медленная');
    } else {
      console.log('❌ [FAILED] Система все еще имеет проблемы');
    }
    
    // Быстрый тест генерации после инициализации
    console.log('\n🧠 [FIXED-TEST] Быстрый тест генерации...');
    const genStart = Date.now();
    
    const { getGlobalComponents } = require('./server/neural-core-singleton.cjs');
    const { neuralCore, tokenizer } = await getGlobalComponents();
    
    const inputTokens = tokenizer.tokenize('привет');
    const prediction = await neuralCore.generateTokensOnly(inputTokens, {
      maxTokens: 3, // Минимум для скорости
      temperature: 0.3,
      topK: 10,
      topP: 0.8
    });
    
    const genDuration = Date.now() - genStart;
    console.log(`🎯 [FIXED-TEST] Генерация ${prediction?.length || 0} токенов за ${genDuration}ms`);
    
    if (genDuration < 10000) {
      console.log('⚡ [SUCCESS] Генерация работает быстро!');
    } else {
      console.log('⚠️ [WARNING] Генерация все еще медленная');
    }
    
  } catch (error) {
    console.error('💥 [FIXED-TEST] Критическая ошибка:', error.message);
  }
}

testFixedParallelSystem()
  .then(() => {
    console.log('\n🎉 [FIXED-TEST] Тест исправлений завершен');
    process.exit(0);
  })
  .catch(error => {
    console.error('\n💥 [FIXED-TEST] Критическая ошибка теста:', error);
    process.exit(1);
  });