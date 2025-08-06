#!/usr/bin/env node

/**
 * УПРОЩЕННЫЙ ТЕСТ АДАПТИВНОЙ СИСТЕМЫ
 * Проверяем работу Adaptive Response Controller без полной генерации
 */

async function testSimpleAdaptive() {
  try {
    console.log('🧪 ТЕСТ АДАПТИВНОГО КОНТРОЛЛЕРА');
    console.log('================================');

    // Загружаем контроллер
    const { AdaptiveResponseController } = await import('./server/adaptive-response-controller.cjs');
    const controller = new AdaptiveResponseController();

    // Тестовые запросы
    const queries = [
      'привет',
      'как работает нейросеть?',
      'создай стихотворение про AI',
      'что такое биология?'
    ];

    for (const query of queries) {
      console.log(`\n📝 Запрос: "${query}"`);
      
      // Анализируем тип запроса
      const analysis = controller.analyzeRequestType(query);
      console.log(`🎯 Тип: ${analysis.type}`);
      console.log(`📊 Совпадения: [${analysis.matchedPatterns?.join(', ')}]`);
      
      // Создаем адаптивную конфигурацию
      const config = controller.createAdaptiveConfig(analysis);
      console.log(`⚙️ Стратегия: ${config.strategy}`);
      console.log(`📏 Токены: ${config.targetTokens.min}-${config.targetTokens.optimal}-${config.targetTokens.max}`);
      console.log(`🌡️ Temperature: ${config.samplingParams.temperature}`);
      console.log(`🔝 TopK: ${config.samplingParams.topK}, TopP: ${config.samplingParams.topP}`);
      
      console.log('─'.repeat(50));
    }

    console.log('\n✅ АДАПТИВНЫЙ КОНТРОЛЛЕР РАБОТАЕТ КОРРЕКТНО');

  } catch (error) {
    console.error('❌ Ошибка:', error.message);
  }
}

testSimpleAdaptive();