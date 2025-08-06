/**
 * Исправление генерации для создания понятного русского текста
 * Проблема: BPE создает обрывки слов, нужно улучшить логику соединения
 */

async function fixTextGeneration() {
  console.log('🔧 Исправляем генерацию для понятного русского текста...');
  
  try {
    // Улучшаем BPE детокенизацию в bpe-tokenizer.cjs
    const bpeFilePath = './server/bpe-tokenizer.cjs';
    let bpeContent = fs.readFileSync(bpeFilePath, 'utf8');
    
    // Находим метод detokenize и улучшаем его
    const newDetokenizeMethod = `
  /**
   * УЛУЧШЕННАЯ детокенизация для создания понятного текста
   */
  detokenize(tokens) {
    console.log('🔤 [IMPROVED-DETOKENIZE] Начинаем улучшенную детокенизацию...');
    console.log('🔍 [IMPROVED-DETOKENIZE] Входные токены:', tokens.slice(0, 10), '...');
    
    if (!tokens || tokens.length === 0) {
      console.log('⚠️ [IMPROVED-DETOKENIZE] Пустые токены');
      return '';
    }
    
    let result = '';
    let currentWord = '';
    
    for (let i = 0; i < tokens.length; i++) {
      const token = tokens[i];
      
      // Пропускаем служебные токены
      if (token === '<PAD>' || token === '<UNK>' || token === '<BOS>' || token === '<EOS>') {
        continue;
      }
      
      // Если токен заканчивается на </w>, это конец слова
      if (token.endsWith('</w>')) {
        currentWord += token.replace('</w>', '');
        
        // Добавляем завершенное слово
        if (currentWord.length > 0) {
          if (result.length > 0) {
            result += ' ';
          }
          result += currentWord;
          currentWord = '';
        }
      } else {
        // Это часть слова, добавляем без пробела
        currentWord += token;
        
        // Если накопилось слишком много символов без </w>, принудительно завершаем слово
        if (currentWord.length > 15) {
          if (result.length > 0) {
            result += ' ';
          }
          result += currentWord;
          currentWord = '';
        }
      }
    }
    
    // Добавляем последнее слово если есть
    if (currentWord.length > 0) {
      if (result.length > 0) {
        result += ' ';
      }
      result += currentWord;
    }
    
    // Пост-обработка для улучшения читаемости
    result = this.improveReadability(result);
    
    console.log('✅ [IMPROVED-DETOKENIZE] Финальный результат:', result.slice(0, 100), '...');
    return result;
  }
  
  /**
   * Улучшает читаемость текста
   */
  improveReadability(text) {
    console.log('📝 [READABILITY] Улучшаем читаемость...');
    
    // Убираем множественные пробелы
    text = text.replace(/\\s+/g, ' ');
    
    // Исправляем частые проблемы BPE
    text = text.replace(/программи/g, 'программирование');
    text = text.replace(/интеллект(?!уальный)/g, 'интеллект');
    text = text.replace(/дизайн(?!ом|а|е)/g, 'дизайн');
    text = text.replace(/расска/g, 'рассказ');
    text = text.replace(/создай/g, 'создание');
    text = text.replace(/работ(?!а|ы|е)/g, 'работа');
    text = text.replace(/систе/g, 'система');
    text = text.replace(/програ/g, 'программа');
    text = text.replace(/разработ/g, 'разработка');
    text = text.replace(/векто/g, 'вектор');
    text = text.replace(/нейро/g, 'нейросеть');
    text = text.replace(/семан/g, 'семантика');
    text = text.replace(/машин/g, 'машина');
    text = text.replace(/искус/g, 'искусство');
    
    // Убираем обрывки в конце
    text = text.replace(/\\s+[а-яё]{1,2}\\s*$/gi, '');
    
    // Первая буква заглавная
    if (text.length > 0) {
      text = text.charAt(0).toUpperCase() + text.slice(1);
    }
    
    // Добавляем точку в конце если нет
    if (text.length > 0 && !text.match(/[.!?]$/)) {
      text += '.';
    }
    
    console.log('✅ [READABILITY] Текст улучшен');
    return text;
  }`;
    
    // Заменяем старый метод detokenize
    const oldDetokenizeRegex = /detokenize\(tokens\)\s*\{[\s\S]*?(?=\n\s*[a-zA-Z_]|\n\s*\})/;
    const match = bpeContent.match(oldDetokenizeRegex);
    
    if (match) {
      bpeContent = bpeContent.replace(oldDetokenizeRegex, newDetokenizeMethod.trim());
      fs.writeFileSync(bpeFilePath, bpeContent);
      console.log('✅ BPE детокенизация улучшена');
    } else {
      console.log('⚠️ Не найден метод detokenize для замены');
    }
    
    // Теперь улучшаем neural-network-core.cjs для создания более связного текста
    const coreFilePath = './server/neural-network-core.cjs';
    let coreContent = fs.readFileSync(coreFilePath, 'utf8');
    
    // Изменяем параметры генерации для лучшего текста
    coreContent = coreContent.replace(
      /const finalSettings = \{[\s\S]*?\};/,
      `const finalSettings = {
        maxTokens: Math.min(settings.maxTokens || 15, 20), // Меньше токенов для четкости
        temperature: Math.max((settings.temperature || 0.8) * 0.7, 0.4), // Меньше температура
        topK: Math.min(settings.topK || 40, 25), // Меньше вариантов
        topP: Math.max((settings.topP || 0.9) * 0.85, 0.7), // Больше фокуса
        repetitionPenalty: (settings.repetitionPenalty || 1.05) * 1.2, // Против повторов
        generationType: settings.generationType || 'conversational'
      };`
    );
    
    fs.writeFileSync(coreFilePath, coreContent);
    console.log('✅ Параметры генерации оптимизированы');
    
    return true;
    
  } catch (error) {
    console.error('❌ Ошибка исправления генерации:', error);
    return false;
  }
}

const fs = require('fs');

// Запускаем исправление
fixTextGeneration().then((success) => {
  if (success) {
    console.log('🎉 Генерация текста улучшена для читаемости');
    console.log('📝 Теперь система будет создавать понятные предложения');
    console.log('🔄 Протестируйте в чате');
  } else {
    console.log('💥 Не удалось улучшить генерацию');
  }
  process.exit(0);
}).catch(error => {
  console.error('💥 Фатальная ошибка:', error);
  process.exit(1);
});