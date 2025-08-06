/**
 * ТЕСТ ЧИСТОЙ АРХИТЕКТУРЫ БЕЗ FALLBACK'ОВ
 * Проверяем что Meta-Semantic Engine обязательно работает
 */

const SmartLogger = {
  test: (message, data) => {
    const timestamp = new Date().toISOString();
    console.log(`🧪 [${timestamp}] TEST: ${message}`, data ? JSON.stringify(data, null, 2) : '');
  },
  success: (message) => console.log(`✅ ${message}`),
  error: (message) => console.log(`❌ ${message}`),
  info: (message) => console.log(`ℹ️ ${message}`)
};

async function testCleanArchitecture() {
  SmartLogger.test('🚀 ЗАПУСК ТЕСТИРОВАНИЯ ЧИСТОЙ АРХИТЕКТУРЫ');
  
  try {
    // Импортируем компоненты
    SmartLogger.test('📦 Импортируем semantic-integration-layer');
    const SemanticIntegrationLayerModule = require('./server/semantic-integration-layer.cjs');
    
    // Проверяем что есть в экспорте
    SmartLogger.test('🔍 Содержимое модуля:', Object.keys(SemanticIntegrationLayerModule));
    
    // Попробуем найти класс
    const SemanticLayerClass = SemanticIntegrationLayerModule.SemanticIntegrationLayer || 
                              SemanticIntegrationLayerModule.default || 
                              SemanticIntegrationLayerModule;
    
    if (!SemanticLayerClass) {
      throw new Error(`SemanticIntegrationLayer не найден. Доступные экспорты: ${Object.keys(SemanticIntegrationLayerModule)}`);
    }
    
    const semanticLayer = new SemanticLayerClass();
    SmartLogger.success('SemanticIntegrationLayer создан');
    
    // Тест 1: Простой запрос ДОЛЖЕН требовать Meta-Semantic Engine
    SmartLogger.test('🧠 ТЕСТ 1: Проверяем обязательность Meta-Semantic Engine');
    
    try {
      const result = await semanticLayer.analyzeWithSemantics('Привет, как дела?', {
        timestamp: new Date().toISOString(),
        sessionId: 'test-clean-architecture',
        activateAllModules: true,
        fullAnalysis: true
      });
      
      if (result.metaSemantics && result.metaSemantics.method === 'real_meta_semantic_engine') {
        SmartLogger.success('Meta-Semantic Engine работает правильно!');
        SmartLogger.info(`Качество понимания: ${result.metaSemantics.understanding_quality?.score || 'N/A'}/10`);
        SmartLogger.info(`Уверенность: ${(result.metaSemantics.confidence * 100).toFixed(1)}%`);
      } else {
        SmartLogger.error('Meta-Semantic Engine не активировался или использует fallback');
        console.log('Результат:', JSON.stringify(result, null, 2));
      }
      
    } catch (error) {
      if (error.message.includes('Meta-Semantic Engine обязателен')) {
        SmartLogger.success('ОТЛИЧНО! Система правильно отклоняет работу без Meta-Semantic Engine');
        SmartLogger.info(`Сообщение об ошибке: ${error.message}`);
      } else {
        SmartLogger.error(`Неожиданная ошибка: ${error.message}`);
      }
    }
    
    // Тест 2: Проверяем доступность модулей
    SmartLogger.test('🔧 ТЕСТ 2: Проверяем доступность обязательных модулей');
    
    const modules = [
      'metaSemanticEngine',
      'emotionalSemanticMatrix', 
      'userProfiler',
      'semanticMemory'
    ];
    
    for (const moduleName of modules) {
      const isActive = semanticLayer.isModuleActive(moduleName);
      if (isActive) {
        SmartLogger.success(`Модуль ${moduleName} активен`);
      } else {
        SmartLogger.error(`Модуль ${moduleName} НЕ АКТИВЕН - требуется для чистой архитектуры`);
      }
    }
    
    // Тест 3: Сложный запрос с мета-семантикой
    SmartLogger.test('🧠 ТЕСТ 3: Сложный мета-семантический анализ');
    
    try {
      const complexResult = await semanticLayer.analyzeWithSemantics(
        'Объясни как работает квантовая запутанность в контексте информационных технологий?', 
        {
          timestamp: new Date().toISOString(),
          sessionId: 'test-complex-meta-semantic',
          activateAllModules: true,
          fullAnalysis: true,
          includeMetaAnalysis: true
        }
      );
      
      if (complexResult.metaSemantics && complexResult.metaSemantics.understanding_quality) {
        SmartLogger.success('Сложный мета-семантический анализ выполнен!');
        SmartLogger.info(`Качество понимания: ${complexResult.metaSemantics.understanding_quality.score}/10`);
        SmartLogger.info(`Альтернативные интерпретации: ${complexResult.metaSemantics.alternative_interpretations?.length || 0}`);
        SmartLogger.info(`Мета-инсайты: ${complexResult.metaSemantics.meta_insights?.length || 0}`);
        
        if (complexResult.metaSemantics.meta_insights) {
          complexResult.metaSemantics.meta_insights.forEach((insight, index) => {
            SmartLogger.info(`  Инсайт ${index + 1}: ${insight}`);
          });
        }
      }
      
    } catch (error) {
      SmartLogger.error(`Ошибка сложного анализа: ${error.message}`);
    }
    
    SmartLogger.test('🎯 ТЕСТИРОВАНИЕ ЧИСТОЙ АРХИТЕКТУРЫ ЗАВЕРШЕНО');
    
  } catch (error) {
    SmartLogger.error(`Критическая ошибка тестирования: ${error.message}`);
    console.error(error.stack);
  }
}

// Запускаем тесты
testCleanArchitecture().catch(console.error);