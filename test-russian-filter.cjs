/**
 * Тест русского фильтра без перезапуска сервера
 */

async function testRussianFilter() {
  console.log('🧪 Тестируем русский фильтр...');
  
  try {
    // Инициализируем систему заново чтобы подхватить изменения
    delete require.cache[require.resolve('./server/neural-integration.cjs')];
    delete require.cache[require.resolve('./server/advanced-sampling.cjs')];
    delete require.cache[require.resolve('./server/neural-network-core.cjs')];
    
    const neuralModule = require('./server/neural-integration.cjs');
    await neuralModule.initializeNeuralIntegration();
    const neural = neuralModule.getGlobalNeuralIntegration();
    
    if (!neural || !neural.neuralCore) {
      throw new Error('Нейросистема не готова');
    }
    
    console.log('✅ Система перезагружена с русским фильтром');
    
    // Тестируем генерацию с русским фильтром
    const testPrompts = [
      'Расскажи про жизнь',
      'Что такое счастье?',
      'Как дела сегодня?',
      'Привет, как дела?'
    ];
    
    console.log('\n🧪 Тестируем ответы с русским фильтром:');
    console.log('=============================================');
    
    for (const prompt of testPrompts) {
      console.log(`\n📝 Вопрос: "${prompt}"`);
      
      try {
        const startTime = Date.now();
        
        const response = await neural.neuralCore.generateText(prompt, {
          maxTokens: 20,
          temperature: 0.8,
          topK: 40,
          topP: 0.9,
          generationType: 'conversational'
        });
        
        const duration = Date.now() - startTime;
        
        console.log(`⚡ Время: ${duration}мс`);
        console.log(`📤 Ответ: "${response}"`);
        
        // Анализируем улучшения
        const russianCount = (response.match(/[а-яё]/gi) || []).length;
        const englishCount = (response.match(/[a-z]/gi) || []).length;
        const totalLetters = russianCount + englishCount;
        const russianPercent = totalLetters > 0 ? Math.round((russianCount / totalLetters) * 100) : 0;
        
        const words = response.split(/\s+/).filter(w => w.length > 0);
        const russianWords = words.filter(w => /[а-яё]/i.test(w)).length;
        const englishWords = words.filter(w => /^[a-z]+$/i.test(w)).length;
        const mixedWords = words.length - russianWords - englishWords;
        
        console.log(`📊 Анализ языка:`);
        console.log(`   Русских букв: ${russianCount} (${russianPercent}%)`);
        console.log(`   Английских букв: ${englishCount}`);
        console.log(`   Слов: всего ${words.length}, русских ${russianWords}, английских ${englishWords}, смешанных ${mixedWords}`);
        
        if (russianPercent > 70) {
          console.log(`✅ УЛУЧШЕНИЕ: Преобладает русский язык (${russianPercent}%)`);
        } else if (russianPercent > 40) {
          console.log(`🔄 ЧАСТИЧНОЕ УЛУЧШЕНИЕ: Больше русского но еще смешано (${russianPercent}%)`);
        } else {
          console.log(`🔴 ПРОБЛЕМА: Все еще мало русского (${russianPercent}%)`);
        }
        
      } catch (error) {
        console.log(`❌ Ошибка генерации: ${error.message}`);
      }
    }
    
    console.log('\n📊 ИТОГОВАЯ ОЦЕНКА РУССКОГО ФИЛЬТРА:');
    console.log('====================================');
    
    return true;
    
  } catch (error) {
    console.error('❌ Критическая ошибка тестирования:', error);
    return false;
  }
}

// Запускаем тест
testRussianFilter().then((success) => {
  if (success) {
    console.log('\n🎉 Тестирование русского фильтра завершено');
    console.log('📝 Проверьте результаты выше');
  } else {
    console.log('\n💥 Тестирование провалено');
  }
  process.exit(0);
}).catch(error => {
  console.error('💥 Фатальная ошибка:', error);
  process.exit(1);
});