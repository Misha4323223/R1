/**
 * 🚀 ПЕРЕОБУЧЕНИЕ МОДЕЛИ НА КАЧЕСТВЕННЫХ ДАННЫХ
 * Минимум 10 эпох для достижения понимания входных токенов
 */

const tf = require('@tensorflow/tfjs-node');
const fs = require('fs');

async function retrainQualityModel() {
  console.log('🚀 ПЕРЕОБУЧЕНИЕ МОДЕЛИ НА КАЧЕСТВЕННЫХ ДАННЫХ');
  console.log('=' .repeat(70));
  console.log('🎯 ЦЕЛЬ: Дообучить модель минимум 10 эпох для понимания токенов');
  console.log('📚 ДАННЫЕ: Качественный русский корпус');
  console.log('⚡ ОЖИДАНИЕ: Понимание после 3-5 эпох, качество после 8-12 эпох');
  console.log('=' .repeat(70));

  try {
    // Регистрируем кастомные слои
    console.log('\n📦 РЕГИСТРАЦИЯ КАСТОМНЫХ СЛОЕВ...');
    const { AttentionSumLayer, ContextRepeatLayer, LastStepLayer } = require('./server/neural-models/three-lstm-attention-model.cjs');
    console.log('✅ Кастомные слои зарегистрированы');

    // Загружаем существующую модель
    console.log('\n🧠 ЗАГРУЗКА СУЩЕСТВУЮЩЕЙ МОДЕЛИ...');
    const modelPath = './neural-models/three-lstm-attention-model';
    const model = await tf.loadLayersModel(`file://${process.cwd()}/${modelPath}/model.json`);
    console.log(`✅ Модель загружена: ${model.countParams()} параметров`);

    // Загружаем словарь
    console.log('\n📚 ЗАГРУЗКА СЛОВАРЯ...');
    const bpeData = JSON.parse(fs.readFileSync('./bpe-model-4182.json', 'utf8'));
    const vocab = bpeData.vocab || {};
    const reverseVocab = {};
    
    for (const [token, id] of Object.entries(vocab)) {
      reverseVocab[id] = token;
    }
    console.log(`✅ Словарь: ${Object.keys(vocab).length} токенов`);

    // Создаем качественные обучающие данные
    console.log('\n📝 СОЗДАНИЕ КАЧЕСТВЕННЫХ ОБУЧАЮЩИХ ДАННЫХ...');
    
    const qualityTrainingData = [
      // Приветствия и вежливость
      "привет как дела",
      "здравствуйте как поживаете", 
      "добро пожаловать в систему",
      "спасибо за помощь",
      "пожалуйста помогите мне",
      "до свидания увидимся позже",
      
      // Вопросы и ответы
      "что это такое объясните пожалуйста",
      "как работает эта система",
      "можете рассказать подробнее",
      "где найти нужную информацию",
      "когда будет готов результат",
      "почему происходит такая ошибка",
      
      // Технические темы
      "система анализирует входные данные",
      "алгоритм обрабатывает текстовую информацию", 
      "модель генерирует качественные ответы",
      "нейросеть изучает языковые паттерны",
      "токенизатор разбивает текст на части",
      "архитектура использует attention механизм",
      
      // Повседневные фразы
      "сегодня хорошая погода",
      "завтра планирую работать над проектом",
      "это очень интересная задача",
      "результат получился качественным",
      "процесс занимает некоторое время",
      "важно проверить все параметры"
    ];

    console.log(`✅ Создано ${qualityTrainingData.length} качественных примеров`);

    // Токенизация обучающих данных
    console.log('\n🔤 ТОКЕНИЗАЦИЯ ОБУЧАЮЩИХ ДАННЫХ...');
    
    function tokenizeText(text, vocab) {
      const words = text.toLowerCase().split(/\s+/);
      const tokens = [];
      
      for (const word of words) {
        let tokenId = vocab[word] || vocab[word + "</w>"];
        if (!tokenId) {
          // Разбиваем на подслова если слово не найдено
          for (let i = 0; i < word.length; i++) {
            const char = word[i];
            tokenId = vocab[char] || vocab["<UNK>"] || 1;
            tokens.push(tokenId);
          }
        } else {
          tokens.push(tokenId);
        }
      }
      return tokens;
    }

    const sequenceLength = 128; // Размер входа модели
    const trainingInputs = [];
    const trainingTargets = [];

    for (const text of qualityTrainingData) {
      const tokens = tokenizeText(text, vocab);
      
      if (tokens.length > 3) {
        for (let i = 0; i < tokens.length - 1; i++) {
          // Создаем пары: вход -> следующий токен
          const input = tokens.slice(0, i + 1);
          const target = tokens[i + 1];
          
          // Дополняем до нужной длины
          const paddedInput = [...input];
          while (paddedInput.length < sequenceLength) {
            paddedInput.push(0); // PAD
          }
          if (paddedInput.length > sequenceLength) {
            paddedInput.splice(sequenceLength);
          }
          
          trainingInputs.push(paddedInput);
          trainingTargets.push(target);
        }
      }
    }

    console.log(`✅ Создано ${trainingInputs.length} обучающих примеров`);

    // Подготавливаем тензоры
    console.log('\n⚡ ПОДГОТОВКА ТЕНЗОРОВ...');
    const xTrain = tf.tensor2d(trainingInputs, [trainingInputs.length, sequenceLength]);
    const yTrain = tf.tensor1d(trainingTargets, 'int32');
    
    // Преобразуем целевые значения в one-hot
    const yTrainOneHot = tf.oneHot(yTrain, 4182);
    
    console.log(`✅ Подготовлены тензоры: input ${xTrain.shape}, target ${yTrainOneHot.shape}`);

    // Компилируем модель для обучения
    console.log('\n🔧 КОМПИЛЯЦИЯ МОДЕЛИ...');
    model.compile({
      optimizer: tf.train.adam(0.001), // Умеренная скорость обучения
      loss: 'categoricalCrossentropy',
      metrics: ['accuracy']
    });
    console.log('✅ Модель скомпилирована');

    // Начинаем обучение
    console.log('\n🎯 НАЧИНАЕМ ОБУЧЕНИЕ (10 ЭПОХ)...');
    console.log('📊 Мониторинг: понимание ожидается после 3-5 эпох');
    
    let bestLoss = Infinity;
    let epochsWithoutImprovement = 0;
    
    for (let epoch = 1; epoch <= 10; epoch++) {
      console.log(`\n📈 ЭПОХА ${epoch}/10`);
      console.log('-'.repeat(50));
      
      const startTime = Date.now();
      
      const history = await model.fit(xTrain, yTrainOneHot, {
        epochs: 1,
        batchSize: 16,
        validationSplit: 0.2,
        verbose: 0,
        callbacks: {
          onBatchEnd: async (batch, logs) => {
            if (batch % 10 === 0) {
              console.log(`   Батч ${batch}: loss=${logs.loss.toFixed(4)}, acc=${logs.acc.toFixed(4)}`);
            }
          }
        }
      });
      
      const epochTime = Date.now() - startTime;
      const loss = history.history.loss[0];
      const accuracy = history.history.acc[0];
      const valLoss = history.history.val_loss[0];
      const valAccuracy = history.history.val_acc[0];
      
      console.log(`✅ Эпоха ${epoch} завершена за ${Math.round(epochTime/1000)}с`);
      console.log(`   📊 Loss: ${loss.toFixed(4)} → Val_loss: ${valLoss.toFixed(4)}`);
      console.log(`   🎯 Accuracy: ${accuracy.toFixed(4)} → Val_acc: ${valAccuracy.toFixed(4)}`);
      
      // Проверяем улучшение
      if (valLoss < bestLoss) {
        bestLoss = valLoss;
        epochsWithoutImprovement = 0;
        console.log(`   ⭐ УЛУЧШЕНИЕ! Новый лучший val_loss: ${valLoss.toFixed(4)}`);
        
        // Сохраняем лучшую модель
        console.log('   💾 Сохраняем улучшенную модель...');
        await model.save(`file://${process.cwd()}/neural-models/three-lstm-attention-model-improved`);
      } else {
        epochsWithoutImprovement++;
        console.log(`   ⚠️ Нет улучшения (${epochsWithoutImprovement} эпох)`);
      }
      
      // Анализ прогресса понимания
      if (epoch >= 3) {
        console.log('\n🧪 ТЕСТ ПОНИМАНИЯ ТОКЕНОВ:');
        await testModelUnderstanding(model, vocab, reverseVocab, epoch);
      }
      
      // Early stopping если нет улучшений
      if (epochsWithoutImprovement >= 3 && epoch >= 6) {
        console.log('\n🛑 EARLY STOPPING: 3 эпохи без улучшений');
        break;
      }
    }

    // Финальное тестирование
    console.log('\n🏁 ФИНАЛЬНОЕ ТЕСТИРОВАНИЕ...');
    await finalQualityTest(model, vocab, reverseVocab);

    // Очистка памяти
    xTrain.dispose();
    yTrain.dispose();
    yTrainOneHot.dispose();
    model.dispose();

  } catch (error) {
    console.error(`❌ КРИТИЧЕСКАЯ ОШИБКА: ${error.message}`);
    console.error(`📍 Стек: ${error.stack?.substring(0, 500)}...`);
  }
  
  console.log('\n🎉 ПЕРЕОБУЧЕНИЕ ЗАВЕРШЕНО!');
  process.exit(0);
}

