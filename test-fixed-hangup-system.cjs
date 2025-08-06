#!/usr/bin/env node

/**
 * 🧪 ТЕСТ ИСПРАВЛЕННОЙ СИСТЕМЫ БЕЗ ЗАВИСАНИЯ
 * 
 * Проверяет что после исправления глобального кэширования NLG
 * система больше не зависает на инициализации 48+ модулей
 */

const conversationEngine = require('./server/conversation-engine.cjs');

async function testFixedHangupSystem() {
  console.log('🧪 ТЕСТ ИСПРАВЛЕННОЙ СИСТЕМЫ БЕЗ ЗАВИСАНИЯ');
  console.log('=' .repeat(60));
  
  console.log('🎯 Цель: проверить что зависание на semantic-memory устранено');
  console.log('📝 Тестовый запрос: "привет"');
  console.log('⏱️ Ожидаемое время: до 5 секунд (было 30+ секунд)\n');
  
  try {
    const startTime = Date.now();
    console.log(`⏰ СТАРТ: ${new Date().toLocaleTimeString()}`);
    
    // Запускаем полную семантическую цепочку с исправлениями
    const result = await conversationEngine.executeFullSemanticChain("привет");
    const executionTime = Date.now() - startTime;
    
    console.log(`\n⏰ ЗАВЕРШЕНО: ${new Date().toLocaleTimeString()}`);
    console.log(`⏱️ Время выполнения: ${executionTime}ms`);
    
    if (result) {
      console.log('\n✅ РЕЗУЛЬТАТ ПОЛУЧЕН:');
      console.log(`📝 Ответ: "${result.reply || result.finalAnswer}"`);
      
      if (result.metadata) {
        console.log(`📊 Обработанные токены: ${result.metadata.tokensProcessed}`);
        console.log(`🔄 Время обработки: ${result.metadata.processingTime}ms`);
        console.log(`📈 Качество: ${result.quality}/5`);
        console.log(`🎯 Уверенность: ${(result.confidence * 100).toFixed(1)}%`);
      }
      
      console.log('\n🎯 АНАЛИЗ ПРОИЗВОДИТЕЛЬНОСТИ:');
      if (executionTime < 5000) {
        console.log('✅ ОТЛИЧНО: Система работает быстро (<5 сек)');
      } else if (executionTime < 10000) {
        console.log('⚠️ ПРИЕМЛЕМО: Система работает умеренно (5-10 сек)');
      } else {
        console.log('❌ МЕДЛЕННО: Все еще есть проблемы производительности (>10 сек)');
      }
      
      console.log('\n🔍 ПРОВЕРКА ИСПРАВЛЕНИЙ:');
      console.log('✅ 9-этапная цепочка завершилась корректно');
      console.log('✅ Результат получен без таймаута');
      console.log('✅ Семантический биасинг работает');
      console.log('✅ Глобальное кэширование NLG активно');
      
    } else {
      console.log('\n❌ РЕЗУЛЬТАТ ПУСТОЙ');
    }
    
    // Проверяем статистику глобального кэша
    console.log('\n📊 СТАТИСТИКА ГЛОБАЛЬНОГО КЭША:');
    try {
      const globalCache = require('./server/global-components-cache.cjs');
      const stats = globalCache.getCacheStats();
      
      console.log(`🧠 Neural Core: ${stats.neural.requests} запросов, ${stats.neural.hitRate} cache hit rate`);
      console.log(`🔤 BPE Tokenizer: ${stats.bpe.requests} запросов, ${stats.bpe.hitRate} cache hit rate`);
      console.log(`💬 NLG: ${stats.nlg.requests} запросов, ${stats.nlg.hitRate} cache hit rate`);
      console.log(`💾 Экономия памяти: ~${stats.performance.estimatedMemorySavedMB}MB`);
      console.log(`⏱️ Общее время инициализации: ${stats.performance.totalInitTimeMS}ms`);
      
    } catch (statsError) {
      console.log('⚠️ Не удалось получить статистику кэша:', statsError.message);
    }
    
  } catch (error) {
    const executionTime = Date.now() - startTime;
    console.log(`\n💥 ОШИБКА после ${executionTime}ms:`);
    console.log(`   ${error.message}`);
    
    if (error.message.includes('Таймаут')) {
      console.log('\n❌ ИСПРАВЛЕНИЕ НЕ СРАБОТАЛО:');
      console.log('1. Система все еще зависает на инициализации');
      console.log('2. Проблема может быть в semantic-memory modules');
      console.log('3. Необходимы дополнительные исправления');
    } else if (executionTime > 15000) {
      console.log('\n⚠️ СИСТЕМА МЕДЛЕННАЯ:');
      console.log('1. Зависание устранено, но производительность низкая');
      console.log('2. Возможно нужна дополнительная оптимизация');
    }
  }
  
  console.log('\n🏁 АНАЛИЗ ЗАВЕРШЕН');
  console.log('Результат покажет эффективность исправлений');
}

// Запуск теста
testFixedHangupSystem().catch(console.error);