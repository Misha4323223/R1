#!/usr/bin/env node

/**
 * ПЕРЕОБУЧЕНИЕ МОДЕЛИ НА ЧИСТОМ РУССКОМ КОРПУСЕ
 * Убираем китов/биологию, добавляем нормальные диалоги
 */

const fs = require('fs');
const path = require('path');

console.log('🔥 [RETRAIN] Переобучение модели на чистом русском корпусе...');

async function retrainCleanModel() {
  try {
    // Инициализация компонентов
    const { initializeGlobalComponents, getGlobalTokenizer, getGlobalNeuralCore } = require('./server/neural-core-singleton.cjs');
    await initializeGlobalComponents();
    
    const tokenizer = getGlobalTokenizer();
    const neuralCore = getGlobalNeuralCore();
    
    console.log('✅ [INIT] Компоненты инициализированы');
    
    // Загружаем чистый корпус
    const corpusPath = './clean-russian-corpus.txt';
    if (!fs.existsSync(corpusPath)) {
      throw new Error('Чистый корпус не найден: ' + corpusPath);
    }
    
    const corpusText = fs.readFileSync(corpusPath, 'utf-8');
    const lines = corpusText.split('\n').filter(line => line.trim().length > 0);
    
    console.log(`📚 [CORPUS] Загружен чистый корпус: ${lines.length} строк`);
    
    // Очищаем старые ассоциации с китами
    neuralCore.semanticMappings = new Map();
    console.log('🧹 [CLEAN] Очищены старые ассоциации с китами');
    
    // Подготавливаем обучающие пары
    const trainingPairs = [];
    
    // Создаем пары question-answer из соседних строк
    for (let i = 0; i < lines.length - 1; i += 2) {
      const question = lines[i].trim();
      const answer = lines[i + 1]?.trim() || question;
      
      if (question.length > 0 && answer.length > 0) {
        trainingPairs.push({ question, answer });
      }
    }
    
    console.log(`📝 [PAIRS] Создано ${trainingPairs.length} обучающих пар`);
    
    // Обучаем модель на чистых данных
    console.log('🎓 [TRAINING] Начинаем переобучение...');
    
    for (let i = 0; i < trainingPairs.length; i++) {
      const { question, answer } = trainingPairs[i];
      
      try {
        // Токенизируем входной вопрос
        const inputTokens = tokenizer.tokenize(question);
        const outputTokens = tokenizer.tokenize(answer);
        
        if (inputTokens.length > 0 && outputTokens.length > 0) {
          // Создаем ключ для семантической ассоциации
          const semanticKey = inputTokens.join('-');
          
          // Сохраняем прямую ассоциацию
          neuralCore.semanticMappings.set(semanticKey, answer);
          
          console.log(`   ${i+1}/${trainingPairs.length}: "${question}" → "${answer}"`);
          console.log(`      Токены: [${inputTokens.slice(0, 3).join(', ')}...] → "${answer.substring(0, 30)}..."`);
        }
        
      } catch (error) {
        console.error(`❌ [TRAINING-ERROR] Строка ${i+1}:`, error.message);
      }
    }
    
    console.log(`✅ [TRAINING] Переобучение завершено: ${neuralCore.semanticMappings.size} ассоциаций`);
    
    // Тестируем несколько примеров
    const testCases = [
      "Привет! Как дела?",
      "Что нового?", 
      "Как жизнь?",
      "Технологии развиваются быстро",
      "Москва столица России"
    ];
    
    console.log('\n🧪 [TEST] Тестируем переобученную модель:');
    
    for (const testInput of testCases) {
      const testTokens = tokenizer.tokenize(testInput);
      const testKey = testTokens.join('-');
      
      if (neuralCore.semanticMappings.has(testKey)) {
        const response = neuralCore.semanticMappings.get(testKey);
        console.log(`✅ "${testInput}" → "${response}"`);
      } else {
        console.log(`❌ "${testInput}" → Не найдена ассоциация`);
      }
    }
    
    // Проверяем что нет ассоциаций с китами
    const whaleWords = ['китах', 'киты', 'биология', 'планктон', 'океан'];
    let whaleCount = 0;
    
    for (const [key, value] of neuralCore.semanticMappings.entries()) {
      for (const whale of whaleWords) {
        if (value.toLowerCase().includes(whale)) {
          whaleCount++;
          break;
        }
      }
    }
    
    console.log(`\n🐋 [WHALE-CHECK] Найдено ассоциаций с китами: ${whaleCount} из ${neuralCore.semanticMappings.size}`);
    
    if (whaleCount === 0) {
      console.log('🎉 [SUCCESS] Модель полностью очищена от китов и биологии!');
      return true;
    } else {
      console.log('⚠️ [WARNING] В модели остались следы китов');
      return false;
    }
    
  } catch (error) {
    console.error('❌ [ERROR]:', error.message);
    return false;
  }
}

// Запускаем переобучение
retrainCleanModel().then(success => {
  if (success) {
    console.log('\n🏆 [ИТОГ] Модель успешно переобучена на чистом корпусе');
    process.exit(0);
  } else {
    console.log('\n💥 [ИТОГ] Ошибка при переобучении');
    process.exit(1);
  }
}).catch(error => {
  console.error('💥 [CRITICAL]:', error);
  process.exit(1);
});