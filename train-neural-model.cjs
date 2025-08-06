/**
 * СИСТЕМА ОБУЧЕНИЯ BOOOMERANGS NEURAL TRANSFORMER
 * Полная тренировка модели на диалогах из семантической памяти
 */

const { BooomerangsNeuralCore } = require('./server/neural-network-core.cjs');
const tf = require('@tensorflow/tfjs-node');
const fs = require('fs');
const path = require('path');

class NeuralTrainer {
  constructor() {
    this.neuralCore = null;
    this.trainingData = [];
    this.validationData = [];
    this.trainHistory = [];
  }

  async initialize() {
    console.log('🚀 Инициализация системы обучения...');
    this.neuralCore = new BooomerangsNeuralCore();
    await this.neuralCore.initialize();
    console.log('✅ Neural Core готов к обучению');
  }

  async prepareTrainingData() {
    console.log('📚 Подготовка данных для обучения...');
    
    // Собираем данные из семантической памяти
    const interactions = await this.collectDialogues();
    console.log(`📝 Найдено ${interactions.length} диалогов`);
    
    // Создаем тренировочные примеры
    const examples = [];
    
    for (const interaction of interactions) {
      // Добавляем пары вопрос-ответ
      if (interaction.query && interaction.response) {
        examples.push({
          input: interaction.query,
          target: interaction.response,
          context: interaction.context || ''
        });
      }
    }
    
    // Добавляем синтетические примеры для BOOOMERANGS-специфичных задач
    const syntheticExamples = this.generateSyntheticExamples();
    examples.push(...syntheticExamples);
    
    // Разделяем на тренировочные и валидационные данные
    const shuffled = examples.sort(() => Math.random() - 0.5);
    const splitIndex = Math.floor(shuffled.length * 0.8);
    
    this.trainingData = shuffled.slice(0, splitIndex);
    this.validationData = shuffled.slice(splitIndex);
    
    console.log(`✅ Подготовлено ${this.trainingData.length} примеров для обучения`);
    console.log(`✅ Подготовлено ${this.validationData.length} примеров для валидации`);
  }

  async collectDialogues() {
    const interactions = [];
    
    try {
      // Пытаемся получить данные из семантической памяти
      if (this.neuralCore.semanticMemory && this.neuralCore.semanticMemory.getAllInteractions) {
        const memoryInteractions = await this.neuralCore.semanticMemory.getAllInteractions();
        interactions.push(...memoryInteractions);
      }
    } catch (error) {
      console.log('⚠️ Не удалось загрузить данные из семантической памяти:', error.message);
    }
    
    // Добавляем данные из файлов логов, если есть
    try {
      const logsPath = './server.log';
      if (fs.existsSync(logsPath)) {
        const logs = fs.readFileSync(logsPath, 'utf8');
        const dialogues = this.parseLogsForDialogues(logs);
        interactions.push(...dialogues);
      }
    } catch (error) {
      console.log('⚠️ Не удалось загрузить логи:', error.message);
    }
    
    return interactions;
  }

  parseLogsForDialogues(logs) {
    const dialogues = [];
    const lines = logs.split('\n');
    
    let currentQuery = null;
    let currentResponse = null;
    
    for (const line of lines) {
      // Простой парсинг для извлечения диалогов из логов
      if (line.includes('USER:')) {
        currentQuery = line.replace(/.*USER:\s*/, '').trim();
      } else if (line.includes('AI:') && currentQuery) {
        currentResponse = line.replace(/.*AI:\s*/, '').trim();
        if (currentQuery && currentResponse) {
          dialogues.push({
            query: currentQuery,
            response: currentResponse,
            timestamp: new Date().toISOString()
          });
        }
        currentQuery = null;
        currentResponse = null;
      }
    }
    
    return dialogues;
  }

