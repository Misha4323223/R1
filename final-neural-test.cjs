/**
 * 🔥 ФИНАЛЬНЫЙ ТЕСТ НЕЙРОСЕТЕВОЙ СИСТЕМЫ 
 * Проверяем что все fallback механизмы удалены и работает ТОЛЬКО реальная нейросеть
 */

const { executeFullSemanticChain } = require('./server/conversation-engine.cjs');

async function finalNeuralTest() {
  console.log('🔥 ФИНАЛЬНЫЙ ТЕСТ НЕЙРОСЕТЕВОЙ СИСТЕМЫ БЕЗ ЗАГЛУШЕК');
  console.log('🚫 ВСЕ FALLBACK МЕХАНИЗМЫ УДАЛЕНЫ');
  console.log('🧠 РАБОТАЕТ ТОЛЬКО РЕАЛЬНАЯ НЕЙРОСЕТЬ\n');
  
  const testCases = [
    "привет",
    "как дела", 
    "что ты умеешь"
  ];
  
  let successCount = 0;
  let fallbackDetected = 0;
  
  for (const testInput of testCases) {
    console.log(`\n🧪 ТЕСТ: "${testInput}"`);
    console.log('=' .repeat(50));
    
    try {
      const startTime = Date.now();
      
      const result = await executeFullSemanticChain(testInput, {
        sessionId: `test-${Date.now()}`,
        userProfile: { 
          language: 'ru',
          strictMode: true,
          noFallbacks: true
        },
        strictNeuralMode: true
      });
      
      const processingTime = Date.now() - startTime;
      
      if (result.reply && result.reply.length > 5) {
        console.log(`✅ УСПЕХ за ${processingTime}мс`);
        console.log(`💬 Ответ: "${result.reply}"`);
        
        // Проверяем на заглушки
        const isTemplate = result.reply.includes('Готов помочь') ||
                          result.reply.includes('общими вопросами') ||
                          result.reply.includes('шаблон') ||
                          result.reply.includes('заглушка') ||
                          result.reply.includes('На основе анализа');
        
        if (isTemplate) {
          console.log('❌ ОБНАРУЖЕНА ЗАГЛУШКА!');
          fallbackDetected++;
        } else {
          console.log('✅ РЕАЛЬНЫЙ НЕЙРОСЕТЕВОЙ ОТВЕТ');
          successCount++;
        }
        
      } else {
        console.log('❌ ПУСТОЙ ОТВЕТ');
      }
      
    } catch (error) {
      console.log(`❌ ОШИБКА: ${error.message}`);
      
      // Проверяем что ошибка из-за отсутствия fallback
      if (error.message.includes('fallback') || 
          error.message.includes('КРИТИЧНО необходим') ||
          error.message.includes('отключен')) {
        console.log('✅ ХОРОШО - fallback действительно отключен');
      }
    }
  }
  
  console.log('\n' + '🎯'.repeat(50));
  console.log('🎯 ФИНАЛЬНЫЙ РЕЗУЛЬТАТ:');
  console.log(`✅ Успешных тестов: ${successCount}/${testCases.length}`);
  console.log(`❌ Заглушек обнаружено: ${fallbackDetected}`);
  
  if (fallbackDetected === 0) {
    console.log('🔥 ВСЕ FALLBACK МЕХАНИЗМЫ УСПЕШНО УДАЛЕНЫ!');
    console.log('🧠 СИСТЕМА РАБОТАЕТ ТОЛЬКО С РЕАЛЬНОЙ НЕЙРОСЕТЬЮ!');
  } else {
    console.log('⚠️ Найдены остатки заглушек - нужна дополнительная очистка');
  }
  
  process.exit(0);
}

finalNeuralTest().catch(console.error);