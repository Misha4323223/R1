#!/usr/bin/env node

/**
 * 🧠 ФИНАЛЬНАЯ ПРОВЕРКА ВСЕХ ИСПРАВЛЕНИЙ
 */

console.log('🧠 ===== ФИНАЛЬНАЯ ПРОВЕРКА ВСЕХ ИСПРАВЛЕНИЙ =====');

async function testFinal() {
  try {
    console.log('\n🔍 1. Проверяем ЭТАП 2 (Semantic Intuition) изолированно...');
    
    const { SemanticIntuition } = require('./server/semantic-memory/semantic-intuition.cjs');
    const intuitionInstance = new SemanticIntuition();
    
    const testAnalysis = {
      intent: 'greeting',
      category: 'simple_greeting', 
      emotion: 'friendly',
      confidence: 100,
      entities: [{ type: 'greeting', value: 'привет' }]
    };
    
    const intuition = await intuitionInstance.generateIntuition(testAnalysis, {
      userContext: { sessionId: 'test' },
      includeUnexpressed: true,
      includeFuture: true
    });
    
    console.log('✅ ЭТАП 2:');
    console.log(`   Confidence: ${intuition.confidence} (нужно >= 0.7)`);
    console.log(`   Unexpressed desires: ${intuition.unexpressed_desires?.length || 0} (нужно >= 5)`);

    console.log('\n🔍 2. Проверяем ЭТАП 3 (Meta Semantic Engine) изолированно...');
    
    const { MetaSemanticEngine } = require('./server/semantic-memory/meta-semantic-engine.cjs');
    const metaEngine = new MetaSemanticEngine();
    
    const semanticResult = {
      confidence: 100,
      category: 'simple_greeting',
      intent: 'greeting',
      entities: [{ type: 'greeting', value: 'привет' }],
      processingQuality: 8
    };
    
    const metaAnalysis = metaEngine.performFullMetaAnalysis('привет', semanticResult, ['semantic_analysis']);
    
    console.log('✅ ЭТАП 3:');
    console.log(`   Confidence: ${metaAnalysis.confidence} (нужно >= 0.7)`);
    console.log(`   Processing Quality: ${metaAnalysis.processingQuality}/10 (нужно >= 7)`);

    console.log('\n🔍 3. Проверяем полную интеграцию через streaming API...');
    
    const response = await fetch('http://localhost:5000/api/streaming', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: 'привет как дела',
        sessionId: 'final-test',
        forceSemantic: true
      })
    });

    if (response.ok) {
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let fullResponse = '';
      
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        
        const chunk = decoder.decode(value);
        const lines = chunk.split('\n');
        
        for (const line of lines) {
          if (line.startsWith('data: ') && !line.includes('[DONE]')) {
            try {
              const data = JSON.parse(line.substring(6));
              if (data.text) {
                fullResponse = data.text;
              }
            } catch (e) {
              // Игнорируем ошибки парсинга
            }
          }
        }
      }
      
      console.log('✅ STREAMING API:');
      console.log(`   Ответ получен: ${fullResponse ? 'ДА' : 'НЕТ'}`);
      console.log(`   Длина: ${fullResponse.length} символов`);
      console.log(`   Текст: "${fullResponse.substring(0, 50)}..."`);
      
      // Оценка результатов
      let score = 0;
      let maxScore = 6;
      
      if (intuition.confidence >= 0.7) score++;
      if (intuition.unexpressed_desires?.length >= 5) score++;
      if (metaAnalysis.confidence >= 0.7) score++;
      if (metaAnalysis.processingQuality >= 7) score++;
      if (fullResponse && fullResponse.length > 0) score++;
      if (fullResponse && fullResponse.length > 20) score++;

      console.log('\n🎯 ФИНАЛЬНАЯ ОЦЕНКА:');
      console.log(`   ЭТАП 2 исправления: ${intuition.confidence >= 0.7 ? '✅' : '❌'} confidence, ${intuition.unexpressed_desires?.length >= 5 ? '✅' : '❌'} desires`);
      console.log(`   ЭТАП 3 исправления: ${metaAnalysis.confidence >= 0.7 ? '✅' : '❌'} confidence, ${metaAnalysis.processingQuality >= 7 ? '✅' : '❌'} quality`);
      console.log(`   API интеграция: ${fullResponse ? '✅' : '❌'} ответ, ${fullResponse?.length > 20 ? '✅' : '❌'} качество`);
      console.log(`   ОБЩИЙ СЧЕТ: ${score}/${maxScore} (${Math.round(score/maxScore*100)}%)`);

      if (score === maxScore) {
        console.log('\n🎉 ИДЕАЛЬНО! Все исправления работают и интегрированы!');
      } else if (score >= maxScore * 0.8) {
        console.log('\n⚠️ Хорошо, но есть проблемы требующие внимания');
      } else {
        console.log('\n❌ Критические проблемы, требуются дополнительные исправления');
      }

      return { score, maxScore, fullResponse, intuition, metaAnalysis };
      
    } else {
      throw new Error(`Streaming API error: ${response.status}`);
    }

  } catch (error) {
    console.error('❌ Ошибка при тестировании:', error.message);
    throw error;
  }
}

// Запускаем тест
testFinal()
  .then(result => {
    console.log('\n🎊 ФИНАЛЬНАЯ ПРОВЕРКА ЗАВЕРШЕНА');
    process.exit(result.score === result.maxScore ? 0 : 1);
  })
  .catch(error => {
    console.error('\n💥 ФИНАЛЬНАЯ ПРОВЕРКА ПРОВАЛЕНА:', error.message);
    process.exit(1);
  });