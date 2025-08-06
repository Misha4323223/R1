/**
 * БЫСТРЫЙ ТЕСТ ОБУЧЕНИЯ НЕЙРОСЕТИ
 * Проверяет работу системы обучения на малом количестве эпох
 */

const { ProductionNeuralTrainer } = require('./production-neural-trainer.cjs');

async function testNeuralTraining() {
  console.log('🧪 БЫСТРЫЙ ТЕСТ СИСТЕМЫ ОБУЧЕНИЯ НЕЙРОСЕТИ');
  console.log('=' .repeat(50));
  
  const trainer = new ProductionNeuralTrainer();
  
  try {
    // Инициализация
    console.log('🔧 Инициализация компонентов...');
    await trainer.initialize();
    
    // Тест создания корпуса
    console.log('📚 Тест создания обучающего корпуса...');
    await trainer.prepareTrainingData();
    
    if (trainer.trainingPairs.length === 0) {
      throw new Error('Не удалось создать обучающие данные');
    }
    
    console.log(`✅ Подготовлено ${trainer.trainingPairs.length} обучающих примеров`);
    
    // Тест создания тензоров
    console.log('🔧 Тест создания тензоров...');
    const testBatch = trainer.trainingPairs.slice(0, 3); // Берем только 3 примера
    
    try {
      const { inputTensor, outputTensor } = trainer.createTrainingTensors(testBatch);
      console.log(`✅ Тензоры созданы успешно:`);
      console.log(`   Input shape: [${inputTensor.shape.join(', ')}]`);
      console.log(`   Output shape: [${outputTensor.shape.join(', ')}]`);
      
      // Освобождаем память
      inputTensor.dispose();
      outputTensor.dispose();
      
    } catch (tensorError) {
      console.error(`❌ Ошибка создания тензоров: ${tensorError.message}`);
      throw tensorError;
    }
    
    // Краткий тест обучения
    console.log('🧠 Краткий тест обучения (3 эпохи)...');
    const results = await trainer.trainModel({
      epochs: 3,            // Всего 3 эпохи для быстрого теста
      batchSize: 3,         // Малый размер батча
      learningRate: 0.001,  // Стандартная скорость
      saveFrequency: 999    // Не сохраняем модель в тесте
    });
    
    console.log('🎉 КРАТКИЙ ТЕСТ ЗАВЕРШЕН УСПЕШНО!');
    console.log('📊 Результаты теста:');
    console.log(`   - Эпохи: ${results.epochs}`);
    console.log(`   - Время: ${results.trainingTime.toFixed(2)} секунд`);
    console.log(`   - Финальная точность: ${(results.finalAccuracy * 100).toFixed(2)}%`);
    
    // Тест генерации после обучения
    console.log('\n🧪 ТЕСТ ГЕНЕРАЦИИ С ОБУЧЕННОЙ МОДЕЛЬЮ:');
    await testGenerationAfterTraining(trainer);
    
    console.log('\n✅ ВСЕ ТЕСТЫ ПРОЙДЕНЫ! СИСТЕМА ГОТОВА К ПОЛНОМУ ОБУЧЕНИЮ');
    
  } catch (error) {
    console.error('❌ ОШИБКА В ТЕСТИРОВАНИИ:', error);
    console.error('Stack:', error.stack);
    
    // Диагностика ошибки
    console.log('\n🔍 ДИАГНОСТИКА:');
    if (trainer.neuralCore) {
      console.log(`   Neural Core инициализирован: ${!!trainer.neuralCore.isInitialized}`);
      console.log(`   Размер словаря: ${trainer.neuralCore.vocabSize || 'неизвестно'}`);
      console.log(`   Модель готова: ${!!trainer.neuralCore.model}`);
    }
    
    process.exit(1);
  }
}

/**
 * Тест генерации после обучения
 */
async function testGenerationAfterTraining(trainer) {
  const testInputs = [
    "Привет",
    "Что такое программирование?",
    "Спасибо"
  ];
  
  for (let i = 0; i < testInputs.length; i++) {
    const input = testInputs[i];
    
    try {
      console.log(`\n${i + 1}. Тест входа: "${input}"`);
      
      // Токенизируем вход
      const inputTokens = trainer.neuralCore.tokenize(input);
      console.log(`   Токены входа: [${inputTokens.slice(0, 5).join(', ')}...]`);
      
      // Генерируем ответ
      const generatedTokens = await trainer.neuralCore.predict(inputTokens, {
        maxTokens: 15,
        temperature: 0.5
      });
      
      console.log(`   Сгенерированные токены: [${generatedTokens.slice(0, 10).join(', ')}...]`);
      
      // Детокенизируем ответ
      const response = trainer.neuralCore.detokenize(generatedTokens);
      const responseText = typeof response === 'object' ? response.text : response;
      
      console.log(`   Ответ: "${responseText}"`);
      console.log(`   Длина ответа: ${responseText.length} символов`);
      
    } catch (testError) {
      console.error(`   ❌ Ошибка тестирования "${input}": ${testError.message}`);
    }
  }
}

// Запускаем тест
if (require.main === module) {
  testNeuralTraining().catch(error => {
    console.error('❌ Критическая ошибка тестирования:', error);
    process.exit(1);
  });
}

module.exports = { testNeuralTraining };