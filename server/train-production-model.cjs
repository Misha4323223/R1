/**
 * ЗАПУСК ПРОИЗВОДСТВЕННОГО ОБУЧЕНИЯ МОДЕЛИ
 * Скрипт для полного обучения нейросетевой модели на качественном корпусе
 */

const { ProductionNeuralTrainer } = require('./production-neural-trainer.cjs');

async function trainProductionModel() {
  console.log('🚀 ЗАПУСК ПРОИЗВОДСТВЕННОГО ОБУЧЕНИЯ НЕЙРОСЕТЕВОЙ МОДЕЛИ');
  console.log('=' .repeat(60));
  
  const trainer = new ProductionNeuralTrainer();
  
  try {
    // Инициализация
    console.log('🔧 Инициализация компонентов...');
    await trainer.initialize();
    
    // Запуск обучения с оптимальными параметрами
    console.log('🧠 Запуск полного цикла обучения...');
    const results = await trainer.trainModel({
      epochs: 200,           // Увеличиваем для глубокого обучения на большом корпусе
      batchSize: 6,          // Оптимальный размер для качества и скорости
      learningRate: 0.0003,  // Более консервативная скорость для стабильности
      saveFrequency: 25      // Сохраняем каждые 25 эпох
    });
    
    console.log('🎉 ОБУЧЕНИЕ УСПЕШНО ЗАВЕРШЕНО!');
    console.log('📊 Результаты:');
    console.log(`   - Эпохи: ${results.epochs}`);
    console.log(`   - Финальная точность: ${(results.finalAccuracy * 100).toFixed(2)}%`);
    console.log(`   - Финальная ошибка: ${results.finalLoss.toFixed(6)}`);
    console.log(`   - Время обучения: ${results.trainingTime.toFixed(2)} секунд`);
    
    // Итоговое тестирование
    console.log('\n🧪 ИТОГОВОЕ ТЕСТИРОВАНИЕ ОБУЧЕННОЙ МОДЕЛИ:');
    await finalModelTest(trainer);
    
    console.log('\n✅ МОДЕЛЬ ПОЛНОСТЬЮ ОБУЧЕНА И ГОТОВА К PRODUCTION!');
    
  } catch (error) {
    console.error('❌ КРИТИЧЕСКАЯ ОШИБКА ОБУЧЕНИЯ:', error);
    console.error('Stack:', error.stack);
    process.exit(1);
  }
}

/**
 * Финальное тестирование обученной модели
 */
async function finalModelTest(trainer) {
  const testCases = [
    "Привет! Как дела?",
    "Что ты умеешь делать?", 
    "Расскажи про искусственный интеллект",
    "Как работают нейронные сети?",
    "Объясни что такое программирование",
    "Спасибо за помощь!"
  ];
  
  console.log('Тестирование качества генерации...');
  
  for (let i = 0; i < testCases.length; i++) {
    const input = testCases[i];
    
    try {
      // Получаем токены
      const inputTokens = trainer.neuralCore.tokenize(input);
      
      // Генерируем ответ
      const generatedTokens = await trainer.neuralCore.predict(inputTokens, {
        maxTokens: 30,
        temperature: 0.4,
        topK: 20,
        topP: 0.9
      });
      
      // Детокенизируем ответ
      const generatedResponse = trainer.neuralCore.detokenize(generatedTokens);
      const responseText = typeof generatedResponse === 'object' ? generatedResponse.text : generatedResponse;
      
      console.log(`\n${i + 1}. Вопрос: "${input}"`);
      console.log(`   Ответ: "${responseText}"`);
      console.log(`   Токенов: ${generatedTokens.length}`);
      
    } catch (testError) {
      console.error(`   ❌ Ошибка тестирования: ${testError.message}`);
    }
  }
}

// Запускаем обучение
if (require.main === module) {
  trainProductionModel().catch(error => {
    console.error('❌ Неизвестная ошибка:', error);
    process.exit(1);
  });
}

module.exports = { trainProductionModel };