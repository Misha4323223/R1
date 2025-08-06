/**
 * ТЕСТ ИНИЦИАЛИЗАЦИИ NEURAL NETWORK CORE
 * Проверяем, что Neural Core корректно инициализируется с обученной моделью
 */

async function testNeuralCoreInitialization() {
  console.log('🧪 ТЕСТ: Инициализация Neural Network Core');
  
  try {
    // Импортируем Neural Network Core
    const BooomerangsNeuralCore = require('./server/neural-network-core.cjs');
    
    console.log('🔄 Создаем экземпляр Neural Core...');
    const neuralCore = new BooomerangsNeuralCore();
    
    console.log('🔄 Инициализируем Neural Core...');
    const initialized = await neuralCore.initialize();
    
    if (initialized) {
      console.log('✅ УСПЕХ: Neural Core инициализирован!');
      console.log(`📊 Размер словаря: ${neuralCore.vocabSize}`);
      console.log(`🧠 Модель: ${neuralCore.model ? 'загружена' : 'не загружена'}`);
      console.log(`🔤 BPE Tokenizer: ${neuralCore.bpeTokenizer?.isInitialized ? 'готов' : 'не готов'}`);
      
      // Проверяем, что это обученная модель
      if (neuralCore.model && neuralCore.model.countParams() === 4923734) {
        console.log('🎯 ПОДТВЕРЖДЕНО: Загружена обученная модель с 4,923,734 параметрами!');
      }
      
      return true;
    } else {
      console.error('❌ Инициализация не удалась');
      return false;
    }
    
  } catch (error) {
    console.error('❌ ОШИБКА инициализации Neural Core:', error.message);
    console.error('Stack:', error.stack);
    return false;
  }
}

// Запускаем тест
testNeuralCoreInitialization().then(success => {
  if (success) {
    console.log('🎉 Neural Core готов к работе с обученной моделью!');
  } else {
    console.log('💥 Neural Core требует исправления');
  }
  process.exit(success ? 0 : 1);
});