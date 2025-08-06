/**
 * 🧠🔗 ТЕСТ ПОЛНОЙ 9-ЭТАПНОЙ НЕЙРОСЕМАНТИЧЕСКОЙ ЦЕПОЧКИ
 * Тестируем активированную полную архитектуру BOOOMERANGS AI
 */

// ОТКЛЮЧАЕМ модуль hierarchy manager для прямого тестирования
process.env.DISABLE_HIERARCHY_MANAGER = 'true';

const { executeFullSemanticChain } = require('./server/conversation-engine.cjs');

async function testFullSemanticChain() {
  console.log('🧠🔗 ТЕСТ ПОЛНОЙ 9-ЭТАПНОЙ НЕЙРОСЕМАНТИЧЕСКОЙ ЦЕПОЧКИ');
  console.log('=' .repeat(80));
  
  const testCases = [
    {
      input: "привет, как дела?",
      description: "Простое приветствие"
    },
    {
      input: "создай логотип панды для IT компании",  
      description: "Создание дизайна с сложным контекстом"
    },
    {
      input: "расскажи про квантовую физику",
      description: "Запрос знаний"
    }
  ];
  
  for (const testCase of testCases) {
    console.log('\n' + '🎯'.repeat(40));
    console.log(`🔍 ТЕСТ: ${testCase.description}`);
    console.log(`📝 INPUT: "${testCase.input}"`);
    console.log('🔗 ЗАПУСК 9-ЭТАПНОЙ ЦЕПОЧКИ...\n');
    
    try {
      const startTime = Date.now();
      
      const result = await executeFullSemanticChain(testCase.input, {
        sessionId: 'test-session-' + Date.now(),
        userProfile: { language: 'ru', preferences: ['technical'] }
      });
      
      const processingTime = Date.now() - startTime;
      
      console.log('\n' + '✅'.repeat(40));
      console.log('✅ РЕЗУЛЬТАТ ПОЛНОЙ 9-ЭТАПНОЙ ЦЕПОЧКИ:');
      console.log(`⏱️ Время обработки: ${processingTime}мс`);
      console.log(`📊 Качество: ${result.quality || 'N/A'}/10`);
      console.log(`🔍 Confidence: ${result.confidence || 'N/A'}`);
      
      if (result.reply) {
        console.log(`💬 ОТВЕТ (${result.reply.length} симв.): "${result.reply.substring(0, 200)}${result.reply.length > 200 ? '...' : ''}"`);
      }
      
      if (result.metadata) {
        console.log(`🧠 МОДУЛИ: [${result.metadata.modulesUsed?.join(', ') || 'N/A'}]`);
        console.log(`🎯 ЭТАПЫ: ${result.metadata.semanticDepth || 'N/A'} этапов`);
        console.log(`🔢 ТОКЕНЫ: ${result.metadata.tokensProcessed || 'N/A'} токенов`);
        console.log(`📐 АРХИТЕКТУРА: ${result.metadata.chainVersion || 'N/A'}`);
      }
      
      // Проверяем использовалась ли РЕАЛЬНАЯ нейросеть
      if (result.metadata?.modulesUsed?.includes('neural-network-core')) {
        console.log('🔥 ✅ РЕАЛЬНАЯ 6-layer Transformer нейросеть ИСПОЛЬЗОВАНА!');
      } else {
        console.log('⚠️ ❌ Нейросеть НЕ использована - fallback режим');
      }
      
    } catch (error) {
      console.log('\n' + '❌'.repeat(40));
      console.log('❌ ОШИБКА В 9-ЭТАПНОЙ ЦЕПОЧКЕ:');
      console.log(`💥 Ошибка: ${error.message}`);
      console.log(`📍 Стек: ${error.stack?.substring(0, 300)}...`);
    }
    
    console.log('\n' + '🏁'.repeat(40));
  }
  
  console.log('\n🎯 ТЕСТИРОВАНИЕ ЗАВЕРШЕНО');
  process.exit(0);
}

// Запуск тестирования
testFullSemanticChain().catch(console.error);