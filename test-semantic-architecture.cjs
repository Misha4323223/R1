/**
 * Тест полной семантической архитектуры BOOOMERANGS AI
 * Проверяет соответствие реализации требуемой схеме
 */

async function testSemanticArchitecture() {
  console.log('🧠 ТЕСТИРОВАНИЕ СЕМАНТИЧЕСКОЙ АРХИТЕКТУРЫ');
  console.log('==========================================');
  
  try {
    // Импортируем conversation engine
    const { executeFullSemanticChain } = require('./server/conversation-engine.cjs');
    
    if (!executeFullSemanticChain) {
      console.log('❌ executeFullSemanticChain не найдена');
      return false;
    }
    
    console.log('✅ executeFullSemanticChain найдена');
    
    // Тестовый запрос
    const testInput = "Привет! Как дела?";
    const testContext = {
      sessionId: 'test-session',
      userId: 'test-user',
      useFullSemanticChain: true
    };
    
    console.log(`📝 Тестируем с запросом: "${testInput}"`);
    
    // Запускаем полную семантическую цепочку
    const startTime = Date.now();
    const result = await executeFullSemanticChain(testInput, testContext);
    const processingTime = Date.now() - startTime;
    
    console.log('\n🎯 РЕЗУЛЬТАТ ТЕСТИРОВАНИЯ:');
    console.log('===========================');
    console.log(`⏱️ Время обработки: ${processingTime}мс`);
    console.log(`📊 Ответ: ${result.reply.substring(0, 200)}...`);
    console.log(`🎯 Уверенность: ${result.confidence}`);
    console.log(`⭐ Качество: ${result.quality}`);
    console.log(`🔧 Использованные модули: ${result.metadata.modulesUsed.join(', ')}`);
    
    // Проверяем соответствие архитектуре
    const requiredModules = [
      'semantic-analyzer',
      'semantic-intuition', 
      'meta-semantic-engine',
      'semantic-project-manager',
      'neural-network-core',
      'semantic-post-processor',
      'natural-language-generator'
    ];
    
    console.log('\n🔍 ПРОВЕРКА АРХИТЕКТУРЫ:');
    console.log('========================');
    
    let allModulesPresent = true;
    requiredModules.forEach(module => {
      const present = result.metadata.modulesUsed.includes(module);
      console.log(`${present ? '✅' : '❌'} ${module}`);
      if (!present) allModulesPresent = false;
    });
    
    if (allModulesPresent) {
      console.log('\n🎉 АРХИТЕКТУРА ПОЛНОСТЬЮ СООТВЕТСТВУЕТ ТРЕБОВАНИЯМ!');
      console.log('Все 7 этапов семантической цепочки работают корректно.');
    } else {
      console.log('\n⚠️ АРХИТЕКТУРА ЧАСТИЧНО СООТВЕТСТВУЕТ');
      console.log('Некоторые модули отсутствуют или не активированы.');
    }
    
    return allModulesPresent;
    
  } catch (error) {
    console.log('❌ ОШИБКА ТЕСТИРОВАНИЯ:', error.message);
    console.log('Stack:', error.stack);
    return false;
  }
}

// Запускаем тест
testSemanticArchitecture()
  .then(success => {
    console.log(`\n🏁 ИТОГ: ${success ? 'УСПЕХ' : 'НЕУДАЧА'}`);
    process.exit(success ? 0 : 1);
  })
  .catch(error => {
    console.error('💥 КРИТИЧЕСКАЯ ОШИБКА:', error);
    process.exit(1);
  });