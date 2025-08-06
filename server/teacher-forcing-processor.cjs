/**
 * ОБРАБОТЧИК TEACHER FORCING ДЛЯ ДИАЛОГОВОГО ОБУЧЕНИЯ
 * Подготавливает данные в формате X,Y для обучения модели
 */

const fs = require('fs');
const path = require('path');

class TeacherForcingProcessor {
  constructor() {
    this.bpeTokenizer = null;
    this.specialTokens = {
      PAD: 0,
      UNK: 1, 
      BOS: 2,  // <BOS> - начало последовательности
      EOS: 3   // <EOS> - конец последовательности
    };
    this.maxSequenceLength = 128;
  }

  /**
   * Инициализирует BPE токенизатор
   */
  async initializeBPE() {
    console.log('🔧 Инициализация BPE токенизатора для teacher forcing...');
    
    try {
      const { BPETokenizer } = require('./bpe-tokenizer.cjs');
      this.bpeTokenizer = new BPETokenizer();
      await this.bpeTokenizer.initialize();
      
      if (!this.bpeTokenizer.isInitialized) {
        throw new Error('BPE токенизатор не инициализирован');
      }
      
      console.log(`✅ BPE токенизатор готов (${this.bpeTokenizer.vocabulary.size} токенов)`);
      return true;
      
    } catch (error) {
      console.error('❌ Ошибка инициализации BPE:', error);
      throw error;
    }
  }

  /**
   * Токенизирует текст с помощью BPE
   */
  tokenizeText(text) {
    if (!this.bpeTokenizer || !this.bpeTokenizer.isInitialized) {
      throw new Error('BPE токенизатор не готов');
    }

    try {
      const tokens = this.bpeTokenizer.tokenize(text);
      
      // Преобразуем в числовые индексы если нужно
      const numericTokens = tokens.map(token => {
        if (typeof token === 'number') return token;
        if (typeof token === 'string') {
          const id = this.bpeTokenizer.vocabulary.get(token);
          return id !== undefined ? id : this.specialTokens.UNK;
        }
        return this.specialTokens.UNK;
      });

      return numericTokens;
      
    } catch (error) {
      console.error('❌ Ошибка токенизации:', error);
      // Fallback токенизация по словам
      return text.toLowerCase().split(/\s+/)
        .filter(word => word.length > 0)
        .map(word => this.bpeTokenizer.vocabulary.get(word) || this.specialTokens.UNK);
    }
  }

  /**
   * Добавляет padding к последовательности
   */
  padSequence(tokens, maxLength) {
    if (tokens.length >= maxLength) {
      return tokens.slice(0, maxLength);
    }
    
    // Добавляем PAD токены до нужной длины
    const padded = [...tokens];
    while (padded.length < maxLength) {
      padded.push(this.specialTokens.PAD);
    }
    
    return padded;
  }

  /**
   * Создаёт teacher forcing пары из диалога
   */
  createTeacherForcingPair(inputText, outputText) {
    console.log(`🔄 Обработка: "${inputText}" -> "${outputText}"`);

    try {
      // Токенизируем вход и выход
      const inputTokens = this.tokenizeText(inputText);
      const outputTokens = this.tokenizeText(outputText);

      // КРИТИЧНО: Создаём правильный teacher forcing формат
      // X = [<BOS>, input_tokens, output_tokens_without_last]
      // Y = [input_tokens, output_tokens, <EOS>]
      
      // Вариант 1: Вход как контекст + начало ответа
      const contextTokens = [this.specialTokens.BOS, ...inputTokens];
      const targetTokens = [...inputTokens, ...outputTokens, this.specialTokens.EOS];
      
      // Создаём X (вход) и Y (цель) правильной длины
      let X, Y;
      
      // Если общая длина превышает лимит, обрезаем
      if (contextTokens.length + outputTokens.length > this.maxSequenceLength) {
        // Оставляем место для BOS и EOS
        const availableLength = this.maxSequenceLength - 2;
        const inputPart = Math.floor(availableLength * 0.3); // 30% для входа
        const outputPart = availableLength - inputPart; // 70% для выхода
        
        const truncatedInput = inputTokens.slice(0, inputPart);
        const truncatedOutput = outputTokens.slice(0, outputPart);
        
        X = [this.specialTokens.BOS, ...truncatedInput, ...truncatedOutput.slice(0, -1)];
        Y = [...truncatedInput, ...truncatedOutput, this.specialTokens.EOS];
      } else {
        // Обычный случай - помещается в лимит
        X = [...contextTokens, ...outputTokens.slice(0, -1)];
        Y = [...inputTokens, ...outputTokens, this.specialTokens.EOS];
      }
      
      // Применяем padding
      X = this.padSequence(X, this.maxSequenceLength);
      Y = this.padSequence(Y, this.maxSequenceLength);
      
      console.log(`✅ X: [${X.slice(0, 10).join(', ')}...] (${X.length})`);
      console.log(`✅ Y: [${Y.slice(0, 10).join(', ')}...] (${Y.length})`);
      
      return { X, Y };
      
    } catch (error) {
      console.error('❌ Ошибка создания teacher forcing пары:', error);
      throw error;
    }
  }

