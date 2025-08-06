/**
 * СОЗДАНИЕ ОБУЧАЮЩЕГО КОРПУСА
 * Создает русский корпус для обучения BPE токенизатора
 */

const fs = require('fs');
const { EXTENDED_RUSSIAN_CORPUS } = require('./extended-russian-corpus.cjs');

function createTrainingCorpus() {
  console.log('📚 Создание русского обучающего корпуса...');
  
  // Собираем все тексты из корпуса
  const allTexts = [];
  
  for (const pair of EXTENDED_RUSSIAN_CORPUS) {
    allTexts.push(pair.input);
    allTexts.push(pair.output);
  }
  
  // Добавляем дополнительные русские тексты
  const additionalTexts = [
    "Привет как дела что нового интересного",
    "Программирование это создание алгоритмов и структур данных",
    "Нейронные сети имитируют работу человеческого мозга",
    "Искусственный интеллект помогает решать сложные задачи",
    "Машинное обучение анализирует большие объемы данных",
    "Компьютерные технологии развиваются очень быстро",
    "Русский язык имеет богатую морфологию и грамматику",
    "Образование и наука важны для развития общества",
    "Творчество и искусство вдохновляют людей на новые идеи",
    "Здоровье и спорт укрепляют тело и дух человека"
  ];
  
  allTexts.push(...additionalTexts);
  
  // Создаем финальный корпус
  const corpusText = allTexts.join('\n');
  
  console.log(`✅ Создан корпус: ${allTexts.length} текстов, ${corpusText.length} символов`);
  
  // Сохраняем корпус в файл
  fs.writeFileSync('./russian-training-corpus-mega.txt', corpusText, 'utf8');
  console.log('💾 Корпус сохранен в russian-training-corpus-mega.txt');
  
  return corpusText;
}

if (require.main === module) {
  createTrainingCorpus();
}

module.exports = { createTrainingCorpus };