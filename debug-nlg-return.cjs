/**
 * 🛠️ ДИАГНОСТИКА ВОЗВРАЩАЕМОГО ТИПА от semanticPostProcess
 */

const NeuralProcessor = require('./server/semantic-memory/natural-language-generator.cjs');

async function debugNLGReturn() {
  console.log('🔍 [DEBUG] Тестируем возвращаемый тип от semanticPostProcess...');
  
  try {
    const nlgInstance = new NeuralProcessor();
    
    // Тестовые данные как от детокенизации
    const mockEnrichedResponse = {
      text: "биология изучает живые организмы",
      detokenizationMeta: {
        grammarConfidence: 0.85,
        semanticBlockCount: 3,
        reconstructionStrategy: 'semantic_guided'
      },
      semanticContext: {
        coherenceScore: 0.75,
        topicalRelevance: 0.80,
        blocks: [
          { type: 'science_technology', words: ['биология'], confidence: 0.9 },
          { type: 'action_process', words: ['изучает'], confidence: 0.8 },
          { type: 'entity_object', words: ['живые', 'организмы'], confidence: 0.7 }
        ]
      },
      grammarContext: {
        mainSubject: 'биология',
        mainVerb: 'изучает'
      },
      qualityFlags: {
        isComplete: true,
        isCoherent: true,
        hasSemanticStructure: true
      },
      contextTags: ['#intent:information_request', '#topic:science']
    };
    
    const userInput = "что такое биология";
    const thought = {
      understanding: { intent: 'information_request' },
      responseStrategy: 'knowledge_sharing'
    };
    
    console.log('📝 [DEBUG] Входные данные подготовлены...');
    console.log('🎯 [DEBUG] Вызываем semanticPostProcess...');
    
    const result = nlgInstance.semanticPostProcess(mockEnrichedResponse, userInput, thought);
    
    console.log('📊 [DEBUG] РЕЗУЛЬТАТ АНАЛИЗА:');
    console.log('   Тип результата:', typeof result);
    console.log('   Является строкой:', typeof result === 'string');
    console.log('   Длина (если строка):', typeof result === 'string' ? result.length : 'N/A');
    console.log('   Содержимое (первые 100 символов):', 
      typeof result === 'string' ? 
        result.substring(0, 100) : 
        JSON.stringify(result, null, 2).substring(0, 200)
    );
    
    if (typeof result === 'object') {
      console.log('   Ключи объекта:', Object.keys(result));
      console.log('   Значения объекта:', Object.values(result).map(v => typeof v));
    }
    
    console.log('✅ [DEBUG] Тест завершен успешно');
    
  } catch (error) {
    console.error('❌ [DEBUG] Ошибка в тесте:', error.message);
    console.error('❌ [DEBUG] Stack trace:', error.stack);
  }
}

// Запускаем диагностику
debugNLGReturn().then(() => {
  console.log('🏁 [DEBUG] Диагностика завершена');
  process.exit(0);
}).catch(err => {
  console.error('💥 [DEBUG] Критическая ошибка:', err);
  process.exit(1);
});