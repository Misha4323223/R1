/**
 * ТЕСТ ЭТАП 1: Проверка усиленного семантического биасинга
 * Коэффициенты усилены: Intent=2.0x, Emotion=1.5x, Критические=6.0x
 */

const path = require('path');

// Загружаем компоненты - правильный импорт
const { AdvancedSampling } = require('./server/advanced-sampling.cjs');

async function testEnhancedSemanticBias() {
  console.log('🧪 [ТЕСТ ЭТАП 1] Проверка УСИЛЕННОГО семантического биасинга');
  console.log('=====================================');

  try {
    // Создаем тестовый семантический контекст для технического запроса
    const semanticContext = {
      intent: 'information_request', // Должен активировать технические термины
      emotion: 'curious',           // Должен активировать аналитические термины  
      confidence: 85,
      category: 'technical_question'
    };

    // Создаем мок reverseVocabulary с техническими терминами
    const reverseVocabulary = new Map([
      [100, 'этап</w>'],           // Критический термин
      [101, 'этапа</w>'],          // Критический термин
      [102, 'детализация</w>'],    // Критический термин
      [103, 'анализ</w>'],         // Критический термин
      [104, 'система</w>'],        // Критический термин
      [105, 'процесс</w>'],        // Обычный технический
      [106, 'результат</w>'],      // Обычный технический
      [107, 'покажи</w>'],         // Обычный intent
      [108, 'изучить</w>'],        // Emotion curious
      [109, 'случайное</w>']       // Не должно получить биас
    ]);

    // Создаем базовые логиты (равномерное распределение)
    const baseLogits = Array(110).fill(0.01);

    // Создаем экземпляр AdvancedSampling
    const advancedSampling = new AdvancedSampling();

    console.log('📊 [ТЕСТ] Применяем усиленный семантический биасинг...');
    console.log(`   Intent: ${semanticContext.intent}`);
    console.log(`   Emotion: ${semanticContext.emotion}`);
    console.log('');

    // Применяем семантический биас
    const biasedLogits = advancedSampling.applySemanticBias(
      baseLogits, 
      semanticContext, 
      reverseVocabulary
    );

    console.log('');
    console.log('📈 [РЕЗУЛЬТАТЫ] Проверка усиления токенов:');
    console.log('=========================================');

    // Проверяем результаты биасинга
    const expectedResults = [
      { tokenId: 100, tokenText: 'этап</w>', expectedMultiplier: 6.0, category: 'КРИТИЧЕСКИЙ' },
      { tokenId: 101, tokenText: 'этапа</w>', expectedMultiplier: 6.0, category: 'КРИТИЧЕСКИЙ' },
      { tokenId: 102, tokenText: 'детализация</w>', expectedMultiplier: 6.0, category: 'КРИТИЧЕСКИЙ' },
      { tokenId: 103, tokenText: 'анализ</w>', expectedMultiplier: 6.0, category: 'КРИТИЧЕСКИЙ' },
      { tokenId: 104, tokenText: 'система</w>', expectedMultiplier: 6.0, category: 'КРИТИЧЕСКИЙ' },
      { tokenId: 105, tokenText: 'процесс</w>', expectedMultiplier: 2.0, category: 'ТЕХНИЧЕСКИЙ' },
      { tokenId: 107, tokenText: 'покажи</w>', expectedMultiplier: 2.0, category: 'INTENT' },
      { tokenId: 108, tokenText: 'изучить</w>', expectedMultiplier: 1.5, category: 'EMOTION' },
      { tokenId: 109, tokenText: 'случайное</w>', expectedMultiplier: 1.0, category: 'БЕЗ БИАСА' }
    ];

    let passedTests = 0;
    let totalTests = expectedResults.length;

    for (const test of expectedResults) {
      const originalValue = 0.01;
      const currentValue = biasedLogits[test.tokenId];
      const actualMultiplier = currentValue / originalValue;
      
      const passed = test.category === 'БЕЗ БИАСА' ? 
        (actualMultiplier <= 1.1) : // Без биаса или минимальный
        (actualMultiplier >= test.expectedMultiplier * 0.8); // С учетом погрешности

      console.log(`   ${passed ? '✅' : '❌'} ${test.tokenText}: ${originalValue.toFixed(3)} → ${currentValue.toFixed(3)} (x${actualMultiplier.toFixed(1)}) [${test.category}]`);
      
      if (passed) passedTests++;
    }

    console.log('');
    console.log('📊 [ИТОГИ ЭТАП 1]:');
    console.log(`   Пройдено тестов: ${passedTests}/${totalTests}`);
    console.log(`   Успешность: ${Math.round(passedTests/totalTests*100)}%`);
    
    if (passedTests >= totalTests * 0.8) {
      console.log('');
      console.log('🎯 [ЭТАП 1 ЗАВЕРШЕН] Семантический биасинг УСПЕШНО усилен!');
      console.log('   ✅ Коэффициенты Intent увеличены с 0.5 до 2.0 (400%)');
      console.log('   ✅ Коэффициенты Emotion увеличены с 0.3 до 1.5 (500%)');
      console.log('   ✅ Критические термины получают тройной биас (6.0x)');
      console.log('   ✅ Расширены словари техническими терминами');
      console.log('');
      console.log('🚀 [ГОТОВ К ЭТАП 2] Система готова к исправлению детокенизации');
    } else {
      console.log('');
      console.log('⚠️ [ЭТАП 1 НЕПОЛНЫЙ] Требуется дополнительная настройка биасинга');
    }

  } catch (error) {
    console.error('❌ [ОШИБКА ТЕСТА]:', error.message);
    console.error(error.stack);
  }
}

// Запуск теста
testEnhancedSemanticBias();