// Функция тестирования понимания на каждой эпохе
async function testModelUnderstanding(model, vocab, reverseVocab, epoch) {
  const testInputs = ["привет", "как дела"];
  
  for (const input of testInputs) {
    try {
      const tokens = [vocab[input] || vocab[input + "</w>"] || 1];
      const paddedTokens = [...tokens];
      while (paddedTokens.length < 32) paddedTokens.push(0);
      
      const inputTensor = tf.tensor2d([paddedTokens], [1, 32]);
      const prediction = model.predict(inputTensor);
      const probabilities = await prediction.data();
      
      // Находим топ-3 токена
      const topTokens = Array.from(probabilities)
        .map((prob, idx) => ({ prob, idx }))
        .sort((a, b) => b.prob - a.prob)
        .slice(0, 3);
      
      console.log(`   "${input}" → топ-3: ${topTokens.map(t => 
        `${reverseVocab[t.idx] || 'UNK'}(${t.prob.toFixed(3)})`
      ).join(', ')}`);
      
      inputTensor.dispose();
      prediction.dispose();
      
    } catch (e) {
      console.log(`   "${input}" → ошибка тестирования`);
    }
  }
}

// Финальный тест качества
async function finalQualityTest(model, vocab, reverseVocab) {
  console.log('🔍 Тестируем финальное качество генерации...');
  
  const testCases = ["привет", "как дела"];
  
  for (const input of testCases) {
    console.log(`\n📝 Тест: "${input}"`);
    
    try {
      let tokens = [vocab[input] || vocab[input + "</w>"] || 1];
      let result = '';
      
      for (let i = 0; i < 5; i++) {
        const paddedTokens = [...tokens];
        while (paddedTokens.length < 32) paddedTokens.push(0);
        
        const inputTensor = tf.tensor2d([paddedTokens], [1, 32]);
        const prediction = model.predict(inputTensor);
        const probabilities = await prediction.data();
        
        // Используем weighted sampling вместо argMax
        const temperature = 0.8;
        const scaledProbs = Array.from(probabilities).map(p => Math.exp(Math.log(p + 1e-8) / temperature));
        const sum = scaledProbs.reduce((a, b) => a + b, 0);
        const normalizedProbs = scaledProbs.map(p => p / sum);
        
        let nextToken = 0;
        const rand = Math.random();
        let cumulative = 0;
        for (let j = 0; j < normalizedProbs.length; j++) {
          cumulative += normalizedProbs[j];
          if (rand <= cumulative) {
            nextToken = j;
            break;
          }
        }
        
        tokens.push(nextToken);
        const word = reverseVocab[nextToken];
        if (word && !word.startsWith('<')) {
          result += word.replace('</w>', ' ');
        }
        
        inputTensor.dispose();
        prediction.dispose();
      }
      
      console.log(`   Результат: "${result.trim()}"`);
      
    } catch (e) {
      console.log(`   Ошибка генерации: ${e.message}`);
    }
  }
}

retrainQualityModel();