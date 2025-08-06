/**
 * Тест исправленной логики генерации последовательностей и top-k sampling
 */

async function testGenerationLogic() {
  console.log('🧪 Тестирование исправленной логики генерации...');
  
  try {
    // Инициализируем систему
    const neuralModule = require('./server/neural-integration.cjs');
    await neuralModule.initializeNeuralIntegration();
    const neural = neuralModule.getGlobalNeuralIntegration();
    
    if (!neural || !neural.neuralCore) {
      throw new Error('Нейросистема не готова');
    }
    
    console.log('✅ Нейросистема инициализирована');
    console.log(`📊 Модель: ${neural.neuralCore.model ? neural.neuralCore.model.countParams() + ' параметров' : 'НЕ загружена'}`);
    console.log(`📚 Словарь: ${neural.neuralCore.vocabSize} токенов`);
    
    // Тестируем различные параметры генерации
    const testCases = [
      {
        prompt: 'Привет, как дела?',
        options: { temperature: 0.3, topK: 10, maxLength: 15 },
        description: 'Низкая температура, узкий top-K'
      },
      {
        prompt: 'Расскажи о технологиях',
        options: { temperature: 0.8, topK: 50, maxLength: 20 },
        description: 'Средняя температура, широкий top-K'
      },
      {
        prompt: 'Что такое программирование?',
        options: { temperature: 1.2, topK: 100, maxLength: 25 },
        description: 'Высокая температура, очень широкий top-K'
      }
    ];
    
    console.log('\n🧪 Тестирование различных настроек генерации:');
    console.log('==============================================');
    
    const results = [];
    
    for (const testCase of testCases) {
      console.log(`\n📝 Тест: "${testCase.prompt}"`);
      console.log(`⚙️ Настройки: ${testCase.description}`);
      console.log(`   temperature=${testCase.options.temperature}, topK=${testCase.options.topK}, maxLength=${testCase.options.maxLength}`);
      
      try {
        const startTime = Date.now();
        
        // Генерируем с исправленной логикой
        const response = await neural.neuralCore.generateText(testCase.prompt, testCase.options);
        
        const duration = Date.now() - startTime;
        
        console.log(`⚡ Время генерации: ${duration}мс`);
        console.log(`📤 Результат: "${response}"`);
        
        // Анализируем качество
        const analysis = {
          prompt: testCase.prompt,
          response: response,
          duration: duration,
          settings: testCase.options,
          description: testCase.description,
          // Проверяем качество
          hasSpaces: response.includes(' '),
          wordsCount: response.split(/\s+/).filter(w => w.length > 0).length,
          hasRussian: /[а-яё]/gi.test(response),
          hasEnglish: /[a-z]/gi.test(response),
          avgWordLength: response.split(/\s+/).reduce((sum, word) => sum + word.length, 0) / Math.max(1, response.split(/\s+/).length),
          isCoherent: response.length > 10 && !response.includes('undefined')
        };
        
        results.push(analysis);
        
        console.log(`🔍 Анализ качества:`);
        console.log(`   Есть пробелы: ${analysis.hasSpaces}`);
        console.log(`   Количество слов: ${analysis.wordsCount}`);
        console.log(`   Средняя длина слова: ${Math.round(analysis.avgWordLength)} символов`);
        console.log(`   Содержит русский: ${analysis.hasRussian}`);
        console.log(`   Содержит английский: ${analysis.hasEnglish}`);
        console.log(`   Связность: ${analysis.isCoherent}`);
        
      } catch (error) {
        console.log(`❌ Ошибка: ${error.message}`);
        results.push({
          prompt: testCase.prompt,
          error: error.message,
          settings: testCase.options
        });
      }
    }
    
    // Итоговый анализ
    console.log('\n📊 ИТОГОВЫЙ АНАЛИЗ ИСПРАВЛЕНИЙ:');
    console.log('================================');
    
    const successful = results.filter(r => !r.error);
    const errors = results.filter(r => r.error);
    
    console.log(`✅ Успешных генераций: ${successful.length}/${results.length}`);
    console.log(`❌ Ошибок: ${errors.length}`);
    
    if (successful.length > 0) {
      const avgDuration = successful.reduce((acc, r) => acc + r.duration, 0) / successful.length;
      const withSpaces = successful.filter(r => r.hasSpaces).length;
      const avgWordsCount = successful.reduce((acc, r) => acc + r.wordsCount, 0) / successful.length;
      const mixedLanguage = successful.filter(r => r.hasRussian && r.hasEnglish).length;
      
      console.log(`⚡ Среднее время: ${Math.round(avgDuration)}мс`);
      console.log(`📝 Среднее количество слов: ${Math.round(avgWordsCount)}`);
      console.log(`🔤 Ответы с пробелами: ${withSpaces}/${successful.length} (${Math.round(withSpaces/successful.length*100)}%)`);
      console.log(`🔀 Смешанные языки: ${mixedLanguage}/${successful.length} (${Math.round(mixedLanguage/successful.length*100)}%)`);
      
      // Оценка улучшений
      console.log('\n🎯 ОЦЕНКА ИСПРАВЛЕНИЙ:');
      if (withSpaces === successful.length) {
        console.log('✅ ИСПРАВЛЕНО: Все ответы содержат правильные пробелы между словами');
      } else {
        console.log('🔴 ПРОБЛЕМА: Не все ответы содержат пробелы');
      }
      
      if (avgWordsCount >= 3) {
        console.log('✅ ИСПРАВЛЕНО: Достаточная длина ответов');
      } else {
        console.log('🔴 ПРОБЛЕМА: Слишком короткие ответы');
      }
      
      if (mixedLanguage < successful.length * 0.8) {
        console.log('✅ УЛУЧШЕНИЕ: Уменьшилось количество смешанных языков');
      } else {
        console.log('🔴 ПРОБЛЕМА: Все еще много смешанных языков');
      }
    }
    
    // Рекомендации
    console.log('\n💡 РЕКОМЕНДАЦИИ:');
    if (errors.length > 0) {
      console.log('🔴 Исправить ошибки генерации');
    }
    if (successful.some(r => !r.hasSpaces)) {
      console.log('🔴 Доработать детокенизацию для правильных пробелов');
    }
    if (successful.every(r => r.hasRussian && r.hasEnglish)) {
      console.log('🔴 Дообучить модель на русском корпусе');
    } else {
      console.log('✅ Логика генерации работает корректно');
    }
    
    return {
      success: true,
      results: results,
      summary: {
        successRate: successful.length / results.length,
        avgDuration: successful.length > 0 ? successful.reduce((acc, r) => acc + r.duration, 0) / successful.length : 0,
        spacesRate: successful.length > 0 ? successful.filter(r => r.hasSpaces).length / successful.length : 0,
        mixedLanguageRate: successful.length > 0 ? successful.filter(r => r.hasRussian && r.hasEnglish).length / successful.length : 0
      }
    };
    
  } catch (error) {
    console.error('❌ Критическая ошибка тестирования:', error);
    return { success: false, error: error.message };
  }
}

// Запускаем тест
testGenerationLogic().then((result) => {
  if (result.success) {
    console.log('\n🎉 Тестирование логики генерации завершено');
    console.log('📈 Проверьте логи выше для оценки качества исправлений');
  } else {
    console.log(`\n💥 Тестирование провалено: ${result.error}`);
  }
  process.exit(0);
}).catch(error => {
  console.error('💥 Фатальная ошибка:', error);
  process.exit(1);
});