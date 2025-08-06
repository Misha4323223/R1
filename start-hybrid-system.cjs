#!/usr/bin/env node

/**
 * 🚀 ЗАПУСК ГИБРИДНОЙ СИСТЕМЫ BOOOMERANGS AI + DEEPPAVLOV
 * 
 * Этот скрипт запускает:
 * 1. Python сервис DeepPavlov (порт 5000)
 * 2. Node.js основную систему BOOOMERANGS AI (порт 3000)
 * 3. Гибридный адаптер для интеграции
 */

const { spawn } = require('child_process');
const axios = require('axios');

console.log('🚀 ЗАПУСК ГИБРИДНОЙ СИСТЕМЫ BOOOMERANGS AI + DEEPPAVLOV');
console.log('=' .repeat(60));

// Конфигурация
const PYTHON_SERVICE_PORT = 3003;
const NODEJS_SERVICE_PORT = 3000;
const HEALTH_CHECK_INTERVAL = 5000;
const STARTUP_TIMEOUT = 30000;

let pythonProcess = null;
let nodejsProcess = null;

/**
 * Запуск Python сервиса DeepPavlov
 */
function startPythonService() {
  return new Promise((resolve, reject) => {
    console.log('🐍 Запуск Python сервиса DeepPavlov...');
    
    pythonProcess = spawn('python3', ['server/deeppavlov-integration.py'], {
      stdio: ['pipe', 'pipe', 'pipe'],
      cwd: process.cwd()
    });

    pythonProcess.stdout.on('data', (data) => {
      const message = data.toString().trim();
      if (message) {
        console.log(`🐍 [DeepPavlov] ${message}`);
      }
      
      // Проверяем успешный запуск
      if (message.includes('DeepPavlov Hybrid Service на')) {
        resolve();
      }
    });

    pythonProcess.stderr.on('data', (data) => {
      const error = data.toString().trim();
      if (error) {
        console.error(`🐍 [DeepPavlov ERROR] ${error}`);
      }
    });

    pythonProcess.on('error', (error) => {
      console.error('❌ Ошибка запуска Python сервиса:', error);
      reject(error);
    });

    pythonProcess.on('exit', (code) => {
      console.log(`🐍 Python сервис завершен с кодом ${code}`);
    });

    // Таймаут для запуска
    setTimeout(() => {
      reject(new Error('Таймаут запуска Python сервиса'));
    }, STARTUP_TIMEOUT);
  });
}

/**
 * Запуск Node.js основной системы
 */
function startNodejsService() {
  return new Promise((resolve, reject) => {
    console.log('🟢 Запуск Node.js основной системы BOOOMERANGS AI...');
    
    nodejsProcess = spawn('npm', ['run', 'dev'], {
      stdio: ['pipe', 'pipe', 'pipe'],
      cwd: process.cwd()
    });

    nodejsProcess.stdout.on('data', (data) => {
      const message = data.toString().trim();
      if (message) {
        console.log(`🟢 [BOOOMERANGS] ${message}`);
      }
      
      // Проверяем успешный запуск
      if (message.includes('Server running') || message.includes('ready')) {
        resolve();
      }
    });

    nodejsProcess.stderr.on('data', (data) => {
      const error = data.toString().trim();
      if (error && !error.includes('Warning')) {
        console.error(`🟢 [BOOOMERANGS ERROR] ${error}`);
      }
    });

    nodejsProcess.on('error', (error) => {
      console.error('❌ Ошибка запуска Node.js сервиса:', error);
      reject(error);
    });

    nodejsProcess.on('exit', (code) => {
      console.log(`🟢 Node.js сервис завершен с кодом ${code}`);
    });

    // Таймаут для запуска
    setTimeout(() => {
      resolve(); // Node.js может запускаться дольше, не критично
    }, STARTUP_TIMEOUT);
  });
}

/**
 * Проверка здоровья сервисов
 */
