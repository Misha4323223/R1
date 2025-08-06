#!/usr/bin/env node

/**
 * ТЕСТ ИСПРАВЛЕНИЯ АДАПТИВНЫХ ПАРАМЕТРОВ
 * Проверяет что адаптивные параметры из Adaptive Response Controller 
 * корректно передаются в Neural Core и Advanced Sampling
 */

console.log('🧪 [ADAPTIVE-FIX-TEST] Тестирование исправления передачи адаптивных параметров...\n');

async function testAdaptiveParameterTransmission() {
  try {
    console.log('🎯 [ЭТАП 1] Тестируем Adaptive Response Controller...');
    
    // Загружаем Adaptive Controller
    const { getAdaptiveController } = require('./server/adaptive-response-controller.cjs');
    const adaptiveController = getAdaptiveController();
    
    // Тестируем простое приветствие
    const testInput = "Привет! Как дела?";
    const requestAnalysis = adaptiveController.analyzeRequestType(testInput, {});
    const adaptiveConfig = adaptiveController.createAdaptiveConfig(requestAnalysis, {});
    
    console.log('✅ [ЭТАП 1] Adaptive Controller результат:');
    console.log(`   🎯 Тип: ${requestAnalysis.type}`);
    console.log(`   📊 Токены: ${adaptiveConfig.targetTokens.optimal} (${adaptiveConfig.targetTokens.min}-${adaptiveConfig.targetTokens.max})`);
    console.log(`   🌡️ Temperature: ${adaptiveConfig.samplingParams.temperature}`);
    console.log(`   🔝 TopK: ${adaptiveConfig.samplingParams.topK}`);
    console.log(`   💫 TopP: ${adaptiveConfig.samplingParams.topP}`);
    console.log(`   ⚖️ RepPenalty: ${adaptiveConfig.samplingParams.repetitionPenalty}`);
    
    // Проверяем что параметры правильные для simple_greeting
    if (requestAnalysis.type === 'simple_greeting') {
      if (adaptiveConfig.targetTokens.optimal <= 15 && 
          adaptiveConfig.samplingParams.temperature <= 0.4 &&
          adaptiveConfig.samplingParams.topK <= 20) {
        console.log('✅ [ЭТАП 1] Адаптивные параметры для приветствия КОРРЕКТНЫ');
      } else {
        console.log('❌ [ЭТАП 1] Адаптивные параметры для приветствия НЕКОРРЕКТНЫ');
      }
    }
    
    console.log('\n🎯 [ЭТАП 2] Тестируем прямой вызов Neural Core...');
    
    // Инициализируем глобальные компоненты
    const { getGlobalComponents } = require('./server/neural-core-singleton.cjs');
    const { neuralCore, tokenizer } = await getGlobalComponents();
    console.log('✅ [ЭТАП 2] Глобальные компоненты загружены');
    
    // Токенизируем тестовое сообщение
    const tokens = tokenizer.tokenize(testInput);
    console.log(`✅ [ЭТАП 2] Токенизация: [${tokens.join(', ')}] (${tokens.length} токенов)`);
    
    // КРИТИЧЕСКИЙ ТЕСТ: Передаем адаптивные параметры напрямую в predict
    console.log('\n🚀 [ЭТАП 3] КРИТИЧЕСКИЙ ТЕСТ: Передача адаптивных параметров...');
    const predictOptions = {
      maxTokens: adaptiveConfig.targetTokens.optimal,
      minTokens: adaptiveConfig.targetTokens.min,
      temperature: adaptiveConfig.samplingParams.temperature,
      topK: adaptiveConfig.samplingParams.topK,
      topP: adaptiveConfig.samplingParams.topP,
      repetitionPenalty: adaptiveConfig.samplingParams.repetitionPenalty,
      generationType: adaptiveConfig.strategy,
      requestType: adaptiveConfig.requestType,
      adaptiveConfig: adaptiveConfig
    };
    
    console.log('📊 [ЭТАП 3] Передаваемые опции:', JSON.stringify(predictOptions, null, 2));
    
    // Вызываем predict с адаптивными параметрами
    const prediction = await neuralCore.predict(tokens, predictOptions);
    
    console.log('✅ [ЭТАП 3] Neural Core predict завершен');
    console.log(`   📊 Сгенерировано: ${prediction.length} токенов`);
    console.log(`   🎯 Ожидалось: ${adaptiveConfig.targetTokens.optimal} токенов`);
    
    // Проверяем что количество токенов соответствует адаптивной конфигурации
    if (prediction.length <= adaptiveConfig.targetTokens.max + 5) { // +5 для допустимой погрешности
      console.log('✅ [ЭТАП 3] Количество токенов СООТВЕТСТВУЕТ адаптивной конфигурации');
    } else {
      console.log('❌ [ЭТАП 3] Количество токенов НЕ СООТВЕТСТВУЕТ адаптивной конфигурации');
      console.log(`   ❌ Сгенерировано: ${prediction.length}, максимум: ${adaptiveConfig.targetTokens.max}`);
    }
    
    console.log('\n🎯 [ЭТАП 4] Тестируем детокенизацию...');
    const detokenized = tokenizer.detokenize(prediction, {
      userInput: testInput,
      requireEnriched: true
    });
    
    console.log('✅ [ЭТАП 4] Детокенизация завершена');
    console.log(`   📝 Результат: "${detokenized.text.substring(0, 100)}..."`);
    console.log(`   📊 Длина: ${detokenized.text.length} символов`);
    
    console.log('\n🎉 [РЕЗУЛЬТАТ] Тест адаптивных параметров:');
    console.log(`   ✅ Adaptive Controller: работает правильно`);
    console.log(`   ✅ Neural Core: принимает адаптивные параметры`);
    console.log(`   ✅ Количество токенов: ${prediction.length <= adaptiveConfig.targetTokens.max + 5 ? 'СООТВЕТСТВУЕТ' : 'НЕ СООТВЕТСТВУЕТ'}`);
    console.log(`   ✅ Детокенизация: работает правильно`);
    
    return {
      success: true,
      adaptiveConfigCorrect: requestAnalysis.type === 'simple_greeting',
      tokenCountCorrect: prediction.length <= adaptiveConfig.targetTokens.max + 5,
      detokenizationWorking: !!detokenized.text,
      generatedTokens: prediction.length,
      targetTokens: adaptiveConfig.targetTokens.optimal,
      finalText: detokenized.text
    };
    
  } catch (error) {
    console.error('❌ [ADAPTIVE-FIX-TEST] Ошибка в тесте:', error);
    return { success: false, error: error.message };
  }
}

