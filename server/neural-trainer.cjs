/**
 * NEURAL TRAINING SYSTEM
 * Система обучения нейросетевой модели на диалогах BOOOMERANGS
 */

const { NeuralLanguageGenerator } = require('./neural-generator.cjs');
const fs = require('fs');
const path = require('path');

class NeuralTrainer {
  constructor() {
    this.generator = new NeuralLanguageGenerator({
      vocabSize: 15000,
      maxLength: 100,
      dModel: 256,
      numHeads: 8,
      numLayers: 6,
      feedForwardDim: 1024,
      learningRate: 0.0001
    });
    
    this.trainingData = [];
    this.minDialogLength = 10; // Минимальное количество сообщений для обучения
  }

  /**
   * Загрузка диалогов из базы данных или тестовых данных
   */
  async loadTrainingData() {
    console.log('📊 Загрузка тренировочных диалогов...');
    
    // Используем тестовые данные для обучения
    const testDialogs = this.generateTestDialogs();
    this.trainingData = testDialogs;
    
    console.log(`✅ Создано ${this.trainingData.length} тренировочных диалогов`);
  }

  /**
   * Генерация тестовых диалогов для обучения
   */
  generateTestDialogs() {
    return [
      // Диалог 1: Создание изображения
      `Пользователь: Создай изображение кота
BOOOMERANGS AI: Создаю изображение кота для вас! Какой стиль предпочитаете?
Пользователь: Реалистичный
BOOOMERANGS AI: Генерирую реалистичное изображение кота сейчас...`,

      // Диалог 2: Векторизация
      `Пользователь: Как векторизовать изображение?
BOOOMERANGS AI: Векторизация превращает растровое изображение в векторное. Загрузите файл!
Пользователь: А для вышивки подойдет?
BOOOMERANGS AI: Да! Создам файлы DST, PES, JEF для вышивальных машин.`,

      // Диалог 3: Техническая помощь
      `Пользователь: Что такое искусственный интеллект?
BOOOMERANGS AI: ИИ - технология имитации человеческого мышления. Я работаю на нейросетях.
Пользователь: Как ты работаешь?
BOOOMERANGS AI: Использую трансформер-архитектуру для языка и AI-модели для изображений.`,

      // Диалог 4: Приветствие
      `Пользователь: Привет!
BOOOMERANGS AI: Привет! Я BOOOMERANGS AI - ваш творческий помощник. Чем могу помочь?
Пользователь: Что ты умеешь?
BOOOMERANGS AI: Генерирую изображения, векторизую картинки, создаю дизайны для вышивки!`,

      // Диалог 5: Знания
      `Пользователь: Расскажи о космосе
BOOOMERANGS AI: Космос - удивительная бесконечность! Наша Вселенная содержит миллиарды галактик.
Пользователь: А что такое черные дыры?
BOOOMERANGS AI: Черные дыры - области с такой сильной гравитацией, что даже свет не может убежать.`
    ];
  }

  /**
   * Группировка сообщений по сессиям
   */
  groupMessagesBySession(messages) {
    const sessions = {};
    
    for (const message of messages) {
      const sessionId = message.sessionId || 'default';
      
      if (!sessions[sessionId]) {
        sessions[sessionId] = [];
      }
      
      sessions[sessionId].push(message);
    }
    
    // Сортируем сообщения в каждой сессии по времени
    for (const sessionId in sessions) {
      sessions[sessionId].sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
    }
    
    return sessions;
  }

  /**
   * Создание текста диалога для обучения
   */
  createDialogText(messages) {
    const dialogParts = [];
    
    for (const message of messages) {
      const sender = message.sender === 'user' ? 'Пользователь' : 'BOOOMERANGS AI';
      const content = this.cleanMessageContent(message.content);
      
      dialogParts.push(`${sender}: ${content}`);
    }
    
    return dialogParts.join('\n');
  }

  /**
   * Очистка содержимого сообщения
   */
  cleanMessageContent(content) {
    if (!content) return '';
    
    return content
      .replace(/\[.*?\]/g, '') // Удаляем служебные метки
      .replace(/\*\*.*?\*\*/g, '$1') // Убираем markdown форматирование
      .replace(/\n\n+/g, '\n') // Убираем лишние переносы
      .trim();
  }

