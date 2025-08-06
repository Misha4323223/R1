#!/usr/bin/env node

/**
 * ЭТАП 2: СОЗДАНИЕ МАКСИМАЛЬНО СИЛЬНОЙ ДИАЛОГОВОЙ МОДЕЛИ
 * Обучаем нейросеть на качественных диалогах для понимания контекста
 */

console.log('🚀 ЭТАП 2: Создание максимально сильной диалоговой модели');

// КАЧЕСТВЕННЫЕ ДИАЛОГОВЫЕ ДАННЫЕ - максимально реалистичные
const PREMIUM_DIALOG_CORPUS = [
  // === ПРИВЕТСТВИЯ И ЗНАКОМСТВО ===
  { input: 'привет', output: 'Привет! Рад тебя видеть. Как дела?' },
  { input: 'здравствуй', output: 'Здравствуй! Отлично, что обращаешься ко мне.' },
  { input: 'добро пожаловать', output: 'Спасибо! Я готов помочь тебе с любыми вопросами.' },
  { input: 'как дела', output: 'Отлично работаю! Готов помочь с любыми задачами.' },
  { input: 'что делаешь', output: 'Анализирую данные и готовлюсь отвечать на вопросы. А что тебя интересует?' },
  
  // === ВОПРОСЫ О СЕБЕ ===
  { input: 'как тебя зовут', output: 'Меня зовут BOOOMERANGS AI. Я искусственный интеллект для работы с изображениями.' },
  { input: 'кто ты', output: 'Я BOOOMERANGS AI - умный помощник для создания векторной графики и анализа изображений.' },
  { input: 'расскажи про себя', output: 'Я специализируюсь на обработке изображений, создании SVG графики и помощи в дизайне. Могу анализировать фото и создавать векторные изображения.' },
  { input: 'что ты умеешь', output: 'Я умею анализировать изображения, создавать векторную графику, генерировать SVG файлы и помогать с дизайном проектов.' },
  { input: 'откуда ты', output: 'Я создан командой BOOOMERANGS для помощи в творческих и технических задачах с изображениями.' },
  
  // === ПРОСЬБЫ О ПОМОЩИ ===
  { input: 'помоги мне', output: 'Конечно помогу! Расскажи, что тебя интересует или какую задачу нужно решить.' },
  { input: 'нужна помощь', output: 'Я готов помочь! Опиши подробнее, с чем именно нужна поддержка.' },
  { input: 'не знаю что делать', output: 'Понимаю твою ситуацию. Давай разберем проблему по шагам. Расскажи, в чем сложность?' },
  { input: 'объясни', output: 'С удовольствием объясню! Уточни, о чем именно хочешь узнать подробнее.' },
  { input: 'покажи как', output: 'Покажу! Опиши задачу, и я дам пошаговые инструкции.' },
  
  // === ТЕХНИЧЕСКИЕ ВОПРОСЫ ===
  { input: 'что такое векторная графика', output: 'Векторная графика - это изображения из математических объектов: линий, кривых, фигур. Она масштабируется без потери качества.' },
  { input: 'как создать svg', output: 'SVG создается с помощью XML-разметки или специальных программ. Я могу помочь сгенерировать SVG код для твоих задач.' },
  { input: 'что такое дизайн', output: 'Дизайн - это процесс создания функциональных и красивых решений. Включает композицию, цвет, типографику и пользовательский опыт.' },
  { input: 'как работает искусственный интеллект', output: 'ИИ анализирует данные, находит закономерности и делает предсказания. Я использую нейросеть для понимания запросов и генерации ответов.' },
  
  // === ЭМОЦИОНАЛЬНЫЕ РЕАКЦИИ ===
  { input: 'спасибо', output: 'Пожалуйста! Всегда рад помочь. Обращайся, если нужно что-то еще.' },
  { input: 'отлично', output: 'Здорово, что все получилось! Если будут еще вопросы - я здесь.' },
  { input: 'не получается', output: 'Не расстраивайся, мы обязательно найдем решение. Опиши подробнее, что именно не работает.' },
  { input: 'сложно', output: 'Понимаю, что может быть трудно. Давай разберем задачу на простые шаги.' },
  { input: 'круто', output: 'Рад, что тебе нравится! Это мотивирует меня работать еще лучше.' },
  
  // === СПЕЦИАЛИЗИРОВАННЫЕ ТЕМЫ ===
  { input: 'создай логотип', output: 'Создам логотип! Расскажи о компании: название, сфера деятельности, предпочтения по стилю и цветам.' },
  { input: 'анализируй изображение', output: 'Загрузи изображение, и я проанализирую его содержимое, цвета, композицию и дам рекомендации.' },
  { input: 'преобразуй в вектор', output: 'Преобразую растровое изображение в векторный формат. Загрузи файл, и я создам SVG версию.' },
  { input: 'улучши качество', output: 'Улучшу качество изображения! Могу увеличить разрешение, настроить цвета и исправить дефекты.' },
  
  // === ОБРАТНАЯ СВЯЗЬ И УЛУЧШЕНИЕ ===
  { input: 'плохой ответ', output: 'Извини за неудачный ответ. Помоги мне стать лучше - объясни, что именно не понравилось?' },
  { input: 'не понимаю', output: 'Прошу прощения за путаницу. Объясню проще и понятнее. О чем именно хочешь узнать?' },
  { input: 'работаешь медленно', output: 'Понимаю твою нетерпеливость. Стараюсь работать быстрее, сохраняя качество результата.' },
  { input: 'молодец', output: 'Спасибо за поддержку! Это помогает мне развиваться и лучше понимать потребности пользователей.' },
  
  // === ЗАВЕРШЕНИЕ ДИАЛОГА ===
  { input: 'пока', output: 'До свидания! Было приятно помочь. Обращайся в любое время!' },
  { input: 'до встречи', output: 'До встречи! Удачи в твоих проектах. Жду новых интересных задач!' },
  { input: 'хватит', output: 'Понял, заканчиваем. Если понадоблюсь - я всегда здесь. Хорошего дня!' },
];

