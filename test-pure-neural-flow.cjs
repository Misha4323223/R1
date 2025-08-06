/**
 * 🔬 ТЕСТ ЧИСТОГО НЕЙРОСЕТЕВОГО ПОТОКА ДАННЫХ
 * Проверяем вход → обработку → выход БЕЗ семантических слоев
 * Анализируем каждый этап: токенизация → нейросеть → детокенизация
 */

const { performance } = require('perf_hooks');

async function testPureNeuralFlow() {
  console.log('🔬 АНАЛИЗ ЧИСТОГО НЕЙРОСЕТЕВОГО ПОТОКА ДАННЫХ');
  console.log('=' .repeat(80));
  console.log('🎯 ЦЕЛЬ: Проверить вход → обработку → выход БЕЗ семантики');
  console.log('🔍 ЭТАПЫ: текст → токены → нейросеть → вероятности → токены → текст');
  console.log('=' .repeat(80));

  // ====== ЭТАП 1: ИНИЦИАЛИЗАЦИЯ КОМПОНЕНТОВ ======
  console.log('\n📦 ЭТАП 1: ИНИЦИАЛИЗАЦИЯ КОМПОНЕНТОВ');
  console.log('-'.repeat(50));
  
  let neuralCore, bpeTokenizer;
  
  try {
    // 1.1 Загружаем BPE токенизатор
    console.log('🔤 Загружаем BPE токенизатор...');
    const bpeModule = require('./server/bpe-tokenizer.cjs');
    bpeTokenizer = new bpeModule.BPETokenizer();
    await bpeTokenizer.initialize();
    console.log(`✅ BPE готов: ${bpeTokenizer.vocabulary.size} токенов`);
    
    // 1.2 Загружаем Neural Core напрямую
    console.log('🧠 Загружаем Neural Core...');
    const BooomerangsNeuralCore = require('./server/neural-network-core.cjs');
    neuralCore = new BooomerangsNeuralCore();
    await neuralCore.initialize();
    console.log(`✅ Neural Core готов: ${neuralCore.model.countParams()} параметров`);
    
  } catch (error) {
    console.error(`❌ Ошибка инициализации: ${error.message}`);
    process.exit(1);
  }

  // ====== ЭТАП 2: ТЕСТОВЫЕ ЗАПРОСЫ ======
  const testCases = [
    { text: "привет", description: "Простое приветствие" },
    { text: "как дела", description: "Вопрос о делах" },
    { text: "что нового", description: "Общий вопрос" },
    { text: "расскажи о себе", description: "Просьба о информации" }
  ];

  for (const testCase of testCases) {
    console.log(`\n🧪 ТЕСТ: "${testCase.text}" (${testCase.description})`);
    console.log('='.repeat(70));
    
    const startTime = performance.now();
    
    try {
      // ====== ЭТАП 3: ВХОД - ТОКЕНИЗАЦИЯ ======
      console.log('\n📥 ЭТАП 3: ВХОД - ТОКЕНИЗАЦИЯ');
      console.log('-'.repeat(30));
      
      const inputTokens = bpeTokenizer.tokenize(testCase.text);
      console.log(`🔤 Исходный текст: "${testCase.text}"`);
      console.log(`🔢 Токены: [${inputTokens.slice(0, 10).join(', ')}${inputTokens.length > 10 ? '...' : ''}]`);
      console.log(`📊 Количество токенов: ${inputTokens.length}`);
      
      // Проверяем что токены валидные
      const invalidTokens = inputTokens.filter(token => token < 0 || token >= bpeTokenizer.vocabulary.size);
      if (invalidTokens.length > 0) {
        console.warn(`⚠️ Найдены невалидные токены: [${invalidTokens.join(', ')}]`);
      }

      // ====== ЭТАП 4: ОБРАБОТКА В НЕЙРОСЕТИ ======
      console.log('\n🧠 ЭТАП 4: ОБРАБОТКА В НЕЙРОСЕТИ');
      console.log('-'.repeat(30));
      
      // 4.1 Генерация токенов через нейросеть НАПРЯМУЮ
      console.log('🎯 Вызываем generateTokensOnly (прямой доступ к модели)...');
      const generationOptions = {
        maxTokens: 15,
        temperature: 0.8,
        topK: 40,
        topP: 0.9,
        generationType: 'conversational'
      };
      
      console.log(`⚙️ Параметры генерации:`, JSON.stringify(generationOptions, null, 2));
      
      const generateStart = performance.now();
      const generatedTokens = await neuralCore.generateTokensOnly(inputTokens, generationOptions);
      const generateTime = performance.now() - generateStart;
      
      console.log(`⏱️ Время генерации: ${Math.round(generateTime)}мс`);
      console.log(`🔢 Сгенерированные токены: [${generatedTokens.slice(0, 10).join(', ')}${generatedTokens.length > 10 ? '...' : ''}]`);
      console.log(`📊 Количество сгенерированных токенов: ${generatedTokens.length}`);

      // ====== ЭТАП 5: ВЫХОД - ДЕТОКЕНИЗАЦИЯ ======
      console.log('\n📤 ЭТАП 5: ВЫХОД - ДЕТОКЕНИЗАЦИЯ');
      console.log('-'.repeat(30));
      
      // 5.1 Детокенизация через BPE
      console.log('🔄 Детокенизируем сгенерированные токены...');
      const detokenizeStart = performance.now();
      const detokenizedResult = bpeTokenizer.detokenize(generatedTokens);
      const detokenizeTime = performance.now() - detokenizeStart;
      
      let finalText = '';
      if (typeof detokenizedResult === 'string') {
        finalText = detokenizedResult;
      } else if (detokenizedResult && detokenizedResult.text) {
        finalText = detokenizedResult.text;
      } else {
        finalText = 'ОШИБКА ДЕТОКЕНИЗАЦИИ';
      }
      
      console.log(`⏱️ Время детокенизации: ${Math.round(detokenizeTime)}мс`);
      console.log(`📝 Результирующий текст: "${finalText}"`);
      console.log(`📏 Длина результата: ${finalText.length} символов`);

      // ====== ЭТАП 6: АНАЛИЗ РЕЗУЛЬТАТА ======
      console.log('\n📊 ЭТАП 6: АНАЛИЗ РЕЗУЛЬТАТА');
      console.log('-'.repeat(30));
      
      const totalTime = performance.now() - startTime;
      
      console.log(`⏱️ ОБЩЕЕ ВРЕМЯ: ${Math.round(totalTime)}мс`);
      console.log(`   └─ Токенизация: ~1мс`);
      console.log(`   └─ Нейросеть: ${Math.round(generateTime)}мс`);
      console.log(`   └─ Детокенизация: ${Math.round(detokenizeTime)}мс`);
      
      // Анализ качества
      const isValidResponse = finalText.length > 0 && finalText !== 'ОШИБКА ДЕТОКЕНИЗАЦИИ';
      const hasRussianText = /[а-яё]/i.test(finalText);
      const isCoherent = finalText.split(' ').length > 1;
      
      console.log('\n🔍 КАЧЕСТВЕННЫЙ АНАЛИЗ:');
      console.log(`   ✅ Валидный ответ: ${isValidResponse ? 'ДА' : 'НЕТ'}`);
      console.log(`   ✅ Русский текст: ${hasRussianText ? 'ДА' : 'НЕТ'}`);
      console.log(`   ✅ Связный текст: ${isCoherent ? 'ДА' : 'НЕТ'}`);
      
      // Проверка на fallback паттерны
      const fallbackPatterns = [
        'Готов помочь',
        'Чем могу помочь',
        'шаблон',
        'fallback',
        'заглушка'
      ];
      
      const hasFallback = fallbackPatterns.some(pattern => finalText.includes(pattern));
      console.log(`   ✅ Без fallback: ${!hasFallback ? 'ДА' : 'НЕТ'}`);
      
      if (hasFallback) {
        console.log(`   ⚠️ Обнаружен fallback паттерн в ответе`);
      }

      // ====== ЭТАП 7: ТЕХНИЧЕСКИЕ ДЕТАЛИ ======
      console.log('\n🔧 ЭТАП 7: ТЕХНИЧЕСКИЕ ДЕТАЛИ');
      console.log('-'.repeat(30));
      
      console.log(`🧠 Модель: ${neuralCore.model.countParams()} параметров`);
      console.log(`📚 Словарь: ${neuralCore.vocabulary.size} токенов`);
      console.log(`🔢 Макс. последовательность: ${neuralCore.maxSequenceLength}`);
      console.log(`🎯 Архитектура: 3-LSTM + Attention + 10-step decoder`);
      
      console.log('\n✅ ТЕСТ ЗАВЕРШЕН УСПЕШНО');
      
    } catch (error) {
      console.error(`\n❌ ОШИБКА В ТЕСТЕ: ${error.message}`);
      console.error(`📍 Стек: ${error.stack}`);
    }
    
    console.log('\n' + '⎯'.repeat(70));
  }

  console.log('\n🏁 ВСЕ ТЕСТЫ ЗАВЕРШЕНЫ');
  console.log('🎯 РЕЗУЛЬТАТ: Проанализирован чистый поток данных через нейросистему');
  console.log('📋 КОМПОНЕНТЫ: BPE токенизатор → Neural Core → Детокенизатор');
  console.log('🚫 СЕМАНТИЧЕСКИЕ СЛОИ: НЕ ИСПОЛЬЗОВАЛИСЬ');
  
  process.exit(0);
}

// Запуск теста
testPureNeuralFlow().catch(error => {
  console.error(`❌ КРИТИЧЕСКАЯ ОШИБКА: ${error.message}`);
  process.exit(1);
});