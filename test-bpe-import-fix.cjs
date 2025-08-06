#!/usr/bin/env node
/**
 * ТЕСТ ИСПРАВЛЕНИЯ ИМПОРТА BPE TOKENIZER
 */

console.log('🔍 ТЕСТ ИМПОРТА BPE TOKENIZER');
console.log('=' .repeat(50));

try {
  console.log('\n1️⃣ Проверка импорта BPE модуля...');
  const bpeModule = require('./server/bpe-tokenizer.cjs');
  
  console.log('🔍 Тип импорта:', typeof bpeModule);
  console.log('🔍 Доступные поля:', Object.keys(bpeModule));
  
  let BPETokenizer;
  if (typeof bpeModule === 'function') {
    console.log('✅ Модуль экспортирован как функция/класс');
    BPETokenizer = bpeModule;
  } else if (bpeModule.BPETokenizer) {
    console.log('✅ Модуль экспортирован как объект с полем BPETokenizer');
    BPETokenizer = bpeModule.BPETokenizer;
  } else {
    throw new Error('❌ BPETokenizer не найден в экспорте модуля');
  }
  
  console.log('🔍 Тип BPETokenizer:', typeof BPETokenizer);
  
  console.log('\n2️⃣ Проверка создания экземпляра...');
  const tokenizer = new BPETokenizer();
  console.log('✅ Экземпляр BPETokenizer создан успешно');
  console.log('🔍 Тип экземпляра:', typeof tokenizer);
  console.log('🔍 Методы экземпляра:', Object.getOwnPropertyNames(Object.getPrototypeOf(tokenizer)));
  
  console.log('\n3️⃣ Проверка функций модуля...');
  if (bpeModule.tokenize) {
    console.log('✅ Функция tokenize доступна');
  }
  if (bpeModule.detokenize) {
    console.log('✅ Функция detokenize доступна');
  }
  if (bpeModule.initialize) {
    console.log('✅ Функция initialize доступна');
  }
  
  console.log('\n🎉 УСПЕХ: Импорт BPE Tokenizer работает корректно');
  
} catch (error) {
  console.error('❌ ОШИБКА:', error.message);
  console.error('Stack trace:', error.stack);
  process.exit(1);
}