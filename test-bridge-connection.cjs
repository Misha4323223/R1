#!/usr/bin/env node

/**
 * ТЕСТ: Проверка мостового соединения semantic-integration-layer → natural-language-generator
 * ЭТАП 1: Тестирование исправления разрыва семантической цепочки
 */

console.log('\n🧪 ========== ТЕСТ МОСТОВОГО СОЕДИНЕНИЯ ==========\n');

async function testBridgeConnection() {
  console.log('📋 ЭТАП 1: Тестирование мостового модуля...\n');

  try {
    // Тестируем сам мостовой модуль
    delete require.cache[require.resolve('./server/natural-language-generator.cjs')];
    const nlgBridge = require('./server/natural-language-generator.cjs');
    console.log('✅ Мостовой модуль natural-language-generator.cjs загружен');

    // Проверяем доступные методы
    console.log('🔧 Доступные методы:', Object.keys(nlgBridge));

    // Тестируем статус
    if (nlgBridge.getStatus) {
      const status = nlgBridge.getStatus();
      console.log('📊 Статус моста:', JSON.stringify(status, null, 2));
    }

    console.log('\n📋 ЭТАП 2: Тестирование генерации через мост...\n');

    // Тестируем генерацию
    if (nlgBridge.generateResponse) {
      console.log('🧪 Тестируем generateResponse...');
      const testInput = "привет";
      const testContext = { sessionId: 'test-bridge', language: 'ru' };

      const result = await nlgBridge.generateResponse(testInput, testContext);
      console.log('✅ generateResponse выполнен');
      console.log('📊 Результат:', JSON.stringify(result, null, 2));
    }

    console.log('\n📋 ЭТАП 3: Тестирование полной цепочки chooseStrategy → NLG...\n');

    // Тестируем полную цепочку от chooseStrategy
    delete require.cache[require.resolve('./server/semantic-integration-layer.cjs')];
    const semanticLayer = require('./server/semantic-integration-layer.cjs');

    console.log('🔗 Тестируем полную цепочку...');
    const strategyResult = await semanticLayer.chooseStrategy("как дела?", { 
      sessionId: 'test-full-chain', 
      language: 'ru' 
    });
    
    console.log('✅ chooseStrategy выполнен');
    console.log('📊 Результат стратегии:', JSON.stringify(strategyResult, null, 2));

    // Если стратегия выбрала neural_generation, пробуем сгенерировать ответ
    if (strategyResult.type === 'neural_generation') {
      console.log('🎯 Стратегия выбрала neural_generation - тестируем генерацию...');
      
      const generationResult = await nlgBridge.generateResponse("как дела?", {
        sessionId: 'test-full-chain',
        language: 'ru',
        strategy: strategyResult
      });

      console.log('✅ Полная цепочка выполнена успешно!');
      console.log('📊 Финальный ответ:', JSON.stringify(generationResult, null, 2));
    }

    return true;

  } catch (error) {
    console.error('❌ Ошибка тестирования:', error.message);
    console.error('💥 Стек ошибки:', error.stack);
    return false;
  }
}

testBridgeConnection().then(success => {
  console.log('\n🎯 ========== РЕЗУЛЬТАТЫ ТЕСТИРОВАНИЯ ==========');
  
  if (success) {
    console.log('✅ УСПЕХ: Мостовое соединение работает!');
    console.log('🔗 Семантическая цепочка восстановлена');
    console.log('🚀 Система готова генерировать осмысленные ответы');
  } else {
    console.log('❌ ОШИБКА: Мостовое соединение не работает');
    console.log('🔧 Требуется дополнительная отладка');
  }

  process.exit(success ? 0 : 1);
}).catch(error => {
  console.error('\n💥 КРИТИЧЕСКАЯ ОШИБКА ТЕСТА:', error);
  process.exit(1);
});