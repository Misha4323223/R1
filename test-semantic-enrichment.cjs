/**
 * ТЕСТ СЕМАНТИЧЕСКОГО ОБОГАЩЕНИЯ
 * Проверяем работу полной цепочки обогащения текста
 */

async function testSemanticEnrichment() {
  console.log('🧪 ТЕСТ СЕМАНТИЧЕСКОГО ОБОГАЩЕНИЯ');
  console.log('=====================================');

  try {
    // 1. Тестируем компонент SemanticEnrichment
    console.log('\n🏷️ ЭТАП 1: Тестирование SemanticEnrichment...');
    const SemanticEnrichment = require('./server/semantic-enrichment.cjs');
    const enrichment = new SemanticEnrichment();

    const testText = "создай логотип панды";
    const semanticData = {
      semanticAnalysis: {
        intent: 'image_creation',
        confidence: 0.9,
        cluster_name: 'creative',
        category: 'design',
        complexity: 3
      },
      emotion: {
        primary_emotion: 'excited'
      },
      context: 'creative_work',
      projectContext: {
        projectType: 'logo_design'
      }
    };

    const enrichmentResult = await enrichment.enrichText(testText, semanticData, 'full');
    console.log('✅ Результат обогащения:');
    console.log('   Обогащенный текст:', enrichmentResult.enrichedText);
    console.log('   Статистика:', enrichmentResult.statistics);
    console.log('   Успех:', enrichmentResult.success);

    // 2. Тестируем извлечение метаданных
    console.log('\n🔍 ЭТАП 2: Тестирование извлечения метаданных...');
    const extractedMetadata = enrichment.extractMetadata(enrichmentResult.enrichedText);
    console.log('✅ Извлеченные метаданные:', extractedMetadata);

    // 3. Тестируем разные уровни обогащения
    console.log('\n📊 ЭТАП 3: Тестирование разных уровней...');
    
    const minimalResult = await enrichment.enrichText(testText, semanticData, 'minimal');
    console.log('   Minimal:', minimalResult.enrichedText);
    
    const extendedResult = await enrichment.enrichText(testText, semanticData, 'extended');
    console.log('   Extended:', extendedResult.enrichedText);

    // 4. Тестируем быстрое обогащение
    console.log('\n⚡ ЭТАП 4: Тестирование быстрого обогащения...');
    const quickResult = enrichment.quickEnrich(testText, 'design_request', 'creative');
    console.log('   Quick:', quickResult.enrichedText);

    // 5. Тестируем обработку ошибок
    console.log('\n❌ ЭТАП 5: Тестирование обработки ошибок...');
    const errorResult = await enrichment.enrichText(testText, {}, 'invalid_level');
    console.log('   Error handling:', errorResult.success, errorResult.error || errorResult.warning);

    console.log('\n🎉 ВСЕ ТЕСТЫ ЗАВЕРШЕНЫ!');
    console.log('=====================================');

    return {
      success: true,
      results: {
        enrichmentResult,
        extractedMetadata,
        minimalResult,
        extendedResult,
        quickResult,
        errorResult
      }
    };

  } catch (error) {
    console.error('❌ ОШИБКА ТЕСТИРОВАНИЯ:', error.message);
    console.error('   Стек:', error.stack);
    return {
      success: false,
      error: error.message
    };
  }
}

// Запускаем тест если файл вызван напрямую
if (require.main === module) {
  testSemanticEnrichment().then(result => {
    console.log('\n📋 ИТОГОВЫЙ РЕЗУЛЬТАТ:');
    console.log('Успех:', result.success);
    if (!result.success) {
      console.log('Ошибка:', result.error);
    }
    process.exit(result.success ? 0 : 1);
  });
}

module.exports = testSemanticEnrichment;