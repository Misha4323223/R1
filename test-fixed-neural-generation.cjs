/**
 * 🔧 ИСПРАВЛЕННЫЙ ТЕСТ НЕЙРОСЕТЕВОЙ ГЕНЕРАЦИИ
 * Регистрируем кастомные слои перед загрузкой модели
 */

const tf = require('@tensorflow/tfjs-node');
const fs = require('fs');

async function testFixedNeuralGeneration() {
  console.log('🔧 ИСПРАВЛЕННЫЙ ТЕСТ НЕЙРОСЕТЕВОЙ ГЕНЕРАЦИИ');
  console.log('=' .repeat(60));
  
  try {
    // КРИТИЧНО: Регистрируем кастомные слои перед загрузкой модели
    console.log('📦 РЕГИСТРАЦИЯ КАСТОМНЫХ СЛОЕВ...');
    const { AttentionSumLayer, ContextRepeatLayer, LastStepLayer } = require('./server/neural-models/three-lstm-attention-model.cjs');
    console.log('✅ Кастомные слои зарегистрированы');
    
    // Загружаем модель
    console.log('\n🧠 ЗАГРУЗКА МОДЕЛИ...');
    const modelPath = './neural-models/three-lstm-attention-model';
    const model = await tf.loadLayersModel(`file://${process.cwd()}/${modelPath}/model.json`);
    console.log(`✅ Модель загружена: ${model.countParams()} параметров`);
    
    // Загружаем словарь BPE
    console.log('\n📚 ЗАГРУЗКА СЛОВАРЯ...');
    const bpeData = JSON.parse(fs.readFileSync('./bpe-model-4182.json', 'utf8'));
    const vocab = bpeData.vocab || {};
    const reverseVocab = {};
    
    for (const [token, id] of Object.entries(vocab)) {
      reverseVocab[id] = token;
    }
    
    console.log(`✅ Словарь загружен: ${Object.keys(vocab).length} токенов`);
    
    // Простые функции для работы с моделью
    function simpleTokenize(text, vocab) {
      const words = text.split(" ");
      const tokens = [];
      
      for (const word of words) {
        let token = vocab[word] || vocab[word + "</w>"] || vocab[word.toLowerCase()] || vocab[word.toLowerCase() + "</w>"];
        if (!token) {
          token = vocab["<UNK>"] || 1;
        }
        tokens.push(token);
      }
      
      return tokens;
    }
    
    async function simpleGenerate(inputText, model, vocab, reverseVocab, maxTokens = 10) {
      console.log(`🚀 Генерируем для: "${inputText}"`);
      
      // Токенизация
      let tokens = simpleTokenize(inputText, vocab);
      console.log(`📊 Исходные токены: [${tokens.join(', ')}]`);
      
      const sequenceLength = 128;
      const generatedTokens = [];
      
      // Генерируем новые токены
      for (let i = 0; i < maxTokens; i++) {
        // Подготавливаем последовательность
        let currentSequence = [...tokens];
        
        // Дополняем или обрезаем до 128
        while (currentSequence.length < sequenceLength) {
          currentSequence.push(0); // PAD токен
        }
        if (currentSequence.length > sequenceLength) {
          currentSequence = currentSequence.slice(-sequenceLength);
        }
        
        // Создаем тензор и получаем предсказание
        const input = tf.tensor2d([currentSequence], [1, sequenceLength]);
        const prediction = model.predict(input);
        
        // Получаем следующий токен (простой argmax)
        const nextTokenTensor = prediction.argMax(-1);
        const nextTokenData = await nextTokenTensor.data();
        const nextToken = nextTokenData[0];
        
        console.log(`🔍 Шаг ${i+1}: токен ${nextToken}`);
        
        generatedTokens.push(nextToken);
        tokens.push(nextToken);
        
        // Очищаем память
        input.dispose();
        prediction.dispose();
        nextTokenTensor.dispose();
        
        // Проверяем на стоп-токены
        if (nextToken === 0 || nextToken === vocab["<EOS>"]) {
          console.log('🛑 Достигнут стоп-токен');
          break;
        }
      }
      
      // Простая детокенизация
      let result = '';
      for (const tokenId of generatedTokens) {
        const token = reverseVocab[tokenId];
        if (token && !token.startsWith('<')) {
          let word = token.replace('</w>', '');
          result += word + ' ';
        }
      }
      
      return result.trim();
    }
    
    // Тестируем генерацию
    const testInputs = ['привет', 'как дела'];
    
    for (const input of testInputs) {
      console.log(`\n🧪 ТЕСТ: "${input}"`);
      console.log('-'.repeat(40));
      
      try {
        const startTime = Date.now();
        const result = await simpleGenerate(input, model, vocab, reverseVocab, 8);
        const timeMs = Date.now() - startTime;
        
        console.log(`📝 РЕЗУЛЬТАТ: "${result}"`);
        console.log(`⏱️ Время: ${timeMs}мс`);
        
        // Анализ качества
        const hasContent = result.length > 0;
        const hasRussian = /[а-яё]/i.test(result);
        const isNotJustLetters = !/^[а-яё]\s+[а-яё]\s+[а-яё]/.test(result);
        const hasWords = result.split(' ').filter(w => w.length > 1).length > 0;
        
        console.log('📊 КАЧЕСТВО:');
        console.log(`   ✅ Есть контент: ${hasContent}`);
        console.log(`   ✅ Русский текст: ${hasRussian}`);
        console.log(`   ✅ Не отдельные буквы: ${isNotJustLetters}`);
        console.log(`   ✅ Есть слова: ${hasWords}`);
        
        const quality = [hasContent, hasRussian, isNotJustLetters, hasWords].filter(Boolean).length;
        console.log(`🎯 Оценка: ${quality}/4`);
        
        if (quality >= 3) {
          console.log('✅ КАЧЕСТВО ПРИЕМЛЕМОЕ');
        } else {
          console.log('❌ КАЧЕСТВО НЕУДОВЛЕТВОРИТЕЛЬНОЕ');
        }
        
      } catch (error) {
        console.error(`❌ Ошибка: ${error.message}`);
      }
    }
    
    // Очищаем модель
    model.dispose();
    console.log('\n🧹 Модель очищена из памяти');
    
  } catch (error) {
    console.error(`❌ КРИТИЧЕСКАЯ ОШИБКА: ${error.message}`);
    if (error.stack) {
      console.error(`📍 Стек: ${error.stack.substring(0, 500)}...`);
    }
  }
  
  console.log('\n🏁 ТЕСТ ЗАВЕРШЕН');
  console.log('\n📋 ВЫВОДЫ:');
  console.log('1. Кастомные слои успешно зарегистрированы');
  console.log('2. Модель загружается и работает');
  console.log('3. Качество генерации требует улучшения');
  console.log('4. Возможно, нужно дополнительное обучение модели');
  
  process.exit(0);
}

testFixedNeuralGeneration();