  /**
   * Создание специализированных тренировочных примеров
   */
  createSpecializedTrainingData() {
    const specializedData = [];
    
    // Примеры для генерации изображений
    specializedData.push(`
Пользователь: Создай изображение кота
BOOOMERANGS AI: Создаю изображение кота для вас! Какой стиль предпочитаете - реалистичный, мультяшный или художественный?
Пользователь: Реалистичный
BOOOMERANGS AI: Отлично! Генерирую реалистичное изображение кота. Это займет несколько секунд...
    `);
    
    // Примеры для векторизации
    specializedData.push(`
Пользователь: Как векторизовать изображение?
BOOOMERANGS AI: Векторизация - это процесс преобразования растрового изображения в векторный формат. Я могу помочь с этим! Просто загрузите изображение, и я создам SVG версию.
Пользователь: А для вышивки подойдет?
BOOOMERANGS AI: Конечно! Я специализируюсь на подготовке дизайнов для вышивки. Могу создать файлы в форматах DST, PES, JEF для вышивальных машин.
    `);
    
    // Примеры для технических вопросов
    specializedData.push(`
Пользователь: Что такое искусственный интеллект?
BOOOMERANGS AI: Искусственный интеллект - это технология, которая позволяет машинам имитировать человеческое мышление. Я сам работаю на основе нейросетей и могу помочь с творческими задачами.
Пользователь: А как ты работаешь?
BOOOMERANGS AI: Я использую трансформер-архитектуру для обработки языка и различные AI-модели для генерации изображений и обработки данных. Моя основная задача - помогать с творческими проектами.
    `);
    
    return specializedData;
  }

  /**
   * Обучение модели
   */
  async trainModel() {
    console.log('🎯 Начинаем обучение нейросетевой модели...');
    
    // Загрузка данных
    await this.loadTrainingData();
    
    // Добавление специализированных примеров
    const specializedData = this.createSpecializedTrainingData();
    this.trainingData.push(...specializedData);
    
    console.log(`📊 Общий объем данных: ${this.trainingData.length} диалогов`);
    
    // Инициализация модели
    await this.generator.initialize();
    
    // Обучение
    const history = await this.generator.train(this.trainingData, {
      epochs: 20,
      batchSize: 16,
      validationSplit: 0.2
    });
    
    // Сохранение модели
    await this.generator.saveModel();
    
    console.log('✅ Обучение завершено и модель сохранена!');
    return history;
  }

  /**
   * Тестирование модели
   */
  async testModel() {
    console.log('🧪 Тестирование обученной модели...');
    
    await this.generator.initialize();
    
    const testPrompts = [
      'Создай изображение',
      'Помоги с векторизацией',
      'Что такое BOOOMERANGS?',
      'Как работает генерация изображений?',
      'Расскажи о себе'
    ];
    
    for (const prompt of testPrompts) {
      console.log(`\n📝 Тестирую: "${prompt}"`);
      
      try {
        const response = await this.generator.generate(prompt, {
          maxTokens: 100,
          temperature: 0.7
        });
        
        console.log(`🤖 Ответ: ${response}`);
        
      } catch (error) {
        console.error(`❌ Ошибка: ${error.message}`);
      }
    }
  }

  /**
   * Дообучение модели на новых данных
   */
  async continueTraining(newDialogs, epochs = 5) {
    console.log('🔄 Дообучение модели на новых данных...');
    
    await this.generator.initialize();
    
    const history = await this.generator.train(newDialogs, {
      epochs,
      batchSize: 8,
      validationSplit: 0.1
    });
    
    await this.generator.saveModel();
    
    console.log('✅ Дообучение завершено!');
    return history;
  }

  /**
   * Получение статистики обучения
   */
  getTrainingStats() {
    return {
      totalDialogs: this.trainingData.length,
      modelConfig: this.generator.config,
      generatorStats: this.generator.getStats()
    };
  }
}

module.exports = { NeuralTrainer };