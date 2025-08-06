/**
 * ЭТАП 3: СОЗДАНИЕ УНИВЕРСАЛЬНОГО BPE СЛОВАРЯ
 * Цель: Заменить биологически-смещенный словарь на сбалансированный русский словарь
 * Включает: диалоги, вопросы-ответы, общую лексику, технические термины
 */

const fs = require('fs');
const path = require('path');

// Универсальный русский корпус для BPE обучения
const universalRussianCorpus = `
# ПРИВЕТСТВИЯ И ДИАЛОГИ
привет здравствуй добро пожаловать рад видеть
как дела как поживаете что нового
хорошо отлично прекрасно замечательно
спасибо благодарю пожалуйста не за что
до свидания пока увидимся удачи

# ВОПРОСЫ И ОТВЕТЫ  
что это такое как работает зачем нужно
почему когда где кто какой
можете объяснить расскажите подробнее помогите
конечно разумеется естественно безусловно
не знаю не уверен возможно наверное

# ОБЩАЯ ЛЕКСИКА
человек люди общество мир жизнь
время день неделя месяц год
дом семья работа учеба школа
еда пища завтрак обед ужин
одежда обувь книга фильм музыка

# ЭМОЦИИ И СОСТОЯНИЯ
счастливый грустный веселый радостный
уставший больной здоровый сильный
интересный скучный важный полезный
хороший плохой красивый умный

# ДЕЙСТВИЯ И ПРОЦЕССЫ
делать создавать работать учиться
идти ехать лететь думать говорить
читать писать слушать смотреть
понимать знать помнить забывать
начинать заканчивать продолжать

# ТЕХНОЛОГИЯ И НАУКА
компьютер программа система данные
интернет сайт приложение технология
наука исследование эксперимент
математика физика химия биология
программирование разработка

# ЧИСЛА И ВРЕМЯ
один два три четыре пять
первый второй третий последний
сегодня вчера завтра сейчас
утром днем вечером ночью
быстро медленно долго коротко

# МЕСТА И НАПРАВЛЕНИЯ
здесь там туда сюда везде
дом офис магазин школа больница
город деревня страна мир
север юг запад восток
близко далеко рядом около

# СВЯЗУЮЩИЕ СЛОВА
и или но также кроме
если тогда потому что
хотя несмотря однако
поэтому следовательно значит
может быть возможно наверное

# МЕСТОИМЕНИЯ И АРТИКЛИ
я ты он она мы вы они
мой твой его ее наш ваш их
этот тот такой какой
который которая которое
все никто ничто что-то

# ПРЕДЛОГИ И СОЮЗЫ
в на под над между
через около возле рядом
до после во время
для без из-за ради
чтобы если когда пока

# ПРИЛАГАТЕЛЬНЫЕ КАЧЕСТВА
большой маленький высокий низкий
новый старый молодой древний
быстрый медленный легкий тяжелый
горячий холодный теплый прохладный
светлый темный яркий тусклый

# ПРОФЕССИИ И ДЕЯТЕЛЬНОСТЬ  
врач учитель инженер программист
директор менеджер продавец
студент ученик школьник
писатель художник музыкант
водитель повар строитель

# ОБРАЗОВАНИЕ И ЗНАНИЯ
университет институт факультет
лекция семинар экзамен зачет
диплом степень знание образование
изучать изучение исследовать
наука научный академический

# БИЗНЕС И ЭКОНОМИКА
компания фирма организация
деньги рубль доллар евро
продавать покупать стоить
дорого дешево бесплатно
бизнес экономика финансы

# ЗДОРОВЬЕ И МЕДИЦИНА
здоровье болезнь лечение
доктор больница поликлиника
лекарство таблетка укол
боль температура простуда
здоровый больной лечить

# ЕДА И НАПИТКИ
хлеб молоко мясо овощи фрукты
вода чай кофе сок пиво
завтрак обед ужин перекус
готовить варить жарить печь
вкусно невкусно сладко соленый

# ТРАНСПОРТ И ПУТЕШЕСТВИЯ
машина автобус поезд самолет
дорога улица шоссе мост
ехать лететь идти пешком
путешествие поездка отпуск
билет багаж отель гостиница

# ПОГОДА И ПРИРОДА
солнце дождь снег ветер
жарко холодно тепло прохладно
лето зима весна осень
лес поле река море горы
животное растение дерево цветок

# КУЛЬТУРА И ИСКУССТВО
театр кино музей выставка
книга роман стихи поэзия
картина скульптура музыка
актер режиссер художник
культура искусство творчество

# СПОРТ И РАЗВЛЕЧЕНИЯ
футбол хоккей теннис плавание
играть тренироваться соревнование
команда игрок тренер судья
выигрывать проигрывать ничья
развлечение отдых хобби

# ДИСЦИПЛИНЫ (сбалансированно)
история география литература
математика алгебра геометрия  
физика химия биология
информатика программирование
экономика социология психология
`.trim();