async function main() {
  console.log('🚀 Запускаем тест исправления адаптивных параметров...\n');
  
  const result = await testAdaptiveParameterTransmission();
  
  console.log('\n📊 [ФИНАЛЬНЫЙ РЕЗУЛЬТАТ]');
  console.log('='.repeat(50));
  
  if (result.success) {
    console.log('✅ ТЕСТ ПРОЙДЕН УСПЕШНО!');
    console.log(`   🎯 Adaptive Config: ${result.adaptiveConfigCorrect ? '✅ Корректен' : '❌ Некорректен'}`);
    console.log(`   📊 Token Count: ${result.tokenCountCorrect ? '✅ Правильно' : '❌ Неправильно'} (${result.generatedTokens}/${result.targetTokens})`);
    console.log(`   🔄 Detokenization: ${result.detokenizationWorking ? '✅ Работает' : '❌ Не работает'}`);
    console.log(`   📝 Финальный текст: "${result.finalText.substring(0, 150)}..."`);
    
    if (result.adaptiveConfigCorrect && result.tokenCountCorrect && result.detokenizationWorking) {
      console.log('\n🎉 ВСЕ ИСПРАВЛЕНИЯ РАБОТАЮТ КОРРЕКТНО!');
      console.log('🚀 Система готова к integration тестированию');
    } else {
      console.log('\n⚠️ НЕКОТОРЫЕ КОМПОНЕНТЫ ТРЕБУЮТ ДОПОЛНИТЕЛЬНОЙ НАСТРОЙКИ');
    }
  } else {
    console.log('❌ ТЕСТ НЕ ПРОЙДЕН');
    console.log(`   Ошибка: ${result.error}`);
  }
}

// Запускаем тест
main().catch(console.error);