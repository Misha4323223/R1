/**
 * Тест статуса нейросистемы и качества генерации
 */

const fs = require('fs');

async function testNeuralStatus() {
  console.log('🧪 Тестирование статуса нейросистемы...');
  
  try {
    // Инициализируем систему
    console.log('🚀 Инициализация нейросистемы...');
    
    const neuralModule = require('./server/neural-integration.cjs');
    await neuralModule.initializeNeuralIntegration();
    const neural = neuralModule.getGlobalNeuralIntegration();
    
    if (!neural || !neural.neuralCore) {
      throw new Error('Нейросистема не готова');
    }
    
    console.log('✅ Нейросистема готова');
    console.log(`📊 Параметры модели: ${neural.neuralCore.model ? neural.neuralCore.model.countParams() : 'N/A'}`);
    console.log(`📚 Размер словаря: ${neural.neuralCore.vocabSize || 'N/A'}`);
    
    // Тестируем генерацию
    console.log('\n🧪 Тестирование генерации текста:');
    
    const testCases = [
      'Привет!',
      'Как дела?',
      'Что такое программирование?',
      'Расскажи о технологиях',
      'Машинное обучение'
    ];
    
    const results = [];
    
    for (const testCase of testCases) {
      try {
        console.log(`\n📝 Тест: "${testCase}"`);
        
        const startTime = Date.now();
        const response = await neural.neuralCore.generateText(testCase, {
          maxLength: 30,
          temperature: 0.8
        });
        const duration = Date.now() - startTime;
        
        console.log(`⚡ Время: ${duration}мс`);
        console.log(`📤 Результат: "${response}"`);
        
        // Анализируем качество
        const hasRussian = /[а-яё]/gi.test(response);
        const hasEnglish = /[a-z]/gi.test(response);
        const hasMixed = hasRussian && hasEnglish;
        const isCoherent = response.length > 10 && !/[0-9]{3,}/.test(response);
        
        const quality = {
          prompt: testCase,
          response: response,
          duration: duration,
          hasRussian,
          hasEnglish,
          hasMixed,
          isCoherent,
          length: response.length
        };
        
        results.push(quality);
        
        console.log(`🔍 Анализ: русский=${hasRussian}, английский=${hasEnglish}, смешанный=${hasMixed}, связный=${isCoherent}`);
        
      } catch (error) {
        console.log(`❌ Ошибка: ${error.message}`);
        results.push({
          prompt: testCase,
          error: error.message
        });
      }
    }
    
    // Итоговый отчет
    console.log('\n📊 ИТОГОВЫЙ ОТЧЕТ:');
    console.log('==================');
    
    const successful = results.filter(r => !r.error);
    const errors = results.filter(r => r.error);
    
    console.log(`✅ Успешных генераций: ${successful.length}/${results.length}`);
    console.log(`❌ Ошибок: ${errors.length}`);
    
    if (successful.length > 0) {
      const avgDuration = successful.reduce((acc, r) => acc + r.duration, 0) / successful.length;
      const mixedResponses = successful.filter(r => r.hasMixed).length;
      const coherentResponses = successful.filter(r => r.isCoherent).length;
      const avgLength = successful.reduce((acc, r) => acc + r.length, 0) / successful.length;
      
      console.log(`⚡ Среднее время генерации: ${Math.round(avgDuration)}мс`);
      console.log(`📏 Средняя длина ответа: ${Math.round(avgLength)} символов`);
      console.log(`🔀 Смешанные ответы: ${mixedResponses}/${successful.length} (${Math.round(mixedResponses/successful.length*100)}%)`);
      console.log(`🧠 Связные ответы: ${coherentResponses}/${successful.length} (${Math.round(coherentResponses/successful.length*100)}%)`);
      
      // Оценка необходимости дообучения
      const needsRetraining = mixedResponses > successful.length * 0.5;
      
      console.log('\n🎯 РЕКОМЕНДАЦИИ:');
      if (needsRetraining) {
        console.log('🔴 ТРЕБУЕТСЯ ДООБУЧЕНИЕ на качественном русском корпусе');
        console.log('   - Много смешанных языков в ответах');
        console.log('   - Токены склеиваются некорректно');
        console.log('   - Необходимо переобучить модель на training-corpus.txt');
      } else {
        console.log('🟢 Модель работает удовлетворительно');
        console.log('   - Генерация происходит корректно');
        console.log('   - Минимум смешанных языков');
      }
    }
    
    // Сохраняем отчет
    const report = {
      timestamp: new Date().toISOString(),
      systemStatus: 'working',
      modelParams: neural.neuralCore.model ? neural.neuralCore.model.countParams() : null,
      vocabSize: neural.neuralCore.vocabSize,
      testResults: results,
      summary: {
        successRate: successful.length / results.length,
        avgDuration: successful.reduce((acc, r) => acc + r.duration, 0) / successful.length,
        mixedLanguageRate: successful.filter(r => r.hasMixed).length / successful.length,
        coherenceRate: successful.filter(r => r.isCoherent).length / successful.length
      }
    };
    
    fs.writeFileSync('./neural-test-report.json', JSON.stringify(report, null, 2));
    console.log('\n💾 Отчет сохранен в neural-test-report.json');
    
    return report;
    
  } catch (error) {
    console.error('❌ Критическая ошибка тестирования:', error);
    return null;
  }
}

// Запускаем тест
testNeuralStatus().then((report) => {
  if (report) {
    console.log('\n🎉 Тестирование завершено успешно');
  } else {
    console.log('\n💥 Тестирование провалено');
  }
  process.exit(0);
}).catch(error => {
  console.error('💥 Фатальная ошибка:', error);
  process.exit(1);
});