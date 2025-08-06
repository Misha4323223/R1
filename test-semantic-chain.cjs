/**
 * Тест полной семантической цепочки BOOOMERANGS AI
 */

const { executeFullSemanticChain } = require('./server/conversation-engine.cjs');

async function testSemanticChain() {
  console.log('🧪 ТЕСТИРОВАНИЕ ПОЛНОЙ СЕМАНТИЧЕСКОЙ ЦЕПОЧКИ');
  console.log('='.repeat(50));
  
  // Тестовый запрос
  const testInput = "Создай логотип для компании по производству экологически чистых продуктов";
  
  // Контекст с активацией полной цепочки
  const testContext = {
    useFullSemanticChain: true,
    userId: 'test-user',
    sessionId: 'test-session'
  };
  
  try {
    console.log(`📝 Входной запрос: "${testInput}"`);
    console.log(`🔧 Контекст: полная семантическая цепочка АКТИВНА`);
    console.log('-'.repeat(50));
    
    const startTime = Date.now();
    
    // Запускаем полную семантическую цепочку
    const result = await executeFullSemanticChain(testInput, testContext);
    
    const processingTime = Date.now() - startTime;
    
    console.log('\n' + '='.repeat(50));
    console.log('🎯 РЕЗУЛЬТАТ ПОЛНОЙ СЕМАНТИЧЕСКОЙ ЦЕПОЧКИ:');
    console.log('='.repeat(50));
    console.log(`💬 Ответ: ${result.reply}`);
    console.log(`🎯 Уверенность: ${result.confidence}`);
    console.log(`⭐ Качество: ${result.quality}/10`);
    console.log(`⏱️ Время обработки: ${processingTime}мс`);
    console.log(`🔧 Использованные модули: ${result.metadata.modulesUsed.join(', ')}`);
    console.log(`📊 Семантическая глубина: ${result.metadata.semanticDepth}/8 этапов`);
    console.log(`🔗 Версия цепочки: ${result.metadata.chainVersion}`);
    
    if (result.metadata.semanticAnalysis) {
      console.log('\n📊 ДЕТАЛИ СЕМАНТИЧЕСКОГО АНАЛИЗА:');
      console.log(`Intent: ${result.metadata.semanticAnalysis.intent}`);
      console.log(`Категория: ${result.metadata.semanticAnalysis.category}`);
      console.log(`Confidence: ${result.metadata.semanticAnalysis.confidence}`);
    }
    
    console.log('\n✅ ТЕСТ УСПЕШНО ЗАВЕРШЕН');
    
  } catch (error) {
    console.error('\n❌ ОШИБКА ТЕСТИРОВАНИЯ:');
    console.error(error.message);
    console.error(error.stack);
  }
}

// Запускаем тест
testSemanticChain();