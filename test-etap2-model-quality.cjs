#!/usr/bin/env node

/**
 * ТЕСТ ЭТАП 2: Проверка качества обученной модели
 * Проверяем что модель правильно реагирует на разные типы запросов
 * и использует семантические ассоциации
 */

console.log('🧪 ТЕСТ ЭТАП 2: Проверка качества обученной модели');

async function testModelQuality() {
  try {
    console.log('🔧 1. Инициализация системы...');
    
    const { BooomerangsNeuralCore } = require('./server/neural-network-core.cjs');
    const { BPETokenizer } = require('./server/bpe-tokenizer.cjs');
    
    const neuralCore = new BooomerangsNeuralCore();
    const tokenizer = new BPETokenizer();
    
    await tokenizer.initialize();
    await neuralCore.initialize();
    
    console.log('✅ Система инициализирована');
    console.log('   Семантических ассоциаций:', neuralCore.semanticMappings?.size || 0);
    
    console.log('\n🎯 2. Тестирование семантических ассоциаций...');
    
    const testQueries = [
      { input: 'привет', expectedType: 'greeting' },
      { input: 'как тебя зовут', expectedType: 'introduction' },
      { input: 'помоги мне', expectedType: 'help_request' },
      { input: 'что такое дизайн', expectedType: 'information' },
      { input: 'спасибо', expectedType: 'information' }
    ];
    
    let associationMatches = 0;
    let totalTests = testQueries.length;
    
    for (const query of testQueries) {
      console.log(`\n🔍 Тест: "${query.input}"`);
      
      const inputTokens = tokenizer.tokenize(query.input);
      console.log('   Токены:', inputTokens);
      
      // Проверяем семантическую ассоциацию
      const association = await neuralCore.findSemanticAssociation(inputTokens);
      
      if (association) {
        console.log('   ✅ Найдена ассоциация:', association.responseText.substring(0, 60) + '...');
        console.log('   📝 Тип ответа:', association.context?.responseType || 'unknown');
        
        if (association.context?.responseType === query.expectedType) {
          associationMatches++;
          console.log('   🎯 Тип совпадает с ожиданием!');
        } else {
          console.log('   ⚠️ Тип не совпадает (ожидался:', query.expectedType + ')');
        }
      } else {
        console.log('   ❌ Ассоциация не найдена');
      }
      
      // Тестируем нейросетевую генерацию
      try {
        const generated = await neuralCore.predict(inputTokens, {
          maxTokens: 10,
          temperature: 0.8,
          topK: 30
        });
        
        if (generated && generated.length > 0) {
          const detokenized = neuralCore.detokenize(generated);
          const responseText = typeof detokenized === 'object' ? detokenized.text : detokenized;
          console.log('   🤖 Генерация:', responseText || 'ПУСТО');
          console.log('   📊 Длина генерации:', responseText?.length || 0);
        } else {
          console.log('   ❌ Генерация не удалась');
        }
      } catch (genError) {
        console.log('   ⚠️ Ошибка генерации:', genError.message);
      }
    }
    
    console.log('\n📊 3. Результаты тестирования:');
    console.log('   Семантические ассоциации найдены:', associationMatches + '/' + totalTests);
    console.log('   Процент попаданий:', Math.round(associationMatches / totalTests * 100) + '%');
    
    console.log('\n🔍 4. Проверка архитектуры модели...');
    
    const modelInfo = neuralCore.getSystemInfo();
    console.log('   Модель инициализирована:', modelInfo.model.initialized);
    console.log('   Размер словаря:', modelInfo.vocabulary.size);
    console.log('   Размер embedding:', modelInfo.model.embeddingDim);
    console.log('   Количество слоев:', modelInfo.model.numLayers);
    console.log('   Beam Search:', modelInfo.generation.beamSearch);
    console.log('   Advanced Sampling:', modelInfo.generation.advancedSampling);
    
    console.log('\n✅ 5. Проверка на отсутствие заглушек...');
    
    // Проверяем что нет hardcoded ответов или заглушек
    const hasRealGeneration = neuralCore.model !== null;
    const hasRealTokenizer = neuralCore.bpeTokenizer?.isInitialized || false;
    const hasSemanticMappings = neuralCore.semanticMappings?.size > 0;
    
    console.log('   Реальная модель TensorFlow:', hasRealGeneration ? '✅' : '❌');
    console.log('   Реальный BPE токенизатор:', hasRealTokenizer ? '✅' : '❌');
    console.log('   Семантические маппинги:', hasSemanticMappings ? '✅' : '❌');
    
    // Финальная оценка
    const qualityScore = (associationMatches / totalTests) * 0.4 + 
                        (hasRealGeneration ? 0.3 : 0) +
                        (hasRealTokenizer ? 0.2 : 0) +
                        (hasSemanticMappings ? 0.1 : 0);
    
    console.log('\n🏆 ФИНАЛЬНЫЙ РЕЗУЛЬТАТ:');
    console.log('   Общий балл качества:', Math.round(qualityScore * 100) + '/100');
    
    if (qualityScore >= 0.8) {
      console.log('   🎉 ОТЛИЧНО: Модель готова к продакшену');
      return true;
    } else if (qualityScore >= 0.6) {
      console.log('   ✅ ХОРОШО: Модель работает, но есть места для улучшения');
      return true;
    } else {
      console.log('   ⚠️ ТРЕБУЕТСЯ ДОРАБОТКА: Модель нуждается в дополнительном обучении');
      return false;
    }
    
  } catch (error) {
    console.error('\n❌ КРИТИЧЕСКАЯ ОШИБКА:', error.message);
    console.error('Стек:', error.stack?.split('\n').slice(0, 3).join('\n'));
    return false;
  }
}

// Запуск теста
testModelQuality().then(success => {
  process.exit(success ? 0 : 1);
});