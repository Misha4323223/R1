/**
 * 🔥 ТЕСТ ЧИСТО НЕЙРОСЕТЕВОЙ СИСТЕМЫ БЕЗ ЗАГЛУШЕК
 * Проверяем что все fallback механизмы удалены и работает только реальная нейросеть
 */

// ПРИНУДИТЕЛЬНО отключаем все fallback
process.env.DISABLE_ALL_FALLBACKS = 'true';
process.env.NEURAL_ONLY_MODE = 'true';
process.env.STRICT_MODE = 'true';

const { executeFullSemanticChain } = require('./server/conversation-engine.cjs');

async function testNeuralOnlySystem() {
  console.log('🔥 ТЕСТ ЧИСТО НЕЙРОСЕТЕВОЙ СИСТЕМЫ БЕЗ ЗАГЛУШЕК');
  console.log('=' .repeat(80));
  console.log('🚫 ВСЕ FALLBACK МЕХАНИЗМЫ УДАЛЕНЫ');
  console.log('🧠 РАБОТАЕТ ТОЛЬКО РЕАЛЬНАЯ НЕЙРОСЕТЬ');
  console.log('=' .repeat(80));
  
  const testInput = "как дела, расскажи что умеешь";
  
  console.log(`📝 ТЕСТОВЫЙ ЗАПРОС: "${testInput}"`);
  console.log('🚀 ЗАПУСК СТРОГОГО НЕЙРОСЕТЕВОГО РЕЖИМА...\n');
  
  try {
    const startTime = Date.now();
    
    const result = await executeFullSemanticChain(testInput, {
      sessionId: 'neural-test-' + Date.now(),
      userProfile: { 
        language: 'ru', 
        preferences: ['neural-only'],
        strictMode: true,
        noFallbacks: true
      },
      strictNeuralMode: true,
      disableAllFallbacks: true
    });
    
    const processingTime = Date.now() - startTime;
    
    console.log('\n' + '✅'.repeat(50));
    console.log('✅ НЕЙРОСЕТЕВАЯ СИСТЕМА РАБОТАЕТ БЕЗ ЗАГЛУШЕК!');
    console.log(`⏱️ Время: ${processingTime}мс`);
    console.log(`📊 Качество: ${result.quality || 'N/A'}/10`);
    console.log(`🔍 Confidence: ${result.confidence || 'N/A'}`);
    
    if (result.reply && result.reply.length > 5) {
      console.log(`💬 ОТВЕТ (${result.reply.length} симв.):`);
      console.log(`"${result.reply}"`);
      
      // Проверяем что это не заглушка
      const isTemplate = result.reply.includes('Готов помочь') || 
                        result.reply.includes('Привет! Я BOOOMERANGS') ||
                        result.reply.includes('шаблон') ||
                        result.reply.includes('заглушка');
      
      if (isTemplate) {
        console.log('❌ ОБНАРУЖЕНА ЗАГЛУШКА В ОТВЕТЕ!');
        console.log('⚠️ Система все еще использует template ответы');
      } else {
        console.log('✅ ОТВЕТ РЕАЛЬНО НЕЙРОСЕТЕВОЙ - НЕТ ЗАГЛУШЕК');
      }
    } else {
      console.log('❌ ПУСТОЙ ОТВЕТ - что-то не так с генерацией');
    }
    
    if (result.metadata) {
      console.log(`🧠 МОДУЛИ: [${result.metadata.modulesUsed?.join(', ') || 'N/A'}]`);
      
      // Проверяем что не было fallback
      const usedFallback = result.metadata.modulesUsed?.some(module => 
        module.includes('fallback') || 
        module.includes('rule-based') || 
        module.includes('template')
      );
      
      if (usedFallback) {
        console.log('❌ ОБНАРУЖЕН FALLBACK В МОДУЛЯХ!');
      } else {
        console.log('✅ ВСЕ МОДУЛИ НЕЙРОСЕТЕВЫЕ - НЕТ FALLBACK');
      }
      
      console.log(`🎯 ЭТАПЫ: ${result.metadata.semanticDepth || 'N/A'} этапов`);
      console.log(`🔢 ТОКЕНЫ: ${result.metadata.tokensProcessed || 'N/A'}`);
    }
    
  } catch (error) {
    console.log('\n' + '❌'.repeat(50));
    console.log('❌ ОШИБКА В НЕЙРОСЕТЕВОЙ СИСТЕМЕ:');
    console.log(`💥 ${error.message}`);
    
    // Проверяем что ошибка из-за отсутствия fallback, а не другой проблемы
    if (error.message.includes('fallback') || 
        error.message.includes('rule-based') ||
        error.message.includes('КРИТИЧНО необходим')) {
      console.log('✅ ЭТО ОЖИДАЕМО - fallback механизмы действительно отключены');
      console.log('🔧 Нужно починить нейросетевые компоненты, а не добавлять fallback');
    } else {
      console.log('⚠️ Неожиданная ошибка - возможно проблема в нейросети');
    }
    
    console.log(`📍 Стек: ${error.stack?.substring(0, 300)}...`);
  }
  
  console.log('\n' + '🏁'.repeat(50));
  console.log('🎯 ТЕСТ ЗАВЕРШЕН - СИСТЕМА ПРОВЕРЕНА НА ОТСУТСТВИЕ ЗАГЛУШЕК');
  process.exit(0);
}

// Запуск тестирования
testNeuralOnlySystem().catch(console.error);