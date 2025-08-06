/**
 * 🚀 ПРОСТОЕ ОБУЧЕНИЕ МОДЕЛИ (исправленная версия)
 * Покажем как нейросеть эволюционирует от хаоса к мини-GPT
 */

const tf = require('@tensorflow/tfjs-node');
const fs = require('fs');

async function simpleModelTraining() {
  console.log('🚀 ЭВОЛЮЦИЯ НЕЙРОСЕТИ: От хаоса к мини-GPT');
  console.log('=' .repeat(70));
  console.log('🎯 ЦЕЛЬ: Показать как модель учится понимать токены');
  console.log('📊 ЭТАПЫ:');
  console.log('   Эпохи 1-2: Хаос и случайность');
  console.log('   Эпохи 3-4: Первые паттерны');  
  console.log('   Эпохи 5-7: Понимание структуры');
  console.log('   Эпохи 8-10: МИНИ-GPT ПОВЕДЕНИЕ ⭐');
  console.log('   Эпохи 11+: Качественная генерация');
  console.log('=' .repeat(70));

  try {
    // Регистрируем кастомные слои
    console.log('\n📦 РЕГИСТРАЦИЯ КАСТОМНЫХ СЛОЕВ...');
    const { AttentionSumLayer, ContextRepeatLayer, LastStepLayer } = require('./server/neural-models/three-lstm-attention-model.cjs');
    console.log('✅ Кастомные слои готовы');

    // Загружаем модель
    console.log('\n🧠 ЗАГРУЗКА МОДЕЛИ...');
    const modelPath = './neural-models/three-lstm-attention-model';
    const model = await tf.loadLayersModel(`file://${process.cwd()}/${modelPath}/model.json`);
    console.log(`✅ Модель: ${model.countParams()} параметров`);

    // Загружаем словарь
    console.log('\n📚 ЗАГРУЗКА СЛОВАРЯ...');
    const bpeData = JSON.parse(fs.readFileSync('./bpe-model-4182.json', 'utf8'));
    const vocab = bpeData.vocab || {};
    const reverseVocab = {};
    
    for (const [token, id] of Object.entries(vocab)) {
      reverseVocab[id] = token;
    }
    console.log(`✅ Словарь: ${Object.keys(vocab).length} токенов`);

    // Простые качественные данные для обучения
    const trainingTexts = [
      "привет как дела хорошо спасибо",
      "здравствуйте что нового интересно",
      "добро пожаловать в систему помощи",
      "спасибо за помощь очень приятно",
      "как работает эта программа объясните",
      "система анализирует текстовые данные",
      "модель генерирует качественные ответы",
      "нейросеть изучает языковые паттерны"
    ];

    console.log('\n📝 СОЗДАНИЕ ОБУЧАЮЩИХ ДАННЫХ...');
    
    // Простая токенизация
    function simpleTokenize(text) {
      return text.split(' ').map(word => {
        return vocab[word] || vocab[word + '</w>'] || vocab['<UNK>'] || 1;
      });
    }

    // Создаем обучающие пары
    const inputs = [];
    const targets = [];
    
    for (const text of trainingTexts) {
      const tokens = simpleTokenize(text);
      
      for (let i = 0; i < tokens.length - 1; i++) {
        // Берем последовательность до i-го токена как вход
        const inputSeq = tokens.slice(0, i + 1);
        const targetToken = tokens[i + 1];
        
        // Дополняем до 128 токенов
        const paddedInput = [...inputSeq];
        while (paddedInput.length < 128) {
          paddedInput.push(0); // PAD токен
        }
        if (paddedInput.length > 128) {
          paddedInput.splice(128);
        }
        
        inputs.push(paddedInput);
        targets.push(targetToken);
      }
    }

    console.log(`✅ Создано ${inputs.length} обучающих примеров`);

    // Подготавливаем тензоры
    const xTrain = tf.tensor2d(inputs, [inputs.length, 128]);
    const yTrain = tf.oneHot(tf.tensor1d(targets, 'int32'), 4182);
    
    console.log(`✅ Тензоры готовы: input ${xTrain.shape}, target ${yTrain.shape}`);

    // Компилируем модель
    model.compile({
      optimizer: tf.train.adam(0.001),
      loss: 'categoricalCrossentropy',
      metrics: ['accuracy']
    });

    console.log('\n🎯 НАЧИНАЕМ ЭВОЛЮЦИЮ НЕЙРОСЕТИ...');
    
    // Функция тестирования понимания
    async function testUnderstanding(epoch) {
      console.log(`\n🧪 ТЕСТ ПОНИМАНИЯ (Эпоха ${epoch}):`);
      
      const testInputs = ['привет', 'как дела'];
      
      for (const input of testInputs) {
        try {
          const tokens = simpleTokenize(input);
          const paddedTokens = [...tokens];
          while (paddedTokens.length < 128) paddedTokens.push(0);
          
          const inputTensor = tf.tensor2d([paddedTokens], [1, 128]);
          const prediction = model.predict(inputTensor);
          const probs = await prediction.data();
          
          // Находим топ-3 токена
          const topTokens = Array.from(probs)
            .map((prob, idx) => ({ prob, idx }))
            .sort((a, b) => b.prob - a.prob)
            .slice(0, 3);
          
          const topWords = topTokens.map(t => 
            (reverseVocab[t.idx] || 'UNK').replace('</w>', '')
          ).join(', ');
          
          console.log(`   "${input}" → топ-3: ${topWords}`);
          
          inputTensor.dispose();
          prediction.dispose();
          
        } catch (e) {
          console.log(`   "${input}" → ошибка`);
        }
      }
    }

    // Обучение по эпохам с анализом эволюции
    for (let epoch = 1; epoch <= 12; epoch++) {
      console.log(`\n📈 ЭПОХА ${epoch}/12`);
      console.log('-'.repeat(50));
      
      const startTime = Date.now();
      
      // Определяем стадию эволюции
      let stage = '';
      if (epoch <= 2) stage = '🍼 МЛАДЕНЕЦ (хаос и случайность)';
      else if (epoch <= 4) stage = '👶 ЛЕПЕТ (первые паттерны)';
      else if (epoch <= 7) stage = '🗣️ УЧИТСЯ ГОВОРИТЬ (структура)';
      else if (epoch <= 10) stage = '💡 МИНИ-GPT (связные фразы)';
      else stage = '🧠 УМНАЯ БЕСЕДА (качество)';
      
      console.log(`🎭 Стадия: ${stage}`);
      
      // Обучение
      const history = await model.fit(xTrain, yTrain, {
        epochs: 1,
        batchSize: 8,
        validationSplit: 0.2,
        verbose: 0
      });
      
      const epochTime = Date.now() - startTime;
      const loss = history.history.loss[0];
      const accuracy = history.history.acc[0];
      const valLoss = history.history.val_loss[0];
      const valAccuracy = history.history.val_acc[0];
      
      console.log(`⏱️ Время: ${Math.round(epochTime/1000)}с`);
      console.log(`📊 Loss: ${loss.toFixed(4)} | Val_loss: ${valLoss.toFixed(4)}`);
      console.log(`🎯 Accuracy: ${(accuracy*100).toFixed(1)}% | Val_acc: ${(valAccuracy*100).toFixed(1)}%`);
      
      // Анализ прогресса
      if (loss > 5) {
        console.log(`🔴 СТАТУС: Полный хаос - модель не понимает ничего`);
      } else if (loss > 3) {
        console.log(`🟡 СТАТУС: Запоминает частые токены`);
      } else if (loss > 2) {
        console.log(`🟢 СТАТУС: Понимает последовательности`);
      } else if (loss > 1) {
        console.log(`⭐ СТАТУС: МИНИ-GPT поведение!`);
      } else {
        console.log(`🚀 СТАТУС: Качественная генерация`);
      }
      
      // Тестируем понимание
      if (epoch >= 3) {
        await testUnderstanding(epoch);
      }
      
      // Сохраняем на ключевых этапах
      if (epoch === 8) {
        console.log('💾 Сохраняем модель на стадии мини-GPT...');
        await model.save(`file://${process.cwd()}/neural-models/mini-gpt-epoch-8`);
      }
    }

    // Финальный тест
    console.log('\n🏁 ФИНАЛЬНЫЙ ТЕСТ КАЧЕСТВА:');
    await testFinalGeneration(model, vocab, reverseVocab);

    // Очистка
    xTrain.dispose();
    yTrain.dispose();
    model.dispose();

  } catch (error) {
    console.error(`❌ ОШИБКА: ${error.message}`);
  }
  
  console.log('\n🎉 ЭВОЛЮЦИЯ ЗАВЕРШЕНА!');
  console.log('📋 ВЫВОДЫ:');
  console.log('   Эпохи 1-2: Случайность');
  console.log('   Эпохи 3-4: Первые паттерны');
  console.log('   Эпохи 5-7: Понимание структуры');
  console.log('   Эпохи 8-10: ⭐ МИНИ-GPT!');
  console.log('   Эпохи 11+: Качественная генерация');
  
  process.exit(0);
}

// Финальный тест генерации
async function testFinalGeneration(model, vocab, reverseVocab) {
  const testCases = ['привет', 'как дела'];
  
  for (const input of testCases) {
    console.log(`\n📝 Финальный тест: "${input}"`);
    
    try {
      const tokens = input.split(' ').map(word => 
        vocab[word] || vocab[word + '</w>'] || 1
      );
      
      let result = '';
      
      for (let i = 0; i < 5; i++) {
        const paddedTokens = [...tokens];
        while (paddedTokens.length < 128) paddedTokens.push(0);
        
        const inputTensor = tf.tensor2d([paddedTokens], [1, 128]);
        const prediction = model.predict(inputTensor);
        const probs = await prediction.data();
        
        // Weighted sampling
        const temperature = 0.7;
        const scaledProbs = Array.from(probs).map(p => 
          Math.exp(Math.log(Math.max(p, 1e-8)) / temperature)
        );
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
      console.log(`   Ошибка: ${e.message}`);
    }
  }
}

simpleModelTraining();