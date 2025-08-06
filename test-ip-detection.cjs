/**
 * ПРЯМАЯ ПРОВЕРКА IP ДЕТЕКЦИИ И СЕМАНТИЧЕСКОЙ ЦЕПОЧКИ
 */

const http = require('http');

function testDirectIpDetection() {
  console.log('🌐 ТЕСТ IP ДЕТЕКЦИИ И СЕМАНТИЧЕСКОЙ ЦЕПОЧКИ');
  console.log('=============================================');

  const options = {
    hostname: 'localhost',
    port: 5000,
    path: '/api/streaming',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'User-Agent': 'TestBotDetection/1.0',
      'X-Forwarded-For': '203.0.113.42',
      'X-Real-IP': '203.0.113.42'
    }
  };

  const data = JSON.stringify({
    sessionId: 'ip-test-session',
    message: 'создай логотип панды',
    forceSemantic: true
  });

  console.log('📤 Отправляем запрос:');
  console.log('   IP в заголовке X-Forwarded-For: 203.0.113.42');
  console.log('   User-Agent: TestBotDetection/1.0');
  console.log('   Сообщение: создай логотип панды');
  console.log('   Force Semantic: true');

  const req = http.request(options, (res) => {
    console.log('\n📥 ПОЛУЧЕН ОТВЕТ:');
    console.log('   Статус код:', res.statusCode);
    console.log('   Content-Type:', res.headers['content-type']);
    
    let responseData = '';
    res.on('data', (chunk) => {
      responseData += chunk;
    });
    
    res.on('end', () => {
      console.log('\n📋 СОДЕРЖИМОЕ ОТВЕТА:');
      const lines = responseData.split('\n').slice(0, 15);
      lines.forEach((line, i) => {
        if (line.trim()) {
          console.log(`   ${i + 1}: ${line.substring(0, 100)}...`);
        }
      });
      
      // Проверяем на наличие семантической информации
      const hasSemanticInfo = responseData.includes('SEMANTIC') || 
                            responseData.includes('semantic') ||
                            responseData.includes('intent') ||
                            responseData.includes('BOOOMERANGS');
      
      console.log('\n🔍 АНАЛИЗ ОТВЕТА:');
      console.log('   Содержит семантическую информацию:', hasSemanticInfo ? 'ДА' : 'НЕТ');
      console.log('   Длина ответа:', responseData.length, 'символов');
      console.log('   Тип ответа:', res.headers['content-type'] === 'text/event-stream' ? 'Server-Sent Events' : 'Обычный HTTP');
      
      if (hasSemanticInfo) {
        console.log('✅ СЕМАНТИЧЕСКАЯ ЦЕПОЧКА АКТИВИРОВАНА!');
      } else {
        console.log('⚠️ Семантическая цепочка не обнаружена в ответе');
      }
    });
  });
  
  req.on('error', (error) => {
    console.error('❌ Ошибка запроса:', error.message);
    console.error('   Возможные причины:');
    console.error('   - Сервер не запущен на порту 5000');
    console.error('   - Ошибка в API обработчике');
    console.error('   - Проблема с сетевым подключением');
  });
  
  req.write(data);
  req.end();
}

// Запускаем тест
if (require.main === module) {
  testDirectIpDetection();
  
  // Завершаем через 5 секунд
  setTimeout(() => {
    console.log('\n🏁 Тест завершен');
    process.exit(0);
  }, 5000);
}

module.exports = testDirectIpDetection;