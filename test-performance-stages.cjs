/**
 * 🚀 ТЕСТ ПРОИЗВОДИТЕЛЬНОСТИ 9-ЭТАПНОЙ ЦЕПОЧКИ
 * Измеряет время выполнения каждого этапа отдельно
 */

console.log('🎯 [PERF-TEST] Начинаем анализ производительности каждого этапа...\n');

class PerformanceAnalyzer {
  constructor() {
    this.timings = [];
  }

  async testStage(stageName, testFunction) {
    console.log(`🔍 [STAGE-${stageName}] Тестируем этап: ${stageName}...`);
    const startTime = Date.now();
    
    try {
      const result = await testFunction();
      const duration = Date.now() - startTime;
      
      this.timings.push({
        stage: stageName,
        duration: duration,
        status: 'SUCCESS',
        result: result ? 'OK' : 'EMPTY'
      });
      
      console.log(`✅ [STAGE-${stageName}] Завершен за ${duration}ms`);
      return result;
    } catch (error) {
      const duration = Date.now() - startTime;
      
      this.timings.push({
        stage: stageName,
        duration: duration,
        status: 'ERROR',
        error: error.message
      });
      
      console.log(`❌ [STAGE-${stageName}] Ошибка за ${duration}ms: ${error.message}`);
      return null;
    }
  }

  printReport() {
    console.log('\n📊 [PERFORMANCE-REPORT] ОТЧЕТ О ПРОИЗВОДИТЕЛЬНОСТИ:');
    console.log('=' .repeat(80));
    
    let totalTime = 0;
    this.timings.forEach((timing, index) => {
      const status = timing.status === 'SUCCESS' ? '✅' : '❌';
      console.log(`${index + 1}. ${status} ${timing.stage}: ${timing.duration}ms`);
      
      if (timing.error) {
        console.log(`   🔥 Ошибка: ${timing.error}`);
      }
      
      totalTime += timing.duration;
    });
    
    console.log('=' .repeat(80));
    console.log(`🕐 Общее время: ${totalTime}ms`);
    console.log(`📈 Среднее время на этап: ${Math.round(totalTime / this.timings.length)}ms`);
    
    // Найдем самые медленные этапы
    const sorted = [...this.timings].sort((a, b) => b.duration - a.duration);
    console.log('\n🐌 САМЫЕ МЕДЛЕННЫЕ ЭТАПЫ:');
    sorted.slice(0, 3).forEach((timing, index) => {
      console.log(`${index + 1}. ${timing.stage}: ${timing.duration}ms`);
    });
  }
}

