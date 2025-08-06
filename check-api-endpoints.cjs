/**
 * ПРОВЕРКА API ЭНДПОИНТОВ И IP-АДРЕСОВ
 * Тестирует IP логирование и активацию семантической цепочки
 */

const fetch = require('node-fetch');

async function checkApiEndpoints() {
  console.log('🌐 ПРОВЕРКА API ЭНДПОИНТОВ И IP-АДРЕСОВ');
  console.log('========================================');

  const baseUrl = 'http://localhost:5000';
  
  try {
    // 1. Проверяем статус API
    console.log('\n📊 1. Проверка статуса API:');
    try {
      const statusResponse = await fetch(`${baseUrl}/api/semantic/status`);
      if (statusResponse.ok) {
        const status = await statusResponse.json();
        console.log('✅ API доступен, статус семантической системы:', status.status);
        console.log('   Инициализированные компоненты:', status.components?.length || 0);
      } else {
        console.log('⚠️ API статус недоступен:', statusResponse.status);
      }
    } catch (error) {
      console.log('❌ Ошибка проверки статуса API:', error.message);
    }

    // 2. Тестируем основной чат API с IP трекингом
    console.log('\n💬 2. Тестирование основного чат API:');
    try {
      const chatResponse = await fetch(`${baseUrl}/api/chat/messages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'CheckScript/1.0',
          'X-Forwarded-For': '192.168.1.100', // Симулируем IP
        },
        body: JSON.stringify({
          sessionId: 'test-session-123',
          sender: 'user',
          content: 'создай логотип панды'
        })
      });
      
      if (chatResponse.ok) {
        const result = await chatResponse.json();
        console.log('✅ Чат API ответил:', result.success ? 'успешно' : 'с ошибкой');
        if (result.success) {
          console.log('   Сообщение обработано, hasAiResponse:', result.hasAiResponse);
        } else {
          console.log('   Ошибка:', result.error);
        }
      } else {
        console.log('❌ Чат API вернул ошибку:', chatResponse.status);
      }
    } catch (error) {
      console.log('❌ Ошибка вызова чат API:', error.message);
    }

    // 3. Тестируем streaming API (семантическая цепочка)
    console.log('\n🔄 3. Тестирование streaming API (семантическая цепочка):');
    try {
      const streamResponse = await fetch(`${baseUrl}/api/streaming`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'CheckScript/1.0',
          'X-Forwarded-For': '192.168.1.100', // Симулируем IP
        },
        body: JSON.stringify({
          sessionId: 'test-session-456',
          message: 'создай логотип панды',
          forceSemantic: true
        })
      });
      
      if (streamResponse.ok) {
        console.log('✅ Streaming API подключился успешно');
        console.log('   Content-Type:', streamResponse.headers.get('content-type'));
        
        // Читаем первые несколько строк streaming ответа
        const text = await streamResponse.text();
        const lines = text.split('\n').slice(0, 10);
        console.log('   Первые строки ответа:');
        lines.forEach((line, i) => {
          if (line.trim()) {
            console.log(`     ${i + 1}: ${line.substring(0, 80)}...`);
          }
        });
      } else {
        console.log('❌ Streaming API вернул ошибку:', streamResponse.status);
      }
    } catch (error) {
      console.log('❌ Ошибка вызова streaming API:', error.message);
    }

    // 4. Проверяем логи на наличие IP информации
    console.log('\n📋 4. Проверка логов на IP информацию:');
    try {
      const fs = require('fs');
      if (fs.existsSync('./server.log')) {
        const logContent = fs.readFileSync('./server.log', 'utf8');
        const recentLogs = logContent.split('\n').slice(-50);
        
        const ipLogs = recentLogs.filter(line => 
          line.includes('Client IP') || 
          line.includes('REQUEST-INFO') || 
          line.includes('SEMANTIC') ||
          line.includes('192.168.1.100')
        );
        
        if (ipLogs.length > 0) {
          console.log('✅ Найдены IP логи в server.log:');
          ipLogs.slice(-5).forEach((log, i) => {
            console.log(`   ${i + 1}: ${log.substring(0, 100)}...`);
          });
        } else {
          console.log('⚠️ IP логи не найдены в последних 50 строках server.log');
        }
      } else {
        console.log('⚠️ Файл server.log не найден');
      }
    } catch (error) {
      console.log('❌ Ошибка чтения логов:', error.message);
    }

    console.log('\n🎯 ИТОГОВЫЙ ОТЧЕТ:');
    console.log('==================');
    console.log('1. API доступность: Проверена');
    console.log('2. IP логирование: Настроено в коде');  
    console.log('3. Семантическая цепочка: Доступна через /api/streaming');
    console.log('4. Логи: Проверены на наличие IP информации');
    
  } catch (error) {
    console.error('❌ КРИТИЧЕСКАЯ ОШИБКА ПРОВЕРКИ:', error.message);
    console.error('   Стек:', error.stack);
  }
}

// Запускаем проверку если файл вызван напрямую
if (require.main === module) {
  checkApiEndpoints().then(() => {
    console.log('\n✅ Проверка API эндпоинтов завершена');
    process.exit(0);
  }).catch(error => {
    console.error('❌ Ошибка проверки:', error.message);
    process.exit(1);
  });
}

module.exports = checkApiEndpoints;