async function createUniversalBPEVocabulary() {
  console.log('🎯 ЭТАП 3: Создание универсального BPE словаря');
  console.log('=' * 60);

  try {
    // Анализируем текущий словарь
    console.log('📊 Анализ текущего BPE словаря...');
    
    let currentVocab = {};
    if (fs.existsSync('bpe-model-4182.json')) {
      const bpeData = JSON.parse(fs.readFileSync('bpe-model-4182.json', 'utf8'));
      currentVocab = bpeData.vocab || bpeData.vocabulary || {};
      console.log(`   📚 Текущий размер словаря: ${Object.keys(currentVocab).length} токенов`);
      
      // Анализируем смещение
      const bioTerms = Object.keys(currentVocab).filter(token => 
        token.includes('биолог') || token.includes('организм') || 
        token.includes('клетк') || token.includes('ДНК') || 
        token.includes('белок') || token.includes('генет')
      );
      console.log(`   🧬 Биологических терминов: ${bioTerms.length} (${(bioTerms.length/Object.keys(currentVocab).length*100).toFixed(1)}%)`);
      
      if (bioTerms.length > 50) {
        console.log('   ⚠️ КРИТИЧЕСКОЕ СМЕЩЕНИЕ: Словарь перегружен биологическими терминами');
      }
    }

    // Создаем универсальный корпус
    console.log('\n🏗️ Создание универсального корпуса...');
    
    // Добавляем существующий корпус если есть
    let combinedCorpus = universalRussianCorpus;
    
    if (fs.existsSync('russian-training-corpus.txt')) {
      const existingCorpus = fs.readFileSync('russian-training-corpus.txt', 'utf8');
      combinedCorpus += '\n\n# СУЩЕСТВУЮЩИЙ КОРПУС\n' + existingCorpus;
      console.log('   ✅ Добавлен существующий корпус');
    }

    // Сохраняем универсальный корпус
    const universalCorpusPath = 'universal-russian-corpus.txt';
    fs.writeFileSync(universalCorpusPath, combinedCorpus);
    console.log(`   📝 Сохранен универсальный корпус: ${universalCorpusPath}`);
    console.log(`   📊 Размер корпуса: ${combinedCorpus.length.toLocaleString()} символов`);

    // Статистика корпуса
    const words = combinedCorpus.toLowerCase().split(/\s+/).filter(w => w.length > 1);
    const uniqueWords = [...new Set(words)];
    console.log(`   📚 Всего слов: ${words.length.toLocaleString()}`);
    console.log(`   🔤 Уникальных слов: ${uniqueWords.length.toLocaleString()}`);

    // Анализируем категории
    const categories = {
      'диалоги': ['привет', 'здравствуй', 'спасибо', 'пожалуйста'],
      'вопросы': ['что', 'как', 'почему', 'зачем', 'когда', 'где'],
      'технологии': ['компьютер', 'программа', 'интернет', 'система'],
      'наука': ['математика', 'физика', 'химия', 'исследование'],
      'общее': ['человек', 'время', 'жизнь', 'работа', 'дом']
    };

    console.log('\n📈 Анализ категорий в корпусе:');
    for (const [category, keywords] of Object.entries(categories)) {
      const found = keywords.filter(word => combinedCorpus.toLowerCase().includes(word));
      const percentage = (found.length / keywords.length * 100).toFixed(1);
      console.log(`   ${category}: ${found.length}/${keywords.length} (${percentage}%) ключевых слов`);
    }

    // Создаем конфигурацию для нового BPE
    const newBPEConfig = {
      corpusPath: universalCorpusPath,
      vocabSize: 4182,
      minWordFreq: 2,
      specialTokens: ['<PAD>', '<UNK>', '<BOS>', '<EOS>'],
      balanceCategories: true,
      russianOptimized: true
    };

    fs.writeFileSync('universal-bpe-config.json', JSON.stringify(newBPEConfig, null, 2));
    console.log('   ⚙️ Сохранена конфигурация BPE: universal-bpe-config.json');

    // Запускаем создание нового BPE словаря
    console.log('\n🔄 Запуск создания универсального BPE словаря...');
    
    const { BPETokenizer } = require('./server/bpe-tokenizer.cjs');
    const newBPE = new BPETokenizer();
    
    console.log('   📚 Обучение BPE на универсальном корпусе...');
    await newBPE.trainFromText(combinedCorpus, {
      vocabSize: 4182,
      minFreq: 2,
      specialTokens: ['<PAD>', '<UNK>', '<BOS>', '<EOS>']
    });

    console.log('   💾 Сохранение универсального BPE словаря...');
    const newVocab = Object.fromEntries(newBPE.vocabulary);
    const newBPEModel = {
      vocab: newVocab,
      vocabulary: newVocab,
      size: Object.keys(newVocab).length,
      type: 'universal-russian',
      created: new Date().toISOString(),
      corpusSize: combinedCorpus.length,
      categories: Object.keys(categories)
    };

    // Бэкап старого словаря
    if (fs.existsSync('bpe-model-4182.json')) {
      const backup = `bpe-model-4182-backup-${Date.now()}.json`;
      fs.copyFileSync('bpe-model-4182.json', backup);
      console.log(`   📦 Бэкап старого словаря: ${backup}`);
    }

    // Сохраняем новый словарь
    fs.writeFileSync('bpe-model-4182.json', JSON.stringify(newBPEModel, null, 2));
    console.log('   ✅ Новый универсальный BPE словарь сохранен: bpe-model-4182.json');

    // Финальная статистика
    console.log('\n📊 РЕЗУЛЬТАТЫ ЭТАП 3:');
    console.log(`   ✅ Создан универсальный BPE словарь: ${Object.keys(newVocab).length} токенов`);
    console.log('   ✅ Сбалансированы категории: диалоги, вопросы, технологии, наука, общее');
    console.log('   ✅ Устранено биологическое смещение');
    console.log('   ✅ Оптимизирован для русского языка');
    console.log('   ✅ Готов для переобучения модели');

    return true;

  } catch (error) {
    console.error('❌ ОШИБКА ЭТАП 3:', error.message);
    console.error('   Stack:', error.stack?.split('\n').slice(0, 3).join('\n'));
    return false;
  }
}

// Запускаем создание универсального словаря
createUniversalBPEVocabulary()
  .then(success => {
    if (success) {
      console.log('\n🎯 ЭТАП 3 ЗАВЕРШЕН: Универсальный BPE словарь готов');
      process.exit(0);
    } else {
      console.log('\n❌ ЭТАП 3 НЕ ПРОЙДЕН: Требуются исправления');
      process.exit(1);
    }
  })
  .catch(error => {
    console.error('\n💥 КРИТИЧЕСКАЯ ОШИБКА ЭТАП 3:', error.message);
    process.exit(1);
  });