  generateSyntheticExamples() {
    return [
      // BOOOMERANGS-специфичные примеры
      {
        input: "что такое booomerangs ai",
        target: "BOOOMERANGS AI - это творческий помощник для работы с изображениями, векторизации и создания дизайнов для вышивки"
      },
      {
        input: "как создать дизайн для вышивки",
        target: "Для создания дизайна вышивки опишите что хотите получить, я сгенерирую изображение и конвертирую его в форматы для вышивальных машин"
      },
      {
        input: "векторизация изображения",
        target: "Загрузите растровое изображение, и я преобразую его в векторный формат SVG с настраиваемым качеством"
      },
      {
        input: "привет",
        target: "Привет! Я BOOOMERANGS AI, помогу создать изображения, векторизовать картинки и подготовить дизайны для печати"
      },
      {
        input: "как дела",
        target: "Отлично! Готов помочь с творческими задачами - генерацией изображений, векторизацией или дизайном для вышивки"
      },
      {
        input: "что умеешь делать",
        target: "Я умею генерировать изображения, векторизовать картинки, создавать дизайны для вышивки, анализировать изображения и помогать с творческими задачами"
      },
      // Технические вопросы
      {
        input: "какие форматы поддерживаешь",
        target: "Поддерживаю форматы: JPG, PNG, SVG для изображений, DST, PES, JEF, EXP для вышивки"
      },
      {
        input: "как улучшить качество",
        target: "Для лучшего качества используйте четкие описания, выбирайте подходящий стиль и указывайте детали композиции"
      },
      // Диалоговые паттерны
      {
        input: "спасибо",
        target: "Пожалуйста! Обращайтесь если нужна помощь с изображениями или дизайном"
      },
      {
        input: "помоги",
        target: "Конечно помогу! Расскажите что нужно сделать - создать изображение, векторизовать или подготовить дизайн для печати"
      }
    ];
  }

  async trainModel(epochs = 5, batchSize = 8) {
    console.log(`🔥 Начинаем обучение на ${epochs} эпох...`);
    
    if (this.trainingData.length === 0) {
      console.log('❌ Нет данных для обучения');
      return;
    }
    
    for (let epoch = 0; epoch < epochs; epoch++) {
      console.log(`\n📊 Эпоха ${epoch + 1}/${epochs}`);
      
      let totalLoss = 0;
      let batchCount = 0;
      
      // Обучение по батчам
      for (let i = 0; i < this.trainingData.length; i += batchSize) {
        const batch = this.trainingData.slice(i, i + batchSize);
        
        try {
          const loss = await this.trainBatch(batch);
          totalLoss += loss;
          batchCount++;
          
          if (batchCount % 10 === 0) {
            console.log(`  📈 Батч ${batchCount}, Loss: ${loss.toFixed(4)}`);
          }
        } catch (error) {
          console.log(`❌ Ошибка в батче ${batchCount}:`, error.message);
        }
      }
      
      const avgLoss = totalLoss / batchCount;
      console.log(`✅ Эпоха ${epoch + 1} завершена, средний Loss: ${avgLoss.toFixed(4)}`);
      
      // Валидация
      if (epoch % 2 === 0 && this.validationData.length > 0) {
        await this.validate();
      }
      
      // Сохраняем модель
      await this.neuralCore.saveModel();
      
      this.trainHistory.push({
        epoch: epoch + 1,
        loss: avgLoss,
        timestamp: new Date().toISOString()
      });
    }
    
    console.log('🎉 Обучение завершено!');
    await this.saveTrainingHistory();
  }

