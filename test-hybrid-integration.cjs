#!/usr/bin/env node

/**
 * 🧪 ТЕСТ ГИБРИДНОЙ ИНТЕГРАЦИИ DEEPPAVLOV + BOOOMERANGS AI
 * Проверяет работу гибридного адаптера и DeepPavlov сервиса
 */

const axios = require('axios');

console.log('🧪 ТЕСТИРОВАНИЕ ГИБРИДНОЙ ИНТЕГРАЦИИ');
console.log('='.repeat(50));

const DEEPPAVLOV_URL = 'http://localhost:3003';
const TEST_MESSAGES = [
  'Привет! Как дела?',
  'Создай изображение красивого заката',
  'Что такое нейронные сети?',
  'Помоги мне с проблемой в коде',
  'Расскажи про DeepPavlov'
];

async function testDeepPavlovHealth() {
  console.log('🔍 Тест 1: Проверка здоровья DeepPavlov сервиса...');
  try {
    const response = await axios.get(`${DEEPPAVLOV_URL}/health`, { timeout: 3000 });
    console.log('✅ DeepPavlov сервис работает:', response.data);
    return true;
  } catch (error) {
    console.log('❌ DeepPavlov сервис недоступен:', error.message);
    return false;
  }
}

async function testIntentAnalysis() {
  console.log('\n🎯 Тест 2: Анализ намерений...');
  
  for (const message of TEST_MESSAGES) {
    try {
      const response = await axios.post(`${DEEPPAVLOV_URL}/analyze_intent`, {
        text: message,
        context: {}
      }, { timeout: 5000 });
      
      if (response.data.success) {
        const analysis = response.data.analysis;
        console.log(`✅ "${message.substring(0, 30)}..." -> intent: ${analysis.intent}, confidence: ${analysis.confidence}`);
      } else {
        console.log(`❌ Ошибка анализа: "${message.substring(0, 30)}..."`);
      }
    } catch (error) {
      console.log(`❌ Сетевая ошибка для: "${message.substring(0, 30)}..." - ${error.message}`);
    }
  }
}

async function testSentimentAnalysis() {
  console.log('\n💖 Тест 3: Анализ тональности...');
  
  const sentimentTests = [
    'Отлично! Мне очень нравится!',
    'Плохо работает, есть проблемы',
    'Нормально, ничего особенного',
    'Потрясающе! Это великолепно!',
    'Не понимаю, как это работает'
  ];
  
  for (const message of sentimentTests) {
    try {
      const response = await axios.post(`${DEEPPAVLOV_URL}/analyze_sentiment`, {
        text: message
      }, { timeout: 5000 });
      
      if (response.data.success) {
        const sentiment = response.data.sentiment_analysis;
        console.log(`✅ "${message.substring(0, 30)}..." -> sentiment: ${sentiment.primary_sentiment}, emotion: ${sentiment.dominant_emotion}`);
      } else {
        console.log(`❌ Ошибка анализа тональности: "${message.substring(0, 30)}..."`);
      }
    } catch (error) {
      console.log(`❌ Сетевая ошибка для: "${message.substring(0, 30)}..." - ${error.message}`);
    }
  }
}

async function testEntityExtraction() {
  console.log('\n🏷️ Тест 4: Извлечение сущностей...');
  
  const entityTests = [
    'Меня зовут Иван, я живу в Москве',
    'Позвони мне на номер 8-800-555-35-35',
    'Отправь письмо на ivan@example.com',
    'Встреча в Казани завтра в 15:00',
    'Посети сайт https://example.com'
  ];
  
  for (const message of entityTests) {
    try {
      const response = await axios.post(`${DEEPPAVLOV_URL}/extract_entities`, {
        text: message,
        context: {}
      }, { timeout: 5000 });
      
      if (response.data.success) {
        const entities = response.data.entities;
        console.log(`✅ "${message.substring(0, 30)}..." -> сущности: ${entities.length} (${entities.map(e => e.label).join(', ')})`);
      } else {
        console.log(`❌ Ошибка извлечения сущностей: "${message.substring(0, 30)}..."`);
      }
    } catch (error) {
      console.log(`❌ Сетевая ошибка для: "${message.substring(0, 30)}..." - ${error.message}`);
    }
  }
}

async function testHybridAdapter() {
  console.log('\n🔗 Тест 5: Гибридный адаптер...');
  
  try {
    const { getHybridAdapter } = require('./server/hybrid-semantic-adapter.cjs');
    const hybridAdapter = getHybridAdapter();
    
    console.log('✅ Гибридный адаптер загружен успешно');
    
    // Тест анализа намерений
    const testMessage = 'Создай логотип для моей компании';
    const intentResult = await hybridAdapter.analyzeIntentHybrid(testMessage, {});
    
    if (intentResult.success) {
      console.log(`✅ Гибридный анализ намерений: ${intentResult.source}`);
      console.log(`   Intent: ${intentResult.analysis.intent}, Confidence: ${intentResult.analysis.confidence}`);
    } else {
      console.log('❌ Гибридный анализ намерений не удался');
    }
    
    // Статистика адаптера
    const stats = hybridAdapter.getStats();
    console.log('📊 Статистика гибридного адаптера:', stats);
    
  } catch (error) {
    console.log('❌ Ошибка тестирования гибридного адаптера:', error.message);
  }
}

async function runAllTests() {
  console.log('🚀 Запуск полного набора тестов...');
  
  // Тест 1: Здоровье сервиса
  const isHealthy = await testDeepPavlovHealth();
  
  if (!isHealthy) {
    console.log('\n❌ DeepPavlov сервис недоступен. Остальные тесты пропущены.');
    console.log('💡 Убедитесь, что сервис запущен на порту 3001');
    return;
  }
  
  // Основные тесты
  await testIntentAnalysis();
  await testSentimentAnalysis();
  await testEntityExtraction();
  await testHybridAdapter();
  
  console.log('\n🎉 ВСЕ ТЕСТЫ ЗАВЕРШЕНЫ!');
  console.log('📋 Проверьте результаты выше для оценки работы гибридной системы');
}

// Запуск тестов
runAllTests().catch(console.error);