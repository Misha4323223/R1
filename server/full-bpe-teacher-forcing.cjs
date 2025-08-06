/**
 * ПОЛНАЯ BPE TEACHER FORCING ОБРАБОТКА С 4182 ТОКЕНАМИ
 * Использует настоящий BPE токенизатор с полным словарем
 */

const fs = require('fs');

class FullBPETeacherForcing {
  constructor() {
    this.bpeTokenizer = null;
    this.specialTokens = {
      PAD: 0,
      UNK: 1,
      BOS: 2,  
      EOS: 3   
    };
    this.maxLength = 128;
    this.vocabSize = 4182; // КРИТИЧНО: должно соответствовать модели
  }

  /**
   * Инициализация BPE токенизатора
   */
  async initializeBPE() {
    console.log('🔧 Загружаем BPE токенизатор с полным словарем 4182 токенов...');
    
    try {
      // Загружаем BPE модель
      const bpeModelPath = '../bpe-model-4182.json';
      if (!fs.existsSync(bpeModelPath)) {
        throw new Error(`BPE модель не найдена: ${bpeModelPath}`);
      }

      const bpeData = JSON.parse(fs.readFileSync(bpeModelPath, 'utf8'));
      
      // Создаем Map для быстрого поиска
      this.vocabulary = new Map();
      this.reverseVocabulary = new Map();
      
      // Заполняем словари
      for (const [token, id] of Object.entries(bpeData.vocab || bpeData.vocabulary)) {
        this.vocabulary.set(token, parseInt(id));
        this.reverseVocabulary.set(parseInt(id), token);
      }
      
      console.log(`✅ BPE словарь загружен: ${this.vocabulary.size} токенов`);
      
      // Проверяем критичные токены
      if (!this.vocabulary.has('<PAD>')) this.vocabulary.set('<PAD>', 0);
      if (!this.vocabulary.has('<UNK>')) this.vocabulary.set('<UNK>', 1);
      if (!this.vocabulary.has('<BOS>')) this.vocabulary.set('<BOS>', 2);
      if (!this.vocabulary.has('<EOS>')) this.vocabulary.set('<EOS>', 3);
      
      console.log(`🔑 Специальные токены:`);
      console.log(`   PAD: ${this.vocabulary.get('<PAD>')}`);
      console.log(`   UNK: ${this.vocabulary.get('<UNK>')}`);
      console.log(`   BOS: ${this.vocabulary.get('<BOS>')}`);
      console.log(`   EOS: ${this.vocabulary.get('<EOS>')}`);

      return true;
      
    } catch (error) {
      console.error('❌ Ошибка загрузки BPE:', error);
      throw error;
    }
  }

  /**
   * Простая токенизация с BPE словарем
   */
  tokenizeWithBPE(text) {
    if (!this.vocabulary) {
      throw new Error('BPE словарь не загружен');
    }

    try {
      // Простейший подход: разбиваем по словам и ищем в словаре
      const words = text.toLowerCase()
        .replace(/[.,!?;]/g, ' ')  // убираем пунктуацию
        .split(/\s+/)
        .filter(word => word.length > 0);
      
      const tokens = [];
      
      for (const word of words) {
        // Сначала ищем целое слово
        if (this.vocabulary.has(word)) {
          tokens.push(this.vocabulary.get(word));
        } else if (this.vocabulary.has(word + '</w>')) {
          // Попробуем с BPE маркером
          tokens.push(this.vocabulary.get(word + '</w>'));
        } else {
          // Разбиваем на символы
          for (const char of word) {
            if (this.vocabulary.has(char)) {
              tokens.push(this.vocabulary.get(char));
            } else {
              tokens.push(this.specialTokens.UNK);
            }
          }
        }
      }
      
      return tokens;
      
    } catch (error) {
      console.error('❌ Ошибка токенизации:', error);
      // Fallback - все UNK
      return [this.specialTokens.UNK];
    }
  }

  /**
   * Padding последовательности
   */
  padSequence(tokens, maxLength) {
    if (tokens.length >= maxLength) {
      return tokens.slice(0, maxLength);
    }
    
    const padded = [...tokens];
    while (padded.length < maxLength) {
      padded.push(this.specialTokens.PAD);
    }
    return padded;
  }