  async trainBatch(batch) {
    const inputs = [];
    const positions = [];
    const targets = [];
    
    for (const example of batch) {
      // Объединяем input и target для генерации следующего токена
      const fullText = `${example.input} ${example.target}`;
      const tokens = this.neuralCore.tokenize(fullText);
      
      // Создаем примеры для предсказания следующего токена
      for (let i = 1; i < tokens.length; i++) {
        const inputSeq = tokens.slice(0, i);
        const targetToken = tokens[i];
        
        // Дополняем до нужной длины
        const paddedInput = [...inputSeq];
        while (paddedInput.length < this.neuralCore.maxSequenceLength) {
          paddedInput.unshift(this.neuralCore.vocabulary.get('<PAD>') || 0);
        }
        
        const positionIds = Array.from({ length: this.neuralCore.maxSequenceLength }, (_, idx) => idx);
        
        inputs.push(paddedInput);
        positions.push(positionIds);
        targets.push(targetToken);
      }
    }
    
    if (inputs.length === 0) return 0;
    
    // Используем новую архитектуру с categoricalCrossentropy
    const oneHotTargets = inputs.map((inputSeq, idx) => {
      const targetId = targets[idx];
      const sequence = [];
      
      // Создаем one-hot последовательность
      for (let pos = 0; pos < this.neuralCore.maxSequenceLength; pos++) {
        const oneHot = new Array(this.neuralCore.vocabSize).fill(0);
        // В последней позиции помещаем target token
        if (pos === this.neuralCore.maxSequenceLength - 1) {
          oneHot[targetId] = 1;
        } else {
          oneHot[0] = 1; // PAD token
        }
        sequence.push(oneHot);
      }
      return sequence;
    });
    
    const result = await this.neuralCore.model.fit(
      tf.tensor2d(inputs), // Только один вход
      tf.tensor3d(oneHotTargets), // 3D one-hot targets
      {
        epochs: 1,
        batchSize: Math.min(inputs.length, 8), // Уменьшенный batch size
        verbose: 0
      }
    );
    
    return result.history.loss[0];
  }

  async validate() {
    console.log('🧪 Валидация модели...');
    
    let correctPredictions = 0;
    let totalPredictions = 0;
    
    for (let i = 0; i < Math.min(10, this.validationData.length); i++) {
      const example = this.validationData[i];
      
      try {
        const response = await this.neuralCore.generateResponse(example.input, {
          maxTokens: 20,
          temperature: 0.1
        });
        
        totalPredictions++;
        
        // Простая проверка - содержит ли ответ ключевые слова из целевого ответа
        const targetWords = example.target.toLowerCase().split(' ');
        const responseWords = response.toLowerCase().split(' ');
        
        const matchingWords = targetWords.filter(word => 
          responseWords.some(respWord => respWord.includes(word) || word.includes(respWord))
        );
        
        if (matchingWords.length > 0) {
          correctPredictions++;
        }
        
        console.log(`  📝 "${example.input}" → "${response}"`);
      } catch (error) {
        console.log(`❌ Ошибка валидации: ${error.message}`);
      }
    }
    
    const accuracy = totalPredictions > 0 ? (correctPredictions / totalPredictions) * 100 : 0;
    console.log(`📊 Accuracy: ${accuracy.toFixed(1)}% (${correctPredictions}/${totalPredictions})`);
  }

  async saveTrainingHistory() {
    const historyPath = './neural-models/training-history.json';
    try {
      fs.writeFileSync(historyPath, JSON.stringify(this.trainHistory, null, 2));
      console.log('📚 История обучения сохранена');
    } catch (error) {
      console.log('⚠️ Не удалось сохранить историю:', error.message);
    }
  }
}

// Основная функция обучения
async function main() {
  const trainer = new NeuralTrainer();
  
  try {
    await trainer.initialize();
    await trainer.prepareTrainingData();
    await trainer.trainModel(10, 4); // 10 эпох, батчи по 4
    
    console.log('\n🎉 Обучение завершено успешно!');
    console.log('🚀 Модель готова к использованию');
    
  } catch (error) {
    console.error('❌ Ошибка обучения:', error);
  }
}

// Запуск обучения
if (require.main === module) {
  main().then(() => {
    console.log('✅ Процесс завершен');
    process.exit(0);
  }).catch(console.error);
}

module.exports = { NeuralTrainer };