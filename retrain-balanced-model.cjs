#!/usr/bin/env node

/**
 * ПЕРЕОБУЧЕНИЕ МОДЕЛИ НА СБАЛАНСИРОВАННОМ КОРПУСЕ
 * Убираем доминирование текстов о китах и добавляем разнообразные диалоги
 */

console.log('🎓 [RETRAINING] Переобучаем модель на сбалансированном корпусе...');

async function retrainBalancedModel() {
  try {
    // Создаем сбалансированный тренировочный корпус
    const balancedCorpus = `
Диалоги и общение:
как дела отлично спасибо
привет здравствуйте добро пожаловать
что нового ничего особенного обычная жизнь
как жизнь хорошо все нормально спасибо
расскажи что-то интересное с удовольствием
чем занимаешься работаю учусь отдыхаю
какие планы думаю поехать погулять встретиться
что делаешь читаю смотрю фильм готовлю
как настроение отличное хорошее бодрое
увидимся завтра до свидания пока

Простые вопросы и ответы:
что это такое это предмет вещь объект
где находится здесь там рядом далеко
когда будет скоро позже завтра вечером
почему так потому что по причине из-за
как сделать нужно взять поставить включить
можно ли да конечно нет нельзя может быть
сколько стоит дорого дешево бесплатно цена
кто это человек друг знакомый коллега

Повседневная жизнь:
утром завтракаю иду на работу учебу
днем обедаю работаю встречаюсь гуляю
вечером ужинаю отдыхаю смотрю телевизор
ночью сплю читаю думаю планирую
выходные провожу дома с семьей друзьями
покупки в магазине продукты одежда техника
транспорт автобус машина метро такси
погода солнечная дождливая облачная ветреная

Эмоции и чувства:
рад счастлив доволен восхищен удивлен
грустно печально расстроен огорчен
злой сердитый недовольный раздражен
спокойно умиротворенно расслабленно тихо
интересно любопытно захватывающе увлекательно
скучно однообразно монотонно утомительно
волнуюсь переживаю беспокоюсь нервничаю
уверен убежден точно знаю определенно

Простые действия:
иду еду лечу плыву бегу ползу
беру даю получаю отдаю держу кладу
смотрю вижу наблюдаю изучаю рассматриваю
слушаю слышу говорю рассказываю объясняю
думаю размышляю анализирую понимаю соображаю
чувствую ощущаю испытываю переживаю
делаю создаю строю ремонтирую убираю
`;

    // Инициализация
    const { initializeGlobalComponents, getGlobalTokenizer, getGlobalNeuralCore } = require('./server/neural-core-singleton.cjs');
    await initializeGlobalComponents();
    
    const tokenizer = getGlobalTokenizer();
    const neuralCore = getGlobalNeuralCore();
    
    console.log('✅ [INIT] Глобальные компоненты инициализированы');
    
    // Разбиваем корпус на предложения
    const sentences = balancedCorpus
      .split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 3 && !line.includes(':'))
      .slice(0, 100); // Ограничиваем количество для быстрого обучения
      
    console.log(`📚 [CORPUS] Подготовлено ${sentences.length} предложений для обучения`);
    
    // Очищаем старые ассоциации
    if (neuralCore.semanticMappings) {
      neuralCore.semanticMappings.clear();
      console.log('🧹 [CLEANUP] Очистили старые семантические ассоциации');
    }
    
    // Обучаем на новом корпусе
    console.log('🎓 [TRAINING] Начинаем переобучение...');
    let trainedCount = 0;
    
    for (let i = 0; i < sentences.length - 1; i += 2) {
      const input = sentences[i];
      const output = sentences[i + 1] || sentences[i];
      
      if (input.length > 2 && output.length > 2) {
        try {
          // Токенизируем
          const inputTokens = tokenizer.tokenize(input);
          const outputTokens = tokenizer.tokenize(output);
          
          if (inputTokens.length > 0 && outputTokens.length > 0 && inputTokens.length < 10) {
            // Создаем простую ассоциацию
            const key = inputTokens.join('-');
            neuralCore.semanticMappings = neuralCore.semanticMappings || new Map();
            neuralCore.semanticMappings.set(key, output);
            
            trainedCount++;
            
            if (trainedCount % 10 === 0) {
              console.log(`📈 [PROGRESS] Обучено ${trainedCount} ассоциаций`);
            }
          }
        } catch (error) {
          console.warn(`⚠️ [SKIP] Пропуск: ${input} → ${error.message}`);
        }
      }
    }
    
    console.log(`✅ [TRAINING] Переобучение завершено: ${trainedCount} новых ассоциаций`);
    
    // Тестируем на фразе "как жизнь"
    console.log('\n🧪 [TEST] Тестируем "как жизнь" после переобучения...');
    const testTokens = tokenizer.tokenize("как жизнь");
    const testKey = testTokens.join('-');
    
    if (neuralCore.semanticMappings.has(testKey)) {
      const response = neuralCore.semanticMappings.get(testKey);
      console.log(`✅ [SUCCESS] "как жизнь" → "${response}"`);
    } else {
      // Генерируем через нейросеть
      const generatedTokens = await neuralCore.generateTokensOnly(testTokens, {
        maxTokens: 10,
        temperature: 0.7
      });
      
      const result = tokenizer.detokenize(generatedTokens);
      console.log(`🧠 [NEURAL] "как жизнь" → "${result}"`);
    }
    
    return true;
    
  } catch (error) {
    console.error('❌ [ОШИБКА]:', error.message);
    return false;
  }
}

// Запускаем переобучение
retrainBalancedModel().then(success => {
  if (success) {
    console.log('\n🏆 [ИТОГ] Переобучение завершено успешно');
    process.exit(0);
  } else {
    console.log('\n💥 [ИТОГ] Ошибка при переобучении');
    process.exit(1);
  }
}).catch(error => {
  console.error('💥 [ИТОГ] Критическая ошибка:', error);
  process.exit(1);
});