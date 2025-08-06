/**
 * 🧪 ДИАГНОСТИКА: Проверка адаптивных токенов для simple_greeting
 */

async function testAdaptiveTokens() {
  console.log('🧪 [ДИАГНОСТИКА] Тестируем адаптивную систему...');
  
  try {
    // Загружаем адаптивный контроллер
    const { getAdaptiveController } = require('./server/adaptive-response-controller.cjs');
    const adaptiveController = getAdaptiveController();
    
    // Тестируем простое приветствие
    const testInput = "Привет! Как дела?";
    
    console.log(`📝 [TEST] Анализируем запрос: "${testInput}"`);
    
    const requestAnalysis = adaptiveController.analyzeRequestType(testInput, {});
    console.log(`🎯 [АНАЛИЗ] Тип: ${requestAnalysis.type}`);
    console.log(`🎯 [АНАЛИЗ] Совпадения:`, requestAnalysis.matchedPatterns);
    console.log(`🎯 [АНАЛИЗ] Конфиг:`, {
      complexity: requestAnalysis.config.complexity,
      targetTokens: requestAnalysis.config.targetTokens,
      temperature: requestAnalysis.config.temperature,
      strategy: requestAnalysis.config.strategy
    });
    
    // Создаем адаптивную конфигурацию
    const adaptiveConfig = adaptiveController.createAdaptiveConfig(requestAnalysis, {});
    
    console.log(`✅ [КОНФИГ] Создана адаптивная конфигурация:`);
    console.log(`   📊 Целевые токены: ${adaptiveConfig.targetTokens.optimal} (${adaptiveConfig.targetTokens.min}-${adaptiveConfig.targetTokens.max})`);
    console.log(`   🌡️ Temperature: ${adaptiveConfig.samplingParams.temperature}`);
    console.log(`   🔝 TopK: ${adaptiveConfig.samplingParams.topK}`);
    console.log(`   💫 TopP: ${adaptiveConfig.samplingParams.topP}`);
    console.log(`   ⚖️ Repetition Penalty: ${adaptiveConfig.samplingParams.repetitionPenalty}`);
    console.log(`   🎯 Тип запроса: ${adaptiveConfig.requestType}`);
    console.log(`   📈 Стратегия: ${adaptiveConfig.strategy}`);
    
    // Проверяем ожидания
    if (adaptiveConfig.requestType === 'simple_greeting') {
      console.log('✅ [ВАЛИДАЦИЯ] Тип определен правильно как simple_greeting');
      
      if (adaptiveConfig.targetTokens.optimal <= 15) {
        console.log('✅ [ВАЛИДАЦИЯ] Целевые токены в правильном диапазоне для приветствия');
      } else {
        console.log(`❌ [ОШИБКА] Слишком много токенов для приветствия: ${adaptiveConfig.targetTokens.optimal}`);
      }
      
      if (adaptiveConfig.targetTokens.min <= 10) {
        console.log('✅ [ВАЛИДАЦИЯ] Минимум токенов правильный для приветствия');
      } else {
        console.log(`❌ [ОШИБКА] Слишком высокий минимум для приветствия: ${adaptiveConfig.targetTokens.min}`);
      }
      
    } else {
      console.log(`❌ [ОШИБКА] Неправильный тип: ожидался simple_greeting, получен ${adaptiveConfig.requestType}`);
    }
    
    // Тестируем другие типы для сравнения
    console.log('\n🔍 [СРАВНЕНИЕ] Тестируем другие типы запросов:');
    
    const technicalQuery = "Объясни как работают нейросети";
    const techAnalysis = adaptiveController.analyzeRequestType(technicalQuery, {});
    const techConfig = adaptiveController.createAdaptiveConfig(techAnalysis, {});
    
    console.log(`📝 [TECH] "${technicalQuery}" → ${techConfig.requestType} (${techConfig.targetTokens.optimal} токенов)`);
    
  } catch (error) {
    console.error('❌ [ДИАГНОСТИКА] Ошибка:', error.message);
    console.error('Stack:', error.stack);
  }
}

// Запускаем диагностику
testAdaptiveTokens().then(() => {
  console.log('🏁 [ДИАГНОСТИКА] Завершена');
}).catch(err => {
  console.error('💥 [ДИАГНОСТИКА] Критическая ошибка:', err);
});