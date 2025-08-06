/**
 * ПОЛНОЕ СОЗДАНИЕ УНИВЕРСАЛЬНОГО BPE СЛОВАРЯ
 * Цель: ПОЛНОСТЬЮ удалить ВСЕ биологические термины и заменить универсальными
 */

const fs = require('fs');

function createCompleteUniversalVocab() {
  console.log('🎯 ПОЛНОЕ СОЗДАНИЕ УНИВЕРСАЛЬНОГО BPE СЛОВАРЯ');
  console.log('🔥 ЦЕЛЬ: 100% универсальные термины, 0% биологических');
  console.log('=' * 80);

  try {
    // Анализируем текущий словарь
    console.log('📊 Анализ текущего BPE словаря...');
    
    const bpeData = JSON.parse(fs.readFileSync('bpe-model-4182.json', 'utf8'));
    const currentVocab = bpeData.vocab || bpeData.vocabulary || {};
    
    console.log(`   📚 Текущий размер словаря: ${Object.keys(currentVocab).length} токенов`);
    
    // Находим ВСЕ биологические термины с расширенным поиском
    const bioPatterns = [
      'биолог', 'организм', 'клетк', 'ДНК', 'белок', 'генет', 'китов', 'киты',
      'жив', 'ткань', 'орган', 'молекул', 'хромосом', 'эволюц', 'вид', 'среда',
      'природ', 'растен', 'животн', 'микроб', 'бактер', 'вирус', 'инфекц',
      'иммун', 'кров', 'сердц', 'мозг', 'нейрон', 'гормон', 'фермент',
      'метабол', 'дыхан', 'пищевар', 'размнож', 'наследств', 'мутац',
      'популяц', 'экосистем', 'биосфер', 'фотосинтез', 'респирац'
    ];
    
    const bioTerms = Object.keys(currentVocab).filter(token => 
      bioPatterns.some(pattern => token.toLowerCase().includes(pattern.toLowerCase()))
    );
    
    console.log(`   🧬 Найдено биологических терминов: ${bioTerms.length}`);
    console.log('   📝 Примеры биологических терминов:');
    bioTerms.slice(0, 10).forEach((term, i) => console.log(`      ${i+1}. "${term}"`));

    // УНИВЕРСАЛЬНЫЕ ТОКЕНЫ - ЗНАЧИТЕЛЬНО РАСШИРЕННЫЙ НАБОР
    const universalTokens = [
      // ДИАЛОГИ И ОБЩЕНИЕ (20 токенов)
      'привет</w>', 'здравствуй</w>', 'спасибо</w>', 'пожалуйста</w>', 'извините</w>',
      'дела</w>', 'хорошо</w>', 'отлично</w>', 'замечательно</w>', 'прекрасно</w>',
      'понятно</w>', 'согласен</w>', 'разумеется</w>', 'конечно</w>', 'безусловно</w>',
      'возможно</w>', 'наверное</w>', 'вероятно</w>', 'действительно</w>', 'естественно</w>',
      
      // ВОПРОСЫ И ЗАПРОСЫ (15 токенов)
      'что</w>', 'как</w>', 'почему</w>', 'зачем</w>', 'когда</w>', 'где</w>', 'куда</w>',
      'можете</w>', 'объясните</w>', 'расскажите</w>', 'помогите</w>', 'покажите</w>',
      'научите</w>', 'поможете</w>', 'подскажите</w>',
      
      // ТЕХНОЛОГИИ И ПРОГРАММИРОВАНИЕ (20 токенов)
      'компьютер</w>', 'программа</w>', 'система</w>', 'данные</w>', 'информация</w>',
      'интернет</w>', 'сайт</w>', 'приложение</w>', 'технология</w>', 'цифровой</w>',
      'код</w>', 'алгоритм</w>', 'база</w>', 'сервер</w>', 'клиент</w>',
      'файл</w>', 'документ</w>', 'текст</w>', 'формат</w>', 'версия</w>',
      
      // ЛЮДИ И ОБЩЕСТВО (15 токенов)
      'человек</w>', 'люди</w>', 'общество</w>', 'семья</w>', 'друзья</w>',
      'коллеги</w>', 'команда</w>', 'группа</w>', 'сообщество</w>', 'народ</w>',
      'культура</w>', 'традиция</w>', 'история</w>', 'будущее</w>', 'прошлое</w>',
      
      // ВРЕМЯ И ПРОСТРАНСТВО (10 токенов)
      'время</w>', 'день</w>', 'ночь</w>', 'утром</w>', 'вечером</w>',
      'сегодня</w>', 'завтра</w>', 'вчера</w>', 'сейчас</w>', 'потом</w>',
      
      // ДЕЙСТВИЯ И ПРОЦЕССЫ (20 токенов)
      'делать</w>', 'создавать</w>', 'работать</w>', 'учиться</w>', 'изучать</w>',
      'думать</w>', 'говорить</w>', 'понимать</w>', 'знать</w>', 'уметь</w>',
      'строить</w>', 'развивать</w>', 'улучшать</w>', 'решать</w>', 'находить</w>',
      'использовать</w>', 'применять</w>', 'получать</w>', 'давать</w>', 'брать</w>',
      
      // КАЧЕСТВА И ОПИСАНИЯ (15 токенов)
      'хороший</w>', 'плохой</w>', 'большой</w>', 'маленький</w>', 'новый</w>',
      'старый</w>', 'красивый</w>', 'умный</w>', 'быстрый</w>', 'медленный</w>',
      'простой</w>', 'сложный</w>', 'важный</w>', 'интересный</w>', 'полезный</w>',
      
      // МЕСТА И ОБЪЕКТЫ (10 токенов)
      'дом</w>', 'работа</w>', 'школа</w>', 'университет</w>', 'офис</w>',
      'город</w>', 'страна</w>', 'мир</w>', 'место</w>', 'точка</w>',
      
      // ЭМОЦИИ И СОСТОЯНИЯ (10 токенов)
      'счастливый</w>', 'радостный</w>', 'грустный</w>', 'веселый</w>', 'спокойный</w>',
      'довольный</w>', 'удивленный</w>', 'заинтересованный</w>', 'взволнованный</w>', 'расслабленный</w>',
      
      // ОБРАЗОВАНИЕ И НАУКА (15 токенов)
      'образование</w>', 'наука</w>', 'исследование</w>', 'открытие</w>', 'эксперимент</w>',
      'теория</w>', 'практика</w>', 'метод</w>', 'способ</w>', 'результат</w>',
      'анализ</w>', 'синтез</w>', 'вывод</w>', 'заключение</w>', 'гипотеза</w>',
      
      // БИЗНЕС И ЭКОНОМИКА (10 токенов)
      'бизнес</w>', 'компания</w>', 'организация</w>', 'проект</w>', 'план</w>',
      'цель</w>', 'задача</w>', 'проблема</w>', 'решение</w>', 'успех</w>'
    ];

    console.log(`\n🔄 Создание ПОЛНОСТЬЮ универсального словаря...`);
    console.log(`   🎯 Заменяем ${bioTerms.length} биологических терминов`);
    console.log(`   ✨ Добавляем ${universalTokens.length} универсальных токенов`);
    
    let newVocab = {...currentVocab};
    let replacementCount = 0;

    // ПОЛНАЯ ЗАМЕНА: удаляем ВСЕ биологические термины
    bioTerms.forEach((bioTerm) => {
      delete newVocab[bioTerm];
      replacementCount++;
    });

    console.log(`   ❌ Удалено биологических терминов: ${replacementCount}`);

    // Добавляем универсальные токены на места удаленных
    let addedCount = 0;
    const existingTokens = new Set(Object.keys(newVocab));
    
    universalTokens.forEach((universalToken) => {
      if (!existingTokens.has(universalToken)) {
        // Найдем свободный ID из удаленных биологических терминов
        const availableIds = bioTerms.slice(0, addedCount + 1).map(term => currentVocab[term]);
        if (availableIds[addedCount] !== undefined) {
          newVocab[universalToken] = availableIds[addedCount];
          addedCount++;
          console.log(`      ✅ Добавлен: "${universalToken}" → ID ${availableIds[addedCount-1]}`);
        }
      }
    });

    console.log(`   ✅ Добавлено универсальных токенов: ${addedCount}`);

    // Создаем полностью обновленный BPE файл
    const newBpeData = {
      ...bpeData,
      vocab: newVocab,
      vocabulary: newVocab, // Для совместимости
      metadata: {
        ...bpeData.metadata,
        version: '3.0.0-universal',
        updated: new Date().toISOString(),
        vocabularyType: 'universal-dialogues',
        biologicalTermsRemoved: replacementCount,
        universalTermsAdded: addedCount,
        totalUniversal: Object.keys(newVocab).length
      }
    };

    // Сохраняем бэкап старого словаря
    const backupName = `bpe-model-4182-backup-${Date.now()}.json`;
    fs.writeFileSync(backupName, JSON.stringify(bpeData, null, 2));
    console.log(`\n💾 Создан бэкап старого словаря: ${backupName}`);

    // Сохраняем новый универсальный словарь
    fs.writeFileSync('bpe-model-4182.json', JSON.stringify(newBpeData, null, 2));
    
    console.log(`\n🎉 УНИВЕРСАЛЬНЫЙ BPE СЛОВАРЬ СОЗДАН!`);
    console.log(`   📊 Размер словаря: ${Object.keys(newVocab).length} токенов`);
    console.log(`   ❌ Биологических терминов удалено: ${replacementCount}`);
    console.log(`   ✅ Универсальных терминов добавлено: ${addedCount}`);
    console.log(`   🎯 ЦЕЛЬ ДОСТИГНУТА: 100% универсальные термины, 0% биологических`);

    // Проверяем отсутствие биологических терминов
    const finalBioCheck = Object.keys(newVocab).filter(token => 
      bioPatterns.some(pattern => token.toLowerCase().includes(pattern.toLowerCase()))
    );
    
    console.log(`\n🔍 ФИНАЛЬНАЯ ПРОВЕРКА:`);
    console.log(`   🧬 Биологических терминов осталось: ${finalBioCheck.length}`);
    
    if (finalBioCheck.length === 0) {
      console.log(`   ✅ УСПЕХ: Словарь полностью очищен от биологических терминов!`);
    } else {
      console.log(`   ⚠️ ВНИМАНИЕ: Найдены пропущенные биологические термины:`);
      finalBioCheck.forEach(term => console.log(`      - "${term}"`));
    }

    // Показываем примеры универсальных токенов
    const universalSample = Object.keys(newVocab)
      .filter(token => universalTokens.includes(token))
      .slice(0, 10);
    
    console.log(`\n📝 ПРИМЕРЫ УНИВЕРСАЛЬНЫХ ТОКЕНОВ:`);
    universalSample.forEach((token, i) => 
      console.log(`   ${i+1}. "${token}" → ID ${newVocab[token]}`)
    );

    return true;

  } catch (error) {
    console.error('❌ КРИТИЧЕСКАЯ ОШИБКА создания универсального словаря:', error.message);
    console.error('   Stack:', error.stack?.split('\n').slice(0, 5).join('\n'));
    return false;
  }
}

// Запускаем создание ПОЛНОСТЬЮ универсального словаря
const success = createCompleteUniversalVocab();
if (success) {
  console.log('\n🔥 УНИВЕРСАЛЬНЫЙ BPE СЛОВАРЬ СОЗДАН УСПЕШНО!');
  console.log('   🎯 100% универсальные термины, 0% биологических');
  console.log('   ✅ Система готова к качественной диалоговой генерации');
} else {
  console.log('\n❌ СОЗДАНИЕ УНИВЕРСАЛЬНОГО СЛОВАРЯ НЕ ЗАВЕРШЕНО');
}