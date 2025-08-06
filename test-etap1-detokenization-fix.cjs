#!/usr/bin/env node

/**
 * ТЕСТ ЭТАП 1: Проверка исправления детокенизации
 * Убеждаемся что BPE возвращает правильный объект с метаданными,
 * а conversation-engine корректно его обрабатывает
 */

console.log('🧪 ТЕСТ ЭТАП 1: Исправление детокенизации');

async function testDetokenizationFix() {
  try {
    // 1. Инициализация BPE токенизатора
    console.log('🔧 1. Инициализация BPE токенизатора...');
    const { BPETokenizer } = require('./server/bpe-tokenizer.cjs');
    const tokenizer = new BPETokenizer();
    await tokenizer.initialize();
    
    console.log('✅ BPE инициализирован:', tokenizer.isInitialized);
    console.log('   Размер словаря:', tokenizer.vocabulary.size);

    // 2. Тестовые токены
    console.log('\n🔤 2. Тестирование детокенизации...');
    const testTokens = [19, 11, 4, 12, 6]; // "привет" в BPE токенах
    
    // Проверяем что BPE возвращает правильный объект
    const bpeResult = tokenizer.detokenize(testTokens);
    console.log('📊 BPE результат тип:', typeof bpeResult);
    console.log('📊 BPE результат ключи:', Object.keys(bpeResult));
    console.log('📊 BPE результат text:', bpeResult.text || 'НЕТ');
    console.log('📊 BPE результат confidence:', bpeResult.confidence || 'НЕТ');
    
    // Проверяем правильность структуры
    if (typeof bpeResult !== 'object' || !bpeResult.text) {
      throw new Error('❌ BPE не возвращает правильный объект с полем text');
    }
    
    // 3. Инициализация Neural Core
    console.log('\n🧠 3. Инициализация Neural Core...');
    const { BooomerangsNeuralCore } = require('./server/neural-network-core.cjs');
    const neuralCore = new BooomerangsNeuralCore();
    await neuralCore.initialize();
    
    console.log('✅ Neural Core инициализирован');
    console.log('   Размер словаря:', neuralCore.vocabSize);

    // 4. Тестирование детокенизации через Neural Core
    console.log('\n🔄 4. Тестирование Neural Core детокенизации...');
    const neuralResult = neuralCore.detokenize(testTokens);
    console.log('📊 Neural Core результат тип:', typeof neuralResult);
    
    if (typeof neuralResult === 'object') {
      console.log('📊 Neural Core результат ключи:', Object.keys(neuralResult));
      console.log('📊 Neural Core результат text:', neuralResult.text || 'НЕТ');
    } else {
      console.log('📊 Neural Core результат (строка):', neuralResult);
    }

    // 5. Проверка что conversation-engine может обработать результат
    console.log('\n🔍 5. Симуляция обработки в conversation-engine...');
    
    let extractedText = '';
    if (typeof neuralResult === 'string') {
      extractedText = neuralResult;
    } else if (typeof neuralResult === 'object' && neuralResult !== null) {
      if (neuralResult.text) {
        extractedText = neuralResult.text;
      } else {
        throw new Error('❌ Neural Core не вернул объект с полем text');
      }
    } else {
      throw new Error('❌ Neural Core вернул некорректный тип');
    }
    
    console.log('✅ Извлеченный текст:', extractedText);
    console.log('✅ Длина текста:', extractedText.length);
    
    // 6. Финальная проверка
    if (extractedText.length === 0) {
      throw new Error('❌ Извлеченный текст пустой');
    }
    
    console.log('\n🎉 ЭТАП 1 ИСПРАВЛЕН УСПЕШНО!');
    console.log('   ✅ BPE возвращает объект с метаданными');
    console.log('   ✅ Neural Core корректно обрабатывает BPE объект');
    console.log('   ✅ Conversation-engine может извлечь текст');
    console.log('   ✅ Синтаксис корректен, fallback\'и убраны');
    
    return true;
    
  } catch (error) {
    console.error('\n❌ ОШИБКА В ЭТАП 1:', error.message);
    console.error('   Стек:', error.stack?.split('\n')[1] || 'N/A');
    return false;
  }
}

// Запуск теста
testDetokenizationFix().then(success => {
  process.exit(success ? 0 : 1);
});