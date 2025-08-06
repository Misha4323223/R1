#!/usr/bin/env node

/**
 * Быстрое исправление API маршрутизации
 */

const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const PORT = process.env.PORT || 5001;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Быстрые API маршруты
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    message: 'API работает'
  });
});

app.post('/api/chat', async (req, res) => {
  try {
    const { message } = req.body;
    
    if (!message) {
      return res.status(400).json({ error: 'Сообщение не может быть пустым' });
    }
    
    // Быстрый ответ без полной инициализации
    const response = `Получено сообщение: "${message}". Система в процессе инициализации.`;
    
    res.json({
      response,
      timestamp: new Date().toISOString(),
      status: 'processing'
    });
    
  } catch (error) {
    res.status(500).json({ 
      error: 'Ошибка обработки сообщения',
      details: error.message
    });
  }
});

app.post('/api/stream', async (req, res) => {
  try {
    const { message } = req.body;
    
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    
    // Простой streaming response
    const chunks = [
      'Система',
      ' инициализируется...',
      ' Получено сообщение: ',
      `"${message}"`,
      ' Обработка скоро будет доступна.'
    ];
    
    for (const chunk of chunks) {
      res.write(chunk);
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    
    res.end();
    
  } catch (error) {
    res.status(500).json({ 
      error: 'Ошибка streaming',
      details: error.message
    });
  }
});

app.get('/api/init-status', (req, res) => {
  res.json({
    status: 'initializing',
    components: {
      'api-server': 'running',
      'neural-integration': 'initializing',
      'semantic-memory': 'initializing'
    },
    timestamp: new Date().toISOString()
  });
});

// Запуск сервера
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Quick API Server запущен на порту ${PORT}`);
  console.log(`🔗 Доступен по адресу: http://localhost:${PORT}`);
});