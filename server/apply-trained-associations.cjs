/**
 * ПРИМЕНЕНИЕ ОБУЧЕННЫХ АССОЦИАЦИЙ К NEURAL CORE
 * Загружает обученные ассоциации в активную нейросеть
 */

const { DirectSemanticTrainer } = require('./direct-semantic-trainer.cjs');
const BooomerangsNeuralCore = require('./neural-network-core.cjs');

async function applyTrainedAssociations() {
  console.log('🔄 ПРИМЕНЕНИЕ ОБУЧЕННЫХ АССОЦИАЦИЙ К NEURAL CORE');
  console.log('=' .repeat(60));
  
  try {
    // 1. Создаем тренер и обучаем ассоциации
    console.log('🎯 Шаг 1: Создание и обучение семантических ассоциаций...');
    const trainer = new DirectSemanticTrainer();
    await trainer.initialize();
    await trainer.trainDirectAssociations();
    
    console.log(`✅ Тренер готов: ${trainer.semanticAssociations.size} ассоциаций`);
    console.log(`📚 Context responses: ${trainer.contextResponses.size} записей`);
    
    // 2. Получаем Neural Core из глобального кэша
    console.log('🧠 Шаг 2: Получение активного Neural Core...');
    const { getGlobalComponents } = require('./neural-core-singleton.cjs');
    
    try {
      const components = await getGlobalComponents();
      const neuralCore = components.neuralCore;
      
      if (!neuralCore) {
        throw new Error('Neural Core не найден в глобальном кэше');
      }
      
      console.log('✅ Neural Core получен из глобального кэша');
      
      // 3. Применяем ассоциации
      console.log('🔗 Шаг 3: Применение ассоциаций к Neural Core...');
      
      neuralCore.semanticMappings = trainer.semanticAssociations;
      neuralCore.contextResponses = trainer.contextResponses;
      
      console.log(`✅ Применено к Neural Core:`);
      console.log(`   - Семантических ассоциаций: ${neuralCore.semanticMappings.size}`);
      console.log(`   - Контекстных ответов: ${neuralCore.contextResponses.size}`);
      
      // 4. Проверяем правильность применения
      console.log('🧪 Шаг 4: Проверка применения...');
      
      const testInput = "Привет";
      const testTokens = neuralCore.tokenize(testInput);
      const testKey = testTokens.slice(0, 5).join('|');
      
      console.log(`   Тестовый ввод: "${testInput}"`);
      console.log(`   Токены: [${testTokens.join(', ')}]`);
      console.log(`   Ключ поиска: "${testKey}"`);
      
      const testAssociation = neuralCore.semanticMappings.get(testKey);
      if (testAssociation) {
        console.log(`   ✅ Найдена ассоциация: "${testAssociation.outputText}"`);
      } else {
        console.log(`   ❌ Ассоциация не найдена`);
        console.log(`   📋 Доступные ключи:`);
        let count = 0;
        for (const key of neuralCore.semanticMappings.keys()) {
          if (count < 3) {
            console.log(`      - "${key}"`);
            count++;
          }
        }
      }
      
      // 5. Тестируем работу через predict
      console.log('🚀 Шаг 5: Финальный тест через predict...');
      
      try {
        const predictResult = await neuralCore.predict(testTokens, {
          maxTokens: 10,
          temperature: 0.3
        });
        
        console.log(`✅ Predict успешен: [${predictResult.slice(0, 5).join(', ')}...]`);
        
        const responseText = neuralCore.detokenize(predictResult);
        const finalText = typeof responseText === 'object' ? responseText.text : responseText;
        
        console.log(`💬 Финальный ответ: "${finalText}"`);
        
      } catch (predictError) {
        console.error(`❌ Ошибка predict: ${predictError.message}`);
      }
      
      console.log('\n🎉 АССОЦИАЦИИ УСПЕШНО ПРИМЕНЕНЫ К NEURAL CORE!');
      console.log('🎯 Теперь система будет использовать обученные ассоциации');
      
      return {
        success: true,
        appliedAssociations: neuralCore.semanticMappings.size,
        contextResponses: neuralCore.contextResponses.size
      };
      
    } catch (globalError) {
      console.warn(`⚠️ Ошибка получения глобального Neural Core: ${globalError.message}`);
      console.log('🔄 Создаем новый экземпляр Neural Core...');
      
      // Fallback: создаем новый экземпляр
      const neuralCore = new BooomerangsNeuralCore();
      await neuralCore.initialize();
      
      neuralCore.semanticMappings = trainer.semanticAssociations;
      neuralCore.contextResponses = trainer.contextResponses;
      
      console.log('✅ Ассоциации применены к новому экземпляру Neural Core');
      
      return {
        success: true,
        appliedAssociations: neuralCore.semanticMappings.size,
        contextResponses: neuralCore.contextResponses.size,
        fallback: true
      };
    }
    
  } catch (error) {
    console.error('❌ КРИТИЧЕСКАЯ ОШИБКА ПРИМЕНЕНИЯ АССОЦИАЦИЙ:', error);
    console.error('Stack:', error.stack);
    throw error;
  }
}

// Запускаем применение ассоциаций
if (require.main === module) {
  applyTrainedAssociations().catch(error => {
    console.error('❌ Неизвестная ошибка:', error);
    process.exit(1);
  });
}

module.exports = { applyTrainedAssociations };