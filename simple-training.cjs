/**
 * ПРОСТАЯ СИСТЕМА ОБУЧЕНИЯ - по вашему варианту
 * Минимальная реализация без лишних сложностей
 */

const tf = require('@tensorflow/tfjs-node');
const fs = require('fs');

async function simpleTraining() {
  console.log('🎓 ЭТАП 1: ПРОСТОЕ ОБУЧЕНИЕ НЕЙРОСЕТИ');
  console.log('=====================================');
  
  try {
    // 1. Загружаем BPE токенизатор
    console.log('📚 Загрузка BPE токенизатора...');
    const { BPETokenizer } = require('./server/bpe-tokenizer.cjs');
    const bpeTokenizer = new BPETokenizer();
    await bpeTokenizer.initialize();
    
    console.log(`✅ BPE готов: ${bpeTokenizer.vocabulary.size} токенов`);
    
    // 2. Загружаем модель
    console.log('🧠 Загрузка модели...');
    const { createThreeLSTMModel } = require('./server/neural-models/three-lstm-attention-model.cjs');
    const model = createThreeLSTMModel();
    
    // Компилируем модель
    model.compile({
      optimizer: tf.train.adam(),
      loss: 'sparseCategoricalCrossentropy',
      metrics: ['accuracy']
    });
    
    console.log(`✅ Модель готова: ${model.countParams()} параметров`);
    
    // 3. Подготавливаем простые тренировочные данные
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
    for (let i = 0; i < 10; i++) {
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
    
    // 5. Создаем тренировочные последовательности
    const maxLen = 128;
    const xTrain = [];
    const yTrain = [];
    
    for (let i = 0; i < allTokens.length - maxLen; i++) {
      const seq = allTokens.slice(i, i + maxLen);
      const nextToken = allTokens[i + maxLen];
      
      if (typeof nextToken === 'number' && nextToken >= 0 && nextToken < 4182) {
        xTrain.push(seq);
        yTrain.push(nextToken);
      }
      
      // Ограничиваем для тестирования
      if (xTrain.length >= 500) {
        break;
      }
    }
    
    console.log(`📊 Подготовлено ${xTrain.length} тренировочных примеров`);
    
    if (xTrain.length === 0) {
      throw new Error('Не удалось создать тренировочные данные');
    }
    
    // 6. Конвертируем в тензоры
    console.log('🔄 Конвертация в тензоры...');
    const xs = tf.tensor2d(xTrain, [xTrain.length, maxLen], 'int32');
    const ys = tf.tensor1d(yTrain, 'int32');
    
    console.log(`📊 X shape: ${xs.shape}`);
    console.log(`📊 Y shape: ${ys.shape}`);
    
    // 7. Обучение
    console.log('🚀 Начинаем обучение...');
    
    const history = await model.fit(xs, ys, {
      epochs: 5, // Небольшое количество для тестирования
      batchSize: 32,
      validationSplit: 0.1,
      shuffle: true,
      callbacks: {
        onEpochEnd: (epoch, logs) => {
          console.log(`📈 Эпоха ${epoch + 1}/5 завершена:`);
          console.log(`   loss=${logs.loss.toFixed(4)}, val_loss=${logs.val_loss.toFixed(4)}`);
          if (logs.accuracy) {
            console.log(`   accuracy=${logs.accuracy.toFixed(4)}`);
          }
        }
      }
    });
    
    // 8. Сохранение модели
    console.log('💾 Сохранение обученной модели...');
    const modelPath = './server/neural-models/trained-simple-model';
    await model.save(`file://${modelPath}`);
    
    // Сохраняем отчет
    const report = {
      timestamp: new Date().toISOString(),
      trainingExamples: xTrain.length,
      epochs: 5,
      finalLoss: history.history.loss[history.history.loss.length - 1],
      finalValLoss: history.history.val_loss[history.history.val_loss.length - 1],
      modelPath: modelPath,
      parameters: model.countParams()
    };
    
    fs.writeFileSync('./simple-training-report.json', JSON.stringify(report, null, 2));
    
    // 9. Тестирование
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
        topPredictions.push({ token, probability: (probability * 100).toFixed(2) });
      }
      
      probArray[maxIndex] = -1;
    }
    
    console.log(`🎯 Тест на "${testInput}"`);
    console.log('   Топ-3 предсказания:');
    topPredictions.forEach((pred, i) => {
      console.log(`   ${i + 1}. "${pred.token}" (${pred.probability}%)`);
    });
    
    // Очистка
    xs.dispose();
    ys.dispose();
    inputTensor.dispose();
    prediction.dispose();
    
    console.log('\n🎉 ЭТАП 1 ЗАВЕРШЕН УСПЕШНО!');
    console.log('============================');
    console.log(`📊 Обучено на ${xTrain.length} примерах`);
    console.log(`📊 Финальная loss: ${report.finalLoss.toFixed(4)}`);
    console.log(`📊 Валидационная loss: ${report.finalValLoss.toFixed(4)}`);
    console.log(`💾 Модель сохранена: ${modelPath}`);
    console.log(`📄 Отчет: simple-training-report.json`);
    
    return report;
    
  } catch (error) {
    console.error('\n❌ ОШИБКА ОБУЧЕНИЯ:', error.message);
    console.error('Stack:', error.stack);
    throw error;
  }
}

// Запуск
simpleTraining().then(() => {
  console.log('✅ Программа завершена успешно');
  process.exit(0);
}).catch(error => {
  console.error('❌ Критическая ошибка:', error);
  process.exit(1);
});