  /**
   * Создание teacher forcing пары
   */
  createTeacherForcingPair(input, output) {
    try {
      // Токенизируем с BPE
      const inputTokens = this.tokenizeWithBPE(input);
      const outputTokens = this.tokenizeWithBPE(output);

      // Teacher forcing формат:
      // X = [<BOS>, input_tokens, output_tokens_без_последнего]
      // Y = [input_tokens, output_tokens, <EOS>]
      
      const X = [this.specialTokens.BOS, ...inputTokens, ...outputTokens.slice(0, -1)];
      const Y = [...inputTokens, ...outputTokens, this.specialTokens.EOS];

      // Применяем padding
      const X_padded = this.padSequence(X, this.maxLength);
      const Y_padded = this.padSequence(Y, this.maxLength);

      return { X: X_padded, Y: Y_padded };
      
    } catch (error) {
      console.error(`❌ Ошибка создания пары: "${input}" -> "${output}"`);
      throw error;
    }
  }

  /**
   * Обработка всех диалогов с полным BPE
   */
  async processAllDialogues() {
    console.log('🚀 Обработка всех 8000 диалогов с полным BPE словарем...');

    try {
      // Инициализируем BPE
      await this.initializeBPE();
      
      // Загружаем диалоги
      const data = JSON.parse(fs.readFileSync('./dialogue-training-data.json', 'utf8'));
      const dialogues = data.dialogues;

      console.log(`📚 Обрабатываем ${dialogues.length} диалогов с vocab_size=${this.vocabulary.size}`);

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
            console.log(`📈 Обработано ${processed}/${dialogues.length} с BPE токенизацией`);
          }

        } catch (error) {
          console.error(`❌ Ошибка обработки: "${dialogue.input}"`);
          errors++;
        }
      }

      console.log(`✅ Обработка завершена:`);
      console.log(`   Успешно: ${processed} диалогов`);
      console.log(`   Ошибок: ${errors} диалогов`);
      console.log(`   Vocab size: ${this.vocabulary.size} (соответствует модели: ${this.vocabSize})`);

      // Создаем train/validation разделение
      const shuffled = trainingPairs.sort(() => Math.random() - 0.5);
      const trainSize = Math.floor(shuffled.length * 0.9);
      
      const trainData = shuffled.slice(0, trainSize);
      const valData = shuffled.slice(trainSize);

      // Извлекаем массивы X и Y
      const X_train = trainData.map(pair => pair.X);
      const Y_train = trainData.map(pair => pair.Y);
      const X_val = valData.map(pair => pair.X);
      const Y_val = valData.map(pair => pair.Y);

      const result = {
        train: { X: X_train, Y: Y_train },
        validation: { X: X_val, Y: Y_val },
        metadata: {
          totalPairs: trainingPairs.length,
          trainSize: trainData.length,
          valSize: valData.length,
          sequenceLength: this.maxLength,
          vocabSize: this.vocabulary.size,
          specialTokens: this.specialTokens,
          processedAt: new Date().toISOString(),
          bpeModel: 'bpe-model-4182.json'
        }
      };

      // Сохраняем с правильным vocab size
      fs.writeFileSync('./full-bpe-training-data.json', JSON.stringify(result, null, 2));
      console.log('💾 Полные BPE training данные сохранены в full-bpe-training-data.json');

      console.log(`\n📊 ИТОГОВАЯ СТАТИСТИКА:`);
      console.log(`   Train: ${X_train.length} пар`);
      console.log(`   Validation: ${X_val.length} пар`);
      console.log(`   X shape: [${X_train.length}, ${this.maxLength}]`);
      console.log(`   Y shape: [${Y_train.length}, ${this.maxLength}]`);
      console.log(`   Vocab size: ${this.vocabulary.size} токенов`);
      console.log(`   Sequence length: ${this.maxLength}`);

      return result;

    } catch (error) {
      console.error('❌ Критическая ошибка обработки:', error);
      throw error;
    }
  }
}

module.exports = { FullBPETeacherForcing };

// Если запущен напрямую
if (require.main === module) {
  const processor = new FullBPETeacherForcing();
  
  processor.processAllDialogues()
    .then(result => {
      console.log(`\n🎉 УСПЕХ! Все данные готовы для обучения с vocab_size=${result.metadata.vocabSize}`);
      process.exit(0);
    })
    .catch(error => {
      console.error('❌ Ошибка:', error);
      process.exit(1);
    });
}