// Прямой тест нейросети без маршрутов
const { performance } = require('perf_hooks');

async function testDirectNeural() {
  console.log('🧠 ПРЯМОЙ ТЕСТ НЕЙРОСЕТИ - БЕЗ МАРШРУТОВ');
  console.log('='.repeat(50));
  
  try {
    // 1. Импортируем neural-integration напрямую
    console.log('1️⃣ Импортируем neural-integration...');
    const neuralModule = require('./server/neural-integration.cjs');
    
    // 2. Инициализируем если нужно
    console.log('2️⃣ Инициализируем нейросеть...');
    await neuralModule.initializeNeuralIntegration();
    
    // 3. Получаем экземпляр
    console.log('3️⃣ Получаем экземпляр нейросети...');
    const neural = neuralModule.getGlobalNeuralIntegration();
    
    if (!neural) {
      throw new Error('Neural integration не инициализирован');
    }
    
    console.log('✅ Нейросеть готова к тесту');
    
    // 4. Тестируем несколько запросов
    const testQueries = [
      'привет',
      'как дела',
      'что ты умеешь',
      'расскажи о себе'
    ];
    
    for (let i = 0; i < testQueries.length; i++) {
      const query = testQueries[i];
      console.log(`\n🔍 ТЕСТ ${i+1}: "${query}"`);
      console.log('-'.repeat(30));
      
      const startTime = performance.now();
      
      try {
        // Используем processInput напрямую
        const result = await neuralModule.processInput(query, {
          maxTokens: 50,
          temperature: 0.8
        });
        
        const endTime = performance.now();
        const timeMs = Math.round(endTime - startTime);
        
        console.log('📤 РЕЗУЛЬТАТ:');
        console.log(`  Ответ: "${result.response}"`);
        console.log(`  Успех: ${result.success}`);
        console.log(`  Провайдер: ${result.provider}`);
        console.log(`  Confidence: ${result.confidence}`);
        console.log(`  Время: ${timeMs}ms`);
        
        if (result.metadata) {
          console.log(`  Метаданные: ${JSON.stringify(result.metadata, null, 2)}`);
        }
        
        // Проверяем на fallback шаблоны
        const isFallback = result.response.includes('Привет! Как дела?') || 
                          result.response.includes('Чем могу помочь?') ||
                          result.response.includes('Хороший вопрос!');
        
        if (isFallback) {
          console.log('❌ ОБНАРУЖЕН FALLBACK ШАБЛОН!');
        } else {
          console.log('✅ Ответ выглядит как настоящий neural output');
        }
        
      } catch (error) {
        console.log(`❌ ОШИБКА: ${error.message}`);
      }
    }
    
    console.log('\n' + '='.repeat(50));
    console.log('🧠 ПРЯМОЙ ТЕСТ ЗАВЕРШЕН');
    
  } catch (error) {
    console.log(`❌ КРИТИЧЕСКАЯ ОШИБКА: ${error.message}`);
    console.log(`❌ Stack: ${error.stack}`);
  }
}

// Запускаем тест
testDirectNeural().then(() => {
  console.log('✅ Тест завершен');
  process.exit(0);
}).catch(error => {
  console.log(`❌ Тест провален: ${error.message}`);
  process.exit(1);
});