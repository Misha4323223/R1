
#!/usr/bin/env node

/**
 * УМНОЕ СОКРАЩЕНИЕ СЛОВАРЯ ДО 1500 ТОКЕНОВ
 * Сохраняет самые важные токены для BOOOMERANGS
 */

const fs = require('fs');
const path = require('path');

function reduceVocabulary() {
  console.log('🔥 Сокращение словаря до 1500 токенов...');
  
  // Загружаем полный словарь
  const vocabPath = './neural-models/vocabulary-10k.json';
  const vocabData = JSON.parse(fs.readFileSync(vocabPath, 'utf8'));
  
  console.log(`📚 Загружен словарь: ${vocabData.size} токенов`);
  
  // Приоритетные токены для сохранения
  const priorityTokens = [
    // Специальные токены
    '<PAD>', '<UNK>', '<BOS>', '<EOS>', '<MASK>', '<START>', '<END>', '<NEWLINE>', '<TAB>', '<SPACE>',
    
    // Базовые русские слова
    'и', 'в', 'не', 'на', 'я', 'быть', 'он', 'с', 'что', 'а', 'по', 'это', 'она', 'к', 'но', 'они', 'мы', 'как', 'из', 'у', 'то', 'за', 'свой', 'так', 'вы', 'ты', 'его', 'себя', 'может', 'если', 'где', 'или', 'есть', 'время', 'очень', 'еще', 'бы', 'только', 'уже', 'здесь', 'когда', 'даже', 'всё', 'от', 'до', 'их', 'нет', 'при', 'была', 'весь', 'будет', 'день', 'через', 'под', 'над', 'без', 'года', 'раз', 'два', 'рука', 'после', 'другой', 'жизнь',
    
    // Базовые английские слова
    'the', 'be', 'to', 'of', 'and', 'a', 'in', 'that', 'have', 'i', 'it', 'for', 'not', 'on', 'with', 'he', 'as', 'you', 'do', 'at', 'this', 'but', 'his', 'by', 'from', 'they', 'we', 'say', 'her', 'she', 'or', 'an', 'will', 'my', 'one', 'all', 'would', 'there', 'their', 'what', 'so', 'up', 'out', 'if', 'about', 'who', 'get', 'which', 'go', 'me', 'when', 'make', 'can', 'like', 'time', 'no', 'just', 'him', 'know', 'take', 'people', 'into', 'year', 'your', 'good', 'some', 'could', 'them', 'see', 'other', 'than', 'then', 'now', 'look', 'only', 'come', 'over', 'think', 'also', 'back', 'after', 'use', 'two', 'how', 'our', 'work', 'first', 'well', 'way', 'even', 'new', 'want', 'because', 'any', 'these', 'give', 'day', 'most', 'us',
    
    // BOOOMERANGS специфичные
    'booomerangs', 'нейросеть', 'генерация', 'векторизация', 'вышивка', 'изображение', 'дизайн', 'творчество', 'искусственный', 'интеллект', 'помощник', 'создание', 'обработка', 'конвертация', 'формат', 'качество', 'цвет', 'палитра', 'контур', 'форма', 'размер', 'svg', 'png', 'jpg', 'dst', 'pes', 'jef',
    
    // Частые глаголы
    'делать', 'сказать', 'говорить', 'знать', 'стать', 'видеть', 'хотеть', 'идти', 'думать', 'работать', 'жить', 'понимать', 'получать', 'любить', 'давать', 'играть', 'читать', 'писать', 'слушать', 'смотреть', 'учиться', 'помогать', 'создавать', 'изучать',
    
    // Числа 0-100
    '0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14', '15', '16', '17', '18', '19', '20', '25', '30', '40', '50', '60', '70', '80', '90', '100',
    
    // Пунктуация
    '.', ',', '!', '?', ';', ':', '"', "'", '(', ')', '[', ']', '{', '}', '-', '_', '+', '=', '*', '/', '\\', '|', '@', '#', '$', '%', '^', '&', '<', '>', '~', '`',
    
    // Буквы
    'а', 'б', 'в', 'г', 'д', 'е', 'ё', 'ж', 'з', 'и', 'й', 'к', 'л', 'м', 'н', 'о', 'п', 'р', 'с', 'т', 'у', 'ф', 'х', 'ц', 'ч', 'ш', 'щ', 'ъ', 'ы', 'ь', 'э', 'ю', 'я',
    'a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'l', 'm', 'n', 'o', 'p', 'q', 'r', 's', 't', 'u', 'v', 'w', 'x', 'y', 'z',
    
    // IT термины
    'программа', 'код', 'data', 'система', 'algorithm', 'интернет', 'сайт', 'приложение', 'software', 'hardware', 'network', 'сервер', 'клиент', 'api', 'функция', 'переменная', 'массив', 'объект', 'класс', 'метод', 'библиотека', 'модуль', 'файл', 'папка'
  ];
  
  // Создаем новый сокращенный словарь
  const newVocabulary = {};
  const newReverseVocabulary = {};
  let newIndex = 0;
  
  // Сначала добавляем приоритетные токены
  for (const token of priorityTokens) {
    if (vocabData.vocabulary[token] !== undefined && newIndex < 1500) {
      newVocabulary[token] = newIndex;
      newReverseVocabulary[newIndex] = token;
      newIndex++;
    }
  }
  
  console.log(`✅ Добавлено приоритетных токенов: ${newIndex}`);
  
  // Добавляем оставшиеся токены до лимита 1500
  const remainingTokens = Object.keys(vocabData.vocabulary)
    .filter(token => !priorityTokens.includes(token))
    .sort((a, b) => vocabData.vocabulary[a] - vocabData.vocabulary[b]); // Сортируем по исходному индексу
  
  for (const token of remainingTokens) {
    if (newIndex >= 1500) break;
    newVocabulary[token] = newIndex;
    newReverseVocabulary[newIndex] = token;
    newIndex++;
  }
  
  console.log(`✅ Добавлено дополнительных токенов: ${newIndex - priorityTokens.length}`);
  
  // Создаем новый объект словаря
  const newVocabData = {
    vocabulary: newVocabulary,
    reverseVocabulary: newReverseVocabulary,
    size: newIndex,
    created: new Date().toISOString(),
    reducedFrom: vocabData.size,
    note: "Сокращенный словарь для BOOOMERANGS - 1500 самых важных токенов"
  };
  
  // Сохраняем сокращенный словарь
  fs.writeFileSync(vocabPath, JSON.stringify(newVocabData, null, 2));
  
  console.log(`🎉 Словарь успешно сокращен!`);
  console.log(`📊 Было: ${vocabData.size} токенов`);
  console.log(`📊 Стало: ${newVocabData.size} токенов`);
  console.log(`💾 Сохранено в: ${vocabPath}`);
  
  return newVocabData;
}

// Запуск
if (require.main === module) {
  try {
    reduceVocabulary();
    console.log('\n🚀 Готово! Словарь сокращен до 1500 токенов');
  } catch (error) {
    console.error('❌ Ошибка:', error.message);
    process.exit(1);
  }
}

module.exports = { reduceVocabulary };
