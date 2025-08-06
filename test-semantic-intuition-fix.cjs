#!/usr/bin/env node

/**
 * 🔮 ТЕСТ ИСПРАВЛЕНИЙ ЭТАП 2: Semantic Intuition
 * Проверяем все исправленные проблемы без заглушек
 */

console.log('🔮 ===== ТЕСТ ИСПРАВЛЕНИЙ ЭТАП 2: Semantic Intuition =====');

async function testSemanticIntuitionFixes() {
  try {
    console.log('\n🔍 1. Тестируем SemanticIntuition напрямую...');

    // Импортируем исправленный модуль
    const { SemanticIntuition } = require('./server/semantic-memory/semantic-intuition.cjs');
    const intuitionInstance = new SemanticIntuition();

    // Подготавливаем тестовые данные (как из ЭТАП 1)
    const testAnalysis = {
      intent: 'greeting',
      category: 'simple_greeting', 
      emotion: 'friendly',
      confidence: 100, // из ЭТАП 1
      entities: [
        { type: 'greeting', value: 'здравствуй' }
      ]
    };

    console.log('📥 Входные данные:', JSON.stringify(testAnalysis, null, 2));

    // ===== ТЕСТ ОСНОВНОГО МЕТОДА =====
    console.log('\n🔮 2. Тестируем generateIntuition()...');
    const intuition = await intuitionInstance.generateIntuition(testAnalysis);

    console.log('\n✅ РЕЗУЛЬТАТЫ ТЕСТИРОВАНИЯ:');
    console.log(`📊 Confidence: ${intuition.confidence} (ожидаем > 0.7)`);
    console.log(`🎯 Unexpressed desires: ${intuition.unexpressed_desires?.length || 0} (ожидаем > 0)`);
    console.log(`💡 Insights: ${intuition.insights?.length || 0}`);
    console.log(`🔗 Semantic leaps: ${intuition.semanticLeaps?.length || 0}`);
    console.log(`🎭 Anticipated needs: ${intuition.anticipatedNeeds?.length || 0}`);
    console.log(`🎪 Hidden intentions: ${intuition.hiddenIntentions?.length || 0}`);

    // ===== ДЕТАЛЬНАЯ ПРОВЕРКА ИСПРАВЛЕНИЙ =====
    console.log('\n🔍 3. ДЕТАЛЬНАЯ ПРОВЕРКА ИСПРАВЛЕНИЙ:');

    // ИСПРАВЛЕНИЕ 1: confidence должно быть > 0
    if (intuition.confidence > 0) {
      console.log(`✅ ИСПРАВЛЕНИЕ 1: confidence=${intuition.confidence} (больше 0) ✓`);
    } else {
      console.log(`❌ ОШИБКА 1: confidence=${intuition.confidence} (все еще 0!)`);
    }

    // ИСПРАВЛЕНИЕ 2: unexpressed_desires должно существовать
    if (intuition.unexpressed_desires && Array.isArray(intuition.unexpressed_desires)) {
      console.log(`✅ ИСПРАВЛЕНИЕ 2: unexpressed_desires существует и содержит ${intuition.unexpressed_desires.length} элементов ✓`);
      
      // Проверяем структуру элементов
      if (intuition.unexpressed_desires.length > 0) {
        const firstDesire = intuition.unexpressed_desires[0];
        console.log(`📝 Пример желания:`, JSON.stringify(firstDesire, null, 2));
        
        if (firstDesire.desire && firstDesire.confidence && firstDesire.reasoning) {
          console.log(`✅ Структура unexpressed_desires корректна ✓`);
        } else {
          console.log(`❌ Неправильная структура unexpressed_desires`);
        }
      }
    } else {
      console.log(`❌ ОШИБКА 2: unexpressed_desires отсутствует или не массив!`);
    }

    // ИСПРАВЛЕНИЕ 3: anticipatedNeeds должны быть релевантными для greeting
    if (intuition.anticipatedNeeds && intuition.anticipatedNeeds.length > 0) {
      console.log(`✅ ИСПРАВЛЕНИЕ 3: anticipatedNeeds содержит ${intuition.anticipatedNeeds.length} релевантных потребностей ✓`);
      console.log(`📋 Потребности: ${intuition.anticipatedNeeds.slice(0, 3).join(', ')}...`);
    } else {
      console.log(`❌ ОШИБКА 3: anticipatedNeeds пустой или отсутствует`);
    }

    // ===== ТЕСТ СОВМЕСТИМОСТИ С CONVERSATION-ENGINE =====
    console.log('\n🤝 4. ТЕСТ СОВМЕСТИМОСТИ С CONVERSATION-ENGINE:');
    
    // Проверяем наличие всех ожидаемых полей
    const expectedFields = [
      'confidence', 'unexpressed_desires', 'anticipatedNeeds', 
      'hiddenIntentions', 'insights', 'semanticLeaps'
    ];
    
    let compatibilityScore = 0;
    expectedFields.forEach(field => {
      if (intuition[field] !== undefined) {
        console.log(`✅ Поле ${field}: ✓`);
        compatibilityScore++;
      } else {
        console.log(`❌ Отсутствует поле ${field}`);
      }
    });

    console.log(`\n📊 СОВМЕСТИМОСТЬ: ${compatibilityScore}/${expectedFields.length} полей ✓`);

    // ===== ФИНАЛЬНАЯ ОЦЕНКА =====
    console.log('\n🎯 5. ФИНАЛЬНАЯ ОЦЕНКА ИСПРАВЛЕНИЙ:');
    
    let score = 0;
    let maxScore = 4;

    if (intuition.confidence > 0.7) score++;
    if (intuition.unexpressed_desires && intuition.unexpressed_desires.length > 0) score++;
    if (intuition.anticipatedNeeds && intuition.anticipatedNeeds.length > 0) score++;
    if (compatibilityScore === expectedFields.length) score++;

    console.log(`🏆 ОБЩИЙ СЧЕТ: ${score}/${maxScore}`);
    
    if (score === maxScore) {
      console.log(`\n🎉 ВСЕ ИСПРАВЛЕНИЯ РАБОТАЮТ ИДЕАЛЬНО! ЭТАП 2 ГОТОВ ✅`);
    } else if (score >= maxScore * 0.75) {
      console.log(`\n✅ Большинство исправлений работает, есть мелкие недочеты`);
    } else {
      console.log(`\n❌ Критические ошибки остались, требуются дополнительные исправления`);
    }

    return intuition;

  } catch (error) {
    console.error('❌ КРИТИЧЕСКАЯ ОШИБКА при тестировании:', error.message);
    console.error('📄 Stack trace:', error.stack);
    throw error;
  }
}

// Запускаем тест
testSemanticIntuitionFixes()
  .then(result => {
    console.log('\n🎊 ТЕСТИРОВАНИЕ ЗАВЕРШЕНО УСПЕШНО');
    process.exit(0);
  })
  .catch(error => {
    console.error('\n💥 ТЕСТИРОВАНИЕ ПРОВАЛЕНО:', error.message);
    process.exit(1);
  });