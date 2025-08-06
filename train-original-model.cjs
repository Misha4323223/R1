/**
 * ОБУЧЕНИЕ ОРИГИНАЛЬНОЙ МОДЕЛИ
 * Трехслойная LSTM + Attention архитектура с исправлением типов данных
 */

const tf = require('@tensorflow/tfjs-node');
const fs = require('fs');

async function trainOriginalModel() {
  console.log('🎯 ОБУЧЕНИЕ ОРИГИНАЛЬНОЙ 3-LSTM + ATTENTION МОДЕЛИ');
  console.log('===================================================');
  
  try {
    // 1. Загружаем BPE токенизатор
    console.log('📚 Загрузка BPE токенизатора...');
    const { BPETokenizer } = require('./server/bpe-tokenizer.cjs');
    const bpeTokenizer = new BPETokenizer();
    await bpeTokenizer.initialize();
    console.log(`✅ BPE готов: ${bpeTokenizer.vocabulary.size} токенов`);
    
    // 2. Загружаем оригинальную модель
    console.log('🧠 Загрузка оригинальной модели...');
    const { createThreeLSTMModel } = require('./server/neural-models/three-lstm-attention-model.cjs');
    const model = createThreeLSTMModel();
    
    // КРИТИЧЕСКОЕ ИСПРАВЛЕНИЕ: перекомпилируем модель с правильной loss функцией
    console.log('🔧 Компиляция модели с правильными настройками...');
    model.compile({
      optimizer: tf.train.adam(0.001),
      loss: 'sparseCategoricalCrossentropy',
      metrics: ['accuracy']
    });
    
    console.log(`✅ Модель готова: ${model.countParams()} параметров`);
    
    // 3. Подготавливаем тренировочные данные
    console.log('📝 Подготовка тренировочных данных...');
    
    const trainingTexts = [
      'Привет, как дела? Все хорошо, спасибо за вопрос.',
      'Что такое машинное обучение? Это область искусственного интеллекта.',
      'Сегодня хорошая погода. Да, солнечно и тепло.',
      'Какой твой любимый цвет? Мне нравится синий цвет.',
      'Спасибо за помощь. Пожалуйста, обращайтесь еще.',
      'Как работает нейронная сеть? Она обучается на данных.',
      'Время обедать. Да, уже довольно поздно.',
      'Хорошего дня! Спасибо, и вам того же.',
      'Книги помогают развиваться. Чтение учит думать.',
      'Спорт укрепляет здоровье. Тренировки делают сильнее.',
      'Музыка влияет на настроение. Мелодия поднимает дух.',
      'Друзья важны в жизни. Дружба поддерживает в трудности.',
      'Работа должна приносить удовольствие. Любимое дело важно.',
      'Семья - основа жизни. Близкие дают поддержку.',
      'Образование открывает возможности. Знания помогают достигать целей.',
      'Технологии меняют мир. Инновации делают жизнь удобнее.',
      'Природа нуждается в защите. Экология важна для будущего.',
      'Искусство вдохновляет людей. Творчество показывает красоту души.'
    ];
    
    // Повторяем тексты для увеличения данных
    const expandedTexts = [];
    for (let i = 0; i < 20; i++) {
      expandedTexts.push(...trainingTexts);
    }
    
    // 4. Токенизируем все тексты
    let allTokens = [];
    for (const text of expandedTexts) {
      const tokens = bpeTokenizer.tokenize(text);
      if (Array.isArray(tokens)) {
        allTokens.push(...tokens);
        allTokens.push(2); // разделитель
      }
    }
    
    console.log(`📊 Общий массив токенов: ${allTokens.length}`);
    
    // 5. ИСПРАВЛЕНИЕ: Валидация токенов
    allTokens = allTokens.filter(token => {
      return typeof token === 'number' && 
             !isNaN(token) && 
             token >= 0 && 
             token < 4182;
    });
    
    console.log(`📊 Валидных токенов: ${allTokens.length}`);
    
    // 6. Создаем тренировочные последовательности
    const maxLen = 128;
    const xTrain = [];
    const yTrain = [];
    
    for (let i = 0; i < allTokens.length - maxLen; i++) {
      const seq = allTokens.slice(i, i + maxLen);
      const nextToken = allTokens[i + maxLen];
      
      // Дополнительная валидация
      if (seq.length === maxLen && 
          typeof nextToken === 'number' && 
          nextToken >= 0 && 
          nextToken < 4182) {
        xTrain.push(seq);
        yTrain.push(nextToken);
      }
      
      // Ограничиваем для тестирования
      if (xTrain.length >= 1000) {
        break;
      }
    }
    
    console.log(`📊 Подготовлено ${xTrain.length} тренировочных примеров`);
    
    if (xTrain.length === 0) {
      throw new Error('Не удалось создать тренировочные данные');
    }
    
    // 7. КРИТИЧЕСКОЕ ИСПРАВЛЕНИЕ: Правильное создание тензоров
    console.log('🔄 Создание тензоров с правильными типами...');
    
    // Проверяем данные перед созданием тензоров
    console.log(`📊 Пример X: [${xTrain[0].slice(0, 5).join(', ')}...]`);
    console.log(`📊 Пример Y: ${yTrain[0]}`);
    
    // ИСПРАВЛЕНИЕ: входы int32, но метки должны быть float32 для sparseCategoricalCrossentropy
    const xs = tf.tensor2d(xTrain, [xTrain.length, maxLen], 'int32');
    const ys = tf.tensor1d(yTrain, 'float32');
    
    console.log(`📊 X shape: ${xs.shape}, dtype: ${xs.dtype}`);
    console.log(`📊 Y shape: ${ys.shape}, dtype: ${ys.dtype}`);
    
    // 8. Обучение с уменшенными параметрами
    console.log('🚀 Запуск обучения оригинальной модели...');
    
    const history = await model.fit(xs, ys, {
      epochs: 5,
      batchSize: 16, // Уменьшенный batch size
      validationSplit: 0.1,
      shuffle: true,
      verbose: 1,
      callbacks: {
        onEpochEnd: (epoch, logs) => {
          console.log(`📈 Эпоха ${epoch + 1}/5:`);
          console.log(`   loss=${logs.loss.toFixed(4)}, val_loss=${logs.val_loss.toFixed(4)}`);
          if (logs.accuracy) {
            console.log(`   accuracy=${logs.accuracy.toFixed(4)}`);
          }
        }
      }
    });
    
    // 9. Сохранение обученной модели
    console.log('💾 Сохранение обученной модели...');
    const modelPath = './server/neural-models/trained-three-lstm-model';
    await model.save(`file://${modelPath}`);
    
    // 10. Тестирование
    console.log('🧪 Тестирование обученной модели...');
    const testInput = 'Привет, как дела?';
    const testTokens = bpeTokenizer.tokenize(testInput);
    
    // Подготавливаем входные данные
    const paddedTokens = [...testTokens];
    while (paddedTokens.length < 128) {
      paddedTokens.unshift(0);
    }
    const inputSequence = paddedTokens.slice(-128);
    
    // Предсказание
    const inputTensor = tf.tensor2d([inputSequence], [1, 128], 'int32');
    const prediction = model.predict(inputTensor);
    const probabilities = await prediction.data();
    
    // Находим топ-3 предсказания
    const probArray = Array.from(probabilities);
    const topPredictions = [];
    
    for (let i = 0; i < 3; i++) {
      const maxIndex = probArray.indexOf(Math.max(...probArray));
      const probability = probArray[maxIndex];
      
      if (bpeTokenizer.reverseVocabulary.has(maxIndex)) {
        const token = bpeTokenizer.reverseVocabulary.get(maxIndex);
        topPredictions.push({ 
          token, 
          probability: (probability * 100).toFixed(2) 
        });
      }
      
      probArray[maxIndex] = -1;
    }
    
    console.log(`🎯 Тест на "${testInput}"`);
    console.log('   Топ-3 предсказания:');
    topPredictions.forEach((pred, i) => {
      console.log(`   ${i + 1}. "${pred.token}" (${pred.probability}%)`);
    });
    
    // 11. Сохранение отчета
    const report = {
      timestamp: new Date().toISOString(),
      modelType: 'three-lstm-attention',
      architecture: '3-LSTM + Attention + Custom Layers',
      parameters: model.countParams(),
      vocabularySize: 4182,
      trainingExamples: xTrain.length,
      epochs: 5,
      batchSize: 16,
      finalLoss: history.history.loss[history.history.loss.length - 1],
      finalValLoss: history.history.val_loss[history.history.val_loss.length - 1],
      topPredictions: topPredictions,
      modelPath: modelPath
    };
    
    fs.writeFileSync('./original-model-training-report.json', JSON.stringify(report, null, 2));
    
    // Очистка памяти
    xs.dispose();
    ys.dispose();
    inputTensor.dispose();
    prediction.dispose();
    
    console.log('\n🎉 ОБУЧЕНИЕ ОРИГИНАЛЬНОЙ МОДЕЛИ ЗАВЕРШЕНО!');
    console.log('============================================');
    console.log(`📊 Архитектура: ${report.architecture}`);
    console.log(`📊 Параметры: ${report.parameters.toLocaleString()}`);
    console.log(`📊 Примеры обучения: ${report.trainingExamples}`);
    console.log(`📊 Финальная loss: ${report.finalLoss.toFixed(4)}`);
    console.log(`📊 Валидационная loss: ${report.finalValLoss.toFixed(4)}`);
    console.log(`💾 Модель сохранена: ${modelPath}`);
    console.log(`📄 Отчет: original-model-training-report.json`);
    
    return report;
    
  } catch (error) {
    console.error('\n❌ КРИТИЧЕСКАЯ ОШИБКА ОБУЧЕНИЯ:', error.message);
    console.error('Stack:', error.stack);
    throw error;
  }
}

// Запуск
trainOriginalModel().then((report) => {
  console.log('\n✅ ПРОГРАММА ЗАВЕРШЕНА УСПЕШНО');
  console.log(`🎯 Обученная модель готова к использованию`);
  process.exit(0);
}).catch(error => {
  console.error('\n❌ Критическая ошибка:', error);
  process.exit(1);
});