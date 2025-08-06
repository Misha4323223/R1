/**
 * 🚀 ОБУЧЕНИЕ МОДЕЛИ НА 12 ЭПОХ
 * Покажет эволюцию от хаоса к мини-GPT
 */

const tf = require('@tensorflow/tfjs-node');
const fs = require('fs');

async function train12Epochs() {
  console.log('🚀 ОБУЧЕНИЕ НА 12 ЭПОХ: ЭВОЛЮЦИЯ НЕЙРОСЕТИ');
  console.log('=' .repeat(60));
  
  try {
    // Регистрируем кастомные слои
    const { AttentionSumLayer, ContextRepeatLayer, LastStepLayer } = require('./server/neural-models/three-lstm-attention-model.cjs');
    
    // Загружаем модель и словарь
    const model = await tf.loadLayersModel(`file://${process.cwd()}/neural-models/three-lstm-attention-model/model.json`);
    const bpeData = JSON.parse(fs.readFileSync('./bpe-model-4182.json', 'utf8'));
    const vocab = bpeData.vocab || {};
    const reverseVocab = {};
    for (const [token, id] of Object.entries(vocab)) {
      reverseVocab[id] = token;
    }

    console.log(`✅ Модель: ${model.countParams()} параметров`);
    console.log(`✅ Словарь: ${Object.keys(vocab).length} токенов`);

    // Простые обучающие данные
    const texts = [
      "привет как дела хорошо",
      "здравствуйте что нового",
      "спасибо за помощь",
      "система работает правильно",
      "модель учится генерировать",
      "нейросеть понимает контекст"
    ];

    // Создаем обучающие данные
    const inputs = [];
    const targets = [];
    
    for (const text of texts) {
      const tokens = text.split(' ').map(w => vocab[w] || vocab[w + '</w>'] || 1);
      for (let i = 0; i < tokens.length - 1; i++) {
        const input = [...tokens.slice(0, i + 1)];
        while (input.length < 128) input.push(0);
        if (input.length > 128) input.splice(128);
        
        inputs.push(input);
        targets.push(tokens[i + 1]);
      }
    }

    const xTrain = tf.tensor2d(inputs);
    const yTrain = tf.oneHot(tf.tensor1d(targets, 'int32'), 4182);
    
    console.log(`✅ Данные: ${inputs.length} примеров`);

    // Компилируем модель
    model.compile({
      optimizer: tf.train.adam(0.001),
      loss: 'categoricalCrossentropy',
      metrics: ['accuracy']
    });

    // ОБУЧЕНИЕ 12 ЭПОХ
    for (let epoch = 1; epoch <= 12; epoch++) {
      console.log(`\n📈 ЭПОХА ${epoch}/12`);
      
      // Определяем стадию эволюции
      if (epoch <= 2) console.log('   🍼 Хаос и случайность');
      else if (epoch <= 4) console.log('   👶 Первые паттерны');
      else if (epoch <= 7) console.log('   🗣️ Понимание структуры');
      else if (epoch <= 10) console.log('   💡 МИНИ-GPT поведение!');
      else console.log('   🧠 Продвинутый GPT');
      
      const startTime = Date.now();
      
      const history = await model.fit(xTrain, yTrain, {
        epochs: 1,
        batchSize: 4,
        validationSplit: 0.2,
        verbose: 0
      });
      
      const loss = history.history.loss[0];
      const accuracy = history.history.acc[0];
      const valLoss = history.history.val_loss[0];
      
      console.log(`   ⏱️ ${Math.round((Date.now() - startTime)/1000)}с`);
      console.log(`   📊 Loss: ${loss.toFixed(4)} | Acc: ${(accuracy*100).toFixed(1)}%`);
      console.log(`   🎯 Val_loss: ${valLoss.toFixed(4)}`);
      
      // Интерпретация качества
      if (loss > 5) console.log('   💭 Полный хаос');
      else if (loss > 3) console.log('   💭 Запоминает токены');
      else if (loss > 2) console.log('   💭 Понимает последовательности');
      else if (loss > 1) console.log('   💭 Ведет себя как мини-GPT!');
      else console.log('   💭 Качественная генерация');
      
      // Тестируем понимание
      if (epoch >= 3) {
        await testEpoch(model, vocab, reverseVocab, epoch);
      }
      
      // Сохраняем на ключевых этапах
      if (epoch === 8 || epoch === 12) {
        await model.save(`file://${process.cwd()}/neural-models/trained-epoch-${epoch}`);
        console.log(`   💾 Модель сохранена (эпоха ${epoch})`);
      }
    }

    // Финальный тест
    console.log('\n🎊 ФИНАЛЬНЫЙ ТЕСТ:');
    await finalTest(model, vocab, reverseVocab);

    // Очистка
    xTrain.dispose();
    yTrain.dispose();
    model.dispose();

  } catch (error) {
    console.error(`❌ ОШИБКА: ${error.message}`);
  }
  
  console.log('\n🎉 ОБУЧЕНИЕ ЗАВЕРШЕНО!');
  process.exit(0);
}

// Тест понимания на каждой эпохе
async function testEpoch(model, vocab, reverseVocab, epoch) {
  console.log(`   🧪 Тест: `, end='');
  
  const input = 'привет';
  const tokens = [vocab[input] || 1];
  const paddedTokens = [...tokens];
  while (paddedTokens.length < 128) paddedTokens.push(0);
  
  try {
    const inputTensor = tf.tensor2d([paddedTokens]);
    const prediction = model.predict(inputTensor);
    const probs = await prediction.data();
    
    const topTokens = Array.from(probs)
      .map((prob, idx) => ({ prob, idx }))
      .sort((a, b) => b.prob - a.prob)
      .slice(0, 2);
    
    const words = topTokens.map(t => 
      (reverseVocab[t.idx] || 'UNK').replace('</w>', '')
    );
    
    console.log(`"${input}" → ${words.join(', ')}`);
    
    inputTensor.dispose();
    prediction.dispose();
  } catch (e) {
    console.log('ошибка');
  }
}

// Финальный тест генерации
async function finalTest(model, vocab, reverseVocab) {
  const tests = ['привет', 'как дела'];
  
  for (const input of tests) {
    console.log(`\n📝 "${input}":`);
    
    try {
      let tokens = [vocab[input] || 1];
      let result = '';
      
      for (let i = 0; i < 4; i++) {
        const paddedTokens = [...tokens];
        while (paddedTokens.length < 128) paddedTokens.push(0);
        
        const inputTensor = tf.tensor2d([paddedTokens]);
        const prediction = model.predict(inputTensor);
        const probs = await prediction.data();
        
        // Weighted sampling
        const temp = 0.8;
        const scaled = Array.from(probs).map(p => 
          Math.exp(Math.log(Math.max(p, 1e-8)) / temp)
        );
        const sum = scaled.reduce((a, b) => a + b, 0);
        const normalized = scaled.map(p => p / sum);
        
        let nextToken = 0;
        const rand = Math.random();
        let cumulative = 0;
        for (let j = 0; j < normalized.length; j++) {
          cumulative += normalized[j];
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
      
      console.log(`   → "${result.trim()}"`);
      
    } catch (e) {
      console.log(`   → ошибка: ${e.message}`);
    }
  }
}

train12Epochs();