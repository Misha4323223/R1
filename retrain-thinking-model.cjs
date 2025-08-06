
const { BooomerangsNeuralCore } = require('./server/neural-network-core.cjs');

async function retrainForThinking() {
  console.log('🧠 Переобучение модели для интеллектуального мышления...');
  
  const neural = new BooomerangsNeuralCore();
  await neural.initialize();
  
  // Обучаем на интеллектуальных паттернах
  await neural.trainOnData({
    epochs: 10,
    batchSize: 4
  });
  
  console.log('✅ Модель переобучена для лучшего мышления');
}

retrainForThinking().catch(console.error);