  /**
   * Обрабатывает все диалоги для обучения
   */
  async processDialoguesForTraining(dialoguesFile) {
    console.log('🔄 Обработка диалогов для teacher forcing обучения...');
    
    try {
      // Инициализируем BPE если ещё не готов
      if (!this.bpeTokenizer) {
        await this.initializeBPE();
      }
      
      // Загружаем диалоги
      const dialoguesPath = path.resolve(dialoguesFile);
      if (!fs.existsSync(dialoguesPath)) {
        throw new Error(`Файл диалогов не найден: ${dialoguesPath}`);
      }
      
      const data = JSON.parse(fs.readFileSync(dialoguesPath, 'utf8'));
      const dialogues = data.dialogues || data;
      
      console.log(`📚 Загружено ${dialogues.length} диалогов`);
      
      // Обрабатываем каждый диалог
      const trainingPairs = [];
      let processed = 0;
      let errors = 0;
      
      for (const dialogue of dialogues) {
        try {
          const pair = this.createTeacherForcingPair(dialogue.input, dialogue.output);
          trainingPairs.push({
            X: pair.X,
            Y: pair.Y,
            metadata: {
              originalInput: dialogue.input,
              originalOutput: dialogue.output,
              domain: dialogue.domain || 'unknown'
            }
          });
          processed++;
          
          if (processed % 1000 === 0) {
            console.log(`📈 Обработано ${processed}/${dialogues.length} диалогов`);
          }
          
        } catch (error) {
          console.error(`❌ Ошибка обработки диалога: "${dialogue.input}" -> "${dialogue.output}"`);
          errors++;
        }
      }
      
      console.log(`✅ Обработка завершена:`);
      console.log(`   Успешно: ${processed} диалогов`);
      console.log(`   Ошибок: ${errors} диалогов`);
      console.log(`   Готовых пар: ${trainingPairs.length}`);
      
      // Сохраняем обработанные данные
      const outputFile = 'teacher-forcing-training-data.json';
      const output = {
        metadata: {
          totalPairs: trainingPairs.length,
          sequenceLength: this.maxSequenceLength,
          specialTokens: this.specialTokens,
          processedAt: new Date().toISOString(),
          bpeVocabSize: this.bpeTokenizer.vocabulary.size
        },
        trainingPairs
      };
      
      fs.writeFileSync(outputFile, JSON.stringify(output, null, 2), 'utf8');
      console.log(`💾 Teacher forcing данные сохранены в ${outputFile}`);
      
      // Создаём также numpy-совместимый формат
      await this.saveNumpyFormat(trainingPairs, 'teacher-forcing-numpy-format.json');
      
      return {
        trainingPairs,
        outputFile,
        stats: {
          total: trainingPairs.length,
          errors,
          sequenceLength: this.maxSequenceLength
        }
      };
      
    } catch (error) {
      console.error('❌ Ошибка обработки диалогов:', error);
      throw error;
    }
  }

  /**
   * Сохраняет данные в формате, удобном для TensorFlow.js
   */
  async saveNumpyFormat(trainingPairs, filename) {
    console.log('💾 Сохранение в формате для TensorFlow.js...');
    
    try {
      // Извлекаем X и Y массивы
      const X_data = trainingPairs.map(pair => pair.X);
      const Y_data = trainingPairs.map(pair => pair.Y);
      
      const numpyFormat = {
        X: X_data,  // Входные последовательности
        Y: Y_data,  // Целевые последовательности
        shape: {
          X: [X_data.length, this.maxSequenceLength],
          Y: [Y_data.length, this.maxSequenceLength]
        },
        metadata: {
          format: 'teacher_forcing',
          description: 'X - input sequences, Y - target sequences (shifted by 1)',
          specialTokens: this.specialTokens,
          vocabSize: this.bpeTokenizer.vocabulary.size
        }
      };
      
      fs.writeFileSync(filename, JSON.stringify(numpyFormat, null, 2), 'utf8');
      console.log(`✅ Numpy формат сохранён в ${filename}`);
      console.log(`   X shape: [${numpyFormat.shape.X.join(', ')}]`);
      console.log(`   Y shape: [${numpyFormat.shape.Y.join(', ')}]`);
      
    } catch (error) {
      console.error('❌ Ошибка сохранения numpy формата:', error);
      throw error;
    }
  }

  /**
   * Создаёт train/validation разделение
   */
  createTrainValidationSplit(trainingPairs, validationSplit = 0.1) {
    console.log(`📊 Создание train/validation разделения (${validationSplit * 100}% на validation)`);
    
    // Перемешиваем данные
    const shuffled = [...trainingPairs].sort(() => Math.random() - 0.5);
    
    const validationSize = Math.floor(shuffled.length * validationSplit);
    const trainSize = shuffled.length - validationSize;
    
    const trainData = shuffled.slice(0, trainSize);
    const validationData = shuffled.slice(trainSize);
    
    console.log(`📈 Train: ${trainData.length} пар`);
    console.log(`📊 Validation: ${validationData.length} пар`);
    
    return { trainData, validationData };
  }
}

module.exports = { TeacherForcingProcessor };

// Если запущен напрямую, обрабатываем диалоги
if (require.main === module) {
  const processor = new TeacherForcingProcessor();
  
  processor.processDialoguesForTraining('./dialogue-training-data.json')
    .then(result => {
      console.log(`🎉 Обработка завершена! ${result.stats.total} пар готовы к обучению`);
      process.exit(0);
    })
    .catch(error => {
      console.error('❌ Ошибка:', error);
      process.exit(1);
    });
}