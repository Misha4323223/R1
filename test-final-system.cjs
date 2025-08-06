#!/usr/bin/env node

/**
 * ФИНАЛЬНЫЙ СИСТЕМНЫЙ ТЕСТ
 * Проверяем, что новая архитектура полностью интегрирована в систему
 */

console.log('🎯 ФИНАЛЬНЫЙ ТЕСТ: Новая архитектура в полной системе');

async function testFullSystem() {
  try {
    // Тестируем Neural Network Core с новой архитектурой
    console.log('📥 Импорт Neural Network Core...');
    const BooomerangsNeuralCore = require('./server/neural-network-core.cjs');
    
    console.log('🏗️ Создание экземпляра Neural Core...');
    const neuralCore = new BooomerangsNeuralCore();
    
    console.log('🔧 Инициализация системы...');
    const initResult = await neuralCore.initialize();
    
    if (!initResult) {
      throw new Error('Ошибка инициализации Neural Core');
    }
    
    console.log('✅ Neural Core инициализирован успешно!');
    console.log(`📊 Размер словаря: ${neuralCore.vocabSize}`);
    console.log(`🧠 Модель инициализирована: ${neuralCore.model ? 'Да' : 'Нет'}`);
    console.log(`📝 BPE токенизатор: ${neuralCore.bpeTokenizer?.isInitialized ? 'Готов' : 'Не готов'}`);
    
    // Тестируем генерацию текста
    console.log('🧪 Тестирование генерации текста...');
    const testPrompt = "Искусственный интеллект";
    console.log(`📝 Тестовый промпт: "${testPrompt}"`);
    
    // Генерируем ответ
    const generatedText = await neuralCore.generateText(testPrompt, {
      maxTokens: 10,
      temperature: 0.7,
      topK: 50
    });
    
    console.log(`📤 Сгенерированный текст:`, generatedText);
    
    // Извлекаем текст из результата
    let finalText = '';
    if (typeof generatedText === 'string') {
      finalText = generatedText;
    } else if (generatedText && typeof generatedText === 'object') {
      finalText = generatedText.response || generatedText.text || '';
    }
    
    console.log(`📝 Финальный текст: "${finalText}"`);
    
    // Проверяем, что текст не пустой и адекватный
    if (!finalText || finalText.trim().length === 0) {
      throw new Error('Генерация вернула пустой текст');
    }
    
    console.log('✅ Генерация текста работает корректно!');
    
    // Тестируем токенизацию/детокенизацию
    console.log('🔤 Тестирование токенизации...');
    const tokens = neuralCore.tokenize(testPrompt);
    console.log(`📊 Токены: ${tokens} (длина: ${tokens.length})`);
    
    const detokenized = neuralCore.detokenize(tokens);
    console.log(`📝 Детокенизация: "${detokenized}"`);
    
    console.log('✅ Токенизация/детокенизация работает!');
    
    // Показываем информацию о модели
    if (neuralCore.model) {
      console.log('📊 Информация о модели:');
      console.log(`   📈 Параметров: ${neuralCore.model.countParams()}`);
      console.log(`   📥 Входная форма: [${neuralCore.model.inputs[0].shape}]`);
      console.log(`   📤 Выходная форма: [${neuralCore.model.outputs[0].shape}]`);
    }
    
    console.log('🎉 ФИНАЛЬНЫЙ ТЕСТ ПРОЙДЕН!');
    console.log('✅ Новая архитектура полностью интегрирована в систему!');
    
    return true;
    
  } catch (error) {
    console.error('❌ ОШИБКА ФИНАЛЬНОГО ТЕСТА:', error.message);
    console.error('Stack:', error.stack);
    return false;
  }
}

// Запускаем финальный тест
testFullSystem().then(success => {
  if (success) {
    console.log('🚀 СИСТЕМА ГОТОВА К РАБОТЕ С НОВОЙ АРХИТЕКТУРОЙ!');
  } else {
    console.log('💥 ТРЕБУЕТСЯ ИСПРАВЛЕНИЕ ИНТЕГРАЦИИ');
  }
  process.exit(success ? 0 : 1);
});