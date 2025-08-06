/**
 * ЗАПУСК ОБУЧЕНИЯ НЕЙРОСЕТИ - ЭТАП 1
 * Исполняемый скрипт для начала обучения
 */

const { NeuralTrainingSystem } = require('./server/neural-training-system.cjs');

async function startTraining() {
  console.log('🚀 ЭТАП 1: ЗАПУСК ОБУЧЕНИЯ НЕЙРОСЕТИ');
  console.log('===================================');
  
  const trainingSystem = new NeuralTrainingSystem();
  
  try {
    const report = await trainingSystem.runFullTraining();
    
    console.log('\n🎉 ЭТАП 1 ЗАВЕРШЕН УСПЕШНО!');
    console.log('============================');
    console.log('📊 ИТОГОВАЯ СТАТИСТИКА:');
    console.log(`   • Тренировочных примеров: ${report.dataStats.training}`);
    console.log(`   • Валидационных примеров: ${report.dataStats.validation}`);
    console.log(`   • Параметров модели: ${report.modelParams}`);
    console.log(`   • Финальная loss: ${report.trainingResults.finalLoss.toFixed(4)}`);
    console.log(`   • Размер словаря: ${report.vocabSize}`);
    console.log('\n✅ Модель обучена и сохранена!');
    console.log('💾 Отчет доступен в training-report.json');
    
  } catch (error) {
    console.error('\n❌ ОБУЧЕНИЕ ПРОВАЛЕНО:');
    console.error('=======================');
    console.error(`Ошибка: ${error.message}`);
    console.error('Stack:', error.stack);
    
    process.exit(1);
  }
}

// Запускаем обучение
startTraining().then(() => {
  process.exit(0);
}).catch(error => {
  console.error('❌ Критическая ошибка:', error);
  process.exit(1);
});