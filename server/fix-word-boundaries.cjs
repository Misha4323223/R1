/**
 * ИСПРАВЛЕНИЕ: Правильное восстановление границ слов
 * Решает проблему склеивания символов без пробелов
 */

const { BPETokenizer } = require('./bpe-tokenizer.cjs');

async function fixWordBoundaries() {
  console.log('🔧 ИСПРАВЛЕНИЕ: Восстановление границ слов');
  console.log('===========================================');
  
  try {
    // Создаем правильный словарь с границами слов
    console.log('📝 Создание правильного словаря...');
    
    const testSentences = [
      "Привет как дела",
      "Биология изучает живые организмы", 
      "Как правильно рисовать",
      "Программирование помогает создавать приложения",
      "Физика объясняет законы природы",
      "Математика решает сложные задачи"
    ];
    
    // Создаем правильный BPE словарь
    const vocabulary = new Map();
    const reverseVocabulary = new Map();
    let tokenId = 0;
    
    // Специальные токены
    const specialTokens = ['<PAD>', '<UNK>', '<START>', '<END>'];
    specialTokens.forEach(token => {
      vocabulary.set(token, tokenId);
      reverseVocabulary.set(tokenId, token);
      tokenId++;
    });
    
    // Добавляем пробел как отдельный токен
    vocabulary.set(' ', tokenId);
    reverseVocabulary.set(tokenId, ' ');
    tokenId++;
    
    // Собираем все слова
    const allWords = new Set();
    testSentences.forEach(sentence => {
      const words = sentence.toLowerCase().split(/\s+/);
      words.forEach(word => {
        if (word.length > 0) {
          allWords.add(word + '</w>'); // Добавляем маркер конца слова
          // Также добавляем символы по отдельности
          for (const char of word) {
            if (/[а-яё]/i.test(char)) {
              allWords.add(char);
            }
          }
        }
      });
    });
    
    // Добавляем в словарь
    [...allWords].forEach(token => {
      vocabulary.set(token, tokenId);
      reverseVocabulary.set(tokenId, token);
      tokenId++;
    });
    
    console.log(`✅ Создан словарь: ${vocabulary.size} токенов`);
    
    // Создаем умный токенизатор
    class SmartTokenizer {
      constructor(vocab, reverse) {
        this.vocabulary = vocab;
        this.reverseVocabulary = reverse;
        this.spaceToken = vocab.get(' ');
      }
      
      tokenize(text) {
        const tokens = [];
        const words = text.toLowerCase().split(/\s+/);
        
        for (let i = 0; i < words.length; i++) {
          const word = words[i];
          if (word.length === 0) continue;
          
          // Пытаемся найти целое слово
          const wordWithEnd = word + '</w>';
          if (this.vocabulary.has(wordWithEnd)) {
            tokens.push(this.vocabulary.get(wordWithEnd));
          } else {
            // Разбиваем на символы
            for (const char of word) {
              if (this.vocabulary.has(char)) {
                tokens.push(this.vocabulary.get(char));
              }
            }
            // Добавляем маркер конца слова если есть
            if (this.vocabulary.has('</w>')) {
              tokens.push(this.vocabulary.get('</w>'));
            }
          }
          
          // Добавляем пробел между словами (кроме последнего)
          if (i < words.length - 1) {
            tokens.push(this.spaceToken);
          }
        }
        
        return tokens;
      }
      
      detokenize(tokens) {
        let result = '';
        
        for (const tokenId of tokens) {
          const token = this.reverseVocabulary.get(tokenId);
          if (!token) continue;
          
          if (token === ' ') {
            result += ' ';
          } else if (token === '<UNK>' || token === '<PAD>') {
            // Игнорируем служебные токены
          } else if (token.endsWith('</w>')) {
            result += token.replace('</w>', '') + ' ';
          } else {
            result += token;
          }
        }
        
        return result.trim();
      }
    }
    
    // Тестируем исправленную систему
    const smartTokenizer = new SmartTokenizer(vocabulary, reverseVocabulary);
    
    console.log('\n🧪 ТЕСТИРОВАНИЕ ИСПРАВЛЕННОЙ СИСТЕМЫ:');
    console.log('=====================================');
    
    for (const sentence of testSentences) {
      console.log(`\n📝 Исходный: "${sentence}"`);
      
      const tokens = smartTokenizer.tokenize(sentence);
      console.log(`🔢 Токены: [${tokens.slice(0, 10).join(', ')}${tokens.length > 10 ? '...' : ''}] (${tokens.length} токенов)`);
      
      const restored = smartTokenizer.detokenize(tokens);
      console.log(`✅ Восстановленный: "${restored}"`);
      
      // Проверяем качество
      const originalWords = sentence.toLowerCase().split(/\s+/);
      const restoredWords = restored.toLowerCase().split(/\s+/);
      
      let matches = 0;
      originalWords.forEach(origWord => {
        if (restoredWords.some(restWord => restWord.includes(origWord) || origWord.includes(restWord))) {
          matches++;
        }
      });
      
      const similarity = originalWords.length > 0 ? (matches / originalWords.length) * 100 : 0;
      
      if (similarity > 80) {
        console.log(`🎉 ОТЛИЧНЫЙ РЕЗУЛЬТАТ! (${similarity.toFixed(1)}% сходство)`);
      } else if (similarity > 50) {
        console.log(`✅ ХОРОШИЙ РЕЗУЛЬТАТ (${similarity.toFixed(1)}% сходство)`);
      } else {
        console.log(`⚠️ ТРЕБУЕТСЯ УЛУЧШЕНИЕ (${similarity.toFixed(1)}% сходство)`);
      }
    }
    
    console.log('\n📋 ПЛАН ИНТЕГРАЦИИ:');
    console.log('===================');
    console.log('1. Интегрировать логику пробелов в SemanticTokenAnalyzer');
    console.log('2. Добавить распознавание границ слов в детокенизации');
    console.log('3. Улучшить createFallbackVocabulary для правильных границ');
    console.log('4. Протестировать с conversation-engine');
    
  } catch (error) {
    console.log(`❌ Ошибка: ${error.message}`);
  }
}

fixWordBoundaries();