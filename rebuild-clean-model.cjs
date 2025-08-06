#!/usr/bin/env node

/**
 * ПОЛНАЯ ПЕРЕСБОРКА МОДЕЛИ С НУЛЯ НА ЧИСТОМ КОРПУСЕ
 * Удаляем старую модель с китами и создаем новую
 */

const fs = require('fs');
const path = require('path');

console.log('🔥 [REBUILD] Полная пересборка модели с нуля на чистом корпусе...');

async function rebuildCleanModel() {
  try {
    // Удаляем старую модель с китами
    const oldModelPath = './neural-models/booomerangs-model';
    if (fs.existsSync(oldModelPath)) {
      console.log('🗑️ [DELETE] Удаляем старую модель с китами...');
      fs.rmSync(oldModelPath, { recursive: true, force: true });
      console.log('✅ [DELETE] Старая модель удалена');
    }
    
    // Создаем новую архитектуру модели
    const tf = require('@tensorflow/tfjs-node');
    
    console.log('🏗️ [BUILD] Создаем новую модель с нуля...');
    
    // Параметры новой модели
    const vocabSize = 4182;
    const embeddingDim = 256;
    const hiddenDim = 512;
    const numLayers = 6;
    const maxSeqLength = 200;
    
    // Создаем чистую архитектуру
    const inputIds = tf.input({ shape: [maxSeqLength], name: 'input_ids' });
    
    // Embedding слой
    const embedding = tf.layers.embedding({
      inputDim: vocabSize,
      outputDim: embeddingDim,
      inputLength: maxSeqLength,
      name: 'embedding'
    }).apply(inputIds);
    
    // 6 трансформер слоев
    let x = embedding;
    for (let i = 0; i < numLayers; i++) {
      // Multi-head attention
      const attention = tf.layers.multiHeadAttention({
        numHeads: 8,
        keyDim: embeddingDim / 8,
        name: `attention_layer_${i}`
      }).apply([x, x]);
      
      // Add & Norm
      const addNorm1 = tf.layers.add().apply([x, attention]);
      const norm1 = tf.layers.layerNormalization().apply(addNorm1);
      
      // Feed Forward
      const ff1 = tf.layers.dense({ units: hiddenDim, activation: 'relu', name: `ff1_${i}` }).apply(norm1);
      const ff2 = tf.layers.dense({ units: embeddingDim, name: `ff2_${i}` }).apply(ff1);
      
      // Add & Norm
      const addNorm2 = tf.layers.add().apply([norm1, ff2]);
      x = tf.layers.layerNormalization().apply(addNorm2);
    }
    
    // Output head
    const output = tf.layers.dense({
      units: vocabSize,
      activation: 'softmax',
      name: 'output_head'
    }).apply(x);
    
    // Создаем модель
    const model = tf.model({ inputs: inputIds, outputs: output });
    
    console.log('✅ [BUILD] Новая модель создана');
    console.log(`📊 [PARAMS] Параметров: ${model.countParams()}`);
    
    // Компилируем модель
    model.compile({
      optimizer: tf.train.adam(0.001),
      loss: 'sparseCategoricalCrossentropy',
      metrics: ['accuracy']
    });
    
    // Загружаем чистый корпус для обучения
    const corpusPath = './clean-russian-corpus.txt';
    const corpusText = fs.readFileSync(corpusPath, 'utf-8');
    const lines = corpusText.split('\n').filter(line => line.trim().length > 0);
    
    console.log(`📚 [CORPUS] Загружен чистый корпус: ${lines.length} строк`);
    
    // Инициализация BPE токенизатора
    const { initializeGlobalComponents, getGlobalTokenizer } = require('./server/neural-core-singleton.cjs');
    await initializeGlobalComponents();
    const tokenizer = getGlobalTokenizer();
    
    // Подготавливаем обучающие данные
    console.log('📝 [PREPARE] Подготавливаем обучающие данные...');
    
    const trainingInputs = [];
    const trainingOutputs = [];
    
    for (let i = 0; i < lines.length - 1; i++) {
      const inputText = lines[i].trim();
      const outputText = lines[i + 1].trim();
      
      if (inputText.length > 0 && outputText.length > 0) {
        const inputTokens = tokenizer.tokenize(inputText);
        const outputTokens = tokenizer.tokenize(outputText);
        
        // Дополняем до maxSeqLength
        const paddedInput = [...inputTokens];
        while (paddedInput.length < maxSeqLength) {
          paddedInput.push(0); // padding token
        }
        paddedInput.length = maxSeqLength;
        
        const paddedOutput = [...outputTokens];
        while (paddedOutput.length < maxSeqLength) {
          paddedOutput.push(0);
        }
        paddedOutput.length = maxSeqLength;
        
        trainingInputs.push(paddedInput);
        trainingOutputs.push(paddedOutput);
      }
    }
    
    console.log(`📊 [DATA] Подготовлено ${trainingInputs.length} обучающих примеров`);
    
    // Конвертируем в тензоры
    const xTrain = tf.tensor2d(trainingInputs);
    const yTrain = tf.tensor2d(trainingOutputs);
    
    console.log('🎓 [TRAIN] Начинаем обучение модели...');
    
    // Обучаем модель
    const history = await model.fit(xTrain, yTrain, {
      epochs: 10,
      batchSize: 8,
      validationSplit: 0.2,
      verbose: 1,
      callbacks: {
        onEpochEnd: (epoch, logs) => {
          console.log(`Эпоха ${epoch + 1}: loss=${logs.loss.toFixed(4)}, accuracy=${logs.acc.toFixed(4)}`);
        }
      }
    });
    
    console.log('✅ [TRAIN] Обучение завершено');
    
    // Сохраняем новую модель
    console.log('💾 [SAVE] Сохраняем новую чистую модель...');
    
    const newModelPath = './neural-models/clean-booomerangs-model';
    if (!fs.existsSync('./neural-models')) {
      fs.mkdirSync('./neural-models', { recursive: true });
    }
    
    await model.save(`file://${newModelPath}`);
    
    // Сохраняем метаданные
    const metadata = {
      version: '3.0.0',
      created: new Date().toISOString(),
      architecture: 'clean-6-layer-transformer',
      vocabSize: vocabSize,
      embeddingDim: embeddingDim,
      hiddenDim: hiddenDim,
      numLayers: numLayers,
      maxSeqLength: maxSeqLength,
      trainingCorpus: 'clean-russian-corpus.txt',
      trainingExamples: trainingInputs.length,
      finalLoss: history.history.loss[history.history.loss.length - 1],
      finalAccuracy: history.history.acc[history.history.acc.length - 1]
    };
    
    fs.writeFileSync(`${newModelPath}/metadata.json`, JSON.stringify(metadata, null, 2));
    
    console.log('✅ [SAVE] Новая модель сохранена');
    console.log(`📊 [FINAL] Финальная точность: ${metadata.finalAccuracy.toFixed(4)}`);
    
    // Очищаем память
    xTrain.dispose();
    yTrain.dispose();
    model.dispose();
    
    return true;
    
  } catch (error) {
    console.error('❌ [ERROR]:', error.message);
    return false;
  }
}

// Запускаем пересборку
rebuildCleanModel().then(success => {
  if (success) {
    console.log('\n🏆 [ИТОГ] Новая чистая модель создана и обучена');
    process.exit(0);
  } else {
    console.log('\n💥 [ИТОГ] Ошибка при создании модели');
    process.exit(1);
  }
}).catch(error => {
  console.error('💥 [CRITICAL]:', error);
  process.exit(1);
});