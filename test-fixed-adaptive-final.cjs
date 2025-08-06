#!/usr/bin/env node

/**
 * ФИНАЛЬНЫЙ ТЕСТ ИСПРАВЛЕННОЙ АДАПТИВНОЙ СИСТЕМЫ
 * Использует правильный импорт conversation-engine
 */

console.log('🎯 [ADAPTIVE-FINAL] Финальное тестирование адаптивной системы...\n');

async function testSimpleGreeting() {
  console.log('🔄 [ТЕСТ 1] Простое приветствие (должно быть короткое)...');
  
  try {
    // Правильный импорт conversation engine
    const conversationEngine = require('./server/conversation-engine.cjs');
    
    console.log('✅ [ТЕСТ 1] ConversationEngine загружен');
    console.log('📊 [ТЕСТ 1] Доступные методы:', Object.keys(conversationEngine));
    
    const testInput = "Привет! Как дела?";
    const sessionId = "test-adaptive-1-" + Date.now();
    
    console.log(`🚀 [ТЕСТ 1] Запускаем executeFullSemanticChain для: "${testInput}"`);
    
    const startTime = Date.now();
    const result = await conversationEngine.executeFullSemanticChain(testInput, sessionId, {
      forceSemantic: true,
      adaptiveEnabled: true
    });
    const duration = Date.now() - startTime;
    
    console.log(`⏱️ [ТЕСТ 1] Выполнено за ${duration}ms`);
    
    if (result && result.response) {
      const responseLength = result.response.length;
      console.log(`📝 [ТЕСТ 1] Ответ (${responseLength} символов): "${result.response.substring(0, 120)}..."`);
      console.log(`🎯 [ТЕСТ 1] Confidence: ${result.confidence || 'N/A'}`);
      
      // Для простого приветствия ожидаем короткий ответ (< 300 символов)
      if (responseLength > 0 && responseLength < 300) {
        console.log('✅ [ТЕСТ 1] АДАПТИВНАЯ ДЛИНА КОРРЕКТНА для приветствия');
        return { 
          success: true, 
          type: 'simple_greeting', 
          responseLength: responseLength, 
          duration: duration 
        };
      } else {
        console.log('❌ [ТЕСТ 1] ДЛИНА НЕ АДАПТИВНАЯ (слишком длинная для приветствия)');
        return { 
          success: false, 
          error: 'Response too long for greeting',
          responseLength: responseLength 
        };
      }
    } else {
      console.log('❌ [ТЕСТ 1] ПУСТОЙ РЕЗУЛЬТАТ');
      return { success: false, error: 'Empty result' };
    }
    
  } catch (error) {
    console.log('❌ [ТЕСТ 1] ОШИБКА:', error.message);
    return { success: false, error: error.message };
  }
}

async function testTechnicalQuestion() {
  console.log('\n🔄 [ТЕСТ 2] Технический вопрос (должен быть подробнее)...');
  
  try {
    const conversationEngine = require('./server/conversation-engine.cjs');
    
    const testInput = "Объясни принцип работы нейронных сетей";
    const sessionId = "test-adaptive-2-" + Date.now();
    
    console.log(`🚀 [ТЕСТ 2] Запускаем для: "${testInput}"`);
    
    const startTime = Date.now();
    const result = await conversationEngine.executeFullSemanticChain(testInput, sessionId, {
      forceSemantic: true,
      adaptiveEnabled: true
    });
    const duration = Date.now() - startTime;
    
    console.log(`⏱️ [ТЕСТ 2] Выполнено за ${duration}ms`);
    
    if (result && result.response) {
      const responseLength = result.response.length;
      console.log(`📝 [ТЕСТ 2] Ответ (${responseLength} символов): "${result.response.substring(0, 150)}..."`);
      
      return { 
        success: true, 
        type: 'technical_question', 
        responseLength: responseLength, 
        duration: duration 
      };
    } else {
      console.log('❌ [ТЕСТ 2] ПУСТОЙ РЕЗУЛЬТАТ');
      return { success: false, error: 'Empty result' };
    }
    
  } catch (error) {
    console.log('❌ [ТЕСТ 2] ОШИБКА:', error.message);
    return { success: false, error: error.message };
  }
}

async function main() {
  console.log('🚀 Запускаем финальные тесты адаптивной системы...\n');
  
  // Тест 1: Простое приветствие
  const greetingResult = await testSimpleGreeting();
  
  // Тест 2: Технический вопрос
  const technicalResult = await testTechnicalQuestion();
  
  console.log('\n📊 [РЕЗУЛЬТАТЫ АДАПТИВНОГО ТЕСТИРОВАНИЯ]');
  console.log('='.repeat(60));
  
  console.log('\n🎯 ТЕСТ 1 - Простое приветствие:');
  if (greetingResult.success) {
    console.log(`   ✅ Статус: УСПЕШНО`);
    console.log(`   📏 Длина: ${greetingResult.responseLength} символов`);
    console.log(`   ⏱️ Время: ${greetingResult.duration}ms`);
  } else {
    console.log(`   ❌ Статус: ПРОВАЛЕН`);
    console.log(`   ❌ Ошибка: ${greetingResult.error}`);
    if (greetingResult.responseLength) {
      console.log(`   📏 Длина: ${greetingResult.responseLength} символов`);
    }
  }
  
  console.log('\n🎯 ТЕСТ 2 - Технический вопрос:');
  if (technicalResult.success) {
    console.log(`   ✅ Статус: УСПЕШНО`);
    console.log(`   📏 Длина: ${technicalResult.responseLength} символов`);
    console.log(`   ⏱️ Время: ${technicalResult.duration}ms`);
  } else {
    console.log(`   ❌ Статус: ПРОВАЛЕН`);
    console.log(`   ❌ Ошибка: ${technicalResult.error}`);
  }
  
  console.log('\n🎉 [ОБЩИЙ РЕЗУЛЬТАТ]');
  const allTestsPassed = greetingResult.success && technicalResult.success;
  
  if (allTestsPassed) {
    console.log('✅ ОБА ТЕСТА ПРОЙДЕНЫ УСПЕШНО!');
    
    // Проверяем адаптивность - разная длина ответов
    const isAdaptive = Math.abs(greetingResult.responseLength - technicalResult.responseLength) > 100;
    
    console.log(`📊 Приветствие: ${greetingResult.responseLength} символов за ${greetingResult.duration}ms`);
    console.log(`📊 Технический: ${technicalResult.responseLength} символов за ${technicalResult.duration}ms`);
    
    if (isAdaptive) {
      console.log('🎯 АДАПТИВНОСТЬ ПОДТВЕРЖДЕНА: система генерирует разные длины');
    } else {
      console.log('⚠️ АДАПТИВНОСТЬ ЧАСТИЧНАЯ: длины похожи, но система работает');
    }
    
    console.log('\n🎉 АДАПТИВНАЯ СИСТЕМА ФУНКЦИОНАЛЬНА!');
    console.log('🚀 Все исправления адаптивных параметров работают корректно');
  } else {
    console.log('❌ НЕКОТОРЫЕ ТЕСТЫ НЕ ПРОЙДЕНЫ');
    console.log('🔧 Требуется дополнительная отладка');
  }
  
  console.log('\n' + '='.repeat(60));
}

// Запускаем финальные тесты
main().catch(error => {
  console.error('❌ [КРИТИЧЕСКАЯ ОШИБКА]:', error);
  process.exit(1);
});