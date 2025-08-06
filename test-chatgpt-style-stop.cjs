/**
 * 🧪 ТЕСТ: Жесткая остановка как в ChatGPT
 */

const axios = require('axios');

async function testChatGPTStyleStop() {
  console.log('🧪 [ТЕСТ] Проверка жесткой остановки как в ChatGPT...');
  
  const startTime = Date.now();
  
  try {
    const response = await axios.post('http://localhost:5000/api/streaming', {
      message: "привет",
      sessionId: 'chatgpt-style-test',
      context: {
        source: 'chatgpt_stop_test',
        debug: true
      }
    }, {
      timeout: 5000  // 5 секунд должно хватить для короткого ответа
    });
    
    const endTime = Date.now();
    const processingTime = endTime - startTime;
    
    console.log('\n✅ [УСПЕХ] Ответ получен!');
    console.log('📊 [РЕЗУЛЬТАТЫ]:');
    console.log(`   💬 Ответ: "${response.data.reply}"`);
    console.log(`   ⏱️ Время: ${processingTime}ms`);
    console.log(`   📏 Длина: ${response.data.reply.length} символов`);
    console.log(`   📝 Токены: ${response.data.metadata?.tokensProcessed || 'не указано'}`);
    
    // Анализ результата
    if (processingTime < 3000) {
      console.log('🎉 [ОТЛИЧНО] Система работает быстро как ChatGPT!');
    } else if (processingTime < 5000) {
      console.log('✅ [ХОРОШО] Система работает приемлемо');
    } else {
      console.log('⚠️ [МЕДЛЕННО] Система все еще медленная');
    }
    
    if (response.data.reply.split(' ').length <= 15) {
      console.log('🎯 [ОТЛИЧНО] Короткий ответ как нужно!');
    } else {
      console.log('❌ [ПРОБЛЕМА] Ответ все еще слишком длинный');
    }
    
  } catch (error) {
    const endTime = Date.now();
    const processingTime = endTime - startTime;
    
    if (error.code === 'ECONNABORTED') {
      console.log(`⏰ [TIMEOUT] Система все еще работает медленно (>${processingTime}ms)`);
      console.log('❌ [ПРОБЛЕМА] Жесткая остановка не сработала');
    } else if (error.code === 'ECONNREFUSED') {
      console.log('🔌 [СЕРВЕР] Сервер не запущен');
    } else {
      console.error('❌ [ОШИБКА]:', error.message);
    }
  }
}

// Запускаем тест
testChatGPTStyleStop().then(() => {
  console.log('\n🏁 [ТЕСТ] Завершен');
}).catch(err => {
  console.error('💥 [КРИТИЧЕСКАЯ ОШИБКА]:', err);
});