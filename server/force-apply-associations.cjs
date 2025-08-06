/**
 * ПРИНУДИТЕЛЬНОЕ ПРИМЕНЕНИЕ ОБУЧЕННЫХ АССОЦИАЦИЙ
 * Сразу применяет ассоциации к запущенному серверу
 */

const { DirectSemanticTrainer } = require('./direct-semantic-trainer.cjs');

async function forceApplyAssociations() {
  console.log('🔥 ПРИНУДИТЕЛЬНОЕ ПРИМЕНЕНИЕ АССОЦИАЦИЙ К ЗАПУЩЕННОМУ СЕРВЕРУ');
  console.log('=' .repeat(70));
  
  try {
    // 1. Создаем тренер с ассоциациями
    console.log('🎯 Создание обученных ассоциаций...');
    const trainer = new DirectSemanticTrainer();
    await trainer.initialize();
    
    // Создаем ассоциации БЕЗ полной инициализации Neural Core
    const corpus = trainer.createQualityTrainingData();
    
    // Создаем ассоциации вручную
    for (const pair of corpus) {
      try {
        const inputTokens = trainer.neuralCore.tokenize(pair.input);
        const outputTokens = trainer.neuralCore.tokenize(pair.output);
        
        if (inputTokens.length > 0 && outputTokens.length > 0) {
          const inputKey = inputTokens.slice(0, 5).join('|');
          
          trainer.semanticAssociations.set(inputKey, {
            inputText: pair.input,
            outputText: pair.output,
            inputTokens: inputTokens,
            outputTokens: outputTokens,
            intent: pair.intent,
            category: pair.category,
            confidence: 1.0,
            useCount: 0,
            lastUsed: Date.now()
          });
          
          const textKey = pair.input.toLowerCase().trim();
          trainer.contextResponses.set(textKey, {
            response: pair.output,
            tokens: outputTokens,
            category: pair.category,
            confidence: 1.0
          });
        }
      } catch (error) {
        console.warn(`⚠️ Ошибка создания ассоциации для "${pair.input}": ${error.message}`);
      }
    }
    
    console.log(`✅ Создано ${trainer.semanticAssociations.size} ассоциаций`);
    console.log(`📚 Создано ${trainer.contextResponses.size} контекстных ответов`);
    
    // 2. Получаем глобальный Neural Core
    console.log('🧠 Получение глобального Neural Core...');
    const { getGlobalComponents } = require('./neural-core-singleton.cjs');
    const components = await getGlobalComponents();
    
    if (!components.neuralCore) {
      throw new Error('Глобальный Neural Core не найден');
    }
    
    console.log('✅ Глобальный Neural Core получен');
    
    // 3. ПРИНУДИТЕЛЬНО применяем ассоциации
    console.log('🔗 ПРИНУДИТЕЛЬНОЕ применение ассоциаций...');
    
    components.neuralCore.semanticMappings = trainer.semanticAssociations;
    components.neuralCore.contextResponses = trainer.contextResponses;
    
    console.log(`✅ ПРИНУДИТЕЛЬНО применено:`);
    console.log(`   - Семантических ассоциаций: ${components.neuralCore.semanticMappings.size}`);
    console.log(`   - Контекстных ответов: ${components.neuralCore.contextResponses.size}`);
    
    // 4. Проверяем конкретную ассоциацию
    console.log('🧪 Проверка конкретной ассоциации...');
    
    const testInput = "Привет";
    const testTokens = components.neuralCore.tokenize(testInput);
    const testKey = testTokens.slice(0, 5).join('|');
    
    console.log(`   Тест: "${testInput}" → токены: [${testTokens.join(', ')}] → ключ: "${testKey}"`);
    
    const testAssociation = components.neuralCore.semanticMappings.get(testKey);
    if (testAssociation) {
      console.log(`   ✅ НАЙДЕНА ассоциация: "${testAssociation.outputText}"`);
      console.log(`   🎯 Категория: ${testAssociation.category}, Intent: ${testAssociation.intent}`);
    } else {
      console.log(`   ❌ Ассоциация НЕ найдена`);
    }
    
    // 5. Тестируем через predict
    console.log('🚀 Финальный тест через predict...');
    
    try {
      const predictResult = await components.neuralCore.predict(testTokens, {
        maxTokens: 8,
        temperature: 0.3
      });
      
      console.log(`✅ Predict результат: [${predictResult.slice(0, 5).join(', ')}...]`);
      
      const responseText = components.neuralCore.detokenize(predictResult);
      const finalText = typeof responseText === 'object' ? responseText.text : responseText;
      
      console.log(`💬 Финальный ответ: "${finalText}"`);
      
      // Проверяем, используется ли обученная ассоциация
      const expectedResponse = "Привет! Рад общению!";
      if (finalText.toLowerCase().includes("привет") && finalText.toLowerCase().includes("рад")) {
        console.log('🎉 УСПЕХ! Система использует обученную ассоциацию');
      } else {
        console.log('❌ ПРОВАЛ! Система НЕ использует обученную ассоциацию');
        console.log(`   Ожидалось что-то как: "${expectedResponse}"`);
        console.log(`   Получили: "${finalText}"`);
      }
      
    } catch (predictError) {
      console.error(`❌ Ошибка predict: ${predictError.message}`);
    }
    
    console.log('\n🎯 ПРИНУДИТЕЛЬНОЕ ПРИМЕНЕНИЕ ЗАВЕРШЕНО!');
    console.log('💡 Теперь сервер должен использовать обученные ассоциации');
    
    return {
      success: true,
      associations: components.neuralCore.semanticMappings.size,
      contextResponses: components.neuralCore.contextResponses.size
    };
    
  } catch (error) {
    console.error('❌ КРИТИЧЕСКАЯ ОШИБКА ПРИНУДИТЕЛЬНОГО ПРИМЕНЕНИЯ:', error);
    console.error('Stack:', error.stack);
    throw error;
  }
}

// Запускаем принудительное применение
if (require.main === module) {
  forceApplyAssociations().catch(error => {
    console.error('❌ Неизвестная ошибка:', error);
    process.exit(1);
  });
}

module.exports = { forceApplyAssociations };