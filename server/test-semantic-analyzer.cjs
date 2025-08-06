/**
 * ТЕСТ СЕМАНТИЧЕСКОГО АНАЛИЗАТОРА
 * Проверка работы SemanticTokenAnalyzer с реальными токенами
 */

const { BPETokenizer } = require('./bpe-tokenizer.cjs');
const { SemanticTokenAnalyzer } = require('./semantic-token-analyzer.cjs');

async function testSemanticAnalyzer() {
  console.log('🧪 [TEST] Запуск тестирования SemanticTokenAnalyzer...');
  
  // Инициализируем BPE токенизатор
  const bpeTokenizer = new (require('./bpe-tokenizer.cjs').BPETokenizer || BPETokenizer)();
  
  try {
    await bpeTokenizer.initialize();
    console.log('✅ [TEST] BPE токенизатор инициализирован');
  } catch (error) {
    console.error('❌ [TEST] Ошибка инициализации BPE:', error.message);
    return;
  }
  
  // Создаем семантический анализатор
  const analyzer = new SemanticTokenAnalyzer(bpeTokenizer);
  console.log('✅ [TEST] SemanticTokenAnalyzer создан');
  
  // Тестовые данные
  const testCases = [
    {
      input: "Как правильно рисовать",
      tokens: [62, 64, 45] // Примерные токены
    },
    {
      input: "Биология изучает китов",
      tokens: [44, 46, 53] // биология, изучает, китов
    }
  ];
  
  for (const testCase of testCases) {
    console.log(`\n🔍 [TEST] Тестируем: "${testCase.input}"`);
    
    // Получаем реальные токены
    const realTokens = bpeTokenizer.tokenize(testCase.input);
    console.log('📝 [TEST] Реальные токены:', realTokens);
    
    // Анализируем токены
    const context = { userInput: testCase.input };
    const analysis = analyzer.analyzeTokens(realTokens, context);
    
    console.log('📊 [TEST] Результат анализа:');
    console.log('  - Блоков:', analysis.semanticBlocks.length);
    console.log('  - Стратегия:', analysis.reconstructionStrategy.type);
    console.log('  - Семантические блоки:');
    
    analysis.semanticBlocks.forEach((block, i) => {
      console.log(`    ${i}: ${block.type} (${block.words.length} слов, уверенность: ${block.confidence.toFixed(2)})`);
      block.words.forEach(word => {
        console.log(`      - "${word.cleanText}" (${word.grammarRole})`);
      });
    });
    
    console.log('  - Контекстуальный анализ:');
    console.log(`    - Топическая релевантность: ${analysis.contextualConnections.topicalRelevance.toFixed(2)}`);
    console.log(`    - Логический поток: ${analysis.contextualConnections.logicalFlow.coherent ? 'связный' : 'нарушен'} (${analysis.contextualConnections.logicalFlow.score.toFixed(2)})`);
    console.log(`    - Семантическая связность: ${analysis.contextualConnections.semanticCoherence.toFixed(2)}`);
    console.log(`    - Контекстуальное соответствие: ${analysis.contextualConnections.contextualFit.fits ? 'подходит' : 'не подходит'} (${analysis.contextualConnections.contextualFit.score.toFixed(2)})`);
  }
  
  console.log('\n✅ [TEST] Тестирование завершено');
}

// Запускаем тест если файл вызван напрямую
if (require.main === module) {
  testSemanticAnalyzer().catch(console.error);
}

module.exports = { testSemanticAnalyzer };