async function runPerformanceTest() {
  const analyzer = new PerformanceAnalyzer();
  
  // ЭТАП 0: Адаптивный контроллер
  await analyzer.testStage('Adaptive-Controller', async () => {
    const { getAdaptiveController } = require('./server/adaptive-response-controller.cjs');
    const adaptiveController = getAdaptiveController();
    const analysis = adaptiveController.analyzeRequestType('Привет! Как дела?', {});
    const config = adaptiveController.createAdaptiveConfig(analysis, {});
    return config;
  });

  // ЭТАП 1: Semantic Analyzer
  await analyzer.testStage('Semantic-Analyzer', async () => {
    const { SemanticAnalyzer } = require('./server/semantic-memory/semantic-analyzer.cjs');
    const analyzer = new SemanticAnalyzer();
    return await analyzer.analyzeSemantics('Привет! Как дела?', {
      includeContext: true,
      includeEmotions: true,
      includeSuggestions: true
    });
  });

  // ЭТАП 2: Semantic Intuition
  await analyzer.testStage('Semantic-Intuition', async () => {
    const { SemanticIntuition } = require('./server/semantic-memory/semantic-intuition.cjs');
    const intuition = new SemanticIntuition();
    return await intuition.generateIntuition({ intent: 'greeting' }, {
      userContext: {},
      includeUnexpressed: true,
      includeFuture: true
    });
  });

  // ЭТАП 3: Meta Semantic Engine
  await analyzer.testStage('Meta-Semantic-Engine', async () => {
    const conversationEngine = require('./server/conversation-engine.cjs');
    // Получаем функцию через рефлексию
    const getMetaSemanticEngine = eval('(' + conversationEngine.toString().match(/function getMetaSemanticEngine\(\) \{[^}]+\}/)?.[0] + ')');
    if (!getMetaSemanticEngine) return null;
    
    const metaEngine = getMetaSemanticEngine();
    if (!metaEngine || !metaEngine.performFullMetaAnalysis) return null;
    
    return await metaEngine.performFullMetaAnalysis('Привет! Как дела?', {
      semanticAnalysis: { intent: 'greeting' },
      intuition: { confidence: 0.8 },
      userContext: {}
    });
  });

  // ЭТАП 4: Semantic Project Manager  
  await analyzer.testStage('Semantic-Project-Manager', async () => {
    const { SemanticProjectManager } = require('./server/semantic-memory/semantic-project-manager.cjs');
    const manager = new SemanticProjectManager();
    return await manager.analyzeProject({
      userMessage: 'Привет! Как дела?',
      entities: [],
      semantics: { intent: 'greeting' },
      context: {}
    });
  });

  // ЭТАП 5-6: Global Components (BPE + Neural Core)
  await analyzer.testStage('Global-Components', async () => {
    const { getGlobalComponents } = require('./server/neural-core-singleton.cjs');
    const { neuralCore, tokenizer } = await getGlobalComponents();
    
    // Быстрый тест токенизации
    const tokens = tokenizer.tokenize('привет как дела');
    console.log(`   🔤 Токенизировано: ${tokens.length} токенов`);
    
    return { neuralCore: !!neuralCore, tokenizer: !!tokenizer, tokens: tokens.length };
  });

  // ЭТАП 6: Neural Prediction (самый тяжелый)
  await analyzer.testStage('Neural-Prediction', async () => {
    const { getGlobalComponents } = require('./server/neural-core-singleton.cjs');
    const { neuralCore, tokenizer } = await getGlobalComponents();
    
    const tokens = tokenizer.tokenize('привет');
    console.log(`   🧠 Входные токены: [${tokens.join(', ')}]`);
    
    const prediction = await neuralCore.predict(tokens, {
      maxTokens: 5, // Минимум для теста
      temperature: 0.7,
      topK: 10,
      topP: 0.9
    });
    
    console.log(`   🎯 Сгенерировано токенов: ${prediction?.length || 0}`);
    return prediction;
  });

  // ЭТАП 7: Natural Language Generator
  await analyzer.testStage('Natural-Language-Generator', async () => {
    const NLGClass = require('./server/semantic-memory/natural-language-generator.cjs');
    const nlg = new NLGClass();
    
    const mockDetokenizeResult = {
      text: 'Привет! Как дела у тебя?',
      detokenizationMeta: {
        grammarConfidence: 0.9,
        semanticBlockCount: 2
      }
    };
    
    return nlg.semanticPostProcess(mockDetokenizeResult, 'привет', {
      understanding: { intent: 'greeting' },
      responseStrategy: 'friendly_response'
    });
  });

  // ЭТАП 8: Final Generation
  await analyzer.testStage('Final-Generation', async () => {
    const NLGClass = require('./server/semantic-memory/natural-language-generator.cjs');
    const nlg = new NLGClass();
    
    return await nlg.generateResponse('Привет! Как дела?', {
      projectType: 'conversation',
      semanticContext: { intent: 'greeting' },
      enhanceWithSemantics: true,
      requireRealData: true
    });
  });

  analyzer.printReport();
}

// Запуск теста
runPerformanceTest()
  .then(() => {
    console.log('\n🎉 [PERF-TEST] Анализ производительности завершен!');
    process.exit(0);
  })
  .catch(error => {
    console.error('\n💥 [PERF-TEST] Критическая ошибка:', error);
    process.exit(1);
  });