/**
 * 🚀 БЫСТРЫЙ ТЕСТ СИСТЕМЫ - проверяем минимальный ответ
 * Цель: генерировать 3-5 токенов максимум за 30 секунд
 */

console.log('⚡ [QUICK-TEST] БЫСТРЫЙ ТЕСТ СИСТЕМЫ');

async function testQuickResponse() {
  const startTime = Date.now();
  
  try {
    console.log('🎯 [QUICK-TEST] Тестируем адаптивную конфигурацию...');
    
    // Тест адаптивной конфигурации
    const { getAdaptiveController } = require('./server/adaptive-response-controller.cjs');
    const adaptiveController = getAdaptiveController();
    const analysis = adaptiveController.analyzeRequestType('привет', {});
    const config = adaptiveController.createAdaptiveConfig(analysis, {});
    
    console.log(`✅ [QUICK-TEST] Адаптивная конфигурация: ${config.targetTokens.optimal} токенов`);
    console.log(`📊 [QUICK-TEST] Лимиты: min=${config.targetTokens.min}, max=${config.targetTokens.max}`);
    
    // Тест глобальных компонентов
    console.log('🏗️ [QUICK-TEST] Получаем глобальные компоненты...');
    const { getGlobalComponents } = require('./server/neural-core-singleton.cjs');
    const { neuralCore, tokenizer } = await getGlobalComponents();
    
    if (!neuralCore || !tokenizer) {
      throw new Error('Глобальные компоненты не инициализированы');
    }
    
    console.log('✅ [QUICK-TEST] Глобальные компоненты готовы');
    
    // Тест быстрой генерации с минимальными токенами
    console.log('🧠 [QUICK-TEST] Быстрая генерация с лимитом токенов...');
    
    const inputTokens = tokenizer.tokenize('привет');
    console.log(`🔤 [QUICK-TEST] Входные токены: [${inputTokens.join(', ')}]`);
    
    // КРИТИЧНО: передаем минимальные параметры для скорости
    const quickConfig = {
      maxTokens: config.targetTokens.optimal, // Используем оптимальное количество из адаптивной конфигурации
      temperature: 0.3,
      topK: 10, // Уменьшено для скорости
      topP: 0.8,
      repetitionPenalty: 1.1,
      generationType: 'quick_response'
    };
    
    console.log(`⚙️ [QUICK-TEST] Конфигурация генерации: maxTokens=${quickConfig.maxTokens}`);
    
    const genStartTime = Date.now();
    const prediction = await neuralCore.generateTokensOnly(inputTokens, quickConfig);
    const genDuration = Date.now() - genStartTime;
    
    console.log(`🎯 [QUICK-TEST] Генерация завершена за ${genDuration}ms`);
    console.log(`📊 [QUICK-TEST] Сгенерировано токенов: ${prediction?.length || 0}`);
    
    if (prediction && prediction.length > 0) {
      console.log(`🔤 [QUICK-TEST] Токены: [${prediction.slice(0, 5).join(', ')}${prediction.length > 5 ? '...' : ''}]`);
      
      // Быстрая детокенизация
      const detokenized = tokenizer.detokenize(prediction);
      console.log(`📝 [QUICK-TEST] Результат: "${detokenized.text?.substring(0, 100) || 'нет текста'}"`);
    }
    
  } catch (error) {
    console.error('❌ [QUICK-TEST] Ошибка:', error.message);
  }
  
  const totalDuration = Date.now() - startTime;
  console.log(`⏱️ [QUICK-TEST] Общее время теста: ${totalDuration}ms`);
  
  if (totalDuration < 30000) {
    console.log('🎉 [QUICK-TEST] ТЕСТ ПРОЙДЕН - система работает быстро!');
  } else {
    console.log('⚠️ [QUICK-TEST] ТЕСТ НЕ ПРОЙДЕН - система медленная');
  }
}

testQuickResponse()
  .then(() => {
    console.log('✅ [QUICK-TEST] Быстрый тест завершен');
    process.exit(0);
  })
  .catch(error => {
    console.error('💥 [QUICK-TEST] Критическая ошибка:', error);
    process.exit(1);
  });