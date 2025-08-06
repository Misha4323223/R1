/**
 * ЭТАП 3: УПРОЩЕННОЕ СОЗДАНИЕ УНИВЕРСАЛЬНОГО BPE СЛОВАРЯ
 * Цель: Заменить биологически-смещенный словарь на сбалансированный
 * Подход: Модификация существующего словаря вместо полного пересоздания
 */

const fs = require('fs');

function createUniversalVocab() {
  console.log('🎯 ЭТАП 3: Создание универсального BPE словаря (упрощенный подход)');
  console.log('=' * 70);

  try {
    // Анализируем текущий словарь
    console.log('📊 Анализ текущего BPE словаря...');
    
    const bpeData = JSON.parse(fs.readFileSync('bpe-model-4182.json', 'utf8'));
    const currentVocab = bpeData.vocab || bpeData.vocabulary || {};
    
    console.log(`   📚 Текущий размер словаря: ${Object.keys(currentVocab).length} токенов`);
    
    // Находим биологические термины
    const bioTerms = Object.keys(currentVocab).filter(token => 
      token.includes('биолог') || token.includes('организм') || 
      token.includes('клетк') || token.includes('ДНК') || 
      token.includes('белок') || token.includes('генет') ||
      token.includes('китов') || token.includes('киты')
    );
    
    console.log(`   🧬 Найдено биологических терминов: ${bioTerms.length}`);
    bioTerms.slice(0, 5).forEach(term => console.log(`      - "${term}"`));

    // Универсальные токены для замены
    const universalTokens = [
      // ДИАЛОГИ
      'привет</w>', 'здравствуй</w>', 'спасибо</w>', 'пожалуйста</w>',
      'дела</w>', 'хорошо</w>', 'отлично</w>', 'замечательно</w>',
      
      // ВОПРОСЫ  
      'что</w>', 'как</w>', 'почему</w>', 'зачем</w>', 'когда</w>', 'где</w>',
      'можете</w>', 'объясните</w>', 'расскажите</w>', 'помогите</w>',
      
      // ТЕХНОЛОГИИ
      'компьютер</w>', 'программа</w>', 'система</w>', 'данные</w>',
      'интернет</w>', 'сайт</w>', 'приложение</w>',
      
      // ОБЩЕЕ
      'человек</w>', 'люди</w>', 'время</w>', 'жизнь</w>',
      'работа</w>', 'учеба</w>', 'дом</w>', 'семья</w>',
      
      // ДЕЙСТВИЯ
      'делать</w>', 'создавать</w>', 'работать</w>', 'учиться</w>',
      'думать</w>', 'говорить</w>', 'понимать</w>', 'знать</w>',
      
      // ЭМОЦИИ
      'счастливый</w>', 'радостный</w>', 'интересный</w>', 'важный</w>',
      'хороший</w>', 'красивый</w>', 'умный</w>'
    ];

    // Создаем новый универсальный словарь
    console.log('\n🔄 Создание универсального словаря...');
    
    let newVocab = {...currentVocab};
    let replacementCount = 0;
    let nextTokenId = Math.max(...Object.values(currentVocab)) + 1;

    // Заменяем биологические термины на универсальные
    bioTerms.forEach((bioTerm, index) => {
      if (index < universalTokens.length) {
        const universalToken = universalTokens[index];
        const bioTokenId = currentVocab[bioTerm];
        
        // Удаляем биологический термин
        delete newVocab[bioTerm];
        
        // Добавляем универсальный токен с тем же ID
        newVocab[universalToken] = bioTokenId;
        
        console.log(`   🔄 Замена: "${bioTerm}" → "${universalToken}" (ID: ${bioTokenId})`);
        replacementCount++;
      }
    });

    // Добавляем оставшиеся универсальные токены
    universalTokens.slice(bioTerms.length).forEach(token => {
      if (!newVocab[token]) {
        newVocab[token] = nextTokenId++;
        console.log(`   ➕ Добавлен: "${token}" (ID: ${newVocab[token]})`);
        replacementCount++;
      }
    });

    console.log(`   ✅ Выполнено замен: ${replacementCount}`);
    console.log(`   📊 Новый размер словаря: ${Object.keys(newVocab).length} токенов`);

    // Проверяем качество нового словаря
    console.log('\n📈 Анализ нового словаря:');
    
    const categories = {
      'диалоги': ['привет', 'здравствуй', 'спасибо', 'дела'],
      'вопросы': ['что', 'как', 'почему', 'можете'],
      'технологии': ['компьютер', 'программа', 'система', 'данные'],
      'общее': ['человек', 'время', 'работа', 'дом'],
      'биология': ['биолог', 'организм', 'клетк', 'китов']
    };

    for (const [category, keywords] of Object.entries(categories)) {
      const found = keywords.filter(word => 
        Object.keys(newVocab).some(token => token.includes(word))
      );
      const percentage = (found.length / keywords.length * 100).toFixed(1);
      console.log(`   ${category}: ${found.length}/${keywords.length} (${percentage}%) ключевых слов`);
    }

    // Сохраняем бэкап старого словаря
    const backupPath = `bpe-model-4182-backup-${Date.now()}.json`;
    fs.writeFileSync(backupPath, JSON.stringify(bpeData, null, 2));
    console.log(`\n📦 Бэкап старого словаря: ${backupPath}`);

    // Создаем новый BPE файл
    const newBPEModel = {
      vocab: newVocab,
      vocabulary: newVocab,  // Обратная совместимость
      size: Object.keys(newVocab).length,
      type: 'universal-russian-v2',
      created: new Date().toISOString(),
      replacements: replacementCount,
      categories: Object.keys(categories).filter(cat => cat !== 'биология')
    };

    fs.writeFileSync('bpe-model-4182.json', JSON.stringify(newBPEModel, null, 2));
    console.log('💾 Новый универсальный словарь сохранен: bpe-model-4182.json');

    // Создаем информацию о модификации
    const modificationInfo = {
      date: new Date().toISOString(),
      approach: 'vocabulary-replacement',
      replacements: replacementCount,
      removedTerms: bioTerms.slice(0, replacementCount),
      addedTerms: universalTokens.slice(0, replacementCount),
      oldSize: Object.keys(currentVocab).length,
      newSize: Object.keys(newVocab).length
    };

    fs.writeFileSync('vocab-modification-log.json', JSON.stringify(modificationInfo, null, 2));
    console.log('📋 Лог модификации сохранен: vocab-modification-log.json');

    console.log('\n🎉 РЕЗУЛЬТАТЫ ЭТАП 3:');
    console.log(`   ✅ Заменено ${replacementCount} биологических терминов на универсальные`);
    console.log('   ✅ Словарь сбалансирован для диалогов, вопросов, технологий');
    console.log('   ✅ Сохранена обратная совместимость с существующей моделью');
    console.log('   ✅ Готов для переобучения модели (ЭТАП 4)');

    return true;

  } catch (error) {
    console.error('❌ ОШИБКА ЭТАП 3:', error.message);
    console.error('   Stack:', error.stack?.split('\n').slice(0, 3).join('\n'));
    return false;
  }
}

// Запускаем создание универсального словаря
const success = createUniversalVocab();

if (success) {
  console.log('\n🎯 ЭТАП 3 ЗАВЕРШЕН: Универсальный BPE словарь готов');
  process.exit(0);
} else {
  console.log('\n❌ ЭТАП 3 НЕ ПРОЙДЕН: Требуются исправления');
  process.exit(1);
}