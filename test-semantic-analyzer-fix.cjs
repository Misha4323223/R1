/**
 * ТЕСТ: Проверка исправлений SemanticAnalyzer
 * Проверяем что теперь возвращаются правильные поля intent и category
 */

const { SemanticAnalyzer } = require('./server/semantic-memory/semantic-analyzer.cjs');

async function testSemanticAnalyzerFix() {
  console.log('🧪 ТЕСТ: Проверка исправлений SemanticAnalyzer');
  console.log('======================================');
  
  try {
    // Создаем экземпляр
    const analyzer = new SemanticAnalyzer();
    console.log('✅ SemanticAnalyzer создан успешно');
    
    // Тестируем на том же запросе что был в логах
    const testQuery = "здравствуй";
    console.log(`\n📝 Тестируем запрос: "${testQuery}"`);
    
    const result = await analyzer.analyzeSemantics(testQuery, {
      includeContext: true,
      includeEmotions: true,
      includeSuggestions: true
    });
    
    console.log('\n🔍 РЕЗУЛЬТАТ АНАЛИЗА:');
    console.log('====================');
    console.log('🎯 intent:', result.intent);
    console.log('📂 category:', result.category);
    console.log('💭 emotion:', result.emotion);
    console.log('🔮 dominant_emotion:', result.dominant_emotion);
    console.log('📊 confidence:', result.confidence);
    console.log('🎪 cluster:', result.cluster);
    console.log('📋 entities:', result.entities);
    
    console.log('\n🧪 ПРОВЕРКА ИСПРАВЛЕНИЙ:');
    console.log('=========================');
    
    // Проверяем что поля больше не undefined
    if (result.intent !== undefined) {
      console.log('✅ intent больше НЕ undefined:', result.intent);
    } else {
      console.log('❌ intent всё ещё undefined!');
    }
    
    if (result.category !== undefined) {
      console.log('✅ category больше НЕ undefined:', result.category);
    } else {
      console.log('❌ category всё ещё undefined!');
    }
    
    if (result.emotion !== undefined) {
      console.log('✅ emotion определена:', result.emotion);
    } else {
      console.log('❌ emotion не определена');
    }
    
    // Проверяем семантический кластер
    console.log('\n🔬 СЕМАНТИЧЕСКИЙ КЛАСТЕР:');
    if (result.semantic_cluster) {
      console.log('✅ semantic_cluster найден:', result.semantic_cluster.name);
      console.log('   Уверенность:', result.semantic_cluster.confidence + '%');
    } else {
      console.log('❌ semantic_cluster не найден');
    }
    
    console.log('\n🎯 ВЫВОД:');
    if (result.intent !== undefined && result.category !== undefined) {
      console.log('✅ ИСПРАВЛЕНИЯ РАБОТАЮТ! Поля intent и category теперь заполнены');
      console.log('✅ Семантическая цепочка должна работать корректно');
    } else {
      console.log('❌ Исправления НЕ РАБОТАЮТ! Поля всё ещё undefined');
    }
    
  } catch (error) {
    console.error('❌ ОШИБКА в тесте:', error.message);
    console.error('Stack:', error.stack);
  }
}

// Запускаем тест
testSemanticAnalyzerFix().then(() => {
  console.log('\n🏁 Тест завершен');
}).catch(error => {
  console.error('💥 Критическая ошибка теста:', error);
});