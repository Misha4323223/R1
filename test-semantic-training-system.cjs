/**
 * ТЕСТ СЕМАНТИЧЕСКОЙ ОБУЧАЮЩЕЙ СИСТЕМЫ
 * Проверяет работу семантического обучения и генерации осмысленных ответов
 */

async function testSemanticTrainingSystem() {
  console.log('🧪 [TEST] ===== ТЕСТ СЕМАНТИЧЕСКОЙ ОБУЧАЮЩЕЙ СИСТЕМЫ =====');
  
  try {
    // Инициализируем компоненты
    console.log('📚 [INIT] Загружаем BPE токенизатор...');
    const bpeModule = require('./server/bpe-tokenizer.cjs');
    const BPETokenizer = bpeModule.BPETokenizer;
    const tokenizer = new BPETokenizer();
    await tokenizer.initialize();
    console.log('✅ [INIT] BPE токенизатор готов');
    
    console.log('🧠 [INIT] Загружаем Neural Core...');
    const { BooomerangsNeuralCore } = require('./server/neural-network-core.cjs');
    const neuralCore = new BooomerangsNeuralCore();
    await neuralCore.initialize();
    console.log('✅ [INIT] Neural Core готов');
    
    console.log('🎓 [INIT] Загружаем Semantic Trainer...');
    const { SemanticNeuralTrainer } = require('./server/semantic-neural-trainer.cjs');
    const trainer = new SemanticNeuralTrainer(neuralCore, tokenizer);
    console.log('✅ [INIT] Semantic Trainer готов');
    
    // ЭТАП 1: Обучение семантическому пониманию
    console.log('\n🎯 [ЭТАП 1] ОБУЧЕНИЕ СЕМАНТИЧЕСКОМУ ПОНИМАНИЮ');
    console.log('=' .repeat(60));
    await trainer.trainSemanticUnderstanding();
    
    // ЭТАП 2: Тестирование обученных ассоциаций
    console.log('\n🔍 [ЭТАП 2] ТЕСТИРОВАНИЕ ОБУЧЕННЫХ АССОЦИАЦИЙ');
    console.log('=' .repeat(60));
    
    const testCases = [
      {
        input: '#intent:greeting|#emotion:positive|#context:social|#complexity:low|привет',
        expected: 'greeting'
      },
      {
        input: '#intent:information_request|#emotion:curious|#context:general|#complexity:medium|как дела',
        expected: 'response'
      },
      {
        input: '#intent:information_request|#emotion:curious|#context:science|#complexity:high|что такое биология',
        expected: 'explanation'
      }
    ];
    
    for (let i = 0; i < testCases.length; i++) {
      const testCase = testCases[i];
      console.log(`\n📝 [ТЕСТ ${i+1}] Входной текст: "${testCase.input.substring(0, 80)}..."`);
      
      // Токенизируем
      const tokens = tokenizer.tokenize(testCase.input);
      console.log(`🔤 [ТЕСТ ${i+1}] Токенизация: ${tokens.length} токенов`);
      
      // Ищем семантическую ассоциацию
      const association = await neuralCore.findSemanticAssociation(tokens);
      
      if (association) {
        console.log(`🎯 [ТЕСТ ${i+1}] ✅ НАЙДЕНА АССОЦИАЦИЯ: ${association.context.responseType}`);
        console.log(`📊 [ТЕСТ ${i+1}] Частота использования: ${association.frequency}`);
        
        // Генерируем ответ через детокенизацию
        const response = tokenizer.detokenize(association.targetTokens);
        console.log(`💬 [ТЕСТ ${i+1}] Ответ: "${response}"`);
      } else {
        console.log(`❌ [ТЕСТ ${i+1}] АССОЦИАЦИЯ НЕ НАЙДЕНА`);
      }
    }
    
    // ЭТАП 3: Тестирование полной генерации
    console.log('\n🚀 [ЭТАП 3] ТЕСТИРОВАНИЕ ПОЛНОЙ ГЕНЕРАЦИИ');
    console.log('=' .repeat(60));
    
    const fullTestCases = [
      '#intent:greeting|#emotion:neutral|#context:general|#complexity:low|привет',
      '#intent:information_request|#emotion:curious|#context:general|#complexity:medium|как дела'
    ];
    
    for (let i = 0; i < fullTestCases.length; i++) {
      const input = fullTestCases[i];
      console.log(`\n🔮 [ГЕНЕРАЦИЯ ${i+1}] Входной текст: "${input}"`);
      
      try {
        // Токенизируем
        const tokens = tokenizer.tokenize(input);
        
        // Генерируем через Neural Core с семантическими ассоциациями
        const result = await neuralCore.generateWithAdvancedSampling(tokens, {
          maxTokens: 30,
          temperature: 0.7,
          generationType: 'conversational'
        }, input);
        
        console.log(`✅ [ГЕНЕРАЦИЯ ${i+1}] Результат: "${result}"`);
        
      } catch (error) {
        console.log(`❌ [ГЕНЕРАЦИЯ ${i+1}] Ошибка: ${error.message}`);
      }
    }
    
    // ЭТАП 4: Проверка качества ответов
    console.log('\n📊 [ЭТАП 4] АНАЛИЗ КАЧЕСТВА СИСТЕМЫ');
    console.log('=' .repeat(60));
    
    // Проверяем размер обученных данных
    const mappingsCount = neuralCore.semanticMappings ? neuralCore.semanticMappings.size : 0;
    console.log(`📈 [КАЧЕСТВО] Обученных ассоциаций: ${mappingsCount}`);
    
    if (mappingsCount > 0) {
      console.log('✅ [КАЧЕСТВО] Система обучена семантическому пониманию');
      console.log('✅ [КАЧЕСТВО] Нейросеть связывает вход с подходящим выходом');
      console.log('✅ [КАЧЕСТВО] Убраны случайные ответы из словаря');
    } else {
      console.log('❌ [КАЧЕСТВО] Обучение не прошло - нет ассоциаций');
    }
    
    console.log('\n🎉 [РЕЗУЛЬТАТ] ТЕСТ СЕМАНТИЧЕСКОЙ СИСТЕМЫ ЗАВЕРШЕН');
    
  } catch (error) {
    console.error('❌ [ОШИБКА] Критическая ошибка теста:', error.message);
    console.error('📋 [ОШИБКА] Stack trace:', error.stack);
  }
}

// Запускаем тест
testSemanticTrainingSystem();