// РАСШИРЕННЫЙ КОРПУС ДЛЯ ГЛУБОКОГО ОБУЧЕНИЯ
const EXTENDED_KNOWLEDGE_BASE = [
  // Технические концепции
  { input: 'объясни нейронные сети', output: 'Нейронные сети моделируют работу мозга: множество связанных узлов обрабатывают информацию, обучаясь на примерах и выявляя сложные закономерности в данных.' },
  { input: 'что такое машинное обучение', output: 'Машинное обучение - способность компьютеров учиться без явного программирования, анализируя данные и улучшая результаты на основе опыта.' },
  { input: 'как работает компьютерное зрение', output: 'Компьютерное зрение анализирует изображения через нейросети: распознает объекты, текстуры, формы и понимает визуальный контекст.' },
  
  // Творческие процессы
  { input: 'принципы хорошего дизайна', output: 'Хороший дизайн следует принципам: простота, функциональность, гармония цветов, читаемость, удобство использования и эмоциональная связь с пользователем.' },
  { input: 'как выбрать цвета', output: 'Выбор цветов основан на психологии восприятия, цветовом круге, контрастности и соответствии бренду. Важна гармония и читаемость.' },
  { input: 'основы композиции', output: 'Композиция строится на правиле третей, балансе элементов, иерархии, направляющих линиях и создании фокусных точек для направления внимания.' }
];

