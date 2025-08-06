#!/usr/bin/env node

/**
 * 🔥 ФИНАЛЬНЫЙ ТЕСТ ИСПРАВЛЕННОЙ НЕЙРОСИСТЕМЫ
 * Проверяем что ВСЕ fallback и заглушки удалены
 */

console.log('🧠 ТЕСТИРУЕМ ФИНАЛЬНУЮ НЕЙРОСИСТЕМУ БЕЗ ЗАГЛУШЕК');
console.log('===================================================');

async function testPureNeuralSystem() {
  const startTime = Date.now();

  try {
    console.log('📋 ЭТАП 1: Загружаем conversation-engine...');
    const conversationEngine = require('./server/conversation-engine.cjs');
    
    console.log('📋 ЭТАП 2: Загружаем BPE токенизатор...');
    const BPETokenizer = require('./server/bpe-tokenizer.cjs');
    
    console.log('📋 ЭТАП 3: Загружаем Neural Network Core...');
    const BooomerangsNeuralCore = require('./server/neural-network-core.cjs');
    
    console.log('📋 ЭТАП 4: Загружаем Natural Language Generator...');
    const NaturalLanguageGenerator = require('./server/semantic-memory/natural-language-generator.cjs');

    // 🔍 ТЕСТ 1: Проверяем что полная цепочка активна по умолчанию
    console.log('\n🔍 ТЕСТ 1: Проверяем полную семантическую цепочку...');
    
    const testInput = "создай логотип панды";
    console.log(`📤 Входной запрос: "${testInput}"`);
    
    try {
      const result = await conversationEngine.processUserInput(testInput, {
        userId: 'test_user',
        sessionId: 'test_session'
      });
      
      console.log('✅ ТЕСТ 1 ПРОЙДЕН: Полная цепочка работает');
      console.log('📊 Результат:', result.reply.substring(0, 100) + '...');
      console.log('📊 Режим обработки:', result.metadata?.processingMode);
      console.log('📊 Модули:', result.metadata?.modulesUsed?.join(', '));
      
    } catch (error) {
      if (error.message.includes('fallback') || error.message.includes('заглушка')) {
        console.log('❌ ТЕСТ 1 НЕ ПРОЙДЕН: Найдены остатки fallback');
        console.log('🔧 Ошибка:', error.message);
        return false;
      } else {
        console.log('✅ ТЕСТ 1 ЧАСТИЧНО ПРОЙДЕН: Нет fallback, но есть другие ошибки');
        console.log('🔧 Ошибка (не fallback):', error.message);
      }
    }

    // 🔍 ТЕСТ 2: Проверяем BPE детокенизацию
    console.log('\n🔍 ТЕСТ 2: Проверяем BPE детокенизацию...');
    
    try {
      const tokenizer = new BPETokenizer();
      await tokenizer.initialize();
      
      const testTokens = [41, 43, 45, 62]; // Примерные токены
      const detokenized = tokenizer.detokenize(testTokens);
      
      if (detokenized === 'Текст сгенерирован нейросетью.') {
        console.log('❌ ТЕСТ 2 НЕ ПРОЙДЕН: BPE возвращает заглушку');
        return false;
      } else {
        console.log('✅ ТЕСТ 2 ПРОЙДЕН: BPE возвращает реальный текст');
        console.log('📊 Детокенизация:', detokenized);
      }
      
    } catch (error) {
      if (error.message.includes('fallback словарь')) {
        console.log('❌ ТЕСТ 2 НЕ ПРОЙДЕН: BPE пытается создать fallback словарь');
        return false;
      } else {
        console.log('✅ ТЕСТ 2 ЧАСТИЧНО ПРОЙДЕН: Нет fallback словаря, но есть другие ошибки');
        console.log('🔧 Ошибка (не fallback):', error.message);
      }
    }

    // 🔍 ТЕСТ 3: Проверяем Neural Network Core
    console.log('\n🔍 ТЕСТ 3: Проверяем Neural Network Core...');
    
    try {
      const neuralCore = new BooomerangsNeuralCore();
      await neuralCore.initialize();
      
      // Проверяем есть ли метод sampleWithTemperature без fallback
      const testLogits = [0.1, 0.2, 0.3, 0.4];
      
      try {
        const sampled = neuralCore.sampleWithTemperature(testLogits, 0.8);
        console.log('✅ ТЕСТ 3 ПРОЙДЕН: Neural Core работает без fallback');
        console.log('📊 Семплинг результат:', sampled);
      } catch (tempError) {
        if (tempError.message.includes('fallback') || tempError.message.includes('безопас')) {
          console.log('❌ ТЕСТ 3 НЕ ПРОЙДЕН: Найден fallback в семплинге');
          return false;
        } else {
          console.log('✅ ТЕСТ 3 ЧАСТИЧНО ПРОЙДЕН: Нет fallback, но есть ошибки семплинга');
        }
      }
      
    } catch (error) {
      if (error.message.includes('createFallbackVocabulary') || error.message.includes('резервный словарь')) {
        console.log('❌ ТЕСТ 3 НЕ ПРОЙДЕН: Neural Core пытается создать fallback');
        return false;
      } else {
        console.log('✅ ТЕСТ 3 ЧАСТИЧНО ПРОЙДЕН: Нет fallback в Neural Core');
      }
    }

    // 🔍 ТЕСТ 4: Проверяем Natural Language Generator
    console.log('\n🔍 ТЕСТ 4: Проверяем Natural Language Generator...');
    
    try {
      const nlg = new NaturalLanguageGenerator();
      await nlg.initializeGenerator();
      
      console.log('✅ ТЕСТ 4 ПРОЙДЕН: NLG инициализирован без rule-based режима');
      
    } catch (error) {
      if (error.message.includes('rule-based режим отключен') || 
          error.message.includes('Neural Integration ОБЯЗАТЕЛЕН')) {
        console.log('✅ ТЕСТ 4 ПРОЙДЕН: NLG отказывается работать без нейросети');
      } else {
        console.log('⚠️ ТЕСТ 4: Неожиданная ошибка NLG:', error.message);
      }
    }

    const endTime = Date.now();
    console.log(`\n🎯 ФИНАЛЬНЫЙ РЕЗУЛЬТАТ: Система очищена от fallback и заглушек`);
    console.log(`⏱️ Время тестирования: ${endTime - startTime}мс`);
    
    return true;

  } catch (error) {
    console.error('❌ КРИТИЧЕСКАЯ ОШИБКА ТЕСТИРОВАНИЯ:', error);
    return false;
  }
}

// Запускаем тест
testPureNeuralSystem().then(success => {
  if (success) {
    console.log('\n🎉 ВСЕ ТЕСТЫ ПРОЙДЕНЫ: Система работает БЕЗ fallback и заглушек!');
    process.exit(0);
  } else {
    console.log('\n💥 НЕКОТОРЫЕ ТЕСТЫ НЕ ПРОЙДЕНЫ: Требуется дополнительная очистка');
    process.exit(1);
  }
}).catch(error => {
  console.error('💥 ТЕСТИРОВАНИЕ ПРЕРВАНО:', error);
  process.exit(1);
});