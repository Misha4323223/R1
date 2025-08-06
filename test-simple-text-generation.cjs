/**
 * 🎯 ПРОСТОЙ ТЕСТ ГЕНЕРАЦИИ ТЕКСТА
 * Используем готовые функции из text-generation.cjs
 */

const tf = require('@tensorflow/tfjs-node');
const fs = require('fs');

async function testSimpleTextGeneration() {
  console.log('🎯 ПРОСТОЙ ТЕСТ ГЕНЕРАЦИИ ТЕКСТА');
  console.log('=' .repeat(60));
  
  try {
    // Загружаем функции из text-generation.cjs
    const textGenModule = require('./server/text-generation.cjs');
    
    // Если модуль экспортирует функции
    let tokenizeFunc, generateTextFunc;
    
    if (typeof textGenModule === 'function') {
      console.log('⚠️ Модуль экспортирует функцию, не объект');
      process.exit(1);
    } else if (textGenModule.tokenize && textGenModule.generateText) {
      tokenizeFunc = textGenModule.tokenize;
      generateTextFunc = textGenModule.generateText;
    } else {
      console.log('ℹ️ Функции не экспортированы, создаем простую версию...');
      
      // Простая версия функций
      tokenizeFunc = function(text, vocab) {
        const words = text.split(" ");
        return words.map(word => vocab[word] || vocab[word + "</w>"] || 1);
      };
      
      generateTextFunc = async function(inputText, model, vocab, reverseVocab, maxLength = 20) {
        console.log(`🚀 Генерируем для: "${inputText}"`);
        
        let tokens = tokenizeFunc(inputText, vocab);
        console.log(`📊 Токены: [${tokens.join(', ')}]`);
        
        // Генерируем новые токены
        for (let i = 0; i < maxLength; i++) {
          const sequenceLength = 128;
          
          // Дополняем до 128 токенов
          while (tokens.length < sequenceLength) {
            tokens.push(0);
          }
          
          // Обрезаем до 128
          if (tokens.length > sequenceLength) {
            tokens = tokens.slice(-sequenceLength);
          }
          
          const input = tf.tensor2d([tokens], [1, sequenceLength]);
          const prediction = model.predict(input);
          const nextTokenTensor = prediction.argMax(-1);
          const nextToken = await nextTokenTensor.data();
          const nextTokenId = nextToken[0];
          
          console.log(`🔍 Токен ${i+1}: ${nextTokenId}`);
          
          tokens.push(nextTokenId);
          
          // Очищаем память
          input.dispose();
          prediction.dispose();
          nextTokenTensor.dispose();
          
          if (nextTokenId === 0) break; // Стоп-токен
        }
        
        // Детокенизация
        const generated = tokens.slice(-maxLength);
        let result = '';
        
        for (let token of generated) {
          const word = reverseVocab[token];
          if (word && !word.startsWith('<')) {
            result += word.replace('</w>', ' ');
          }
        }
        
        return result.trim();
      };
    }
    
    // Загружаем модель
    console.log('\n🧠 ЗАГРУЗКА МОДЕЛИ...');
    const modelPath = './neural-models/three-lstm-attention-model';
    
    if (!fs.existsSync(modelPath + '/model.json')) {
      console.error('❌ Модель не найдена!');
      process.exit(1);
    }
    
    const model = await tf.loadLayersModel(`file://${process.cwd()}/${modelPath}/model.json`);
    console.log(`✅ Модель загружена: ${model.countParams()} параметров`);
    
    // Загружаем словарь
    console.log('\n📚 ЗАГРУЗКА СЛОВАРЯ...');
    const bpeData = JSON.parse(fs.readFileSync('./bpe-model-4182.json', 'utf8'));
    const vocab = bpeData.vocab || {};
    const reverseVocab = {};
    
    for (const [token, id] of Object.entries(vocab)) {
      reverseVocab[id] = token;
    }
    
    console.log(`✅ Словарь загружен: ${Object.keys(vocab).length} токенов`);
    
    // Тестируем генерацию
    const testInputs = ['привет', 'как дела', 'что нового'];
    
    for (const input of testInputs) {
      console.log(`\n🧪 ТЕСТ: "${input}"`);
      console.log('-'.repeat(40));
      
      try {
        const result = await generateTextFunc(input, model, vocab, reverseVocab, 15);
        console.log(`📝 РЕЗУЛЬТАТ: "${result}"`);
        
        // Анализ качества
        const hasRussian = /[а-яё]/i.test(result);
        const isConnected = result.split(' ').length > 1;
        const notGibberish = !/^[а-яё]\s+[а-яё]\s+[а-яё]/.test(result);
        
        console.log(`   ✅ Русский: ${hasRussian}`);
        console.log(`   ✅ Связный: ${isConnected}`);
        console.log(`   ✅ Не бред: ${notGibberish}`);
        
        if (hasRussian && isConnected && notGibberish) {
          console.log('   🎯 КАЧЕСТВО: ХОРОШО');
        } else {
          console.log('   ❌ КАЧЕСТВО: ПЛОХО');
        }
        
      } catch (error) {
        console.error(`❌ Ошибка генерации: ${error.message}`);
      }
    }
    
    // Очищаем модель
    model.dispose();
    
  } catch (error) {
    console.error(`❌ КРИТИЧЕСКАЯ ОШИБКА: ${error.message}`);
    console.error(`📍 Стек: ${error.stack}`);
  }
  
  console.log('\n🏁 ТЕСТ ЗАВЕРШЕН');
  process.exit(0);
}

testSimpleTextGeneration();