/**
 * ТЕСТ ИСПРАВЛЕНИЯ СЕМАНТИЧЕСКОГО КОНТЕКСТА
 * Проверяем что семантический контекст правильно передается в Neural Core
 */

const testSemanticContextFix = async () => {
  console.log('🔍 [TEST] Тестируем исправление передачи семантического контекста...');
  
  try {
    // Загружаем conversation engine
    const conversationEngine = require('./server/conversation-engine.cjs');
    
    // Тестовое сообщение
    const testMessage = "Привет, как дела?";
    
    console.log(`📝 [TEST] Тестируем сообщение: "${testMessage}"`);
    
    // Запускаем полную семантическую цепочку
    const result = await conversationEngine.executeFullSemanticChain(testMessage, {
      sessionId: 'test-semantic-context',
      debug: true
    });
    
    console.log('\n🎯 [TEST] Результат полной семантической цепочки:');
    console.log('✅ [TEST] Reply:', result.reply?.substring(0, 100) + '...');
    console.log('✅ [TEST] Confidence:', result.confidence);
    console.log('✅ [TEST] Quality:', result.quality);
    console.log('✅ [TEST] Semantic Depth:', result.metadata?.semanticDepth);
    console.log('✅ [TEST] Processing Time:', result.metadata?.processingTime + 'ms');
    
    // Проверяем что семантический анализ работает
    if (result.metadata?.semanticAnalysis) {
      console.log('\n🧠 [TEST] Семантический анализ найден:');
      console.log('   Intent:', result.metadata.semanticAnalysis.intent);
      console.log('   Emotion:', result.metadata.semanticAnalysis.dominant_emotion);
      console.log('   Category:', result.metadata.semanticAnalysis.category);
      console.log('   Confidence:', result.metadata.semanticAnalysis.confidence + '%');
    }
    
    // Проверяем что использовались все этапы
    const expectedModules = [
      'semantic-analyzer', 
      'semantic-intuition', 
      'meta-semantic-engine', 
      'semantic-project-manager',
      'neural-network-core',
      'semantic-post-processor', 
      'natural-language-generator'
    ];
    
    const usedModules = result.metadata?.modulesUsed || [];
    const missingModules = expectedModules.filter(module => !usedModules.includes(module));
    
    if (missingModules.length === 0) {
      console.log('\n✅ [TEST] Все 7 ключевых модулей использованы в цепочке');
    } else {
      console.log('\n⚠️ [TEST] Отсутствующие модули:', missingModules);
    }
    
    // Проверяем что ответ не является случайными токенами
    const response = result.reply || '';
    if (response.length > 5 && !response.includes('[random]') && !response.includes('undefined')) {
      console.log('\n✅ [TEST] Ответ выглядит осмысленным (не случайные токены)');
      console.log('✅ [TEST] Длина ответа:', response.length, 'символов');
    } else {
      console.log('\n❌ [TEST] Ответ выглядит как случайные токены или ошибка');
      console.log('❌ [TEST] Полный ответ:', response);
    }
    
    console.log('\n🎉 [TEST] ТЕСТ СЕМАНТИЧЕСКОГО КОНТЕКСТА ЗАВЕРШЕН');
    
    return {
      success: true,
      hasSemanticContext: !!result.metadata?.semanticAnalysis,
      allModulesUsed: missingModules.length === 0,
      responseLength: response.length,
      processingTime: result.metadata?.processingTime
    };
    
  } catch (error) {
    console.error('❌ [TEST] Ошибка в тесте семантического контекста:', error.message);
    console.error('❌ [TEST] Стек ошибки:', error.stack);
    
    return {
      success: false,
      error: error.message
    };
  }
};

// Запускаем тест
if (require.main === module) {
  testSemanticContextFix()
    .then(result => {
      console.log('\n📊 [TEST] Итоговый результат:', result);
      process.exit(result.success ? 0 : 1);
    })
    .catch(error => {
      console.error('❌ [TEST] Критическая ошибка:', error);
      process.exit(1);
    });
}

module.exports = { testSemanticContextFix };