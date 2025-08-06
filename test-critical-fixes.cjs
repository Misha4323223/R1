/**
 * ТЕСТ КРИТИЧЕСКИХ ИСПРАВЛЕНИЙ
 * Проверяет исправления в 9-этапной нейросемантической цепочке
 */

async function testCriticalFixes() {
  console.log('🚀 ТЕСТИРОВАНИЕ КРИТИЧЕСКИХ ИСПРАВЛЕНИЙ');
  console.log('='.repeat(50));
  
  try {
    // ЭТАП 1: Тестируем BPE токенизатор
    console.log('📚 ЭТАП 1: Тестирование BPE токенизатора...');
    const { BPETokenizer } = require('./server/bpe-tokenizer.cjs');
    const bpeTokenizer = new BPETokenizer();
    await bpeTokenizer.initialize();
    
    console.log(`✅ BPE инициализирован: ${bpeTokenizer.vocabulary.size} токенов`);
    
    // Тестируем детокенизацию с реальными токенами
    const testTokens = [41, 43, 45, 47, 62]; // и</w>, в</w>, для</w>, на</w>, хорошо</w>
    console.log(`🔤 Тестируем детокенизацию токенов: [${testTokens.join(', ')}]`);
    
    const detokenizeResult = bpeTokenizer.detokenize(testTokens);
    console.log('📝 Результат BPE детокенизации:', detokenizeResult);
    
    if (detokenizeResult && detokenizeResult.text) {
      console.log(`✅ BPE детокенизация работает: "${detokenizeResult.text}"`);
    } else {
      console.error('❌ BPE детокенизация вернула некорректный результат');
      return false;
    }
    
    // ЭТАП 2: Тестируем Neural Network Core
    console.log('\n🧠 ЭТАП 2: Тестирование Neural Network Core...');
    const { BooomerangsNeuralCore } = require('./server/neural-network-core.cjs');
    const neuralCore = new BooomerangsNeuralCore();
    
    // Инициализируем только словарь, без полной инициализации модели
    await neuralCore.initializeExtendedVocabulary();
    console.log(`✅ Neural Core словарь: ${neuralCore.vocabulary.size} токенов`);
    
    // Тестируем детокенизацию через Neural Core
    console.log('🔤 Тестируем Neural Core детокенизацию...');
    try {
      const neuralDetokenizeResult = neuralCore.detokenize(testTokens);
      if (neuralDetokenizeResult && neuralDetokenizeResult.text) {
        console.log(`✅ Neural Core детокенизация работает: "${neuralDetokenizeResult.text}"`);
      } else {
        console.error('❌ Neural Core детокенизация вернула некорректный результат');
        return false;
      }
    } catch (error) {
      console.error('❌ Ошибка Neural Core детокенизации:', error.message);
      return false;
    }
    
    // ЭТАП 3: Тестируем generateTokensOnly (без полной модели)
    console.log('\n⚙️ ЭТАП 3: Тестирование generateTokensOnly...');
    
    // Создаем mock модель для тестирования
    const tf = require('@tensorflow/tfjs-node');
    const mockModel = {
      predict: (input) => {
        // Возвращаем mock предсказание
        const vocabSize = neuralCore.vocabSize;
        const randomProbs = Array.from({length: vocabSize}, () => Math.random());
        return {
          data: async () => randomProbs,
          dispose: () => {}
        };
      }
    };
    
    // Создаем минимальные компоненты для тестирования
    neuralCore.model = mockModel;
    neuralCore.memoryOptimizer = {
      createManagedTensor: (data, shape) => ({
        tensor: tf.zeros(shape),
        dispose: () => {}
      })
    };
    neuralCore.advancedSampling = {
      getRecommendedSettings: () => ({
        maxTokens: 10,
        temperature: 0.8,
        topK: 25,
        topP: 0.9
      }),
      contextAwareSample: (probs, context, options) => {
        // Возвращаем случайный валидный токен
        return Math.floor(Math.random() * Math.min(100, neuralCore.vocabSize));
      }
    };
    
    console.log('🎯 Тестируем generateTokensOnly с mock данными...');
    try {
      const inputTokens = [2, 41, 43]; // <BOS>, и</w>, в</w>
      const generatedTokens = await neuralCore.generateTokensOnly(inputTokens, {
        maxTokens: 5,
        temperature: 0.8
      });
      
      if (Array.isArray(generatedTokens) && generatedTokens.length > 0) {
        console.log(`✅ generateTokensOnly работает: сгенерировано ${generatedTokens.length} токенов`);
        console.log(`📊 Токены: [${generatedTokens.join(', ')}]`);
      } else {
        console.error('❌ generateTokensOnly вернул пустой результат');
        return false;
      }
    } catch (error) {
      console.error('❌ Ошибка generateTokensOnly:', error.message);
      return false;
    }
    
    console.log('\n🎉 ВСЕ КРИТИЧЕСКИЕ ИСПРАВЛЕНИЯ ПРОШЛИ ТЕСТ!');
    console.log('✅ BPE детокенизация работает');
    console.log('✅ Neural Core детокенизация работает');
    console.log('✅ generateTokensOnly генерирует токены');
    console.log('✅ Система готова к работе без пустых массивов токенов');
    
    return true;
    
  } catch (error) {
    console.error('❌ КРИТИЧЕСКАЯ ОШИБКА В ТЕСТАХ:', error);
    console.error('Стек ошибки:', error.stack);
    return false;
  }
}

// Запускаем тест
testCriticalFixes().then(success => {
  if (success) {
    console.log('\n🚀 ИСПРАВЛЕНИЯ ГОТОВЫ К PRODUCTION');
    process.exit(0);
  } else {
    console.log('\n💥 ТРЕБУЕТСЯ ДОПОЛНИТЕЛЬНАЯ ОТЛАДКА');
    process.exit(1);
  }
}).catch(error => {
  console.error('💥 ФАТАЛЬНАЯ ОШИБКА ТЕСТА:', error);
  process.exit(1);
});