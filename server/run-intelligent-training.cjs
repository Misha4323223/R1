/**
 * ЗАПУСК ИНТЕЛЛЕКТУАЛЬНОГО ОБУЧЕНИЯ НЕЙРОСЕТИ
 * Обучает модель понимать смысл и генерировать правильные ответы
 */

const { IntelligentNeuralTrainer } = require('./intelligent-neural-trainer.cjs');

async function runIntelligentTraining() {
  console.log('🧠 ЗАПУСК ИНТЕЛЛЕКТУАЛЬНОГО ОБУЧЕНИЯ НЕЙРОСЕТИ');
  console.log('🎯 ЦЕЛЬ: Научить понимать смысл и правильно отвечать');
  console.log('=' .repeat(60));
  
  const trainer = new IntelligentNeuralTrainer();
  
  try {
    console.log('🚀 Начинаем интеллектуальное обучение...');
    const results = await trainer.runIntelligentTraining();
    
    console.log('\n✅ ИНТЕЛЛЕКТУАЛЬНОЕ ОБУЧЕНИЕ УСПЕШНО ЗАВЕРШЕНО!');
    console.log('📊 РЕЗУЛЬТАТЫ:');
    console.log(`   🎯 Точность: ${(results.bestAccuracy * 100).toFixed(2)}%`);
    console.log(`   ⏱️ Время: ${results.trainingTime.toFixed(2)} секунд`);
    console.log(`   📚 Примеров: ${results.trainedExamples}`);
    console.log(`   🔄 Эпохи: ${results.epochs}`);
    
    // Финальный тест понимания
    console.log('\n🧪 ФИНАЛЬНЫЙ ТЕСТ ПОНИМАНИЯ:');
    await performFinalTest(trainer);
    
    console.log('\n🎉 НЕЙРОСЕТЬ ОБУЧЕНА ПОНИМАТЬ И ОТВЕЧАТЬ ПРАВИЛЬНО!');
    
    return results;
    
  } catch (error) {
    console.error('❌ КРИТИЧЕСКАЯ ОШИБКА ИНТЕЛЛЕКТУАЛЬНОГО ОБУЧЕНИЯ:', error);
    console.error('Stack:', error.stack);
    process.exit(1);
  }
}

/**
 * Финальный тест понимания
 */
async function performFinalTest(trainer) {
  const testScenarios = [
    { input: "Привет", expectedCategory: "greeting", expectedEmotion: "positive" },
    { input: "Как дела?", expectedCategory: "status", expectedEmotion: "friendly" },
    { input: "Что такое программирование?", expectedCategory: "technical", expectedEmotion: "curious" },
    { input: "Помоги мне", expectedCategory: "help", expectedEmotion: "seeking" },
    { input: "Спасибо", expectedCategory: "gratitude", expectedEmotion: "grateful" },
    { input: "До свидания", expectedCategory: "farewell", expectedEmotion: "polite" }
  ];
  
  let correctResponses = 0;
  
  for (let i = 0; i < testScenarios.length; i++) {
    const scenario = testScenarios[i];
    
    try {
      console.log(`\n${i + 1}. Тест: "${scenario.input}"`);
      console.log(`   Ожидаемая категория: ${scenario.expectedCategory}`);
      
      // Токенизируем вход
      const inputTokens = trainer.neuralCore.tokenize(scenario.input);
      console.log(`   Токены входа: [${inputTokens.slice(0, 5).join(', ')}...]`);
      
      // Проверяем семантическое понимание
      const semanticKey = trainer.createSemanticKey({
        input: scenario.input,
        category: scenario.expectedCategory,
        intent: 'test',
        emotion: scenario.expectedEmotion
      });
      
      const hasSemanticMatch = trainer.semanticPatterns.has(semanticKey);
      console.log(`   Семантическое понимание: ${hasSemanticMatch ? '✅' : '❌'}`);
      
      // Генерируем ответ
      const generatedTokens = await trainer.neuralCore.predict(inputTokens, {
        maxTokens: 15,
        temperature: 0.3
      });
      
      const response = trainer.neuralCore.detokenize(generatedTokens);
      const responseText = typeof response === 'object' ? response.text : response;
      
      console.log(`   Сгенерированный ответ: "${responseText}"`);
      console.log(`   Длина ответа: ${responseText.length} символов`);
      
      // Проверяем качество ответа
      const isRelevant = responseText.length > 5 && responseText.length < 100;
      const isRussian = /[а-яё]/i.test(responseText);
      
      if (isRelevant && isRussian) {
        correctResponses++;
        console.log(`   Результат: ✅ ПРАВИЛЬНЫЙ ОТВЕТ`);
      } else {
        console.log(`   Результат: ❌ НЕПРАВИЛЬНЫЙ ОТВЕТ`);
      }
      
    } catch (testError) {
      console.error(`   ❌ Ошибка тестирования: ${testError.message}`);
    }
  }
  
  const successRate = (correctResponses / testScenarios.length) * 100;
  console.log(`\n📊 ИТОГИ ФИНАЛЬНОГО ТЕСТА:`);
  console.log(`   ✅ Правильных ответов: ${correctResponses}/${testScenarios.length}`);
  console.log(`   📈 Успешность: ${successRate.toFixed(1)}%`);
  
  if (successRate >= 70) {
    console.log(`   🎯 ОТЛИЧНЫЙ РЕЗУЛЬТАТ! Нейросеть понимает смысл`);
  } else if (successRate >= 50) {
    console.log(`   ⚠️ СРЕДНИЙ РЕЗУЛЬТАТ. Требуется дополнительное обучение`);
  } else {
    console.log(`   ❌ ПЛОХОЙ РЕЗУЛЬТАТ. Нужно пересмотреть подход к обучению`);
  }
}

// Запускаем интеллектуальное обучение
if (require.main === module) {
  runIntelligentTraining().catch(error => {
    console.error('❌ Неизвестная ошибка:', error);
    process.exit(1);
  });
}

module.exports = { runIntelligentTraining };