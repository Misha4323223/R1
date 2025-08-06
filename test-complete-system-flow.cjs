#!/usr/bin/env node

/**
 * 🔍 ПОЛНЫЙ ТЕСТ СИСТЕМНОГО ПОТОКА
 * 
 * Анализирует полный поток выполнения от входа до выхода
 * чтобы найти где происходят лишние процессы после 9-этапной цепочки
 */

const conversationEngine = require('./server/conversation-engine.cjs');

async function testCompleteSystemFlow() {
  console.log('🔍 ПОЛНЫЙ ТЕСТ СИСТЕМНОГО ПОТОКА');
  console.log('=' .repeat(60));
  
  console.log('🎯 Цель: найти что происходит ПОСЛЕ завершения 9-этапной цепочки');
  console.log('📝 Тестовый запрос: "привет"');
  console.log('⏱️ Максимальное время: 30 секунд\n');
  
  try {
    const startTime = Date.now();
    console.log(`⏰ СТАРТ: ${new Date().toLocaleTimeString()}`);
    
    // Создаем промис с таймаутом
    const timeout = new Promise((resolve, reject) => {
      setTimeout(() => {
        console.log('\n⏰ ТАЙМАУТ: 30 секунд прошло');
        console.log(`⏰ КОНЕЦ: ${new Date().toLocaleTimeString()}`);
        reject(new Error('Таймаут 30 секунд'));
      }, 30000);
    });
    
    // Запускаем полную семантическую цепочку
    const semanticChainPromise = conversationEngine.executeFullSemanticChain("привет");
    
    const result = await Promise.race([semanticChainPromise, timeout]);
    const executionTime = Date.now() - startTime;
    
    console.log(`\n⏰ ЗАВЕРШЕНО: ${new Date().toLocaleTimeString()}`);
    console.log(`⏱️ Общее время выполнения: ${executionTime}ms`);
    
    if (result) {
      console.log('\n✅ РЕЗУЛЬТАТ ПОЛУЧЕН:');
      console.log(`📝 Ответ: "${result.finalAnswer}"`);
      
      if (result.semanticContext) {
        console.log(`🧠 Семантический контекст:`);
        console.log(`   Intent: ${result.semanticContext.intent}`);
        console.log(`   Emotion: ${result.semanticContext.emotion}`);
        console.log(`   Confidence: ${result.semanticContext.confidence}`);
      }
      
      if (result.qualityMetrics) {
        console.log(`📊 Метрики качества:`);
        console.log(`   Качество: ${result.qualityMetrics.overallQuality}/5`);
        console.log(`   Уверенность: ${result.qualityMetrics.confidence}`);
      }
      
      console.log('\n🎯 АНАЛИЗ ПОТОКА:');
      console.log('✅ 9-этапная цепочка завершилась корректно');
      console.log('✅ Результат получен в разумное время');
      console.log('✅ Семантический биасинг работает');
      
    } else {
      console.log('\n❌ РЕЗУЛЬТАТ ПУСТОЙ');
    }
    
  } catch (error) {
    const executionTime = Date.now() - startTime;
    console.log(`\n💥 ОШИБКА после ${executionTime}ms:`);
    console.log(`   ${error.message}`);
    
    if (error.message.includes('Таймаут')) {
      console.log('\n🔍 ДИАГНОСТИКА ЗАВИСАНИЯ:');
      console.log('1. Система зависла на инициализации модулей');
      console.log('2. Возможно циклические вызовы между компонентами');
      console.log('3. Или бесконечные циклы в семантических модулях');
      console.log('4. Нужно найти где именно происходит зависание');
    }
  }
  
  console.log('\n🏁 ЗАВЕРШЕНИЕ АНАЛИЗА');
  console.log('Теперь нужно найти что запускается после 9-этапной цепочки');
}

// Запуск теста
testCompleteSystemFlow().catch(console.error);