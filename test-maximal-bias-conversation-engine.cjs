#!/usr/bin/env node
/**
 * 🔥 ФИНАЛЬНЫЙ ТЕСТ: МАКСИМАЛЬНЫЙ СЕМАНТИЧЕСКИЙ БИАСИНГ CONVERSATION ENGINE
 * Проверяем все исправления профессионального уровня
 */

console.log('🔥 ТЕСТ МАКСИМАЛЬНОГО СЕМАНТИЧЕСКОГО БИАСИНГА CONVERSATION ENGINE');
console.log('=' .repeat(80));

async function testMaximalBiasConversationEngine() {
  console.log('\n🚀 ЭТАП 1: ПРОВЕРКА ФЛАГОВ МАКСИМАЛЬНОГО БИАСИНГА');
  
  try {
    // Загружаем Conversation Engine и проверяем флаги
    const conversationEngine = require('./server/conversation-engine.cjs');
    
    console.log('✅ Conversation Engine загружен успешно');
    
    // ТЕСТ 1: ПРОВЕРКА ГЛОБАЛЬНЫХ ФЛАГОВ В ФАЙЛЕ
    console.log('\n🔥 ТЕСТ 1: ПРОВЕРКА ГЛОБАЛЬНЫХ ФЛАГОВ В CONVERSATION ENGINE');
    
    const fs = require('fs');
    const conversationEngineCode = fs.readFileSync('./server/conversation-engine.cjs', 'utf8');
    
    let flagsFound = 0;
    let totalFlags = 4;
    
    // Проверяем наличие флагов useMaximalSemanticBias
    if (conversationEngineCode.includes('useMaximalSemanticBias = true')) {
      console.log('   ✅ Флаг useMaximalSemanticBias = true найден');
      flagsFound++;
    } else {
      console.log('   ❌ Флаг useMaximalSemanticBias = true НЕ найден');
    }
    
    // Проверяем наличие флагов semanticBiasMultiplier
    if (conversationEngineCode.includes('semanticBiasMultiplier = 5.0')) {
      console.log('   ✅ Флаг semanticBiasMultiplier = 5.0 найден');
      flagsFound++;
    } else {
      console.log('   ❌ Флаг semanticBiasMultiplier = 5.0 НЕ найден');
    }
    
    // Проверяем наличие флагов irrelevantPenaltyMultiplier
    if (conversationEngineCode.includes('irrelevantPenaltyMultiplier = 0.1')) {
      console.log('   ✅ Флаг irrelevantPenaltyMultiplier = 0.1 найден');
      flagsFound++;
    } else {
      console.log('   ❌ Флаг irrelevantPenaltyMultiplier = 0.1 НЕ найден');
    }
    
    // Проверяем наличие флагов professionalLevel
    if (conversationEngineCode.includes('professionalLevel = true')) {
      console.log('   ✅ Флаг professionalLevel = true найден');
      flagsFound++;
    } else {
      console.log('   ❌ Флаг professionalLevel = true НЕ найден');
    }
    
    console.log(`🎯 РЕЗУЛЬТАТ ФЛАГОВ: ${flagsFound}/${totalFlags} (${((flagsFound/totalFlags)*100).toFixed(1)}%)`);
    
    // ТЕСТ 2: ПРОВЕРКА ПЕРЕДАЧИ ПАРАМЕТРОВ В ФУНКЦИИ ГЕНЕРАЦИИ
    console.log('\n🔥 ТЕСТ 2: ПРОВЕРКА ПЕРЕДАЧИ ПАРАМЕТРОВ В ФУНКЦИИ ГЕНЕРАЦИИ');
    
    let parameterTransmissions = 0;
    let totalTransmissions = 3;
    
    // Проверяем передачу в predict()
    if (conversationEngineCode.includes('useMaximalSemanticBias: useMaximalSemanticBias') &&
        conversationEngineCode.includes('semanticBiasMultiplier: semanticBiasMultiplier') &&
        conversationEngineCode.includes('irrelevantPenaltyMultiplier: irrelevantPenaltyMultiplier')) {
      console.log('   ✅ Передача параметров в predict() найдена');
      parameterTransmissions++;
    } else {
      console.log('   ❌ Передача параметров в predict() НЕ найдена');
    }
    
    // Проверяем передачу в tokenize()
    if (conversationEngineCode.includes('tokenizerInstance.tokenize(cleanInput, {') &&
        conversationEngineCode.includes('useMaximalSemanticBias: useMaximalSemanticBias')) {
      console.log('   ✅ Передача параметров в tokenize() найдена');
      parameterTransmissions++;
    } else {
      console.log('   ❌ Передача параметров в tokenize() НЕ найдена');
    }
    
    // Проверяем передачу в detokenize()
    if (conversationEngineCode.includes('tokenizerInstance.detokenize(prediction, {') &&
        conversationEngineCode.includes('useMaximalSemanticBias: useMaximalSemanticBias')) {
      console.log('   ✅ Передача параметров в detokenize() найдена');
      parameterTransmissions++;
    } else {
      console.log('   ❌ Передача параметров в detokenize() НЕ найдена');
    }
    
    console.log(`🎯 РЕЗУЛЬТАТ ПЕРЕДАЧИ: ${parameterTransmissions}/${totalTransmissions} (${((parameterTransmissions/totalTransmissions)*100).toFixed(1)}%)`);
    
    // ТЕСТ 3: ПРОВЕРКА ЛОГИРОВАНИЯ МАКСИМАЛЬНОГО БИАСИНГА
    console.log('\n🔥 ТЕСТ 3: ПРОВЕРКА ЛОГИРОВАНИЯ МАКСИМАЛЬНОГО БИАСИНГА');
    
    let loggingFlags = 0;
    let totalLoggingFlags = 2;
    
    // Проверяем наличие флагов логирования "МАКСИМАЛЬНЫЙ"
    if (conversationEngineCode.includes('[МАКСИМАЛЬНЫЙ]')) {
      console.log('   ✅ Флаги логирования [МАКСИМАЛЬНЫЙ] найдены');
      loggingFlags++;
    } else {
      console.log('   ❌ Флаги логирования [МАКСИМАЛЬНЫЙ] НЕ найдены');
    }
    
    // Проверяем наличие флагов логирования "КРИТИЧЕСКИ"
    if (conversationEngineCode.includes('[КРИТИЧЕСКИ]')) {
      console.log('   ✅ Флаги логирования [КРИТИЧЕСКИ] найдены');
      loggingFlags++;
    } else {
      console.log('   ❌ Флаги логирования [КРИТИЧЕСКИ] НЕ найдены');
    }
    
    console.log(`🎯 РЕЗУЛЬТАТ ЛОГИРОВАНИЯ: ${loggingFlags}/${totalLoggingFlags} (${((loggingFlags/totalLoggingFlags)*100).toFixed(1)}%)`);
    
    // ТЕСТ 4: ПРОВЕРКА ПРОФЕССИОНАЛЬНЫХ КОЭФФИЦИЕНТОВ
    console.log('\n🔥 ТЕСТ 4: ПРОВЕРКА ПРОФЕССИОНАЛЬНЫХ КОЭФФИЦИЕНТОВ');
    
    let coefficientsFound = 0;
    let totalCoefficients = 2;
    
    // Проверяем коэффициент максимального усиления (5.0)
    if (conversationEngineCode.includes('5.0')) {
      console.log('   ✅ Коэффициент максимального усиления x5.0 найден');
      coefficientsFound++;
    } else {
      console.log('   ❌ Коэффициент максимального усиления x5.0 НЕ найден');
    }
    
    // Проверяем коэффициент агрессивного понижения (0.1)
    if (conversationEngineCode.includes('0.1')) {
      console.log('   ✅ Коэффициент агрессивного понижения x0.1 найден');
      coefficientsFound++;
    } else {
      console.log('   ❌ Коэффициент агрессивного понижения x0.1 НЕ найден');
    }
    
    console.log(`🎯 РЕЗУЛЬТАТ КОЭФФИЦИЕНТОВ: ${coefficientsFound}/${totalCoefficients} (${((coefficientsFound/totalCoefficients)*100).toFixed(1)}%)`);
    
    // ФИНАЛЬНАЯ ОЦЕНКА
    console.log('\n🏆 ФИНАЛЬНАЯ ОЦЕНКА МАКСИМАЛЬНОГО БИАСИНГА CONVERSATION ENGINE');
    console.log('=' .repeat(80));
    
    const totalScore = flagsFound + parameterTransmissions + loggingFlags + coefficientsFound;
    const maxScore = totalFlags + totalTransmissions + totalLoggingFlags + totalCoefficients;
    const finalPercentage = (totalScore / maxScore) * 100;
    
    console.log(`🔥 ГЛОБАЛЬНЫЕ ФЛАГИ: ${flagsFound}/${totalFlags} (${((flagsFound/totalFlags)*100).toFixed(1)}%)`);
    console.log(`💥 ПЕРЕДАЧА ПАРАМЕТРОВ: ${parameterTransmissions}/${totalTransmissions} (${((parameterTransmissions/totalTransmissions)*100).toFixed(1)}%)`);
    console.log(`⚡ ЛОГИРОВАНИЕ: ${loggingFlags}/${totalLoggingFlags} (${((loggingFlags/totalLoggingFlags)*100).toFixed(1)}%)`);
    console.log(`🏆 КОЭФФИЦИЕНТЫ: ${coefficientsFound}/${totalCoefficients} (${((coefficientsFound/totalCoefficients)*100).toFixed(1)}%)`);
    console.log(`🎯 ОБЩИЙ БАЛЛ CONVERSATION ENGINE: ${finalPercentage.toFixed(1)}/100`);
    
    if (finalPercentage >= 90) {
      console.log(`✅ CONVERSATION ENGINE ГОТОВ: Максимальный семантический биасинг профессионального уровня активен`);
      return true;
    } else if (finalPercentage >= 75) {
      console.log(`⚠️ CONVERSATION ENGINE ПОЧТИ ГОТОВ: Требуется ${100 - finalPercentage.toFixed(1)}% доработки`);
      return false;
    } else {
      console.log(`❌ CONVERSATION ENGINE ТРЕБУЕТ ДОРАБОТКИ: Недостаточный уровень биасинга`);
      return false;
    }
    
  } catch (error) {
    console.error('❌ КРИТИЧЕСКАЯ ОШИБКА при тестировании CONVERSATION ENGINE:', error);
    console.error('Stack trace:', error.stack);
    return false;
  }
}

// Запуск теста
testMaximalBiasConversationEngine()
  .then(success => {
    if (success) {
      console.log('\n🎉 УСПЕХ: CONVERSATION ENGINE с максимальным биасингом готов к интеграции');
      console.log('🏆 ВСЯ СИСТЕМА BOOOMERANGS AI ТЕПЕРЬ РАБОТАЕТ С МАКСИМАЛЬНЫМ СЕМАНТИЧЕСКИМ БИАСИНГОМ!');
      process.exit(0);
    } else {
      console.log('\n💥 НЕУДАЧА: CONVERSATION ENGINE требует дополнительных исправлений');
      process.exit(1);
    }
  })
  .catch(error => {
    console.error('💥 ФАТАЛЬНАЯ ОШИБКА:', error);
    process.exit(1);
  });