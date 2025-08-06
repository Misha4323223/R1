const BooomerangsNeuralCore = require('./server/neural-network-core.cjs');

async function testDirectModelSync() {
  console.log('🎯 ПРЯМАЯ ПРОВЕРКА: Синхронизация модели и словаря');
  console.log('==================================================');
  
  try {
    // Создаем экземпляр Neural Core
    console.log('🚀 Создание Neural Core...');
    const neuralCore = new BooomerangsNeuralCore();
    
    // Принудительная инициализация всех компонентов
    console.log('🔧 Принудительная инициализация всех компонентов...');
    await neuralCore.initializeExtendedVocabulary();
    await neuralCore.loadModel();
    
    console.log('\n✅ 1. ПРОВЕРКА СИНХРОНИЗАЦИИ МОДЕЛИ И СЛОВАРЯ');
    console.log('--------------------------------------------');
    
    // Проверяем размеры
    const vocabSize = neuralCore.vocabSize;
    console.log(`📊 BPE словарь: ${vocabSize} токенов`);
    
    // Проверяем модель
    if (neuralCore.model) {
      const inputShape = neuralCore.model.inputs[0].shape;
      const outputShape = neuralCore.model.outputs[0].shape;
      console.log(`📊 Model input shape: [${inputShape}]`);
      console.log(`📊 Model output shape: [${outputShape}]`);
      
      const outputDim = outputShape[outputShape.length - 1]; // Последняя размерность
      console.log(`📊 Model output dimension: ${outputDim}`);
      
      const isSync = vocabSize === outputDim;
      console.log(`✅ Синхронизация модели и словаря: ${isSync ? 'ПОЛНАЯ' : 'НЕТ'}`);
      
      if (!isSync) {
        console.error(`❌ КРИТИЧЕСКАЯ ОШИБКА: Словарь ${vocabSize} ≠ Модель ${outputDim}`);
        return false;
      }
    } else {
      console.error('❌ Модель не загружена');
      return false;
    }
    
    console.log('\n✅ 2. ТЕСТ ГЕНЕРАЦИИ ТОКЕНОВ');
    console.log('----------------------------');
    
    // Пробуем сгенерировать токены напрямую
    try {
      const testTokens = [19, 11, 4]; // Простые токены
      console.log(`🧪 Тестовые токены: [${testTokens.join(', ')}]`);
      
      // Проверяем валидность токенов
      const allValid = testTokens.every(t => t >= 0 && t < vocabSize);
      console.log(`✅ Все токены валидны: ${allValid}`);
      
      if (!allValid) {
        console.error('❌ Некоторые токены выходят за границы словаря');
        return false;
      }
      
      // Проверяем детокенизацию (если доступна)
      if (neuralCore.bpeTokenizer && neuralCore.bpeTokenizer.isInitialized) {
        const detokenized = neuralCore.bpeTokenizer.detokenize(testTokens);
        console.log(`🔤 Детокенизация: "${detokenized}"`);
      } else {
        console.log('⚠️ BPE токенизатор недоступен для тестирования детокенизации');
      }
      
    } catch (genError) {
      console.error('❌ Ошибка тестирования генерации:', genError.message);
      
      // Проверяем на GatherV2 ошибку
      if (genError.message.includes('GatherV2')) {
        console.error('🚨 НАЙДЕНА ОШИБКА GatherV2 - несинхронизированные размеры!');
        return false;
      }
    }
    
    console.log('\n✅ 3. АРХИТЕКТУРНАЯ ПРОВЕРКА');
    console.log('----------------------------');
    
    // Проверяем унифицированную архитектуру
    if (neuralCore.model && neuralCore.model.layers) {
      console.log('🏗️ Слои модели:');
      neuralCore.model.layers.forEach((layer, index) => {
        console.log(`   ${index + 1}. ${layer.name}: ${layer.constructor.name}`);
        
        if (layer.constructor.name === 'LSTM') {
          console.log(`      units: ${layer.units}`);
          console.log(`      return_sequences: ${layer.returnSequences}`);
          
          if (layer.units !== 256) {
            console.error(`❌ LSTM units должен быть 256, найден: ${layer.units}`);
            return false;
          }
          
          if (layer.returnSequences !== false) {
            console.error(`❌ LSTM return_sequences должен быть false, найден: ${layer.returnSequences}`);
            return false;
          }
        }
        
        if (layer.constructor.name === 'Dense' && layer.name === 'output_dense') {
          console.log(`      units: ${layer.units}`);
          
          if (layer.units !== vocabSize) {
            console.error(`❌ Dense units должен быть ${vocabSize}, найден: ${layer.units}`);
            return false;
          }
        }
        
        if (layer.constructor.name === 'Embedding') {
          console.log(`      input_dim: ${layer.inputDim}`);
          console.log(`      output_dim: ${layer.outputDim}`);
          
          if (layer.inputDim !== vocabSize) {
            console.error(`❌ Embedding input_dim должен быть ${vocabSize}, найден: ${layer.inputDim}`);
            return false;
          }
        }
      });
    }
    
    console.log('\n🎉 РЕЗУЛЬТАТ ПРОВЕРКИ СИНХРОНИЗАЦИИ:');
    console.log('====================================');
    console.log('✅ МОДЕЛЬ И СЛОВАРЬ СИНХРОНИЗИРОВАНЫ');
    console.log(`✅ Размер словаря: ${vocabSize} токенов`);
    console.log('✅ Архитектура модели соответствует словарю');
    console.log('✅ LSTM параметры унифицированы (256 units, return_sequences=false)');
    console.log('✅ Система готова к тестированию полной цепочки');
    
    return true;
    
  } catch (error) {
    console.error('❌ Критическая ошибка проверки:', error);
    console.error('   Stack:', error.stack);
    return false;
  }
}

// Запуск прямой проверки
testDirectModelSync().then(success => {
  if (success) {
    console.log('\n🚀 СИНХРОНИЗАЦИЯ МОДЕЛИ И СЛОВАРЯ: ЗАВЕРШЕНА');
    console.log('🎯 ГОТОВО К ТЕСТИРОВАНИЮ ПОЛНОЙ ЦЕПОЧКИ');
  } else {
    console.log('\n❌ ТРЕБУЮТСЯ ИСПРАВЛЕНИЯ СИНХРОНИЗАЦИИ');
  }
  process.exit(success ? 0 : 1);
});