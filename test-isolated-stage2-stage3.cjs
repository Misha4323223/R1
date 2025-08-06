#!/usr/bin/env node

/**
 * 🧠 ИЗОЛИРОВАННЫЙ ТЕСТ ЭТАП 2 и 3 В CONVERSATION ENGINE
 * Проверяем что наши исправления применяются в реальной цепочке
 */

console.log('🧠 ===== ТЕСТ ЭТАП 2 и 3 В CONVERSATION ENGINE =====');

async function testIsolatedStages() {
  try {
    console.log('\n🔍 1. Загружаем conversation-engine напрямую...');
    
    // Очищаем require cache чтобы получить свежие модули
    delete require.cache[require.resolve('./server/conversation-engine.cjs')];
    delete require.cache[require.resolve('./server/semantic-memory/semantic-intuition.cjs')];
    delete require.cache[require.resolve('./server/semantic-memory/meta-semantic-engine.cjs')];
    
    console.log('🔍 2. Создаем тестовые данные как в реальной цепочке...');
    
    // Имитируем результат ЭТАП 1 (как в реальной цепочке)
    const testAnalysis = {
      intent: 'conversation',
      category: 'conversation', 
      emotion: 'friendly',
      confidence: 100,
      entities: [
        { type: 'greeting', value: 'тест' }
      ]
    };

    // ===== ТЕСТ ЭТАП 2: SEMANTIC INTUITION =====
    console.log('\n🔮 3. ТЕСТИРУЕМ ЭТАП 2: Semantic Intuition...');
    
    const { SemanticIntuition } = require('./server/semantic-memory/semantic-intuition.cjs');
    const intuitionInstance = new SemanticIntuition();
    
    console.log('🔮 Вызываем generateIntuition как в conversation-engine...');
    const intuition = await intuitionInstance.generateIntuition(testAnalysis, {
      userContext: { sessionId: 'test' },
      includeUnexpressed: true,
      includeFuture: true
    });
    
    console.log('\n✅ РЕЗУЛЬТАТ ЭТАП 2:');
    console.log(`📊 Confidence: ${intuition.confidence || 'ОТСУТСТВУЕТ'}`);
    console.log(`💭 Unexpressed desires: ${intuition.unexpressed_desires?.length || 0}`);
    console.log(`🔮 Anticipated needs: ${intuition.anticipatedNeeds?.length || 0}`);
    console.log(`💡 Insights: ${intuition.insights?.length || 0}`);

    // Диагностика проблем ЭТАП 2
    let stage2Score = 0;
    if (intuition.confidence >= 0.7) {
      console.log('✅ ЭТАП 2: Confidence корректный');
      stage2Score++;
    } else {
      console.log(`❌ ЭТАП 2: Низкий confidence=${intuition.confidence} (ожидаем >= 0.7)`);
    }
    
    if (intuition.unexpressed_desires?.length >= 5) {
      console.log('✅ ЭТАП 2: Unexpressed desires корректны');
      stage2Score++;
    } else {
      console.log(`❌ ЭТАП 2: Мало unexpressed_desires=${intuition.unexpressed_desires?.length || 0} (ожидаем >= 5)`);
    }

    // ===== ТЕСТ ЭТАП 3: META SEMANTIC ENGINE =====
    console.log('\n🧠 4. ТЕСТИРУЕМ ЭТАП 3: Meta Semantic Engine...');
    
    const { MetaSemanticEngine } = require('./server/semantic-memory/meta-semantic-engine.cjs');
    const metaEngine = new MetaSemanticEngine();
    
    console.log('🧠 Вызываем performFullMetaAnalysis как в conversation-engine...');
    const metaAnalysis = metaEngine.performFullMetaAnalysis('тест', {
      semanticAnalysis: testAnalysis,
      intuition: intuition,
      userContext: { sessionId: 'test' }
    });
    
    console.log('\n✅ РЕЗУЛЬТАТ ЭТАП 3:');
    console.log(`📊 Confidence: ${metaAnalysis.confidence || 'ОТСУТСТВУЕТ'}`);
    console.log(`🎯 Processing Quality: ${metaAnalysis.processingQuality || 'ОТСУТСТВУЕТ'}/10`);
    console.log(`⚡ Processing Efficiency: ${metaAnalysis.processingEfficiency || 'ОТСУТСТВУЕТ'}/10`);
    console.log(`🔄 Meta Analysis Result: ${metaAnalysis.metaAnalysisResult ? 'ЕСТЬ' : 'ОТСУТСТВУЕТ'}`);

    // Диагностика проблем ЭТАП 3  
    let stage3Score = 0;
    if (metaAnalysis.confidence >= 0.7) {
      console.log('✅ ЭТАП 3: Confidence корректный');
      stage3Score++;
    } else {
      console.log(`❌ ЭТАП 3: Низкий confidence=${metaAnalysis.confidence} (ожидаем >= 0.7)`);
    }
    
    if (metaAnalysis.processingQuality >= 8) {
      console.log('✅ ЭТАП 3: Processing Quality высокое');
      stage3Score++;
    } else {
      console.log(`❌ ЭТАП 3: Низкое quality=${metaAnalysis.processingQuality}/10 (ожидаем >= 8)`);
    }

    // ===== СРАВНЕНИЕ С CONVERSATION ENGINE =====
    console.log('\n🔍 5. ПРОВЕРКА ИНТЕГРАЦИИ В CONVERSATION ENGINE...');
    
    const conversationEngine = require('./server/conversation-engine.cjs');
    
    console.log('🧠 Имитируем вызов из streaming-routes...');
    
    // Имитируем вызов executeFullSemanticChain
    const result = await conversationEngine.executeFullSemanticChain('тест', { sessionId: 'test' });
    
    console.log('\n📊 РЕЗУЛЬТАТ ПОЛНОЙ ЦЕПОЧКИ:');
    console.log(`✅ Успех: ${result.success ? 'ДА' : 'НЕТ'}`);
    console.log(`📝 Текст: ${result.text?.substring(0, 50) || 'ОТСУТСТВУЕТ'}...`);
    console.log(`🧠 Провайдер: ${result.provider || 'ОТСУТСТВУЕТ'}`);

    // ===== ФИНАЛЬНАЯ ОЦЕНКА =====
    console.log('\n🎯 6. ФИНАЛЬНАЯ ОЦЕНКА ИНТЕГРАЦИИ:');
    
    const totalScore = stage2Score + stage3Score;
    const maxScore = 4;
    
    console.log(`🏆 ИЗОЛИРОВАННЫЕ ТЕСТЫ: ЭТАП 2 = ${stage2Score}/2, ЭТАП 3 = ${stage3Score}/2`);
    console.log(`🏆 ОБЩИЙ СЧЕТ: ${totalScore}/${maxScore}`);
    
    if (totalScore === maxScore) {
      console.log(`\n🎉 ВСЕ ЭТАПЫ РАБОТАЮТ ИДЕАЛЬНО В ИЗОЛЯЦИИ!`);
    } else if (totalScore >= maxScore * 0.75) {
      console.log(`\n⚠️  Этапы работают, но есть проблемы в изолированных тестах`);
    } else {
      console.log(`\n❌ КРИТИЧЕСКИЕ ПРОБЛЕМЫ в изолированных этапах!`);
    }

    return {
      stage2: { score: stage2Score, maxScore: 2, confidence: intuition.confidence },
      stage3: { score: stage3Score, maxScore: 2, confidence: metaAnalysis.confidence },
      integration: { success: result.success, hasText: !!result.text }
    };

  } catch (error) {
    console.error('❌ КРИТИЧЕСКАЯ ОШИБКА при тестировании:', error.message);
    console.error('📄 Stack trace:', error.stack);
    throw error;
  }
}

// Запускаем тест
testIsolatedStages()
  .then(result => {
    console.log('\n🎊 ИЗОЛИРОВАННЫЕ ТЕСТЫ ЗАВЕРШЕНЫ');
    console.log('📊 Результаты:', JSON.stringify(result, null, 2));
    process.exit(0);
  })
  .catch(error => {
    console.error('\n💥 ТЕСТЫ ПРОВАЛЕНЫ:', error.message);
    process.exit(1);
  });