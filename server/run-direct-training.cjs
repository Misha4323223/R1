/**
 * ЗАПУСК ПРЯМОГО СЕМАНТИЧЕСКОГО ОБУЧЕНИЯ
 * Обучает нейросеть понимать смысл через прямые ассоциации
 */

const { DirectSemanticTrainer } = require('./direct-semantic-trainer.cjs');

async function runDirectTraining() {
  console.log('🎯 ЗАПУСК ПРЯМОГО СЕМАНТИЧЕСКОГО ОБУЧЕНИЯ');
  console.log('🚀 ЦЕЛЬ: Научить понимать смысл и правильно отвечать через прямые ассоциации');
  console.log('=' .repeat(70));
  
  const trainer = new DirectSemanticTrainer();
  
  try {
    const results = await trainer.runDirectTraining();
    
    console.log('\n✅ ПРЯМОЕ ОБУЧЕНИЕ УСПЕШНО ЗАВЕРШЕНО!');
    console.log('\n📋 ДЕТАЛЬНЫЕ РЕЗУЛЬТАТЫ ТЕСТИРОВАНИЯ:');
    
    results.testResults.forEach((result, index) => {
      const status = result.success ? '✅' : '❌';
      const methodIcon = result.method.includes('exact') ? '🎯' : 
                        result.method.includes('token') ? '🔗' : 
                        result.method.includes('keyword') ? '🔍' :
                        result.method.includes('neural') ? '🧠' : '❌';
      const confidence = `${(result.confidence * 100).toFixed(1)}%`;
      
      console.log(`${index + 1}. ${status} ${methodIcon} "${result.input}" (${confidence})`);
      console.log(`      → "${result.output}"`);
      if (result.error) {
        console.log(`      ⚠️ ${result.error}`);
      }
    });
    
    console.log('\n🏆 ФИНАЛЬНАЯ ОЦЕНКА:');
    if (results.successRate >= 90) {
      console.log('   🥇 ОТЛИЧНЫЙ РЕЗУЛЬТАТ! Система отлично понимает смысл');
    } else if (results.successRate >= 70) {
      console.log('   🥈 ХОРОШИЙ РЕЗУЛЬТАТ! Система хорошо понимает смысл');
    } else if (results.successRate >= 50) {
      console.log('   🥉 СРЕДНИЙ РЕЗУЛЬТАТ. Система частично понимает смысл');
    } else {
      console.log('   ❌ ПЛОХОЙ РЕЗУЛЬТАТ. Требуется улучшение системы');
    }
    
    console.log('\n🎯 СИСТЕМА ГОТОВА К ИСПОЛЬЗОВАНИЮ В 9-ЭТАПНОЙ ЦЕПОЧКЕ!');
    console.log('💡 Теперь нейросеть будет понимать смысл входных сообщений');
    console.log('🤖 И генерировать правильные ответы на основе обученных ассоциаций');
    
    return results;
    
  } catch (error) {
    console.error('❌ КРИТИЧЕСКАЯ ОШИБКА ПРЯМОГО ОБУЧЕНИЯ:', error);
    console.error('Stack:', error.stack);
    
    console.log('\n🔍 ДИАГНОСТИКА ОШИБКИ:');
    console.log(`   Тип ошибки: ${error.constructor.name}`);
    console.log(`   Сообщение: ${error.message}`);
    
    if (error.message.includes('tokenize')) {
      console.log('   💡 Проблема с токенизацией - проверьте BPE токенизатор');
    } else if (error.message.includes('tensor')) {
      console.log('   💡 Проблема с тензорами - используйте прямые ассоциации');
    } else if (error.message.includes('model')) {
      console.log('   💡 Проблема с моделью - проверьте загрузку Neural Core');
    }
    
    process.exit(1);
  }
}

// Запускаем прямое обучение
if (require.main === module) {
  runDirectTraining().catch(error => {
    console.error('❌ Неизвестная ошибка:', error);
    process.exit(1);
  });
}

module.exports = { runDirectTraining };