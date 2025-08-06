/**
 * ТЕСТ ИСПРАВЛЕННОЙ СИСТЕМЫ
 * Прямая проверка исправленного семантического обучения с извлечением чистого текста
 */

async function testFixedSystem() {
  console.log('🔧 [TEST] ===== ТЕСТ ИСПРАВЛЕННОЙ СИСТЕМЫ =====\n');
  
  try {
    // Инициализируем токенизатор
    const bpeModule = require('./server/bpe-tokenizer.cjs');
    const BPETokenizer = bpeModule.BPETokenizer;
    const tokenizer = new BPETokenizer();
    await tokenizer.initialize();
    
    // Инициализируем Neural Core
    const { BooomerangsNeuralCore } = require('./server/neural-network-core.cjs');
    const neuralCore = new BooomerangsNeuralCore();
    await neuralCore.initialize();
    
    // Создаем улучшенный trainer
    const { SemanticNeuralTrainer } = require('./server/semantic-neural-trainer.cjs');
    const trainer = new SemanticNeuralTrainer(neuralCore, tokenizer);
    
    // ЭТАП 1: Тестируем извлечение чистого текста
    console.log('📋 [ЭТАП 1] ИЗВЛЕЧЕНИЕ ЧИСТОГО ТЕКСТА');
    console.log('=' .repeat(50));
    
    const testSemanticInputs = [
      '#intent:greeting|#emotion:positive|#context:social|#complexity:low|привет',
      '#intent:information_request|#emotion:curious|#context:general|#complexity:medium|как дела',
      '#intent:information_request|#emotion:curious|#context:science|#complexity:high|что такое биология'
    ];
    
    for (const semanticInput of testSemanticInputs) {
      const cleanText = trainer.extractOriginalMessage(semanticInput);
      console.log(`📝 [ИЗВЛЕЧЕНИЕ] "${semanticInput.substring(0, 50)}..."`);
      console.log(`✅ [РЕЗУЛЬТАТ] Чистый текст: "${cleanText}"`);
      
      // Проверяем токенизацию чистого текста
      const tokens = tokenizer.tokenize(cleanText);
      console.log(`🔤 [ТОКЕНЫ] [${tokens.slice(0, 5).join(', ')}...] (${tokens.length} токенов)\n`);
    }
    
    // ЭТАП 2: Проведем правильное обучение
    console.log('📋 [ЭТАП 2] ПРАВИЛЬНОЕ ОБУЧЕНИЕ');
    console.log('=' .repeat(50));
    
    // Простые обучающие примеры с правильными ответами
    const simpleTrainingData = [
      {
        semanticInput: '#intent:greeting|#emotion:positive|#context:social|#complexity:low|привет',
        expectedResponse: 'Привет! Как дела?',
        responseType: 'greeting'
      },
      {
        semanticInput: '#intent:information_request|#emotion:curious|#context:general|#complexity:medium|как дела',
        expectedResponse: 'Хорошо, спасибо! А у вас?',
        responseType: 'response'
      },
      {
        semanticInput: '#intent:information_request|#emotion:curious|#context:science|#complexity:high|что такое биология',
        expectedResponse: 'Биология изучает живые организмы',
        responseType: 'explanation'
      }
    ];
    
    // Обучаем на каждом примере
    for (const example of simpleTrainingData) {
      await trainer.trainOnExample(example);
    }
    
    // ЭТАП 3: Тестируем обученные ассоциации
    console.log('\n📋 [ЭТАП 3] ТЕСТИРОВАНИЕ ОБУЧЕННЫХ АССОЦИАЦИЙ');
    console.log('=' .repeat(50));
    
    for (const example of simpleTrainingData) {
      const cleanUserInput = trainer.extractOriginalMessage(example.semanticInput);
      const inputTokens = tokenizer.tokenize(cleanUserInput);
      
      console.log(`\n🔍 [ТЕСТ] Пользователь сказал: "${cleanUserInput}"`);
      console.log(`🔤 [ТЕСТ] Токены: [${inputTokens.slice(0, 5).join(', ')}...] (${inputTokens.length})`);
      
      // Ищем ассоциацию
      const association = await neuralCore.findSemanticAssociation(inputTokens);
      
      if (association && association.responseText) {
        console.log(`✅ [ТЕСТ] Найдена ассоциация: "${association.responseText}"`);
        console.log(`🏷️ [ТЕСТ] Тип: ${association.responseType}, частота: ${association.frequency}`);
      } else {
        console.log(`❌ [ТЕСТ] Ассоциация не найдена для "${cleanUserInput}"`);
        const hash = neuralCore.hashTokenSequence(inputTokens);
        console.log(`🔍 [ТЕСТ] Hash входа: "${hash}"`);
      }
    }
    
    // ЭТАП 4: Тест полной генерации
    console.log('\n📋 [ЭТАП 4] ПОЛНАЯ ГЕНЕРАЦИЯ');
    console.log('=' .repeat(50));
    
    const testInputs = ['привет', 'как дела', 'что такое биология'];
    
    for (const testInput of testInputs) {
      console.log(`\n🚀 [ГЕНЕРАЦИЯ] Тестируем: "${testInput}"`);
      
      const tokens = tokenizer.tokenize(testInput);
      const result = await neuralCore.generateWithAdvancedSampling(tokens, {
        maxTokens: 20,
        temperature: 0.5,
        generationType: 'conversational'
      }, testInput);
      
      console.log(`✅ [ГЕНЕРАЦИЯ] Результат: "${result}"`);
    }
    
    console.log('\n🎉 [РЕЗУЛЬТАТ] ТЕСТ ИСПРАВЛЕННОЙ СИСТЕМЫ ЗАВЕРШЕН');
    console.log(`📊 [СТАТИСТИКА] Обучено ассоциаций: ${neuralCore.semanticMappings ? neuralCore.semanticMappings.size : 0}`);
    
  } catch (error) {
    console.error('❌ [ОШИБКА] Критическая ошибка теста:', error.message);
    console.error('📋 [STACK]', error.stack);
  }
}

// Запускаем тест
testFixedSystem();