/**
 * ADVANCED NEURAL TOKENIZER
 * Расширенный токенизатор для генерации естественного языка
 */

const fs = require('fs');
const path = require('path');

class NeuralTokenizer {
  constructor(vocabSize = 1500) {
    this.vocabSize = vocabSize;
    this.vocabulary = new Map();
    this.reverseVocabulary = new Map();
    this.specialTokens = {
      PAD: 0,
      UNK: 1,
      BOS: 2,
      EOS: 3,
      SEP: 4
    };
    this.nextId = 5;
    this.initialized = false;
    
    // Инициализация специальных токенов
    this.initSpecialTokens();
  }

  /**
   * Инициализация специальных токенов
   */
  initSpecialTokens() {
    for (const [token, id] of Object.entries(this.specialTokens)) {
      this.vocabulary.set(`<${token}>`, id);
      this.reverseVocabulary.set(id, `<${token}>`);
    }
  }

  /**
   * Создание словаря на основе корпуса текста
   */
  buildVocabulary(texts) {
    console.log('🔤 Построение словаря...');
    const tokenCounts = new Map();
    
    // Подсчет частоты токенов
    for (const text of texts) {
      const tokens = this.tokenize(text);
      for (const token of tokens) {
        tokenCounts.set(token, (tokenCounts.get(token) || 0) + 1);
      }
    }
    
    // Сортировка по частоте
    const sortedTokens = Array.from(tokenCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, this.vocabSize - this.nextId);
    
    // Добавление в словарь
    for (const [token, count] of sortedTokens) {
      if (!this.vocabulary.has(token)) {
        this.vocabulary.set(token, this.nextId);
        this.reverseVocabulary.set(this.nextId, token);
        this.nextId++;
      }
    }
    
    console.log(`✅ Словарь создан: ${this.vocabulary.size} токенов`);
    this.initialized = true;
  }

  /**
   * Базовая токенизация текста
   */
  tokenize(text) {
    return text.toLowerCase()
      .replace(/[^\wа-яё\s]/g, ' ')
      .split(/\s+/)
      .filter(token => token.length > 0);
  }

  /**
   * Кодирование текста в токены
   */
  encode(text) {
    if (!this.initialized) {
      throw new Error('Токенизатор не инициализирован. Вызовите buildVocabulary() сначала.');
    }
    
    const tokens = this.tokenize(text);
    const encoded = [this.specialTokens.BOS];
    
    for (const token of tokens) {
      const tokenId = this.vocabulary.get(token) || this.specialTokens.UNK;
      encoded.push(tokenId);
    }
    
    encoded.push(this.specialTokens.EOS);
    return encoded;
  }

  /**
   * Декодирование токенов в текст
   */
  decode(tokenIds) {
    const tokens = [];
    
    for (const tokenId of tokenIds) {
      const token = this.reverseVocabulary.get(tokenId);
      if (token && !token.startsWith('<')) {
        tokens.push(token);
      }
    }
    
    return tokens.join(' ');
  }

  /**
   * Создание пар токенов для обучения
   */
  createTrainingPairs(texts, maxLength = 50) {
    const pairs = [];
    
    for (const text of texts) {
      const encoded = this.encode(text);
      
      // Создаем пары (контекст, следующий токен)
      for (let i = 0; i < encoded.length - 1; i++) {
        const context = encoded.slice(Math.max(0, i - maxLength + 1), i + 1);
        const target = encoded[i + 1];
        
        // Дополняем контекст до нужной длины
        while (context.length < maxLength) {
          context.unshift(this.specialTokens.PAD);
        }
        
        pairs.push({ context, target });
      }
    }
    
    return pairs;
  }

  /**
   * Сохранение словаря
   */
  save(filePath) {
    const data = {
      vocabulary: Array.from(this.vocabulary.entries()),
      reverseVocabulary: Array.from(this.reverseVocabulary.entries()),
      specialTokens: this.specialTokens,
      vocabSize: this.vocabSize,
      nextId: this.nextId
    };
    
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
    console.log(`💾 Словарь сохранен: ${filePath}`);
  }

