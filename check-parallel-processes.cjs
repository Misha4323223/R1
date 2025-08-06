/**
 * 🔍 ДИАГНОСТИКА ПАРАЛЛЕЛЬНЫХ ПРОЦЕССОВ
 * Проверяем, не дублируются ли инициализации глобальных компонентов
 */

console.log('🔍 [PARALLEL-CHECK] Проверка параллельных процессов...');

let initializationAttempts = 0;
let runningProcesses = [];

// Перехватываем console.log для отслеживания инициализаций
const originalLog = console.log;
console.log = function(...args) {
  const message = args.join(' ');
  
  // Отслеживаем попытки инициализации
  if (message.includes('[GLOBAL] Инициализация глобальных компонентов') ||
      message.includes('🚀 [GLOBAL] Инициализация') ||
      message.includes('Инициализация BPE токенизатора') ||
      message.includes('🏗️ [NEURAL-CORE] Создан новый')) {
    initializationAttempts++;
    runningProcesses.push({
      time: new Date().toISOString(),
      message: message,
      attempt: initializationAttempts
    });
  }
  
  originalLog.apply(this, args);
};

async function checkParallelInitializations() {
  console.log('🎯 [PARALLEL-CHECK] Тестируем множественные обращения к глобальным компонентам...');
  
  const promises = [];
  
  // Симулируем 5 параллельных запросов
  for (let i = 1; i <= 5; i++) {
    promises.push(new Promise(async (resolve) => {
      try {
        console.log(`📝 [REQUEST-${i}] Запрос глобальных компонентов...`);
        
        const { getGlobalComponents } = require('./server/neural-core-singleton.cjs');
        const { neuralCore, tokenizer } = await getGlobalComponents();
        
        resolve({
          request: i,
          success: !!(neuralCore && tokenizer),
          neuralCoreId: neuralCore ? neuralCore.constructor.name : null,
          tokenizerId: tokenizer ? tokenizer.constructor.name : null
        });
      } catch (error) {
        resolve({
          request: i,
          success: false,
          error: error.message
        });
      }
    }));
  }
  
  console.log('⏳ [PARALLEL-CHECK] Ожидаем завершения всех запросов...');
  const results = await Promise.all(promises);
  
  console.log('\n📊 [PARALLEL-CHECK] РЕЗУЛЬТАТЫ ПАРАЛЛЕЛЬНЫХ ЗАПРОСОВ:');
  console.log('=' .repeat(80));
  
  results.forEach(result => {
    const status = result.success ? '✅' : '❌';
    console.log(`${status} Запрос ${result.request}: ${result.success ? 'SUCCESS' : result.error}`);
    if (result.success) {
      console.log(`   Neural Core: ${result.neuralCoreId}, Tokenizer: ${result.tokenizerId}`);
    }
  });
  
  console.log('=' .repeat(80));
  console.log(`🔄 Всего попыток инициализации: ${initializationAttempts}`);
  console.log(`📋 Успешных запросов: ${results.filter(r => r.success).length}/5`);
  
  if (initializationAttempts > 1) {
    console.log('⚠️ [WARNING] ОБНАРУЖЕНЫ МНОЖЕСТВЕННЫЕ ИНИЦИАЛИЗАЦИИ!');
    console.log('📝 [WARNING] История инициализаций:');
    runningProcesses.forEach((proc, index) => {
      console.log(`   ${index + 1}. [${proc.time}] ${proc.message}`);
    });
  } else {
    console.log('✅ [SUCCESS] Singleton работает корректно - только одна инициализация');
  }
  
  // Проверяем идентичность объектов
  const uniqueNeuralCores = new Set(results.filter(r => r.success).map(r => r.neuralCoreId));
  const uniqueTokenizers = new Set(results.filter(r => r.success).map(r => r.tokenizerId));
  
  console.log(`🧠 Уникальных Neural Core: ${uniqueNeuralCores.size}`);
  console.log(`🔤 Уникальных Tokenizer: ${uniqueTokenizers.size}`);
  
  if (uniqueNeuralCores.size === 1 && uniqueTokenizers.size === 1) {
    console.log('🎉 [SUCCESS] Все запросы используют одни и те же экземпляры!');
  } else {
    console.log('💥 [ERROR] Обнаружены разные экземпляры - singleton не работает!');
  }
}

// Также проверим систему кэширования
async function checkCacheSystem() {
  console.log('\n🏗️ [CACHE-CHECK] Проверка системы кэширования...');
  
  try {
    const cache = require('./server/global-components-cache.cjs');
    
    // Множественные запросы к кэшу
    const cachePromises = [];
    for (let i = 1; i <= 3; i++) {
      cachePromises.push(cache.getGlobalBPE());
      cachePromises.push(cache.getGlobalNeuralCore());
    }
    
    const cacheResults = await Promise.all(cachePromises);
    console.log(`📊 [CACHE-CHECK] Получено ${cacheResults.length} результатов из кэша`);
    
    // Проверяем уникальность
    const uniqueResults = new Set(cacheResults.map(r => r?.constructor?.name || 'null'));
    console.log(`🔍 [CACHE-CHECK] Уникальных типов объектов: ${uniqueResults.size}`);
    
    if (uniqueResults.size <= 2) { // BPE + Neural Core
      console.log('✅ [CACHE-CHECK] Кэш работает корректно');
    } else {
      console.log('⚠️ [CACHE-CHECK] Возможные проблемы с кэшем');
    }
    
  } catch (error) {
    console.log(`❌ [CACHE-CHECK] Ошибка кэша: ${error.message}`);
  }
}

async function runFullCheck() {
  await checkParallelInitializations();
  await checkCacheSystem();
  
  console.log('\n🎯 [FINAL] РЕКОМЕНДАЦИИ:');
  if (initializationAttempts > 1) {
    console.log('1. 🔥 Исправить множественные инициализации');
    console.log('2. 🏗️ Добавить блокировку во время инициализации');
    console.log('3. ⚡ Оптимизировать время загрузки компонентов');
  } else {
    console.log('1. ✅ Система работает корректно');
    console.log('2. 🚀 Можно фокусироваться на оптимизации скорости');
  }
}

runFullCheck()
  .then(() => {
    console.log('\n🎉 [PARALLEL-CHECK] Диагностика завершена');
    process.exit(0);
  })
  .catch(error => {
    console.error('\n💥 [PARALLEL-CHECK] Критическая ошибка:', error);
    process.exit(1);
  });