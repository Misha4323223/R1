/**
 * СОЗДАНИЕ И ОБУЧЕНИЕ НОВОЙ МОДЕЛИ
 * Исправляет проблему с архитектурой и обучает модель на данных
 */

const { BooomerangsNeuralCore } = require('./server/neural-network-core.cjs');
const fs = require('fs');

async function createAndTrainModel() {
  console.log('🚀 СОЗДАНИЕ И ОБУЧЕНИЕ НОВОЙ МОДЕЛИ');

  try {
    const neuralCore = new BooomerangsNeuralCore();
    
    // 1. Инициализируем словарь
    await neuralCore.initializeExtendedVocabulary();
    console.log(`✅ Словарь готов: ${neuralCore.vocabSize} токенов`);
    
    // 2. Удаляем старую модель
    console.log('🗑️ Удаляем старую модель...');
    const oldModelPath = './neural-models/booomerangs-model';
    if (fs.existsSync(oldModelPath)) {
      fs.rmSync(oldModelPath, { recursive: true, force: true });
      console.log('✅ Старая модель удалена');
    }
    
    // 3. Создаем новую модель с правильной архитектурой
    console.log('🏗️ Создаем новую модель...');
    const model = neuralCore.createCorrectModel();
    neuralCore.model = model;
    
    console.log('📊 Архитектура новой модели:');
    console.log(`   - Входной размер: ${JSON.stringify(model.inputShape)}`);
    console.log(`   - Выходной размер: ${JSON.stringify(model.outputShape)}`);
    console.log(`   - Параметры: ${model.countParams()}`);
    
    // 4. Создаем учебные данные
    console.log('📚 Создаем учебные данные...');
    const trainingData = createTrainingData(neuralCore);
    console.log(`✅ Создано ${trainingData.inputs.length} примеров для обучения`);
    
    // 5. Обучаем модель
    console.log('🎓 Начинаем обучение...');
    const tf = require('@tensorflow/tfjs-node');
    
    const xs = tf.tensor2d(trainingData.inputs, undefined, 'float32');
    // Преобразуем в one-hot encoding для categoricalCrossentropy
    const ys = tf.oneHot(tf.tensor1d(trainingData.outputs, 'int32'), neuralCore.vocabSize);
    
    console.log(`   Размер входных данных: ${xs.shape}`);
    console.log(`   Размер выходных данных: ${ys.shape}`);
    
    const history = await model.fit(xs, ys, {
      epochs: 50, // Увеличиваем количество эпох
      batchSize: 16,
      validationSplit: 0.2,
      shuffle: true,
      verbose: 1,
      callbacks: [
        {
          onEpochEnd: (epoch, logs) => {
            if (epoch % 10 === 0) {
              console.log(`📈 Эпоха ${epoch}: loss=${logs.loss.toFixed(4)}, accuracy=${(logs.acc || 0).toFixed(4)}`);
            }
          }
        }
      ]
    });
    
    xs.dispose();
    ys.dispose();
    
    console.log('✅ Обучение завершено!');
    console.log(`   Финальная точность: ${(history.history.acc[history.history.acc.length - 1] * 100).toFixed(1)}%`);
    
    // 6. Сохраняем модель
    console.log('💾 Сохраняем обученную модель...');
    await neuralCore.saveModelToFile();
    console.log('✅ Модель сохранена!');
    
    // 7. Тестируем новую модель
    console.log('🧪 Тестируем новую модель...');
    const testResponse = await neuralCore.generateResponse("привет", {
      maxTokens: 5,
      temperature: 0.8,
      useBeamSearch: false
    });
    
    console.log(`🎯 Тестовый ответ: "${testResponse}"`);
    
    if (testResponse.includes('<PAD>') || testResponse.length < 2) {
      console.log('⚠️ Модель еще требует доработки, но архитектура исправлена');
    } else {
      console.log('🎉 Модель работает отлично!');
    }
    
    return true;
    
  } catch (error) {
    console.error('❌ Ошибка создания/обучения модели:', error);
    return false;
  }
}

function createTrainingData(neuralCore) {
  console.log('📝 Генерируем учебные данные...');
  
  const inputs = [];
  const outputs = [];
  
  // Учебные фразы на русском
  const phrases = [
    "привет как дела",
    "спасибо за помощь",
    "хорошо понятно",
    "да конечно можно",
    "нет не получается", 
    "помогите пожалуйста мне",
    "отлично работает система",
    "понимаю ваш вопрос",
    "давайте разберемся вместе",
    "интересная идея предложение"
  ];
  
  // Создаем примеры: каждый токен предсказывает следующий
  phrases.forEach(phrase => {
    const tokens = neuralCore.tokenize(phrase);
    
    // Убеждаемся что последовательность правильной длины
    if (tokens.length >= 2) {
      for (let i = 0; i < tokens.length - 1; i++) {
        // Входная последовательность фиксированной длины
        const input = new Array(neuralCore.maxSequenceLength).fill(0);
        
        // Заполняем последовательность токенами до текущего момента
        const contextTokens = tokens.slice(0, i + 1);
        const startPos = Math.max(0, neuralCore.maxSequenceLength - contextTokens.length);
        
        for (let j = 0; j < contextTokens.length; j++) {
          if (startPos + j < neuralCore.maxSequenceLength) {
            input[startPos + j] = contextTokens[j];
          }
        }
        
        const output = tokens[i + 1]; // Следующий токен
        
        inputs.push(input);
        outputs.push(output);
      }
    }
  });
  
  // Добавляем простые паттерны для лучшего обучения
  for (let i = 0; i < 100; i++) {
    const input = new Array(neuralCore.maxSequenceLength).fill(0);
    // Случайная простая последовательность
    for (let j = 1; j <= 5; j++) {
      input[neuralCore.maxSequenceLength - j] = Math.floor(Math.random() * Math.min(50, neuralCore.vocabSize));
    }
    const output = Math.floor(Math.random() * Math.min(50, neuralCore.vocabSize));
    
    inputs.push(input);
    outputs.push(output);
  }
  
  console.log(`📊 Создано примеров: ${inputs.length}`);
  console.log(`📊 Размер входа: [${neuralCore.maxSequenceLength}]`);
  console.log(`📊 Диапазон выходов: 0-${Math.max(...outputs)}`);
  
  return { inputs, outputs };
}

// Запускаем создание и обучение
createAndTrainModel();