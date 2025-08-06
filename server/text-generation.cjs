/**
 * Модуль генерации текста для нейронной модели
 * Реализует функции tokenize и generateText для работы с натренированной моделью
 */

const tf = require('@tensorflow/tfjs-node');

/**
 * Простой токенизатор (примитивный)
 * Разбивает текст по пробелам и конвертирует в индексы токенов
 */
function tokenize(text, vocab) {
  console.log(`🔤 [TOKENIZE] Обрабатываем текст: "${text}"`);
  
  if (!vocab) {
    console.error('❌ [TOKENIZE] Словарь не предоставлен');
    return [];
  }
  
  // Разбиваем текст по пробелам
  const words = text.split(" ");
  console.log(`📝 [TOKENIZE] Найдено слов: ${words.length}`);
  
  // Определяем UNK токен (разные варианты ключей)
  const unkToken = vocab["<unk>"] || vocab["<UNK>"] || vocab["unk"] || 1;
  
  // Конвертируем слова в токены
  const tokens = words.map(word => {
    // Пробуем разные варианты: сам токен, с </w>, в нижнем регистре
    let token = vocab[word] || vocab[word + "</w>"] || vocab[word.toLowerCase()] || vocab[word.toLowerCase() + "</w>"];
    
    if (token === undefined) {
      token = unkToken;
      console.log(`⚠️ [TOKENIZE] Неизвестное слово: "${word}" → <unk> (${token})`);
    }
    return token;
  });
  
  // Фильтруем undefined значения
  const validTokens = tokens.filter(token => token !== undefined && token !== null);
  
  console.log(`✅ [TOKENIZE] Результат: [${validTokens.slice(0, 10).join(', ')}...] (${validTokens.length} токенов)`);
  return validTokens;
}

/**
 * Генерация текста с использованием обученной модели
 * @param {string} inputText - Входной текст для продолжения
 * @param {tf.LayersModel} model - Обученная модель TensorFlow.js
 * @param {Object} vocab - Словарь токенов {слово: индекс}
 * @param {Object} reverseVocab - Обратный словарь {индекс: слово}
 * @param {number} maxLength - Максимальная длина генерируемого текста (по умолчанию 50)
 * @returns {string} Сгенерированный текст
 */
async function generateText(inputText, model, vocab, reverseVocab, maxLength = 50) {
  console.log(`🚀 [GENERATE] Начинаем генерацию для: "${inputText}"`);
  console.log(`🎯 [GENERATE] Максимальная длина: ${maxLength} токенов`);
  
  // Проверяем входные параметры
  if (!model) {
    console.error('❌ [GENERATE] Модель не предоставлена');
    return 'Ошибка: модель не загружена';
  }
  
  if (!vocab || !reverseVocab) {
    console.error('❌ [GENERATE] Словари не предоставлены');
    return 'Ошибка: словари не загружены';
  }
  
  try {
    // Токенизируем входной текст
    let tokens = tokenize(inputText, vocab);
    console.log(`📊 [GENERATE] Исходные токены: [${tokens.slice(0, 10).join(', ')}...]`);
    
    // Дополняем до 128 токенов (паддинг)
    const sequenceLength = 128;
    while (tokens.length < sequenceLength) {
      tokens.push(0); // паддинг нулями
    }
    
    // Обрезаем до 128 если больше
    if (tokens.length > sequenceLength) {
      tokens = tokens.slice(-sequenceLength);
    }
    
    console.log(`🔧 [GENERATE] Подготовленная последовательность: ${tokens.length} токенов`);
    
    // Генерируем новые токены
    const generatedTokens = [...tokens];
    
    for (let i = 0; i < maxLength; i++) {
      // Берем последние 128 токенов для предсказания
      const currentSequence = generatedTokens.slice(-sequenceLength);
      
      // Создаем тензор для модели [1, 128]
      const input = tf.tensor2d([currentSequence], [1, sequenceLength]);
      
      console.log(`🔍 [GENERATE-STEP-${i + 1}] Предсказываем следующий токен...`);
      
      // Получаем предсказание от модели
      const prediction = model.predict(input);
      
      // Получаем индекс токена с максимальной вероятностью
      const nextTokenTensor = prediction.argMax(-1);
      const nextToken = await nextTokenTensor.data();
      const nextTokenId = nextToken[0];
      
      console.log(`✅ [GENERATE-STEP-${i + 1}] Предсказан токен: ${nextTokenId}`);
      
      // Добавляем новый токен к последовательности
      generatedTokens.push(nextTokenId);
      
      // Очищаем тензоры для освобождения памяти
      input.dispose();
      prediction.dispose();
      nextTokenTensor.dispose();
      
      // Проверяем, не является ли токен концом последовательности
      if (reverseVocab[nextTokenId] === '<eos>' || nextTokenId === 0) {
        console.log(`🛑 [GENERATE] Достигнут конец последовательности на шаге ${i + 1}`);
        break;
      }
    }
    
    // Конвертируем все токены обратно в текст
    const allTokenIds = generatedTokens;
    const resultWords = allTokenIds.map(tokenId => {
      const word = reverseVocab[tokenId];
      if (!word && tokenId !== 0) {
        console.log(`⚠️ [GENERATE] Неизвестный токен ID: ${tokenId}`);
        return '<unk>';
      }
      return word || '';
    }).filter(word => word && word !== '<pad>' && word !== '');
    
    const resultText = resultWords.join(' ');
    
    console.log(`🎉 [GENERATE] Генерация завершена: "${resultText}"`);
    console.log(`📊 [GENERATE] Статистика: сгенерировано ${maxLength} новых токенов, итого ${allTokenIds.length} токенов`);
    
    return resultText;
    
  } catch (error) {
    console.error('❌ [GENERATE] Ошибка при генерации текста:', error);
    return `Ошибка генерации: ${error.message}`;
  }
}

