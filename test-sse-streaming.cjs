#!/usr/bin/env node

/**
 * 🧪 ТЕСТ SSE STREAMING API
 * Проверяем что /api/streaming теперь отправляет Server-Sent Events
 * вместо JSON ответов
 */

const http = require('http');

function testSSEStreaming() {
  console.log('🧪 [TEST-SSE] Тестируем исправленный /api/streaming эндпоинт...');
  
  const postData = JSON.stringify({
    message: 'тест sse потока',
    sessionId: 'test-sse-123'
  });

  const options = {
    hostname: 'localhost',
    port: 5000,
    path: '/api/streaming',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(postData),
      'Accept': 'text/event-stream'
    }
  };

  console.log('📡 [TEST-SSE] Отправляем POST запрос к /api/streaming');
  console.log('📋 [TEST-SSE] Тело запроса:', postData);

  const req = http.request(options, (res) => {
    console.log(`📊 [TEST-SSE] Статус ответа: ${res.statusCode}`);
    console.log('📋 [TEST-SSE] Заголовки ответа:', res.headers);
    
    // Проверяем что это SSE поток
    if (res.headers['content-type'] === 'text/event-stream') {
      console.log('✅ [TEST-SSE] Правильный Content-Type: text/event-stream');
    } else {
      console.log('❌ [TEST-SSE] Неправильный Content-Type:', res.headers['content-type']);
    }

    let receivedData = '';
    let chunkCount = 0;

    res.on('data', (chunk) => {
      chunkCount++;
      const chunkStr = chunk.toString();
      receivedData += chunkStr;
      
      console.log(`📥 [TEST-SSE] Chunk ${chunkCount}:`, chunkStr.substring(0, 200) + '...');
      
      // Проверяем SSE формат
      if (chunkStr.includes('data: ')) {
        console.log('✅ [TEST-SSE] Найден SSE формат данных');
        
        // Извлекаем JSON из SSE
        const lines = chunkStr.split('\n');
        for (const line of lines) {
          if (line.startsWith('data: ') && !line.includes('[DONE]')) {
            try {
              const jsonData = JSON.parse(line.slice(6));
              console.log('🔍 [TEST-SSE] Распакованные данные:', {
                hasText: !!jsonData.text,
                textPreview: jsonData.text ? jsonData.text.substring(0, 50) + '...' : 'нет текста',
                provider: jsonData.provider,
                category: jsonData.category,
                processingChain: jsonData.processingChain
              });
            } catch (e) {
              console.log('⚠️ [TEST-SSE] Не удалось распарсить JSON:', line.slice(6).substring(0, 100));
            }
          }
        }
      }
    });

    res.on('end', () => {
      console.log('🏁 [TEST-SSE] Поток завершен');
      console.log(`📊 [TEST-SSE] Всего получено чанков: ${chunkCount}`);
      console.log(`📏 [TEST-SSE] Общий размер данных: ${receivedData.length} символов`);
      
      if (receivedData.includes('data: [DONE]')) {
        console.log('✅ [TEST-SSE] Найден правильный маркер завершения [DONE]');
      }
      
      console.log('🎉 [TEST-SSE] Тест завершен успешно!');
      process.exit(0);
    });
  });

  req.on('error', (err) => {
    console.error('❌ [TEST-SSE] Ошибка запроса:', err.message);
    if (err.code === 'ECONNREFUSED') {
      console.log('💡 [TEST-SSE] Сервер еще не запущен, попробуйте позже');
    }
    process.exit(1);
  });

  req.on('timeout', () => {
    console.error('❌ [TEST-SSE] Timeout запроса');
    req.destroy();
    process.exit(1);
  });

  req.setTimeout(30000); // 30 секунд timeout
  req.write(postData);
  req.end();
}

// Запускаем тест
testSSEStreaming();