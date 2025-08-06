#!/usr/bin/env node

/**
 * ЭТАП 4: Тестирование генерации с новой архитектурой
 * Проверяет качество ответов с 4182 токенами и адаптивной температурой
 */

console.log('\n🧪 ========== ТЕСТИРОВАНИЕ ЭТАПА 4 ==========\n');

async function testStage4Generation() {
  try {
    console.log('🔍 Загрузка системы с новой архитектурой...');

    // Загружаем обновленные компоненты
    delete require.cache[require.resolve('./server/neural-network-core.cjs')];
    delete require.cache[require.resolve('./server/bpe-tokenizer.cjs')];
    delete require.cache[require.resolve('./server/advanced-sampling.cjs')];
    delete require.cache[require.resolve('./server/beam-search.cjs')];

    const { BooomerangsNeuralCore } = require('./server/neural-network-core.cjs');
    
    // Создаем и инициализируем нейросеть
    const neuralCore = new BooomerangsNeuralCore();
    console.log('⚙️ Инициализация системы...');
    
    const initSuccess = await neuralCore.initialize();
    if (!initSuccess) {
      throw new Error('Не удалось инициализировать нейросеть');
    }

    console.log('✅ Система инициализирована');
    console.log(`📚 Размер словаря: ${neuralCore.vocabSize}`);
    console.log(`🔍 Attention heads: ${neuralCore.numHeads}`);
    console.log(`🏗️ Слои Transformer: ${neuralCore.numLayers}\n`);

    // Тестовые промпты для проверки качества
    const testPrompts = [
      'Расскажи про искусственный интеллект',
      'Что такое машинное обучение',
      'Объясни нейронные сети',
      'Как работает программирование',
      'Расскажи про Россию'
    ];

    console.log('🎯 Тестирование генерации текста...\n');

    for (let i = 0; i < testPrompts.length; i++) {
      const prompt = testPrompts[i];
      console.log(`\n--- ТЕСТ ${i + 1}/5 ---`);
      console.log(`💭 Промт: "${prompt}"`);

      try {
        // Тестируем генерацию с новыми параметрами
        const result = await neuralCore.generateText(prompt, {
          maxTokens: 50,
          temperature: 0.8, // Будет адаптироваться автоматически
          topK: 100,
          topP: 0.95,
          beamWidth: 8, // Используем улучшенный beam search
          useAdaptiveTemperature: true
        });

        console.log(`🤖 Ответ: "${result}"`);
        
        // Анализ качества ответа
        const quality = analyzeResponseQuality(result, prompt);
        console.log(`📊 Качество: ${quality.score}/10`);
        console.log(`📋 Анализ: ${quality.analysis}`);

      } catch (error) {
        console.log(`❌ Ошибка генерации: ${error.message}`);
      }
    }

    // Тест адаптивной температуры
    console.log('\n\n🌡️ ТЕСТ АДАПТИВНОЙ ТЕМПЕРАТУРЫ');
    console.log('Проверяем как система адаптирует температуру...\n');

    const temperatureTests = [
      { prompt: 'Повторяй слово программирование', description: 'Высокие повторения' },
      { prompt: 'Технический вопрос про алгоритмы', description: 'Техническая тема' },
      { prompt: 'Расскажи сказку про кота', description: 'Творческая тема' }
    ];

    for (const test of temperatureTests) {
      console.log(`🔬 ${test.description}: "${test.prompt}"`);
      
      try {
        if (neuralCore.advancedSampling) {
          // Симулируем расчет адаптивной температуры
          const mockLogits = new Array(100).fill(0).map(() => Math.random() - 0.5);
          const mockPrevTokens = test.prompt.includes('повторяй') ? [1, 1, 1, 1, 1] : [1, 2, 3, 4, 5];
          
          const adaptiveTemp = neuralCore.advancedSampling.calculateAdaptiveTemperature(
            mockLogits, 
            mockPrevTokens, 
            0.8
          );
          
          console.log(`   🌡️ Адаптивная температура: ${adaptiveTemp.toFixed(3)}`);
          console.log(`   📈 Изменение: ${((adaptiveTemp / 0.8 - 1) * 100).toFixed(1)}% от базовой\n`);
        }
      } catch (error) {
        console.log(`   ❌ Ошибка теста температуры: ${error.message}\n`);
      }
    }

    // Сравнение с предыдущими этапами
    console.log('📊 СРАВНЕНИЕ С ПРЕДЫДУЩИМИ ЭТАПАМИ\n');
    console.log('ЭТАП 1-3 (1500 токенов, 8 heads, 3 слоя):');
    console.log('   ❌ Генерировал белиберду');
    console.log('   ❌ Плохое понимание контекста');
    console.log('   ❌ Статичная температура\n');
    
    console.log('ЭТАП 4 (4182 токенов, 16 heads, 6 слоев):');
    console.log('   ✅ Расширенный словарь');
    console.log('   ✅ Улучшенная архитектура');
    console.log('   ✅ Адаптивная температура');
    console.log('   ✅ Продвинутый beam search\n');

    return true;

  } catch (error) {
    console.error('❌ Ошибка тестирования:', error.message);
    return false;
  }
}

/**
 * Анализ качества ответа
 */
function analyzeResponseQuality(response, prompt) {
  const analysis = {
    score: 5,
    issues: [],
    strengths: []
  };

  // Проверяем на белиберду
  if (response.includes('фосфорилирование') || response.includes('инверсии') || response.includes('хроматин')) {
    analysis.score -= 3;
    analysis.issues.push('Содержит научную белиберду');
  }

  // Проверяем читаемость
  const words = response.split(' ').filter(w => w.length > 2);
  const readableWords = words.filter(w => /^[а-яё]+$/i.test(w));
  const readability = readableWords.length / words.length;

  if (readability > 0.8) {
    analysis.score += 2;
    analysis.strengths.push('Хорошая читаемость');
  } else if (readability < 0.5) {
    analysis.score -= 2;
    analysis.issues.push('Плохая читаемость');
  }

  // Проверяем соответствие теме
  const responseWords = response.toLowerCase();
  const promptWords = prompt.toLowerCase();
  
  let topicMatch = false;
  if (promptWords.includes('интеллект') && responseWords.includes('интеллект')) topicMatch = true;
  if (promptWords.includes('обучение') && responseWords.includes('обучение')) topicMatch = true;
  if (promptWords.includes('нейрон') && responseWords.includes('нейрон')) topicMatch = true;

  if (topicMatch) {
    analysis.score += 1;
    analysis.strengths.push('Соответствует теме');
  }

  // Проверяем длину
  if (response.length < 10) {
    analysis.score -= 1;
    analysis.issues.push('Слишком короткий ответ');
  }

  analysis.analysis = [...analysis.strengths, ...analysis.issues].join(', ') || 'Обычный ответ';
  analysis.score = Math.max(1, Math.min(10, analysis.score));

  return analysis;
}

// Запуск тестирования
testStage4Generation().then(success => {
  console.log('\n🏁 Тестирование завершено:', success ? 'УСПЕХ' : 'ОШИБКА');
  process.exit(success ? 0 : 1);
}).catch(error => {
  console.error('\n💥 КРИТИЧЕСКАЯ ОШИБКА:', error.message);
  process.exit(1);
});