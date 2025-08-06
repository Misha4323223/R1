/**
 * ИСПРАВЛЕННОЕ обучение модели на русском корпусе с правильным форматом тензоров
 */

const fs = require('fs');
const tf = require('@tensorflow/tfjs-node');

async function fixRussianTraining() {
  console.log('🚀 Исправляем обучение модели на русском языке...');
  
  try {
    // Инициализируем систему
    const neuralModule = require('./server/neural-integration.cjs');
    await neuralModule.initializeNeuralIntegration();
    const neural = neuralModule.getGlobalNeuralIntegration();
    
    if (!neural || !neural.neuralCore) {
      throw new Error('Нейросистема не готова');
    }
    
    console.log('✅ Нейросистема инициализирована');
    console.log(`📊 Модель: ${neural.neuralCore.model.countParams()} параметров`);
    console.log(`📚 Словарь: ${neural.neuralCore.vocabSize} токенов`);
    
    // КРИТИЧЕСКОЕ ИСПРАВЛЕНИЕ: Создаем новую модель с правильной архитектурой для обучения
    console.log('🔧 Создаем модель с правильной архитектурой для языкового моделирования...');
    
    const model = tf.sequential();
    
    // Входной слой
    model.add(tf.layers.embedding({
      inputDim: neural.neuralCore.vocabSize,
      outputDim: 64,
      inputLength: neural.neuralCore.maxSequenceLength,
      name: 'embedding'
    }));
    
    // LSTM слои
    model.add(tf.layers.lstm({
      units: 128,
      returnSequences: true,
      dropout: 0.2,
      name: 'lstm1'
    }));
    
    model.add(tf.layers.lstm({
      units: 64,
      dropout: 0.2,
      name: 'lstm2'
    }));
    
    // ИСПРАВЛЕНО: Выходной слой для языкового моделирования
    model.add(tf.layers.dense({
      units: neural.neuralCore.vocabSize,
      activation: 'softmax',
      name: 'output'
    }));
    
    // Компилируем модель
    model.compile({
      optimizer: tf.train.adam(0.001),
      loss: 'sparseCategoricalCrossentropy',
      metrics: ['accuracy']
    });
    
    console.log('✅ Модель скомпилирована для языкового моделирования');
    model.summary();
    
    // Загружаем русский корпус
    console.log('📚 Загружаем качественный русский корпус...');
    const corpusText = fs.readFileSync('./training-corpus.txt', 'utf8');
    const sentences = corpusText.split('\n').filter(line => line.trim().length > 5);
    console.log(`📊 Загружено ${sentences.length} русских предложений`);
    
    // ИСПРАВЛЕНО: Правильная подготовка данных для языкового моделирования
    console.log('🔧 Подготавливаем данные с правильным форматом...');
    
    const trainingInputs = [];
    const trainingTargets = [];
    
    for (const sentence of sentences) {
      // Токенизируем предложение
      const tokens = neural.neuralCore.tokenize(sentence);
      
      if (tokens.length < 3) continue; // Пропускаем слишком короткие
      
      // Создаем последовательности для обучения
      for (let i = 0; i < tokens.length - 1; i++) {
        // Входная последовательность (контекст)
        const inputSeq = tokens.slice(0, i + 1);
        // Целевой токен (следующий)
        const target = tokens[i + 1];
        
        // ИСПРАВЛЕНО: Правильное заполнение до нужной длины
        const paddedInput = new Array(neural.neuralCore.maxSequenceLength).fill(0);
        for (let j = 0; j < Math.min(inputSeq.length, neural.neuralCore.maxSequenceLength); j++) {
          paddedInput[neural.neuralCore.maxSequenceLength - inputSeq.length + j] = inputSeq[j];
        }
        
        trainingInputs.push(paddedInput);
        trainingTargets.push(target); // ИСПРАВЛЕНО: Одиночное значение, не массив
      }
    }
    
    console.log(`✅ Подготовлено ${trainingInputs.length} обучающих примеров`);
    console.log(`🔍 Размер входа: [${trainingInputs.length}, ${neural.neuralCore.maxSequenceLength}]`);
    console.log(`🔍 Размер цели: [${trainingTargets.length}] (одиночные значения)`);
    
    // Конвертируем в тензоры
    const xs = tf.tensor2d(trainingInputs, [trainingInputs.length, neural.neuralCore.maxSequenceLength], 'int32');
    const ys = tf.tensor1d(trainingTargets, 'int32'); // ИСПРАВЛЕНО: 1D тензор для целей
    
    console.log(`📊 Тензор входа: ${xs.shape}`);
    console.log(`📊 Тензор цели: ${ys.shape}`);
    
    // Обучаем модель
    console.log('🎯 Начинаем обучение на русском корпусе...');
    
    const history = await model.fit(xs, ys, {
      epochs: 10,
      batchSize: 32,
      validationSplit: 0.2,
      shuffle: true,
      verbose: 1,
      callbacks: {
        onEpochEnd: (epoch, logs) => {
          console.log(`Эпоха ${epoch + 1}: loss=${logs.loss.toFixed(4)}, acc=${logs.acc.toFixed(4)}`);
        }
      }
    });
    
    // Очищаем память
    xs.dispose();
    ys.dispose();
    
    console.log('✅ Обучение завершено успешно!');
    
    // Заменяем старую модель новой обученной
    console.log('🔄 Заменяем модель в нейросистеме...');
    neural.neuralCore.model.dispose(); // Освобождаем старую модель
    neural.neuralCore.model = model;   // Устанавливаем новую
    
    // Сохраняем обученную модель
    console.log('💾 Сохраняем обученную модель...');
    const saved = await neural.neuralCore.saveModelToFile();
    
    if (saved) {
      console.log('✅ Обученная модель сохранена');
    }
    
    // Тестируем обученную модель
    console.log('\n🧪 Тестируем обученную модель на русском языке...');
    
    const testPrompts = [
      'Расскажи про жизнь',
      'Что такое счастье?',
      'Как дела сегодня?'
    ];
    
    for (const prompt of testPrompts) {
      console.log(`\n📝 Тест: "${prompt}"`);
      try {
        const response = await neural.neuralCore.generateText(prompt, {
          maxTokens: 15,
          temperature: 0.8,
          topK: 30
        });
        console.log(`📤 Ответ: "${response}"`);
        
        // Анализируем качество
        const hasRussian = /[а-яё]/gi.test(response);
        const hasEnglish = /[a-z]/gi.test(response);
        const wordsCount = response.split(/\s+/).filter(w => w.length > 0).length;
        
        console.log(`   Русский: ${hasRussian}, Английский: ${hasEnglish}, Слов: ${wordsCount}`);
        
      } catch (error) {
        console.log(`❌ Ошибка: ${error.message}`);
      }
    }
    
    console.log('\n🎉 Модель дообучена на русском корпусе!');
    console.log('📈 Теперь система должна генерировать более понятный русский текст');
    
  } catch (error) {
    console.error('❌ Критическая ошибка:', error);
    process.exit(1);
  }
}

// Запускаем исправленное обучение
fixRussianTraining().then(() => {
  console.log('🏁 Исправленное обучение завершено');
  process.exit(0);
}).catch(error => {
  console.error('💥 Фатальная ошибка:', error);
  process.exit(1);
});