/**
 * Создает словари из модели BPE
 * @param {Object} bpeTokenizer - Инициализированный BPE токенизатор
 * @returns {Object} Объект с vocab и reverseVocab
 */
function createVocabulariesFromBPE(bpeTokenizer) {
  console.log('📚 [VOCAB] Создаем словари из BPE токенизатора');
  
  if (!bpeTokenizer || !bpeTokenizer.vocabulary || !bpeTokenizer.reverseVocabulary) {
    console.error('❌ [VOCAB] BPE токенизатор не инициализирован');
    return { vocab: {}, reverseVocab: {} };
  }
  
  // Конвертируем Map в обычные объекты
  const vocab = {};
  const reverseVocab = {};
  
  // Заполняем прямой словарь
  for (const [word, id] of bpeTokenizer.vocabulary.entries()) {
    vocab[word] = id;
  }
  
  // Заполняем обратный словарь
  for (const [id, word] of bpeTokenizer.reverseVocabulary.entries()) {
    reverseVocab[id] = word;
  }
  
  console.log(`✅ [VOCAB] Словари созданы: ${Object.keys(vocab).length} токенов`);
  
  return { vocab, reverseVocab };
}

/**
 * Упрощенная генерация текста с использованием существующей архитектуры
 * @param {string} inputText - Входной текст
 * @param {number} maxLength - Максимальная длина генерации
 * @returns {string} Сгенерированный текст
 */
