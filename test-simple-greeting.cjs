/**
 * 🧪 БЫСТРЫЙ ТЕСТ: Simple Greeting с ограничением токенов
 */

const axios = require('axios');

async function testSimpleGreeting() {
  console.log('🧪 [TEST] Тестируем ограничение токенов для simple_greeting...');
  
  try {
    const testMessage = "Привет! Как дела?";
    
    console.log(`📝 [TEST] Отправляем: "${testMessage}"`);
    console.log('🎯 [TEST] Ожидаем: 5-15 токенов для simple_greeting');
    
    const startTime = Date.now();
    
    const response = await axios.post('http://localhost:5000/api/streaming', {
      message: testMessage,
      sessionId: 'test-greeting-session',
      context: {
        source: 'simple_greeting_test',
        expectShortResponse: true
      }
    }, {
      timeout: 10000  // 10 секунд максимум
    });
    
    const duration = Date.now() - startTime;
    
    console.log(`📊 [TEST] Ответ получен за ${duration}мс`);
    console.log(`📝 [TEST] Тип ответа: ${typeof response.data}`);
    
    if (response.data) {
      const replyText = response.data.reply || response.data.response || response.data.text || 'No text';
      const tokenCount = response.data.metadata?.tokensProcessed || 'unknown';
      
      console.log(`📊 [RESULT] Токенов обработано: ${tokenCount}`);
      console.log(`📝 [RESULT] Длина ответа: ${replyText.length} символов`);
      console.log(`💬 [RESULT] Ответ: "${replyText}"`);
      
      // Проверяем ожидания
      if (tokenCount !== 'unknown' && tokenCount <= 15) {
        console.log('✅ [SUCCESS] Ограничение токенов работает правильно!');
      } else {
        console.log(`⚠️ [WARNING] Слишком много токенов: ${tokenCount} (ожидалось ≤15)`);
      }
      
      if (replyText.length < 100) {
        console.log('✅ [SUCCESS] Длина ответа разумная!');
      } else {
        console.log(`⚠️ [WARNING] Слишком длинный ответ: ${replyText.length} символов`);
      }
    }
    
  } catch (error) {
    console.error('❌ [TEST] Ошибка теста:', error.message);
    
    if (error.code === 'ECONNABORTED') {
      console.error('⏰ [TEST] Timeout - система генерирует слишком долго');
    }
    
    if (error.response?.data) {
      console.error('📝 [ERROR-DATA]:', error.response.data);
    }
  }
}

// Запускаем тест
testSimpleGreeting().then(() => {
  console.log('🏁 [TEST] Тест завершен');
}).catch(err => {
  console.error('💥 [TEST] Критическая ошибка:', err);
});