/**
 * ТЕСТ ИСПРАВЛЕННОЙ ГЕНЕРАЦИИ
 * Проверяем работу после исправления кастомных слоев
 */

async function testFixedGeneration() {
  console.log('🔧 ТЕСТ ИСПРАВЛЕННОЙ ГЕНЕРАЦИИ');
  
  try {
    // Инициализируем Neural Core с исправленными слоями
    const BooomerangsNeuralCore = require('./server/neural-network-core.cjs');
    const neuralCore = new BooomerangsNeuralCore();
    
    console.log('🔄 Инициализируем систему с исправленными слоями...');
    await neuralCore.initialize();
    
    console.log('✅ Система готова, тестируем генерацию');
    
    // Простой тест с коротким текстом
    const testInput = "привет";
    console.log(`📝 Тестируем: "${testInput}"`);
    
    const result = await neuralCore.generateWithAdvancedSampling(testInput, {
      semanticContext: {
        intent: "greeting",
        emotion: "friendly"
      },
      maxTokens: 10,  // Ограничиваем для быстрого тестирования
      temperature: 0.8
    });
    
    console.log(`🎯 РЕЗУЛЬТАТ: "${result}"`);
    console.log(`📊 Длина: ${result.length} символов`);
    
    if (result && result.length > 0) {
      console.log('✅ УСПЕХ: Генерация работает!');
      return true;
    } else {
      console.log('⚠️ Пустой результат');
      return false;
    }
    
  } catch (error) {
    console.error('❌ ОШИБКА:', error.message);
    if (error.stack) {
      console.error('Stack:', error.stack.split('\n').slice(0, 5).join('\n'));
    }
    return false;
  }
}

testFixedGeneration().then(success => {
  console.log(success ? '🎉 ГЕНЕРАЦИЯ ИСПРАВЛЕНА!' : '💥 ТРЕБУЕТСЯ ДОПОЛНИТЕЛЬНОЕ ИСПРАВЛЕНИЕ');
  process.exit(success ? 0 : 1);
});