async function healthCheck() {
  const results = {
    python: false,
    nodejs: false,
    hybrid: false
  };

  // Проверка Python сервиса
  try {
    const pythonResponse = await axios.get(`http://localhost:${PYTHON_SERVICE_PORT}/health`, {
      timeout: 3000
    });
    results.python = pythonResponse.data.status === 'healthy';
  } catch (error) {
    results.python = false;
  }

  // Проверка Node.js сервиса
  try {
    const nodejsResponse = await axios.get(`http://localhost:${NODEJS_SERVICE_PORT}/health`, {
      timeout: 3000
    });
    results.nodejs = nodejsResponse.status === 200;
  } catch (error) {
    results.nodejs = false;
  }

  // Проверка гибридного адаптера
  if (results.python && results.nodejs) {
    try {
      // Тестируем гибридную интеграцию
      const testResponse = await axios.post(`http://localhost:${PYTHON_SERVICE_PORT}/analyze_intent`, {
        text: 'Тест гибридной интеграции',
        context: {}
      }, {
        timeout: 5000
      });
      results.hybrid = testResponse.data.success;
    } catch (error) {
      results.hybrid = false;
    }
  }

  return results;
}

/**
 * Отображение статуса системы
 */
function displayStatus(health) {
  console.log('\n🔍 СТАТУС ГИБРИДНОЙ СИСТЕМЫ:');
  console.log('=' .repeat(40));
  console.log(`🐍 DeepPavlov Service:     ${health.python ? '✅ Работает' : '❌ Недоступен'}`);
  console.log(`🟢 BOOOMERANGS AI:        ${health.nodejs ? '✅ Работает' : '❌ Недоступен'}`);
  console.log(`🔗 Hybrid Integration:    ${health.hybrid ? '✅ Активна' : '❌ Неактивна'}`);
  console.log('=' .repeat(40));
  
  if (health.python && health.nodejs && health.hybrid) {
    console.log('🎉 ГИБРИДНАЯ СИСТЕМА ПОЛНОСТЬЮ ФУНКЦИОНАЛЬНА!');
    console.log('🔗 Доступны все возможности DeepPavlov + BOOOMERANGS AI');
  } else if (health.nodejs) {
    console.log('⚠️ Система работает в fallback режиме (только BOOOMERANGS AI)');
  } else {
    console.log('❌ Критические проблемы с запуском системы');
  }
  
  console.log('\n📋 ДОСТУПНЫЕ ENDPOINTS:');
  console.log(`   🐍 DeepPavlov:  http://localhost:${PYTHON_SERVICE_PORT}/health`);
  console.log(`   🟢 BOOOMERANGS: http://localhost:${NODEJS_SERVICE_PORT}`);
  console.log('');
}

/**
 * Периодический мониторинг
 */
function startMonitoring() {
  setInterval(async () => {
    const health = await healthCheck();
    displayStatus(health);
  }, HEALTH_CHECK_INTERVAL);
}

/**
 * Graceful shutdown
 */
function setupGracefulShutdown() {
  process.on('SIGINT', () => {
    console.log('\n🛑 Получен сигнал завершения, останавливаем сервисы...');
    
    if (pythonProcess) {
      pythonProcess.kill('SIGTERM');
    }
    
    if (nodejsProcess) {
      nodejsProcess.kill('SIGTERM');
    }
    
    setTimeout(() => {
      console.log('✅ Все сервисы остановлены');
      process.exit(0);
    }, 2000);
  });
}

/**
 * Главная функция запуска
 */
async function main() {
  try {
    setupGracefulShutdown();
    
    // Шаг 1: Запуск Python сервиса
    console.log('🔄 Этап 1: Запуск DeepPavlov сервиса...');
    await startPythonService();
    console.log('✅ Python сервис запущен успешно');
    
    // Небольшая пауза для стабилизации
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Шаг 2: Запуск Node.js сервиса
    console.log('🔄 Этап 2: Запуск BOOOMERANGS AI...');
    await startNodejsService();
    console.log('✅ Node.js сервис запущен успешно');
    
    // Пауза для полной инициализации
    await new Promise(resolve => setTimeout(resolve, 5000));
    
    // Шаг 3: Проверка здоровья и интеграции
    console.log('🔄 Этап 3: Проверка гибридной интеграции...');
    const initialHealth = await healthCheck();
    displayStatus(initialHealth);
    
    // Шаг 4: Запуск мониторинга
    console.log('🔄 Этап 4: Запуск мониторинга системы...');
    startMonitoring();
    
    console.log('🎯 ГИБРИДНАЯ СИСТЕМА ГОТОВА К РАБОТЕ!');
    console.log('📝 Для остановки нажмите Ctrl+C');
    
  } catch (error) {
    console.error('❌ Критическая ошибка запуска:', error);
    
    // Очистка при ошибке
    if (pythonProcess) pythonProcess.kill();
    if (nodejsProcess) nodejsProcess.kill();
    
    process.exit(1);
  }
}

// Запуск системы
main();