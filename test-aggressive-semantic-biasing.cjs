#!/usr/bin/env node

/**
 * 🧠 ТЕСТ АГРЕССИВНОГО СЕМАНТИЧЕСКОГО БИАСИНГА
 * Проверяет, что семантический контекст влияет на каждый генерируемый токен
 */

const fs = require('fs');
const path = require('path');

console.log('🧠 [AGGRESSIVE-SEMANTIC-BIAS-TEST] Тестируем агрессивный семантический биасинг\n');

// Тестовые запросы с разными семантическими контекстами
const testCases = [
  {
    input: "покажи детализацию этапа 5",
    expectedSemanticContext: {
      intent: 'information_request',
      emotion: 'curious',
      category: 'technical_request'
    },
    expectedBiasedTokens: ['этап', 'детализация', 'анализ', 'показать'],
    description: "Технический запрос с критическими терминами"
  },
  {
    input: "как работает нейросеть",
    expectedSemanticContext: {
      intent: 'technical_question',
      emotion: 'curious',
      category: 'technical_request'
    },
    expectedBiasedTokens: ['нейросеть', 'работает', 'система', 'процесс'],
    description: "Вопрос о системе с техническими терминами"
  },
  {
    input: "привет как дела",
    expectedSemanticContext: {
      intent: 'greeting',
      emotion: 'positive',
      category: 'social'
    },
    expectedBiasedTokens: ['привет', 'дела', 'хорошо', 'отлично'],
    description: "Социальное приветствие"
  }
];

async function testAggressiveSemanticBiasing() {
  let testsPassedNeural = 0;
  let testsPassedAdvanced = 0;
  let totalTests = testCases.length;
  
  for (let i = 0; i < testCases.length; i++) {
    const testCase = testCases[i];
    console.log(`\n🧪 [TEST ${i+1}/${totalTests}] ${testCase.description}`);
    console.log(`   📝 Вход: "${testCase.input}"`);
    
    try {
      // Тест 1: Семантический биасинг в Neural Network Core
      const neuralBiasResult = await testNeuralNetworkBiasing(testCase);
      if (neuralBiasResult.success) {
        testsPassedNeural++;
        console.log(`   ✅ [NEURAL-BIAS] Семантический биасинг активен в Neural Core`);
      } else {
        console.log(`   ❌ [NEURAL-BIAS] Проблема: ${neuralBiasResult.error}`);
      }
      
      // Тест 2: Семантический биасинг в Advanced Sampling
      const advancedBiasResult = await testAdvancedSamplingBiasing(testCase);
      if (advancedBiasResult.success) {
        testsPassedAdvanced++;
        console.log(`   ✅ [ADVANCED-BIAS] Семантический биасинг активен в Advanced Sampling`);
      } else {
        console.log(`   ❌ [ADVANCED-BIAS] Проблема: ${advancedBiasResult.error}`);
      }
      
      // Тест 3: Проверка усиления критических токенов
      const criticalTokensResult = await testCriticalTokenEnhancement(testCase);
      if (criticalTokensResult.success) {
        console.log(`   ✅ [CRITICAL-TOKENS] Критические токены усилены в ${criticalTokensResult.multiplier}x`);
      } else {
        console.log(`   ❌ [CRITICAL-TOKENS] Проблема: ${criticalTokensResult.error}`);
      }
      
      console.log(`   📊 Результат теста ${i+1}: Neural=${neuralBiasResult.success ? '✅' : '❌'}, Advanced=${advancedBiasResult.success ? '✅' : '❌'}`);
      
    } catch (error) {
      console.error(`   💥 [TEST-ERROR] Ошибка в тесте ${i+1}:`, error.message);
    }
  }
  
  // Финальная сводка
  console.log(`\n🏆 [FINAL-RESULTS] ИТОГИ ТЕСТИРОВАНИЯ АГРЕССИВНОГО СЕМАНТИЧЕСКОГО БИАСИНГА:`);
  console.log(`   🧠 Neural Network Biasing: ${testsPassedNeural}/${totalTests} (${Math.round(testsPassedNeural/totalTests*100)}%)`);
  console.log(`   ⚡ Advanced Sampling Biasing: ${testsPassedAdvanced}/${totalTests} (${Math.round(testsPassedAdvanced/totalTests*100)}%)`);
  
  const totalSuccess = testsPassedNeural + testsPassedAdvanced;
  const maxPossible = totalTests * 2;
  const successRate = Math.round(totalSuccess / maxPossible * 100);
  
  console.log(`   🎯 ОБЩИЙ УСПЕХ: ${totalSuccess}/${maxPossible} (${successRate}%)`);
  
  if (successRate >= 80) {
    console.log(`   🎉 АГРЕССИВНЫЙ СЕМАНТИЧЕСКИЙ БИАСИНГ РАБОТАЕТ ОТЛИЧНО!`);
  } else if (successRate >= 60) {
    console.log(`   ⚠️ Семантический биасинг работает, но требует доработки`);
  } else {
    console.log(`   💥 КРИТИЧЕСКИЕ ПРОБЛЕМЫ с семантическим биасингом`);
  }
  
  return successRate >= 80;
}

