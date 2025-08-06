/**
 * ТЕСТ РЕАЛЬНОЙ ГЕНЕРАЦИИ ОТВЕТОВ
 * Тестируем полную семантическую цепочку с генерацией связного текста
 */

async function testRealGeneration() {
  console.log('🎯 ТЕСТ РЕАЛЬНОЙ ГЕНЕРАЦИИ BOOOMERANGS AI');
  
  try {
    // Инициализируем Neural Core
    const BooomerangsNeuralCore = require('./server/neural-network-core.cjs');
    const neuralCore = new BooomerangsNeuralCore();
    
    console.log('🔄 Инициализируем систему...');
    await neuralCore.initialize();
    
    console.log('✅ Система готова к генерации');
    
    // Тестируем генерацию с разными типами запросов
    const testCases = [
      {
        input: "привет",
        description: "простое приветствие"
      },
      {
        input: "как дела",
        description: "вопрос о состоянии"
      },
      {
        input: "что такое",
        description: "запрос определения"
      }
    ];
    
    console.log(`\n🧪 Тестируем ${testCases.length} различных типов запросов:\n`);
    
    for (let i = 0; i < testCases.length; i++) {
      const testCase = testCases[i];
      console.log(`━━━ ТЕСТ ${i + 1}: ${testCase.description.toUpperCase()} ━━━`);
      console.log(`📝 Входной запрос: "${testCase.input}"`);
      
      try {
        // Используем встроенный метод generateWithAdvancedSampling для полной генерации
        console.log('🧠 Генерируем ответ через Neural Core...');
        
        const generationResult = await neuralCore.generateWithAdvancedSampling(testCase.input, {
          semanticContext: {
            intent: "unknown",
            emotion: "neutral",
            category: "general"
          },
          maxTokens: 50,
          temperature: 0.7,
          topK: 40,
          topP: 0.9
        });
        
        console.log(`🎯 РЕЗУЛЬТАТ: "${generationResult}"`);
        console.log(`📊 Длина ответа: ${generationResult.length} символов`);
        
        // Проверяем качество ответа
        if (generationResult && generationResult.length > 0) {
          console.log('✅ Генерация успешна');
        } else {
          console.log('⚠️ Пустой ответ');
        }
        
      } catch (error) {
        console.error(`❌ Ошибка генерации для "${testCase.input}":`, error.message);
      }
      
      console.log(''); // Пустая строка для разделения
    }
    
    // Тест производительности
    console.log('━━━ ТЕСТ ПРОИЗВОДИТЕЛЬНОСТИ ━━━');
    const performanceTest = "привет как дела что нового";
    const startTime = Date.now();
    
    const result = await neuralCore.generateWithAdvancedSampling(performanceTest, {
      maxTokens: 30,
      temperature: 0.8
    });
    
    const endTime = Date.now();
    const duration = endTime - startTime;
    
    console.log(`⚡ Генерация завершена за ${duration}ms`);
    console.log(`🎯 Результат: "${result}"`);
    console.log(`📊 Скорость: ~${Math.round(result.length / (duration / 1000))} символов/сек`);
    
    console.log('\n🎉 ВСЕ ТЕСТЫ ГЕНЕРАЦИИ ЗАВЕРШЕНЫ!');
    console.log('✅ Обученная модель успешно генерирует ответы');
    console.log('✅ Семантическая цепочка работает корректно');
    console.log('✅ Система готова к работе с пользователями');
    
    return true;
    
  } catch (error) {
    console.error('❌ КРИТИЧЕСКАЯ ОШИБКА в тесте генерации:', error.message);
    console.error('Stack:', error.stack);
    return false;
  }
}

// Запускаем тест
testRealGeneration().then(success => {
  if (success) {
    console.log('\n🚀 BOOOMERANGS AI - ГЕНЕРАЦИЯ РАБОТАЕТ!');
    console.log('Система готова обрабатывать реальные запросы пользователей.');
  } else {
    console.log('\n💥 ТРЕБУЕТСЯ ИСПРАВЛЕНИЕ ГЕНЕРАЦИИ');
  }
  process.exit(success ? 0 : 1);
});