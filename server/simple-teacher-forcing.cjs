/**
 * УПРОЩЕННАЯ ОБРАБОТКА TEACHER FORCING БЕЗ СЛОЖНОЙ BPE ОБРАБОТКИ
 * Создает базовые X,Y пары для быстрого тестирования
 */

const fs = require('fs');

class SimpleTeacherForcing {
  constructor() {
    this.specialTokens = {
      PAD: 0,
      UNK: 1,
      BOS: 2,  // начало последовательности
      EOS: 3   // конец последовательности
    };
    this.maxLength = 128;
    
    // Простой словарь для тестирования
    this.basicVocab = new Map([
      ['<PAD>', 0], ['<UNK>', 1], ['<BOS>', 2], ['<EOS>', 3],
      ['и', 4], ['в', 5], ['на', 6], ['с', 7], ['по', 8], ['для', 9], ['как', 10],
      ['что', 11], ['это', 12], ['да', 13], ['нет', 14], ['не', 15], ['где', 16],
      ['когда', 17], ['сколько', 18], ['можно', 19], ['есть', 20], ['будет', 21],
      ['доставка', 22], ['заказ', 23], ['товар', 24], ['размер', 25], ['цена', 26],
      ['рублей', 27], ['завтра', 28], ['сегодня', 29], ['работает', 30], ['помощь', 31]
    ]);
  }

  /**
   * Простая токенизация по словам
   */
  simpleTokenize(text) {
    const words = text.toLowerCase()
      .replace(/[^\w\sа-яё]/g, ' ')  // убираем пунктуацию
      .split(/\s+/)
      .filter(word => word.length > 0);
    
    return words.map(word => this.basicVocab.get(word) || this.specialTokens.UNK);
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
  createPair(input, output) {
    // Токенизируем
    const inputTokens = this.simpleTokenize(input);
    const outputTokens = this.simpleTokenize(output);

    // Teacher forcing формат:
    // X = [<BOS>, input_tokens, output_tokens_без_последнего]
    // Y = [input_tokens, output_tokens, <EOS>]
    
    const X = [this.specialTokens.BOS, ...inputTokens, ...outputTokens.slice(0, -1)];
    const Y = [...inputTokens, ...outputTokens, this.specialTokens.EOS];

    // Применяем padding
    const X_padded = this.padSequence(X, this.maxLength);
    const Y_padded = this.padSequence(Y, this.maxLength);

    return { X: X_padded, Y: Y_padded };
  }

  /**
   * Обработка всех диалогов
   */
  processDialogues() {
    console.log('🔄 Простая обработка диалогов для teacher forcing...');

    try {
      // Загружаем диалоги
      const data = JSON.parse(fs.readFileSync('./dialogue-training-data.json', 'utf8'));
      const dialogues = data.dialogues;

      console.log(`📚 Обрабатываем ${dialogues.length} диалогов`);

      const trainingPairs = [];
      let processed = 0;

      // Обрабатываем ВСЕ 8000 диалогов
      for (const dialogue of dialogues) {
        try {
          const pair = this.createPair(dialogue.input, dialogue.output);
          trainingPairs.push(pair);
          processed++;

          if (processed % 1000 === 0) {
            console.log(`📈 Обработано ${processed}/${dialogues.length} диалогов`);
          }

        } catch (error) {
          console.error(`❌ Ошибка обработки: "${dialogue.input}"`);
        }
      }

      console.log(`✅ Обработано ${processed} диалогов успешно`);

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
          vocabSize: this.basicVocab.size,
          specialTokens: this.specialTokens
        }
      };

      // Сохраняем
      fs.writeFileSync('./simple-training-data.json', JSON.stringify(result, null, 2));
      console.log('💾 Простые training данные сохранены в simple-training-data.json');

      return result;

    } catch (error) {
      console.error('❌ Ошибка обработки:', error);
      throw error;
    }
  }
}

module.exports = { SimpleTeacherForcing };

// Если запущен напрямую
if (require.main === module) {
  const processor = new SimpleTeacherForcing();
  
  try {
    const result = processor.processDialogues();
    console.log(`🎉 Готово! Train: ${result.train.X.length}, Val: ${result.validation.X.length}`);
    console.log(`📊 X shape: [${result.train.X.length}, ${result.metadata.sequenceLength}]`);
    console.log(`📊 Y shape: [${result.train.Y.length}, ${result.metadata.sequenceLength}]`);
  } catch (error) {
    console.error('❌ Ошибка:', error);
    process.exit(1);
  }
}