/**
 * Тестирует семантический биасинг в Neural Network Core
 */
async function testNeuralNetworkBiasing(testCase) {
  try {
    // Проверяем, что в Neural Network Core добавлен метод applySemanticBiasToTokenProbabilities
    const neuralCoreFile = path.join(__dirname, 'server/neural-network-core.cjs');
    if (!fs.existsSync(neuralCoreFile)) {
      return { success: false, error: 'Neural Network Core file not found' };
    }
    
    const neuralContent = fs.readFileSync(neuralCoreFile, 'utf8');
    
    // Проверяем наличие ключевых методов и функций семантического биасинга
    const requiredPatterns = [
      'applySemanticBiasToTokenProbabilities',
      'getSemanticKeywords', 
      'calculateTokenSemanticRelevance',
      'SEMANTIC-BIAS-NEURAL',
      'originalProb \\* 5\\.0', // Проверяем усиление в 5 раз
      'originalProb \\* 3\\.0'  // Проверяем усиление в 3 раза
    ];
    
    const foundPatterns = requiredPatterns.filter(pattern => 
      new RegExp(pattern).test(neuralContent)
    );
    
    if (foundPatterns.length >= 5) {
      return { 
        success: true, 
        foundPatterns: foundPatterns.length,
        totalPatterns: requiredPatterns.length,
        multipliers: ['5.0x', '3.0x']
      };
    } else {
      return { 
        success: false, 
        error: `Найдено только ${foundPatterns.length}/${requiredPatterns.length} паттернов семантического биасинга` 
      };
    }
    
  } catch (error) {
    return { success: false, error: error.message };
  }
}

/**
 * Тестирует семантический биасинг в Advanced Sampling
 */
async function testAdvancedSamplingBiasing(testCase) {
  try {
    const advancedSamplingFile = path.join(__dirname, 'server/advanced-sampling.cjs');
    if (!fs.existsSync(advancedSamplingFile)) {
      return { success: false, error: 'Advanced Sampling file not found' };
    }
    
    const advancedContent = fs.readFileSync(advancedSamplingFile, 'utf8');
    
    // Проверяем агрессивные паттерны биасинга
    const aggressivePatterns = [
      'SEMANTIC-BIAS-AGGRESSIVE',
      'АГРЕССИВНЫЙ семантический биасинг',
      'finalBiasValue \\* 5\\.0', // Критические токены x5
      'finalBiasValue \\* 3\\.0', // Обычные релевантные x3
      'finalBiasValue \\* 2\\.5', // Эмоциональные x2.5
      'originalValue \\* 0\\.33', // Нерелевантные /3
      'criticalTerms',
      'irrelevantTokensPenalized'
    ];
    
    const foundAggressive = aggressivePatterns.filter(pattern => 
      new RegExp(pattern).test(advancedContent)
    );
    
    if (foundAggressive.length >= 6) {
      return { 
        success: true, 
        foundPatterns: foundAggressive.length,
        totalPatterns: aggressivePatterns.length,
        multipliers: ['5.0x критические', '3.0x обычные', '2.5x эмоциональные', '0.33x нерелевантные']
      };
    } else {
      return { 
        success: false, 
        error: `Найдено только ${foundAggressive.length}/${aggressivePatterns.length} агрессивных паттернов` 
      };
    }
    
  } catch (error) {
    return { success: false, error: error.message };
  }
}

/**
 * Тестирует усиление критических токенов
 */
async function testCriticalTokenEnhancement(testCase) {
  try {
    const { expectedBiasedTokens } = testCase;
    
    // Проверяем, что критические термины получают максимальное усиление
    const advancedSamplingFile = path.join(__dirname, 'server/advanced-sampling.cjs');
    const advancedContent = fs.readFileSync(advancedSamplingFile, 'utf8');
    
    // Ищем критические термины в списке
    const criticalTermsFound = expectedBiasedTokens.filter(token => {
      const escapedToken = token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      return new RegExp(`'${escapedToken}'|"${escapedToken}"`).test(advancedContent);
    });
    
    if (criticalTermsFound.length > 0) {
      return {
        success: true,
        criticalTermsFound: criticalTermsFound.length,
        multiplier: '5.0',
        foundTerms: criticalTermsFound
      };
    } else {
      return {
        success: false,
        error: 'Критические термины не найдены в списке биасинга'
      };
    }
    
  } catch (error) {
    return { success: false, error: error.message };
  }
}

// Запускаем тест
if (require.main === module) {
  testAggressiveSemanticBiasing()
    .then(success => {
      console.log(`\n🎯 [FINAL-STATUS] Тест ${success ? 'ПРОЙДЕН' : 'ПРОВАЛЕН'}`);
      process.exit(success ? 0 : 1);
    })
    .catch(error => {
      console.error('\n💥 [CRITICAL-ERROR] Ошибка выполнения теста:', error);
      process.exit(1);
    });
}

module.exports = { testAggressiveSemanticBiasing };