async function generateTextWithBPE(inputText, maxLength = 50) {
  console.log(`🔥 [GENERATE-BPE] Генерация с BPE архитектурой: "${inputText}"`);
  
  try {
    // Получаем глобальные компоненты
    const globalCache = require('./global-components-cache.cjs');
    const globalBPE = await globalCache.getGlobalBPE();
    const globalNeural = await globalCache.getGlobalNeuralCore();
    
    if (!globalBPE || !globalNeural) {
      console.error('❌ [GENERATE-BPE] Глобальные компоненты не готовы');
      return 'Ошибка: система не инициализирована';
    }
    
    // Используем BPE токенизатор напрямую
    console.log(`🔤 [GENERATE-BPE] Токенизируем с помощью BPE: "${inputText}"`);
    const bpeTokens = globalBPE.tokenize(inputText);
    console.log(`✅ [GENERATE-BPE] BPE токены: [${bpeTokens.slice(0, 10).join(', ')}...] (${bpeTokens.length} токенов)`);
    
    // Получаем модель
    const model = globalNeural.model;
    if (!model) {
      console.error('❌ [GENERATE-BPE] Модель не загружена');
      return 'Ошибка: модель не загружена';
    }
    
    // Подготавливаем последовательность
    let tokens = [...bpeTokens];
    const sequenceLength = 128;
    
    // Паддинг до 128 токенов
    while (tokens.length < sequenceLength) {
      tokens.push(0);
    }
    
    // Обрезаем если больше 128
    if (tokens.length > sequenceLength) {
      tokens = tokens.slice(-sequenceLength);
    }
    
    console.log(`🔧 [GENERATE-BPE] Подготовленная последовательность: ${tokens.length} токенов`);
    
    // Генерируем новые токены
    const generatedTokens = [...tokens];
    
    for (let i = 0; i < maxLength; i++) {
      // Берем последние 128 токенов
      const currentSequence = generatedTokens.slice(-sequenceLength);
      
      // Создаем тензор [1, 128]
      const input = tf.tensor2d([currentSequence], [1, sequenceLength]);
      
      console.log(`🔍 [GENERATE-BPE-STEP-${i + 1}] Предсказываем следующий токен...`);
      
      try {
        // Получаем предсказание
        const prediction = model.predict(input);
        
        // Получаем индекс токена с максимальной вероятностью
        const nextTokenTensor = prediction.argMax(-1);
        const nextTokenData = await nextTokenTensor.data();
        const nextTokenId = nextTokenData[0];
        
        console.log(`✅ [GENERATE-BPE-STEP-${i + 1}] Предсказан токен: ${nextTokenId}`);
        
        // Добавляем новый токен
        generatedTokens.push(nextTokenId);
        
        // Очищаем память
        input.dispose();
        prediction.dispose();
        nextTokenTensor.dispose();
        
        // Проверяем конец последовательности
        const tokenText = globalBPE.reverseVocabulary.get(nextTokenId);
        if (tokenText === '<eos>' || nextTokenId === 0) {
          console.log(`🛑 [GENERATE-BPE] Достигнут конец последовательности на шаге ${i + 1}`);
          break;
        }
        
      } catch (stepError) {
        console.error(`❌ [GENERATE-BPE-STEP-${i + 1}] Ошибка предсказания:`, stepError.message);
        input.dispose();
        break;
      }
    }
    
    // Детокенизируем результат
    console.log(`🔄 [GENERATE-BPE] Детокенизируем ${generatedTokens.length} токенов...`);
    const detokenized = globalBPE.detokenize(generatedTokens);
    
    let resultText;
    if (typeof detokenized === 'object' && detokenized.text) {
      resultText = detokenized.text;
    } else {
      resultText = detokenized || 'Результат генерации недоступен';
    }
    
    console.log(`✅ [GENERATE-BPE] Финальный результат: "${resultText}"`);
    return resultText;
    
  } catch (error) {
    console.error('❌ [GENERATE-BPE] Ошибка:', error);
    return `Ошибка генерации с BPE: ${error.message}`;
  }
}

/**
 * Простая интегрированная генерация с использованием существующих методов Neural Core
 * @param {string} inputText - Входной текст
 * @param {number} maxLength - Максимальная длина генерации
 * @returns {string} Сгенерированный текст
 */
async function generateTextWithNeuralCore(inputText, maxLength = 50) {
  console.log(`🧠 [GENERATE-NEURAL] Генерация через Neural Core: "${inputText}"`);
  
  try {
    // Получаем глобальный Neural Core
    const globalCache = require('./global-components-cache.cjs');
    const globalNeural = await globalCache.getGlobalNeuralCore();
    
    if (!globalNeural) {
      console.error('❌ [GENERATE-NEURAL] Neural Core не готов');
      return 'Ошибка: Neural Core не инициализирован';
    }
    
    // Проверяем наличие метода генерации
    if (typeof globalNeural.generateText === 'function') {
      console.log(`✅ [GENERATE-NEURAL] Используем встроенный метод generateText`);
      const result = await globalNeural.generateText(inputText, maxLength);
      
      // Обрабатываем разные форматы результата
      let finalResult;
      if (typeof result === 'object' && result !== null) {
        finalResult = result.text || result.result || result.response || JSON.stringify(result);
      } else {
        finalResult = result || 'Результат пуст';
      }
      
      console.log(`✅ [GENERATE-NEURAL] Результат: "${finalResult}"`);
      return finalResult;
      
    } else if (typeof globalNeural.generateWithAdvancedSampling === 'function') {
      console.log(`✅ [GENERATE-NEURAL] Используем метод generateWithAdvancedSampling`);
      const result = await globalNeural.generateWithAdvancedSampling(inputText, { maxTokens: maxLength });
      
      // Обрабатываем разные форматы результата
      let finalResult;
      if (typeof result === 'object' && result !== null) {
        finalResult = result.text || result.result || result.response || JSON.stringify(result);
      } else {
        finalResult = result || 'Результат пуст';
      }
      
      console.log(`✅ [GENERATE-NEURAL] Результат: "${finalResult}"`);
      return finalResult;
      
    } else {
      console.error('❌ [GENERATE-NEURAL] Методы генерации не найдены в Neural Core');
      return 'Ошибка: методы генерации недоступны';
    }
    
  } catch (error) {
    console.error('❌ [GENERATE-NEURAL] Ошибка:', error);
    return `Ошибка генерации через Neural Core: ${error.message}`;
  }
}

module.exports = {
  tokenize,
  generateText,
  createVocabulariesFromBPE,
  generateTextWithBPE,
  generateTextWithNeuralCore
};