  /**
   * Загрузка словаря
   */
  load(filePath) {
    if (!fs.existsSync(filePath)) {
      console.log(`⚠️ Файл словаря не найден: ${filePath}`);
      return false;
    }
    
    const data = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
    
    this.vocabulary = new Map(data.vocabulary);
    this.reverseVocabulary = new Map(data.reverseVocabulary);
    this.specialTokens = data.specialTokens;
    this.vocabSize = data.vocabSize;
    this.nextId = data.nextId;
    this.initialized = true;
    
    console.log(`✅ Словарь загружен: ${this.vocabulary.size} токенов`);
    return true;
  }

  /**
   * Получение статистики словаря
   */
  getStats() {
    return {
      vocabSize: this.vocabulary.size,
      specialTokens: Object.keys(this.specialTokens).length,
      initialized: this.initialized
    };
  }
}

/**
 * BPE Tokenizer для более эффективной токенизации
 */
class BPETokenizer extends NeuralTokenizer {
  constructor(vocabSize = 1500) {
    super(vocabSize);
    this.merges = new Map();
  }

  /**
   * Создание BPE словаря
   */
  buildBPEVocabulary(texts, numMerges = 5000) {
    console.log('🔤 Построение BPE словаря...');
    
    // Инициализация символьного словаря
    const charCounts = new Map();
    for (const text of texts) {
      for (const char of text) {
        charCounts.set(char, (charCounts.get(char) || 0) + 1);
      }
    }
    
    // Добавление символов в словарь
    for (const [char, count] of charCounts.entries()) {
      if (count > 1) {
        this.vocabulary.set(char, this.nextId);
        this.reverseVocabulary.set(this.nextId, char);
        this.nextId++;
      }
    }
    
    // BPE слияния
    let wordFreqs = new Map();
    for (const text of texts) {
      const words = text.split(/\s+/);
      for (const word of words) {
        const chars = word.split('').join(' ') + ' </w>';
        wordFreqs.set(chars, (wordFreqs.get(chars) || 0) + 1);
      }
    }
    
    // Выполнение слияний
    for (let i = 0; i < numMerges; i++) {
      const pairs = this.getPairs(wordFreqs);
      if (pairs.size === 0) break;
      
      const bestPair = this.getBestPair(pairs);
      this.merges.set(bestPair, this.nextId);
      this.vocabulary.set(bestPair, this.nextId);
      this.reverseVocabulary.set(this.nextId, bestPair);
      this.nextId++;
      
      wordFreqs = this.mergePair(wordFreqs, bestPair);
    }
    
    console.log(`✅ BPE словарь создан: ${this.vocabulary.size} токенов, ${this.merges.size} слияний`);
    this.initialized = true;
  }

  /**
   * Получение пар символов
   */
  getPairs(wordFreqs) {
    const pairs = new Map();
    
    for (const [word, freq] of wordFreqs.entries()) {
      const symbols = word.split(' ');
      for (let i = 0; i < symbols.length - 1; i++) {
        const pair = symbols[i] + ' ' + symbols[i + 1];
        pairs.set(pair, (pairs.get(pair) || 0) + freq);
      }
    }
    
    return pairs;
  }

  /**
   * Получение лучшей пары для слияния
   */
  getBestPair(pairs) {
    let bestPair = null;
    let bestCount = 0;
    
    for (const [pair, count] of pairs.entries()) {
      if (count > bestCount) {
        bestPair = pair;
        bestCount = count;
      }
    }
    
    return bestPair;
  }

  /**
   * Слияние пары символов
   */
  mergePair(wordFreqs, pair) {
    const newWordFreqs = new Map();
    const [first, second] = pair.split(' ');
    
    for (const [word, freq] of wordFreqs.entries()) {
      const newWord = word.replace(new RegExp(first + ' ' + second, 'g'), first + second);
      newWordFreqs.set(newWord, freq);
    }
    
    return newWordFreqs;
  }
}

module.exports = { NeuralTokenizer, BPETokenizer };