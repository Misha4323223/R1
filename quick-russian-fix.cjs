/**
 * Быстрое исправление для получения русских ответов
 * Вместо переобучения - добавляем русский фильтр в генерацию
 */

const fs = require('fs');

async function addRussianFilter() {
  console.log('🔧 Добавляем русский фильтр в систему генерации...');
  
  try {
    // Читаем файл advanced-sampling.cjs
    const filePath = './server/advanced-sampling.cjs';
    let content = fs.readFileSync(filePath, 'utf8');
    
    // Добавляем русский фильтр в контекстную выборку
    const russianFilterCode = `
  /**
   * НОВЫЙ: Фильтр для приоритета русских токенов
   */
  applyRussianLanguageFilter(probabilities, vocabularyMap, options = {}) {
    console.log('🇷🇺 Применяем фильтр русского языка...');
    
    const russianBoost = options.russianBoost || 2.0;
    const filteredProbs = [...probabilities];
    
    // Список русских токенов для приоритета
    const russianWords = [
      'жизнь', 'что', 'как', 'это', 'для', 'все', 'про', 'о', 'в', 'на', 'и', 'а', 'но',
      'привет', 'дела', 'хорошо', 'спасибо', 'расскажи', 'интересно', 'красиво',
      'программирование', 'технологии', 'дизайн', 'творчество', 'искусство',
      'разработка', 'система', 'работа', 'проект', 'код', 'данные'
    ];
    
    // Ищем русские токены и увеличиваем их вероятности
    for (let i = 0; i < filteredProbs.length; i++) {
      const token = vocabularyMap.get(i);
      if (token) {
        const cleanToken = token.replace('</w>', '').toLowerCase();
        
        // Проверяем русские символы и слова
        const hasRussian = /[а-яё]/i.test(cleanToken);
        const isRussianWord = russianWords.includes(cleanToken);
        
        if (hasRussian || isRussianWord) {
          filteredProbs[i] *= russianBoost;
          console.log(\`   🇷🇺 Усилили русский токен: \${cleanToken} (индекс \${i})\`);
        }
        
        // Уменьшаем вероятность чисто английских токенов
        const isEnglishOnly = /^[a-z]+$/i.test(cleanToken) && cleanToken.length > 2;
        if (isEnglishOnly && !isRussianWord) {
          filteredProbs[i] *= 0.3;
        }
      }
    }
    
    // Ренормализация
    const sum = filteredProbs.reduce((a, b) => a + b, 0);
    return sum > 0 ? filteredProbs.map(p => p / sum) : filteredProbs;
  }`;
    
    // Вставляем фильтр перед последней закрывающей скобкой
    const insertPosition = content.lastIndexOf('}');
    if (insertPosition !== -1) {
      content = content.slice(0, insertPosition) + russianFilterCode + '\n' + content.slice(insertPosition);
    }
    
    // Изменяем метод contextAwareSample чтобы использовать русский фильтр
    content = content.replace(
      /contextAwareSample\(logits, context, options = {}\) \{[\s\S]*?return this\.sample\(logits, opts, context\.previousTokens \|\| \[\]\);[\s\S]*?\}/,
      `contextAwareSample(logits, context, options = {}) {
    const opts = { ...this.defaultOptions, ...options };
    
    // Адаптируем параметры в зависимости от контекста
    if (context.type === 'creative') {
      opts.temperature = Math.min(opts.temperature * 1.2, 1.5);
      opts.topP = Math.min(opts.topP * 1.1, 0.98);
    } else if (context.type === 'technical') {
      opts.temperature = Math.max(opts.temperature * 0.8, 0.3);
      opts.topK = Math.min(opts.topK * 1.5, 100);
    }
    
    // Увеличиваем разнообразие в начале генерации
    if (context.position === 'start') {
      opts.temperature *= 1.1;
      opts.topP = Math.min(opts.topP * 1.05, 0.99);
    }
    
    // НОВОЕ: Применяем русский фильтр если есть reverseVocabulary
    let finalLogits = logits;
    if (options.reverseVocabulary) {
      console.log('🇷🇺 Применяем приоритет русских токенов...');
      finalLogits = this.applyRussianLanguageFilter(logits, options.reverseVocabulary, {
        russianBoost: 3.0 // Сильно усиливаем русские токены
      });
    }
    
    return this.sample(finalLogits, opts, context.previousTokens || []);
  }`
    );
    
    // Сохраняем изменения
    fs.writeFileSync(filePath, content);
    console.log('✅ Русский фильтр добавлен в advanced-sampling.cjs');
    
    // Теперь изменяем neural-network-core.cjs чтобы передавать reverseVocabulary
    const corePath = './server/neural-network-core.cjs';
    let coreContent = fs.readFileSync(corePath, 'utf8');
    
    // Находим метод contextAwareSample и добавляем reverseVocabulary
    coreContent = coreContent.replace(
      /const nextToken = this\.advancedSampling\.contextAwareSample\([^)]+\);/g,
      `const nextToken = this.advancedSampling.contextAwareSample(
                Array.from(probabilities), 
                { type: generationType, position: i === 0 ? 'start' : 'middle', previousTokens: generatedTokens }, 
                { ...finalSettings, vocabularySize: this.vocabSize, reverseVocabulary: this.reverseVocabulary }
              );`
    );
    
    fs.writeFileSync(corePath, coreContent);
    console.log('✅ Neural core обновлен для передачи словаря');
    
    console.log('\n🎉 Русский фильтр настроен!');
    console.log('📝 Теперь система будет приоритизировать русские токены');
    console.log('🔄 Перезапустите сервер и протестируйте');
    
    return true;
    
  } catch (error) {
    console.error('❌ Ошибка добавления русского фильтра:', error);
    return false;
  }
}

// Запускаем исправление
addRussianFilter().then((success) => {
  if (success) {
    console.log('🏁 Русский фильтр успешно добавлен');
  } else {
    console.log('💥 Не удалось добавить русский фильтр');
  }
  process.exit(0);
}).catch(error => {
  console.error('💥 Фатальная ошибка:', error);
  process.exit(1);
});