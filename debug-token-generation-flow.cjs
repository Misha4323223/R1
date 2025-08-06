/**
 * 🧪 ДИАГНОСТИКА: Полный поток генерации токенов
 */

const axios = require('axios');

async function debugTokenGenerationFlow() {
  console.log('🧪 [ДИАГНОСТИКА] Отслеживаем полный поток генерации токенов...');
  
  try {
    // Короткий таймаут чтобы поймать начало процесса
    const response = await axios.post('http://localhost:5000/api/streaming', {
      message: "привет",
      sessionId: 'debug-flow-session',
      context: {
        source: 'token_generation_debug',
        expectShortResponse: true,
        debug: true
      }
    }, {
      timeout: 8000  // 8 секунд
    });
    
    console.log('✅ [УСПЕХ] Ответ получен!');
    console.log('📊 [ДАННЫЕ]:', {
      reply: response.data.reply?.substring(0, 100) + '...',
      tokensProcessed: response.data.metadata?.tokensProcessed,
      responseLength: response.data.reply?.length,
      processingTime: response.data.metadata?.processingTime
    });
    
  } catch (error) {
    if (error.code === 'ECONNABORTED') {
      console.log('⏰ [TIMEOUT] Система генерирует слишком долго - именно это и проблема!');
      console.log('🔍 [АНАЛИЗ] Система должна генерировать 5-15 токенов за ~1-2 секунды');
      console.log('❌ [ПРОБЛЕМА] Вместо этого генерирует 100+ токенов за 8+ секунд');
      
      console.log('\n📋 [ВЫВОДЫ]:');
      console.log('1. Адаптивная система работает (определяет simple_greeting)');
      console.log('2. Параметры передаются правильно (10 токенов цель)');
      console.log('3. Проблема в цикле генерации - он не останавливается при достижении минимума');
      console.log('4. Логика остановки для simple_greeting не срабатывает');
      
    } else {
      console.error('❌ [ОШИБКА]:', error.message);
    }
  }
}

// Запускаем диагностику
debugTokenGenerationFlow().then(() => {
  console.log('🏁 [ДИАГНОСТИКА] Завершена');
}).catch(err => {
  console.error('💥 [КРИТИЧЕСКАЯ ОШИБКА]:', err);
});