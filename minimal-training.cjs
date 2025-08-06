/**
 * МИНИМАЛЬНОЕ ОБУЧЕНИЕ - базовая LSTM модель
 * Без кастомных слоев, только стандартные TensorFlow.js компоненты
 */

const tf = require('@tensorflow/tfjs-node');
const fs = require('fs');

function createMinimalModel() {
  console.log('🔧 Создание минимальной модели...');
  
  const input = tf.input({ shape: [128], dtype: 'int32' });
  
  // Embedding: int32 → float32
  const embedding = tf.layers.embedding({
    inputDim: 4182,
    outputDim: 128,
    inputLength: 128
  }).apply(input);
  
  // Простая LSTM
  const lstm = tf.layers.lstm({
    units: 256,
    returnSequences: false,
    dropout: 0.2,
    recurrentDropout: 0.2
  }).apply(embedding);
  
  // Выходной слой
  const output = tf.layers.dense({
    units: 4182,
    activation: 'softmax'
  }).apply(lstm);
  
  const model = tf.model({ inputs: input, outputs: output });
  
  // Компиляция с правильными настройками
  model.compile({
    optimizer: tf.train.adam(0.001),
    loss: 'sparseCategoricalCrossentropy',
    metrics: ['accuracy']
  });
  
  console.log(`✅ Модель создана: ${model.countParams()} параметров`);
  return model;
}

