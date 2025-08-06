#!/usr/bin/env node

/**
 * 🧠 ТЕСТ ЭТАП 3: Meta Semantic Engine
 * Диагностика низкого качества понимания и confidence
 */

console.log('🧠 ===== ДИАГНОСТИКА ЭТАП 3: Meta Semantic Engine =====');

async function testMetaSemanticEngine() {
  try {
    console.log('\n🔍 1. Загружаем Meta Semantic Engine...');

    const { MetaSemanticEngine } = require('./server/semantic-memory/meta-semantic-engine.cjs');
    const metaEngine = new MetaSemanticEngine();

    // Подготавливаем тестовые данные (как из реальной цепочки)
    const testSemanticAnalysis = {
      intent: 'greeting',
      category: 'simple_greeting', 
      emotion: 'friendly',
      confidence: 100,
      entities: [{ type: 'greeting', value: 'здравствуй' }]
    };

    const testIntuition = {
      confidence: 0.85, // исправленное из ЭТАП 2
      anticipatedNeeds: ['дружелюбный отклик', 'продолжение диалога'],
      unexpressed_desires: [
        { desire: 'получить персонализированный ответ', confidence: 0.8 }
      ],
      insights: ['пользователь ищет взаимодействие'],
      semanticLeaps: ['приветствие → диалог']
    };

    console.log('📥 Входные данные:');
    console.log('  - Semantic Analysis:', JSON.stringify(testSemanticAnalysis, null, 2));
    console.log('  - Intuition confidence:', testIntuition.confidence);

    // ===== ТЕСТ ОСНОВНОГО МЕТОДА =====
    console.log('\n🧠 2. Тестируем performFullMetaAnalysis()...');
    const metaAnalysis = metaEngine.performFullMetaAnalysis(
      'здравствуй', // query
      testSemanticAnalysis, // semanticResult  
      ['semantic_analysis', 'intuition_generation'] // processingSteps
    );

    console.log('\n✅ РЕЗУЛЬТАТЫ МЕТА-АНАЛИЗА:');
    console.log(`📊 Confidence: ${metaAnalysis.confidence || 'ОТСУТСТВУЕТ'}`);
    console.log(`🎯 Processing Quality: ${metaAnalysis.processingQuality || 'ОТСУТСТВУЕТ'}/10`);
    console.log(`⚡ Processing Efficiency: ${metaAnalysis.processingEfficiency || 'ОТСУТСТВУЕТ'}/10`);
    console.log(`🔄 Meta Analysis Result: ${metaAnalysis.metaAnalysisResult ? 'ЕСТЬ' : 'ОТСУТСТВУЕТ'}`);
    console.log(`💡 Recommendations: ${metaAnalysis.recommendations?.length || 0}`);

    // ===== ДИАГНОСТИКА ПРОБЛЕМ =====
    console.log('\n🔍 3. ДИАГНОСТИКА НИЗКИХ ПОКАЗАТЕЛЕЙ:');

    // ПРОБЛЕМА 1: Низкий confidence (0.5 вместо ожидаемых 0.7+)
    if (metaAnalysis.confidence < 0.7) {
      console.log(`❌ ПРОБЛЕМА 1: Низкий confidence=${metaAnalysis.confidence} (ожидаем >= 0.7)`);
      
      // Проверяем откуда берется низкий confidence
      console.log('🔍 Анализируем источники confidence:');
      console.log(`  - Input Semantic confidence: ${testSemanticAnalysis.confidence}`);
      console.log(`  - Input Intuition confidence: ${testIntuition.confidence}`);
      console.log(`  - Meta processingQuality: ${metaAnalysis.processingQuality}`);
      
      // Проверяем внутренний анализ
      if (metaAnalysis.metaAnalysisResult) {
        console.log(`  - Internal understandingQuality: ${metaAnalysis.metaAnalysisResult.understandingQuality?.score}`);
        console.log(`  - Internal confidence reasons: ${metaAnalysis.metaAnalysisResult.confidenceReasons?.length || 0}`);
      }
    } else {
      console.log(`✅ Confidence корректный: ${metaAnalysis.confidence}`);
    }

    // ПРОБЛЕМА 2: Низкое качество понимания (5/10 вместо 8+/10)
    if (metaAnalysis.processingQuality < 8) {
      console.log(`❌ ПРОБЛЕМА 2: Низкое качество понимания=${metaAnalysis.processingQuality}/10 (ожидаем >= 8)`);
      
      // Проверяем факторы качества
      console.log('🔍 Анализируем факторы качества понимания:');
      console.log(`  - Intent определен: ${testSemanticAnalysis.intent !== 'unknown'}`);
      console.log(`  - Category определена: ${testSemanticAnalysis.category !== 'unknown'}`);
      console.log(`  - Emotion определена: ${testSemanticAnalysis.emotion !== 'neutral'}`);
      console.log(`  - Entities найдены: ${testSemanticAnalysis.entities?.length > 0}`);
      console.log(`  - Intuition insights: ${testIntuition.insights?.length > 0}`);
      
      // Детальная диагностика внутреннего анализа
      if (metaAnalysis.metaAnalysisResult && metaAnalysis.metaAnalysisResult.understandingQuality) {
        const uq = metaAnalysis.metaAnalysisResult.understandingQuality;
        console.log(`  - Internal factors: ${uq.factors?.join(', ') || 'нет'}`);
        console.log(`  - Internal reasoning: ${uq.reasoning || 'нет'}`);
      }
    } else {
      console.log(`✅ Качество понимания хорошее: ${metaAnalysis.processingQuality}/10`);
    }

    // ПРОБЛЕМА 3: Проверка completeness и coherence
    console.log('\n🔍 4. ПРОВЕРКА ПОЛНОТЫ МЕТА-АНАЛИЗА:');
    
    const expectedFields = [
      'confidence', 'processingQuality', 'processingEfficiency',
      'metaAnalysisResult', 'recommendations'
    ];
    
    let completenessScore = 0;
    expectedFields.forEach(field => {
      if (metaAnalysis[field] !== undefined) {
        console.log(`✅ Поле ${field}: ✓`);
        completenessScore++;
      } else {
        console.log(`❌ Отсутствует поле ${field}`);
      }
    });

    console.log(`\n📊 ПОЛНОТА: ${completenessScore}/${expectedFields.length} полей`);

    // ===== ДЕТАЛЬНЫЙ АНАЛИЗ ЛОГИКИ =====
    console.log('\n🔍 5. ДЕТАЛЬНЫЙ АНАЛИЗ ЛОГИКИ РАСЧЕТОВ:');
    
    // Проверяем логику расчета confidence
    console.log('\n📈 АНАЛИЗ CONFIDENCE:');
    const expectedConfidence = (testSemanticAnalysis.confidence / 100 + testIntuition.confidence) / 2;
    console.log(`  - Ожидаемый расчет: (${testSemanticAnalysis.confidence}/100 + ${testIntuition.confidence})/2 = ${expectedConfidence}`);
    console.log(`  - Фактический результат: ${metaAnalysis.confidence}`);
    
    if (Math.abs(metaAnalysis.confidence - expectedConfidence) > 0.1) {
      console.log(`❌ Расчет confidence некорректен!`);
    } else {
      console.log(`✅ Расчет confidence корректен`);
    }

    // ===== ФИНАЛЬНАЯ ОЦЕНКА =====
    console.log('\n🎯 6. ФИНАЛЬНАЯ ОЦЕНКА ЭТАП 3:');
    
    let score = 0;
    let maxScore = 4;

    if (metaAnalysis.confidence >= 0.7) score++;
    if (metaAnalysis.understandingQuality >= 8) score++;
    if (metaAnalysis.processingEfficiency >= 7) score++;
    if (completenessScore === expectedFields.length) score++;

    console.log(`🏆 ОБЩИЙ СЧЕТ: ${score}/${maxScore}`);
    
    if (score === maxScore) {
      console.log(`\n🎉 ЭТАП 3 РАБОТАЕТ ИДЕАЛЬНО!`);
    } else if (score >= maxScore * 0.75) {
      console.log(`\n⚠️  ЭТАП 3 работает, но есть проблемы для исправления`);
    } else {
      console.log(`\n❌ ЭТАП 3 имеет критические проблемы!`);
    }

    return metaAnalysis;

  } catch (error) {
    console.error('❌ КРИТИЧЕСКАЯ ОШИБКА при тестировании ЭТАП 3:', error.message);
    console.error('📄 Stack trace:', error.stack);
    throw error;
  }
}

// Запускаем тест
testMetaSemanticEngine()
  .then(result => {
    console.log('\n🎊 ДИАГНОСТИКА ЭТАП 3 ЗАВЕРШЕНА');
    process.exit(0);
  })
  .catch(error => {
    console.error('\n💥 ДИАГНОСТИКА ПРОВАЛЕНА:', error.message);
    process.exit(1);
  });