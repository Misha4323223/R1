/**
 * ЗАПУСК УПРОЩЕННОГО ОБУЧЕНИЯ
 * Быстрое обучение нейросети без сложных тензоров
 */

const { SimpleNeuralTrainer } = require('./simple-neural-trainer.cjs');

async function runSimpleTraining() {
  console.log('🚀 ЗАПУСК УПРОЩЕННОГО ОБУЧЕНИЯ НЕЙРОСЕТИ');
  console.log('=' .repeat(50));
  
  const trainer = new SimpleNeuralTrainer();
  
  try {
    const results = await trainer.run();
    
    console.log('\n✅ УПРОЩЕННОЕ ОБУЧЕНИЕ УСПЕШНО ЗАВЕРШЕНО!');
    console.log(`📈 Успешность: ${results.successRate.toFixed(1)}%`);
    console.log(`🧠 Обучено: ${results.trainedCount} ассоциаций`);
    
    // Детальные результаты тестирования
    console.log('\n📋 ДЕТАЛЬНЫЕ РЕЗУЛЬТАТЫ ТЕСТИРОВАНИЯ:');
    results.testResults.forEach((result, index) => {
      const status = result.success ? '✅' : '❌';
      const method = result.method === 'direct_association' ? '🎯' : 
                    result.method === 'neural_generation' ? '🧠' : '❌';
      
      console.log(`${index + 1}. ${status} ${method} "${result.input}"`);
      console.log(`      Ответ: "${result.output}"`);
      if (result.error) {
        console.log(`      Ошибка: ${result.error}`);
      }
    });
    
    console.log('\n🎯 СИСТЕМА ГОТОВА К ИСПОЛЬЗОВАНИЮ!');
    
    return results;
    
  } catch (error) {
    console.error('❌ КРИТИЧЕСКАЯ ОШИБКА:', error);
    process.exit(1);
  }
}

// Запускаем упрощенное обучение
if (require.main === module) {
  runSimpleTraining().catch(error => {
    console.error('❌ Неизвестная ошибка:', error);
    process.exit(1);
  });
}

module.exports = { runSimpleTraining };