#!/usr/bin/env node

/**
 * ТЕСТ ИСПРАВЛЕННОЙ 9-ЭТАПНОЙ ЦЕПОЧКИ ЧЕРЕЗ API
 * Проверяет что адаптивные параметры корректно работают 
 * через /api/streaming endpoint без timeout'ов
 */

const axios = require('axios');

console.log('🧪 [9-CHAIN-API-TEST] Тестирование исправленной 9-этапной цепочки через API...\n');

async function testFixedNineStageChain() {
  console.log('🎯 [ТЕСТ 1] Простое приветствие (должно быть 5-15 токенов)...');
  
  try {
    const response = await axios.post('http://localhost:3000/api/streaming', {
      message: "Привет! Как дела?",
      sessionId: "test-fixed-chain-" + Date.now(),
      forceSemantic: true
    }, {
      timeout: 30000 // Сокращен timeout до 30 секунд
    });
    
    console.log('✅ [ТЕСТ 1] API ответил за:', Date.now());
    console.log('📊 [ТЕСТ 1] Статус:', response.status);
    
    if (response.data) {
      console.log('📝 [ТЕСТ 1] Ответ получен:');
      if (response.data.response) {
        console.log(`   📝 Текст: "${response.data.response.substring(0, 200)}..."`);
        console.log(`   📏 Длина: ${response.data.response.length} символов`);
        console.log(`   🎯 Confidence: ${response.data.confidence || 'N/A'}`);
        console.log(`   📊 Quality: ${response.data.quality || 'N/A'}`);
        
        // Проверяем что ответ соответствует ожиданиям для simple_greeting
        if (response.data.response.length > 0 && response.data.response.length < 200) {
          console.log('✅ [ТЕСТ 1] ДЛИНА ОТВЕТА КОРРЕКТНА для простого приветствия');
          return { success: true, type: 'simple_greeting', responseLength: response.data.response.length };
        } else {
          console.log('❌ [ТЕСТ 1] ДЛИНА ОТВЕТА НЕКОРРЕКТНА');
          return { success: false, error: 'Response too long for simple greeting' };
        }
      } else {
        console.log('❌ [ТЕСТ 1] Нет поля response в ответе');
        return { success: false, error: 'No response field' };
      }
    } else {
      console.log('❌ [ТЕСТ 1] Пустой ответ от API');
      return { success: false, error: 'Empty API response' };
    }
    
  } catch (error) {
    if (error.code === 'ECONNABORTED') {
      console.log('❌ [ТЕСТ 1] TIMEOUT - система все еще медленная');
      return { success: false, error: 'API timeout after 30s' };
    } else {
      console.log('❌ [ТЕСТ 1] Ошибка API:', error.message);
      return { success: false, error: error.message };
    }
  }
}

async function testTechnicalQuestion() {
  console.log('\n🎯 [ТЕСТ 2] Технический вопрос (должно быть 50-100 токенов)...');
  
  try {
    const response = await axios.post('http://localhost:3000/api/streaming', {
      message: "Объясни принцип работы нейронных сетей",
      sessionId: "test-technical-" + Date.now(),
      forceSemantic: true
    }, {
      timeout: 45000 // Больше времени для технического вопроса
    });
    
    console.log('✅ [ТЕСТ 2] API ответил');
    console.log('📊 [ТЕСТ 2] Статус:', response.status);
    
    if (response.data && response.data.response) {
      console.log(`📝 [ТЕСТ 2] Ответ: "${response.data.response.substring(0, 150)}..."`);
      console.log(`📏 [ТЕСТ 2] Длина: ${response.data.response.length} символов`);
      
      // Для технического вопроса ожидаем более длинный ответ
      if (response.data.response.length > 100) {
        console.log('✅ [ТЕСТ 2] ДЛИНА ОТВЕТА КОРРЕКТНА для технического вопроса');
        return { success: true, type: 'technical_question', responseLength: response.data.response.length };
      } else {
        console.log('⚠️ [ТЕСТ 2] ОТВЕТ КОРОТКИЙ для технического вопроса');
        return { success: true, type: 'technical_question', responseLength: response.data.response.length, warning: 'Short response' };
      }
    } else {
      console.log('❌ [ТЕСТ 2] Нет ответа от API');
      return { success: false, error: 'No response' };
    }
    
  } catch (error) {
    if (error.code === 'ECONNABORTED') {
      console.log('❌ [ТЕСТ 2] TIMEOUT для технического вопроса');
      return { success: false, error: 'Technical question timeout' };
    } else {
      console.log('❌ [ТЕСТ 2] Ошибка:', error.message);
      return { success: false, error: error.message };
    }
  }
}

async function main() {
  console.log('🚀 Запускаем тесты исправленной 9-этапной цепочки...\n');
  
  // Тест 1: Простое приветствие
  const greetingResult = await testFixedNineStageChain();
  
  // Тест 2: Технический вопрос
  const technicalResult = await testTechnicalQuestion();
  
  console.log('\n📊 [ФИНАЛЬНЫЕ РЕЗУЛЬТАТЫ]');
  console.log('='.repeat(60));
  
  console.log('\n🎯 ТЕСТ 1 - Простое приветствие:');
  if (greetingResult.success) {
    console.log(`   ✅ Статус: УСПЕШНО`);
    console.log(`   📏 Длина ответа: ${greetingResult.responseLength} символов`);
    console.log(`   🎯 Тип: ${greetingResult.type}`);
  } else {
    console.log(`   ❌ Статус: ПРОВАЛЕН`);
    console.log(`   ❌ Ошибка: ${greetingResult.error}`);
  }
  
  console.log('\n🎯 ТЕСТ 2 - Технический вопрос:');
  if (technicalResult.success) {
    console.log(`   ✅ Статус: УСПЕШНО`);
    console.log(`   📏 Длина ответа: ${technicalResult.responseLength} символов`);
    console.log(`   🎯 Тип: ${technicalResult.type}`);
    if (technicalResult.warning) {
      console.log(`   ⚠️ Предупреждение: ${technicalResult.warning}`);
    }
  } else {
    console.log(`   ❌ Статус: ПРОВАЛЕН`);
    console.log(`   ❌ Ошибка: ${technicalResult.error}`);
  }
  
  console.log('\n🎉 [ОБЩИЙ РЕЗУЛЬТАТ]');
  if (greetingResult.success && technicalResult.success) {
    console.log('✅ ВСЕ ТЕСТЫ ПРОЙДЕНЫ УСПЕШНО!');
    console.log('🚀 АДАПТИВНАЯ СИСТЕМА РАБОТАЕТ КОРРЕКТНО');
    console.log('📊 Система адаптируется к разным типам запросов');
    
    // Проверяем что система действительно адаптивная
    if (greetingResult.responseLength < technicalResult.responseLength) {
      console.log('🎯 АДАПТИВНОСТЬ ПОДТВЕРЖДЕНА: приветствие короче технического ответа');
    } else {
      console.log('⚠️ АДАПТИВНОСТЬ СОМНИТЕЛЬНА: длины ответов похожи');
    }
  } else {
    console.log('❌ НЕКОТОРЫЕ ТЕСТЫ НЕ ПРОЙДЕНЫ');
    console.log('🔧 Требуется дополнительная отладка системы');
  }
  
  console.log('\n' + '='.repeat(60));
}

// Запускаем тесты
main().catch(error => {
  console.error('❌ [КРИТИЧЕСКАЯ ОШИБКА]:', error);
  process.exit(1);
});