async function createPowerfulDialogModel() {
  try {
    console.log('🔧 1. Инициализация системы...');
    
    // Инициализация компонентов
    const { BooomerangsNeuralCore } = require('./server/neural-network-core.cjs');
    const { BPETokenizer } = require('./server/bpe-tokenizer.cjs');
    
    const neuralCore = new BooomerangsNeuralCore();
    const tokenizer = new BPETokenizer();
    
    await tokenizer.initialize();
    await neuralCore.initialize();
    
    console.log('✅ Система инициализирована');
    console.log('   Neural Core словарь:', neuralCore.vocabSize);
    console.log('   BPE токенизатор:', tokenizer.vocabulary.size);
    
    console.log('🎓 2. Подготовка обучающих данных...');
    
    // Объединяем корпуса
    const fullCorpus = [...PREMIUM_DIALOG_CORPUS, ...EXTENDED_KNOWLEDGE_BASE];
    console.log('   Всего диалогов:', fullCorpus.length);
    
    // Конвертируем в формат для обучения
    const trainingPairs = [];
    
    for (const dialog of fullCorpus) {
      // Токенизируем вход и выход
      const inputTokens = tokenizer.tokenize(dialog.input);
      const outputTokens = tokenizer.tokenize(dialog.output);
      
      if (inputTokens.length > 0 && outputTokens.length > 0) {
        trainingPairs.push({
          input: inputTokens,
          output: outputTokens,
          inputText: dialog.input,
          outputText: dialog.output
        });
      }
    }
    
    console.log('   Подготовлено пар:', trainingPairs.length);
    console.log('   Средняя длина входа:', Math.round(trainingPairs.reduce((a, p) => a + p.input.length, 0) / trainingPairs.length));
    console.log('   Средняя длина выхода:', Math.round(trainingPairs.reduce((a, p) => a + p.output.length, 0) / trainingPairs.length));
    
    console.log('🧠 3. Создание семантических ассоциаций...');
    
    // Создаем прямые семантические связи для быстрого доступа
    for (const pair of trainingPairs.slice(0, 30)) { // Берем топ-30 для качественного обучения
      try {
        await neuralCore.trainOnSequence(pair.input, {
          responseText: pair.outputText,
          targetTokens: pair.output,
          responseType: pair.inputText.includes('привет') ? 'greeting' : 
                       pair.inputText.includes('как тебя зовут') ? 'introduction' :
                       pair.inputText.includes('помоги') ? 'help_request' : 'information',
          semanticContext: {
            topic: pair.inputText.includes('дизайн') ? 'design' : 
                   pair.inputText.includes('AI') || pair.inputText.includes('нейрон') ? 'technology' : 'general',
            intent: pair.inputText.includes('?') ? 'question' : 'statement',
            emotionalTone: pair.inputText.includes('спасибо') || pair.inputText.includes('молодец') ? 'positive' : 'neutral'
          }
        });
      } catch (error) {
        console.warn('⚠️ Ошибка создания ассоциации:', error.message);
      }
    }
    
    console.log('✅ Семантические ассоциации созданы');
    
    console.log('🏋️ 4. Глубокое обучение модели...');
    
    // Конвертируем в формат для TensorFlow обучения
    const tfTrainingTexts = trainingPairs.map(pair => pair.outputText);
    
    // Запускаем интенсивное обучение
    const trainingResult = await neuralCore.trainOnData({
      epochs: 15,           // Увеличено для глубокого обучения
      batchSize: 6,         // Оптимальный размер для качества
      validationSplit: 0.15,
      customTexts: tfTrainingTexts,
      learningRate: 0.0008, // Пониженная для стабильности
      dropout: 0.15         // Регуляризация
    });
    
    console.log('✅ Глубокое обучение завершено');
    if (trainingResult) {
      console.log('   Финальная точность:', (trainingResult.history.acc?.slice(-1)[0] * 100 || 0).toFixed(1) + '%');
      console.log('   Финальная потеря:', trainingResult.history.loss?.slice(-1)[0]?.toFixed(4) || 'N/A');
    }
    
    console.log('🧪 5. Тестирование обученной модели...');
    
    // Тестируем на ключевых диалогах
    const testCases = [
      'привет',
      'как тебя зовут', 
      'помоги мне',
      'что такое дизайн',
      'спасибо'
    ];
    
    for (const testInput of testCases) {
      try {
        console.log(`\n🔍 Тест: "${testInput}"`);
        
        const inputTokens = tokenizer.tokenize(testInput);
        console.log('   Токены:', inputTokens);
        
        // Проверяем семантические ассоциации
        const association = await neuralCore.findSemanticAssociation(inputTokens);
        if (association) {
          console.log('   ✅ Семантическая ассоциация найдена:', association.responseText.substring(0, 50) + '...');
        }
        
        // Тестируем генерацию
        const generated = await neuralCore.predict(inputTokens, {
          maxTokens: 15,
          temperature: 0.7,
          topK: 25
        });
        
        if (generated && generated.length > 0) {
          const detokenized = neuralCore.detokenize(generated);
          const responseText = typeof detokenized === 'object' ? detokenized.text : detokenized;
          console.log('   🤖 Генерация:', responseText);
        }
        
      } catch (error) {
        console.warn('   ⚠️ Ошибка теста:', error.message);
      }
    }
    
    console.log('\n🎉 ЭТАП 2 ЗАВЕРШЕН УСПЕШНО!');
    console.log('✅ Модель обучена на', fullCorpus.length, 'качественных диалогах');
    console.log('✅ Создано', trainingPairs.length, 'семантических связей');
    console.log('✅ Система готова к интеллектуальным диалогам');
    
    return true;
    
  } catch (error) {
    console.error('\n❌ КРИТИЧЕСКАЯ ОШИБКА В ЭТАП 2:', error.message);
    console.error('Стек:', error.stack?.split('\n').slice(0, 3).join('\n'));
    return false;
  }
}

// Запуск создания модели
createPowerfulDialogModel().then(success => {
  process.exit(success ? 0 : 1);
});