async function minimalTraining() {
  console.log('🎯 МИНИМАЛЬНОЕ ОБУЧЕНИЕ НЕЙРОСЕТИ');
  console.log('===================================');
  
  try {
    // 1. Создаем модель
    const model = createMinimalModel();
    
    // 2. Подготавливаем данные
    console.log('📝 Подготовка тренировочных данных...');
    
    const texts = [
      'привет как дела все хорошо спасибо',
      'что такое машинное обучение это искусственный интеллект',
      'сегодня хорошая погода да солнечно тепло',
      'спасибо за помощь пожалуйста обращайтесь еще',
      'время обедать да довольно поздно уже',
      'хорошего дня спасибо и вам того же',
      'книги помогают развиваться чтение учит думать',
      'спорт укрепляет здоровье тренировки делают сильнее',
      'музыка влияет на настроение мелодия поднимает дух',
      'друзья важны в жизни дружба поддерживает'
    ];
    
    // Простая токенизация по словам
    const vocabulary = new Map();
    const reverseVocab = new Map();
    let vocabIndex = 0;
    
    // Создаем словарь
    vocabulary.set('<pad>', vocabIndex);
    reverseVocab.set(vocabIndex++, '<pad>');
    vocabulary.set('<unk>', vocabIndex);
    reverseVocab.set(vocabIndex++, '<unk>');
    
    const allWords = new Set();
    texts.forEach(text => {
      text.split(' ').forEach(word => allWords.add(word));
    });
    
    for (const word of allWords) {
      vocabulary.set(word, vocabIndex);
      reverseVocab.set(vocabIndex++, word);
    }
    
    console.log(`📚 Словарь: ${vocabulary.size} слов`);
    
    // Создаем последовательности
    const sequenceLength = 128;
    const xTrain = [];
    const yTrain = [];
    
    // Повторяем тексты много раз
    const expandedTexts = [];
    for (let i = 0; i < 50; i++) {
      expandedTexts.push(...texts);
    }
    
    for (const text of expandedTexts) {
      const words = text.split(' ');
      const tokens = words.map(word => vocabulary.get(word) || 1);
      
      // Создаем последовательности
      for (let i = 0; i < tokens.length - 1; i++) {
        const sequence = new Array(sequenceLength).fill(0);
        const start = Math.max(0, i - sequenceLength + 1);
        const contextTokens = tokens.slice(start, i + 1);
        
        // Копируем в конец последовательности
        const offset = sequenceLength - contextTokens.length;
        for (let j = 0; j < contextTokens.length; j++) {
          sequence[offset + j] = contextTokens[j];
        }
        
        xTrain.push(sequence);
        yTrain.push(tokens[i + 1]);
        
        if (xTrain.length >= 1000) break;
      }
      
      if (xTrain.length >= 1000) break;
    }
    
    console.log(`📊 Подготовлено ${xTrain.length} примеров`);
    
    if (xTrain.length === 0) {
      throw new Error('Нет тренировочных данных');
    }
    
    // 3. Конвертируем в тензоры
    console.log('🔄 Создание тензоров...');
    const xs = tf.tensor2d(xTrain, [xTrain.length, sequenceLength], 'int32');
    const ys = tf.tensor1d(yTrain, 'int32');
    
    console.log(`📊 X shape: ${xs.shape}, dtype: ${xs.dtype}`);
    console.log(`📊 Y shape: ${ys.shape}, dtype: ${ys.dtype}`);
    
    // 4. Обучение
    console.log('🚀 Запуск обучения...');
    
    const history = await model.fit(xs, ys, {
      epochs: 3,
      batchSize: 16,
      validationSplit: 0.1,
      shuffle: true,
      verbose: 1,
      callbacks: {
        onEpochEnd: (epoch, logs) => {
          console.log(`✅ Эпоха ${epoch + 1} - loss: ${logs.loss.toFixed(4)}, val_loss: ${logs.val_loss.toFixed(4)}`);
        }
      }
    });
    
    // 5. Тестирование
    console.log('🧪 Тестирование модели...');
    const testSequence = new Array(128).fill(0);
    testSequence[127] = vocabulary.get('привет') || 1;
    
    const testTensor = tf.tensor2d([testSequence], [1, 128], 'int32');
    const prediction = model.predict(testTensor);
    const probabilities = await prediction.data();
    
    // Топ-3 предсказания
    const probArray = Array.from(probabilities);
    const topIndices = [];
    
    for (let i = 0; i < 3; i++) {
      const maxIndex = probArray.indexOf(Math.max(...probArray));
      if (reverseVocab.has(maxIndex)) {
        topIndices.push({
          word: reverseVocab.get(maxIndex),
          prob: (probArray[maxIndex] * 100).toFixed(2)
        });
      }
      probArray[maxIndex] = -1;
    }
    
    console.log('\n🎯 Результат тестирования:');
    console.log('   После слова "привет" модель предсказывает:');
    topIndices.forEach((pred, i) => {
      console.log(`   ${i + 1}. "${pred.word}" (${pred.prob}%)`);
    });
    
    // 6. Сохранение
    console.log('💾 Сохранение модели...');
    const modelDir = './server/neural-models';
    if (!fs.existsSync(modelDir)) {
      fs.mkdirSync(modelDir, { recursive: true });
    }
    
    await model.save('file://./server/neural-models/minimal-trained-model');
    
    // Сохраняем словарь
    const vocabData = {
      vocabulary: Object.fromEntries(vocabulary),
      reverseVocab: Object.fromEntries(reverseVocab),
      size: vocabulary.size
    };
    
    fs.writeFileSync('./server/neural-models/minimal-vocab.json', JSON.stringify(vocabData, null, 2));
    
    // Отчет
    const report = {
      timestamp: new Date().toISOString(),
      modelType: 'minimal-lstm',
      parameters: model.countParams(),
      vocabularySize: vocabulary.size,
      trainingExamples: xTrain.length,
      epochs: 3,
      finalLoss: history.history.loss[history.history.loss.length - 1],
      finalValLoss: history.history.val_loss[history.history.val_loss.length - 1],
      topPredictions: topIndices
    };
    
    fs.writeFileSync('./minimal-training-report.json', JSON.stringify(report, null, 2));
    
    // Очистка
    xs.dispose();
    ys.dispose();
    testTensor.dispose();
    prediction.dispose();
    
    console.log('\n🎉 МИНИМАЛЬНОЕ ОБУЧЕНИЕ ЗАВЕРШЕНО!');
    console.log('====================================');
    console.log(`📊 Модель: ${report.parameters} параметров`);
    console.log(`📊 Словарь: ${report.vocabularySize} слов`);
    console.log(`📊 Примеры: ${report.trainingExamples}`);
    console.log(`📊 Loss: ${report.finalLoss.toFixed(4)}`);
    console.log(`📊 Val Loss: ${report.finalValLoss.toFixed(4)}`);
    console.log(`💾 Модель: ./server/neural-models/minimal-trained-model`);
    console.log(`📄 Отчет: minimal-training-report.json`);
    
    return report;
    
  } catch (error) {
    console.error('\n❌ ОШИБКА:', error.message);
    console.error('Stack:', error.stack);
    throw error;
  }
}

// Запуск
minimalTraining().then(() => {
  console.log('✅ Программа завершена');
  process.exit(0);
}).catch(error => {
  console.error('❌ Критическая ошибка:', error);
  process.exit(1);
});