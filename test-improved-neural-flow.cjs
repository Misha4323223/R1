/**
 * 🔧 ТЕСТ УЛУЧШЕННОГО НЕЙРОСЕТЕВОГО ПОТОКА
 * Исправляем проблемы с качеством генерации
 */

const { performance } = require('perf_hooks');

async function testImprovedNeuralFlow() {
  console.log('🔧 ТЕСТ УЛУЧШЕННОГО НЕЙРОСЕТЕВОГО ПОТОКА');
  console.log('=' .repeat(80));
  console.log('🎯 ЦЕЛЬ: Исправить качество генерации и получить связный текст');
  console.log('🔧 ИСПРАВЛЕНИЯ: Улучшенные параметры + правильная детокенизация');
  console.log('=' .repeat(80));

  // Инициализация компонентов
  let neuralCore, bpeTokenizer;
  
  try {
    console.log('\n📦 ИНИЦИАЛИЗАЦИЯ...');
    
    // Загрузка Neural Core
    const BooomerangsNeuralCore = require('./server/neural-network-core.cjs');
    neuralCore = new BooomerangsNeuralCore();
    await neuralCore.initialize();
    
    // Загрузка BPE токенизатора
    const bpeModule = require('./server/bpe-tokenizer.cjs');
    bpeTokenizer = new bpeModule.BPETokenizer();
    await bpeTokenizer.initialize();
    
    console.log('✅ Компоненты готовы');
    
  } catch (error) {
    console.error(`❌ Ошибка инициализации: ${error.message}`);
    process.exit(1);
  }

  // Тестовые случаи
  const testCases = [
    { text: "привет", expected: "приветствие" },
    { text: "как дела", expected: "вопрос о делах" }
  ];

  for (const testCase of testCases) {
    console.log(`\n🧪 ТЕСТ: "${testCase.text}"`);
    console.log('='.repeat(60));
    
    try {
      // === ЭТАП 1: ТОКЕНИЗАЦИЯ ===
      console.log('\n📥 ЭТАП 1: ТОКЕНИЗАЦИЯ');
      const inputTokens = bpeTokenizer.tokenize(testCase.text);
      console.log(`🔤 Токены: [${inputTokens.join(', ')}]`);
      
      // === ЭТАП 2: УЛУЧШЕННАЯ ГЕНЕРАЦИЯ ===
      console.log('\n🧠 ЭТАП 2: УЛУЧШЕННАЯ ГЕНЕРАЦИЯ');
      
      // ИСПРАВЛЕННЫЕ параметры для связной генерации
      const improvedOptions = {
        maxTokens: 10,          // Меньше токенов для фокуса
        temperature: 0.7,       // Выше для креативности 
        topK: 50,              // Больше вариантов
        topP: 0.95,            // Менее агрессивная фильтрация
        repetitionPenalty: 1.2, // Умеренный штраф
        generationType: 'conversational',
        requestType: 'simple_greeting',
        minTargetTokens: 3
      };
      
      console.log('⚙️ УЛУЧШЕННЫЕ параметры:');
      console.log(`   🌡️ Temperature: ${improvedOptions.temperature} (было 0.56)`);
      console.log(`   🔝 TopK: ${improvedOptions.topK} (было 25)`);
      console.log(`   💫 TopP: ${improvedOptions.topP} (было 0.78)`);
      console.log(`   📊 MaxTokens: ${improvedOptions.maxTokens} (было 8)`);
      
      const startGeneration = performance.now();
      const generatedTokens = await neuralCore.generateTokensOnly(inputTokens, improvedOptions);
      const generationTime = performance.now() - startGeneration;
      
      console.log(`⏱️ Время генерации: ${Math.round(generationTime)}мс`);
      console.log(`🔢 Токены: [${generatedTokens.join(', ')}]`);
      
      // === ЭТАП 3: УЛУЧШЕННАЯ ДЕТОКЕНИЗАЦИЯ ===
      console.log('\n📤 ЭТАП 3: УЛУЧШЕННАЯ ДЕТОКЕНИЗАЦИЯ');
      
      // Простая детокенизация без лишнего биасинга
      let simpleResult = '';
      const validTokens = generatedTokens.filter(token => 
        token >= 0 && token < bpeTokenizer.vocabulary.size
      );
      
      console.log(`🔧 Валидные токены: [${validTokens.join(', ')}]`);
      
      for (let token of validTokens) {
        let word = bpeTokenizer.reverseVocabulary.get(token);
        if (word) {
          // Убираем BPE маркеры
          word = word.replace('</w>', ' ').replace('<w>', '');
          simpleResult += word;
        }
      }
      
      // Очистка результата
      simpleResult = simpleResult
        .replace(/\s+/g, ' ')           // Убираем лишние пробелы
        .replace(/[^\wа-яё\s]/gi, '')   // Убираем спецсимволы
        .trim();
      
      console.log(`📝 Простая детокенизация: "${simpleResult}"`);
      
      // === ЭТАП 4: АНАЛИЗ КАЧЕСТВА ===
      console.log('\n📊 ЭТАП 4: АНАЛИЗ КАЧЕСТВА');
      
      const isValid = simpleResult.length > 0;
      const hasRussian = /[а-яё]/i.test(simpleResult);
      const isCoherent = simpleResult.split(' ').filter(w => w.length > 0).length >= 2;
      const noGibberish = !/^[а-яё]\s[а-яё]\s[а-яё]/.test(simpleResult);
      
      console.log(`✅ Валидный: ${isValid}`);
      console.log(`✅ Русский: ${hasRussian}`);
      console.log(`✅ Связный: ${isCoherent}`);
      console.log(`✅ Не бред: ${noGibberish}`);
      
      const qualityScore = [isValid, hasRussian, isCoherent, noGibberish]
        .filter(Boolean).length;
      
      console.log(`🎯 Качество: ${qualityScore}/4`);
      
      if (qualityScore >= 3) {
        console.log('✅ ХОРОШЕЕ КАЧЕСТВО!');
      } else {
        console.log('❌ ПЛОХОЕ КАЧЕСТВО');
      }
      
      // === ЭТАП 5: АЛЬТЕРНАТИВНАЯ СТРАТЕГИЯ ===
      if (qualityScore < 3) {
        console.log('\n🔄 ЭТАП 5: АЛЬТЕРНАТИВНАЯ СТРАТЕГИЯ');
        
        // Пробуем другие параметры
        const alternativeOptions = {
          maxTokens: 5,
          temperature: 0.5,
          topK: 20,
          topP: 0.8,
          generationType: 'simple_response'
        };
        
        console.log('🔄 Пробуем альтернативные параметры...');
        const altTokens = await neuralCore.generateTokensOnly(inputTokens, alternativeOptions);
        
        let altResult = '';
        for (let token of altTokens.slice(0, 3)) { // Берем только первые 3 токена
          let word = bpeTokenizer.reverseVocabulary.get(token);
          if (word && !word.startsWith('<')) {
            word = word.replace('</w>', ' ');
            altResult += word;
          }
        }
        
        altResult = altResult.replace(/\s+/g, ' ').trim();
        console.log(`🔄 Альтернативный результат: "${altResult}"`);
        
        if (altResult.length > simpleResult.length && /[а-яё]/.test(altResult)) {
          console.log('✅ Альтернативный вариант лучше!');
          simpleResult = altResult;
        }
      }
      
      console.log(`\n🎯 ФИНАЛЬНЫЙ РЕЗУЛЬТАТ: "${simpleResult}"`);
      
    } catch (error) {
      console.error(`❌ Ошибка в тесте: ${error.message}`);
    }
    
    console.log('\n' + '⎯'.repeat(60));
  }

  console.log('\n🏁 ТЕСТ ЗАВЕРШЕН');
  console.log('🔧 ОСНОВНЫЕ ИСПРАВЛЕНИЯ:');
  console.log('   📈 Увеличена temperature для креативности');
  console.log('   📊 Увеличены topK/topP для больших вариантов');
  console.log('   🔧 Упрощена детокенизация');
  console.log('   🎯 Добавлена альтернативная стратегия');
  
  process.exit(0);
}

testImprovedNeuralFlow().catch(error => {
  console.error(`❌ КРИТИЧЕСКАЯ ОШИБКА: ${error.message}`);
  process.exit(1);
});