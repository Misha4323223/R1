/**
 * ГЕНЕРАТОР ДИАЛОГОВЫХ ДАННЫХ ДЛЯ ОБУЧЕНИЯ
 * Создает 8000+ пар вопрос-ответ в правильном формате
 */

const fs = require('fs');
const path = require('path');

class DialogueDataGenerator {
  constructor() {
    this.dialogues = [];
    this.targetCount = 8000;
    
    // Специальные токены (должны соответствовать BPE модели)
    this.specialTokens = {
      PAD: 0,
      UNK: 1,
      BOS: 2,  // начало последовательности
      EOS: 3   // конец последовательности
    };
  }

  /**
   * Создает базовые диалоги для разных доменов
   */
  generateBaseDialogues() {
    console.log('🔧 Создание базовых диалогов для разных доменов...');

    const domains = {
      // 1. ИНТЕРНЕТ-МАГАЗИН (заказы, доставка, оплата)
      ecommerce: [
        { input: "где моя посылка?", output: "ваш заказ в пути, доставка завтра до 18:00" },
        { input: "сколько стоит доставка?", output: "доставка стоит 300 рублей по москве" },
        { input: "когда придёт заказ?", output: "ваш заказ придёт завтра утром" },
        { input: "можно отменить заказ?", output: "да, отменить можно в течение 2 часов" },
        { input: "как оплатить заказ?", output: "оплата картой или наличными при получении" },
        { input: "есть ли размер 42?", output: "да, размер 42 есть в наличии" },
        { input: "можно обменять товар?", output: "обмен возможен в течение 14 дней" },
        { input: "сколько дней доставка?", output: "доставка занимает 1-3 рабочих дня" },
        { input: "работает ли магазин в выходные?", output: "да, мы работаем каждый день с 9 до 21" },
        { input: "можно заказать в кредит?", output: "да, доступна рассрочка на 6 месяцев" }
      ],

      // 2. ТЕХПОДДЕРЖКА (проблемы, решения, помощь)
      support: [
        { input: "не работает приложение", output: "попробуйте перезагрузить приложение" },
        { input: "забыл пароль от аккаунта", output: "нажмите забыли пароль на странице входа" },
        { input: "как изменить номер телефона?", output: "зайдите в настройки профиля и измените номер" },
        { input: "почему списались деньги?", output: "проверьте историю операций в приложении" },
        { input: "как удалить аккаунт?", output: "отправьте запрос через форму обратной связи" },
        { input: "не приходят уведомления", output: "проверьте настройки уведомлений в телефоне" },
        { input: "ошибка при входе в систему", output: "очистите кэш браузера и попробуйте снова" },
        { input: "как связаться с поддержкой?", output: "напишите нам в чат или позвоните 8-800-555-01-01" },
        { input: "долго загружается страница", output: "проверьте скорость интернета и обновите браузер" },
        { input: "не работает оплата картой", output: "попробуйте другую карту или обратитесь в банк" }
      ],

      // 3. ОБЩИЕ ВОПРОСЫ (время, погода, информация)
      general: [
        { input: "сколько сейчас времени?", output: "сейчас 15:30 по московскому времени" },
        { input: "какая сегодня погода?", output: "сегодня солнечно, плюс 20 градусов" },
        { input: "где ближайшее метро?", output: "ближайшая станция метро в 5 минутах ходьбы" },
        { input: "как дела?", output: "всё отлично, спасибо за вопрос" },
        { input: "что нового?", output: "много интересных новостей, расскажу подробнее" },
        { input: "помоги с выбором", output: "конечно помогу, что именно выбираете?" },
        { input: "расскажи о себе", output: "я цифровой помощник, готов помочь с вопросами" },
        { input: "что умеешь делать?", output: "могу отвечать на вопросы и помогать с задачами" },
        { input: "говоришь по-русски?", output: "да, русский язык мой основной язык общения" },
        { input: "спасибо за помощь", output: "пожалуйста, обращайтесь если нужна помощь" }
      ],

      // 4. БЫТОВЫЕ РАЗГОВОРЫ (еда, работа, хобби)
      casual: [
        { input: "что приготовить на ужин?", output: "могу предложить пасту с овощами" },
        { input: "какой фильм посмотреть?", output: "рекомендую комедию или драму, что предпочитаете?" },
        { input: "устал на работе", output: "понимаю, попробуйте отдохнуть и расслабиться" },
        { input: "планы на выходные?", output: "можно сходить в кино или прогуляться в парке" },
        { input: "какую книгу почитать?", output: "зависит от жанра, что вам интересно?" },
        { input: "хочется путешествовать", output: "отличная идея, куда планируете поехать?" },
        { input: "изучаю новый язык", output: "здорово, какой язык изучаете?" },
        { input: "ищу новое хобби", output: "может быть рисование или спорт?" },
        { input: "скучно дома", output: "попробуйте почитать книгу или посмотреть сериал" },
        { input: "завтра важная встреча", output: "желаю удачи, всё получится отлично" }
      ],

      // 5. ОБРАЗОВАНИЕ И РАБОТА
      education: [
        { input: "как выучить программирование?", output: "начните с основ, выберите язык и практикуйтесь" },
        { input: "какую профессию выбрать?", output: "подумайте о своих интересах и способностях" },
        { input: "сложно ли учиться?", output: "всё зависит от мотивации и усилий" },
        { input: "нужно ли высшее образование?", output: "образование важно, но опыт тоже ценится" },
        { input: "как найти работу?", output: "обновите резюме и ищите вакансии на сайтах" },
        { input: "страшно менять профессию", output: "это нормально, главное двигаться к цели" },
        { input: "какие навыки развивать?", output: "развивайте как профессиональные так и мягкие навыки" },
        { input: "стоит ли работать удалённо?", output: "удалённая работа имеет свои плюсы и минусы" },
        { input: "как повысить зарплату?", output: "покажите результаты и попросите повышение" },
        { input: "устал от рутины", output: "попробуйте найти новые задачи или хобби" }
      ]
    };

    // Добавляем все базовые диалоги
    for (const [domain, dialogueList] of Object.entries(domains)) {
      console.log(`📝 Добавляем ${dialogueList.length} диалогов из домена: ${domain}`);
      this.dialogues.push(...dialogueList.map(d => ({ ...d, domain })));
    }

    console.log(`✅ Создано ${this.dialogues.length} базовых диалогов`);
  }

  /**
   * Генерирует вариации существующих диалогов
   */
  generateVariations() {
    console.log('🔄 Создание вариаций существующих диалогов...');

    const originalCount = this.dialogues.length;
    const variations = [];

    // Шаблоны для создания вариаций
    const inputVariations = {
      'где моя посылка?': [
        'когда придёт посылка?', 'где мой заказ?', 'посылка уже в пути?', 
        'можно узнать о посылке?', 'статус моего заказа?'
      ],
      'сколько стоит доставка?': [
        'цена доставки?', 'стоимость доставки?', 'дорого ли доставка?',
        'сколько за доставку?', 'доставка платная?'
      ],
      'как дела?': [
        'как поживаешь?', 'как настроение?', 'что нового?',
        'как жизнь?', 'всё хорошо?', 'как успехи?'
      ],
      'спасибо за помощь': [
        'благодарю за помощь', 'спасибо большое', 'очень благодарен',
        'спасибо за поддержку', 'ценю вашу помощь'
      ]
    };

    const outputVariations = {
      'ваш заказ в пути, доставка завтра': [
        'посылка уже едет, завтра будет', 'заказ отправлен, получите завтра',
        'товар в дороге, завтра доставим', 'посылка в пути, завтра привезём'
      ],
      'всё отлично, спасибо за вопрос': [
        'дела хорошо, благодарю', 'отлично, спасибо что спросили',
        'всё замечательно, спасибо', 'прекрасно, благодарю за интерес'
      ],
      'пожалуйста, обращайтесь если нужна помощь': [
        'не за что, всегда рад помочь', 'обращайтесь ещё при необходимости',
        'всегда пожалуйста, буду рад помочь', 'рад был помочь, обращайтесь'
      ]
    };

    // Создаём вариации
    for (const dialogue of this.dialogues) {
      const inputVars = inputVariations[dialogue.input] || [];
      const outputVars = outputVariations[dialogue.output] || [];

      // Создаём вариации входа с тем же выходом
      for (const inputVar of inputVars) {
        variations.push({
          input: inputVar,
          output: dialogue.output,
          domain: dialogue.domain,
          variation: true
        });
      }

      // Создаём вариации выхода с тем же входом
      for (const outputVar of outputVars) {
        variations.push({
          input: dialogue.input,
          output: outputVar,
          domain: dialogue.domain,
          variation: true
        });
      }
    }

    this.dialogues.push(...variations);
    console.log(`✅ Добавлено ${variations.length} вариаций (было ${originalCount}, стало ${this.dialogues.length})`);
  }

  /**
   * Дополняет диалоги до нужного количества
   */
  expandToTargetCount() {
    console.log(`🎯 Расширение до ${this.targetCount} диалогов...`);

    const currentCount = this.dialogues.length;
    const needed = this.targetCount - currentCount;

    if (needed <= 0) {
      console.log(`✅ Уже достаточно диалогов: ${currentCount}`);
      return;
    }

    console.log(`📈 Нужно добавить ещё ${needed} диалогов`);

    // Генерируем дополнительные диалоги на основе шаблонов
    const templates = [
      // Шаблоны с переменными
      { 
        input: "можно мне {item} в {size} размере?",
        output: "да, {item} размера {size} есть в наличии",
        variables: {
          item: ['кроссовки', 'джинсы', 'рубашку', 'куртку', 'платье', 'ботинки', 'свитер'],
          size: ['42', '43', '44', '45', '46', 'XL', 'L', 'M', 'S']
        }
      },
      {
        input: "у меня проблема с {service}",
        output: "расскажите подробнее о проблеме с {service}",
        variables: {
          service: ['интернетом', 'приложением', 'сайтом', 'оплатой', 'доставкой', 'заказом']
        }
      },
      {
        input: "сколько стоит {product}?",
        output: "{product} стоит от {price} рублей",
        variables: {
          product: ['телефон', 'ноутбук', 'планшет', 'наушники', 'часы', 'камера'],
          price: ['5000', '10000', '15000', '20000', '30000', '50000']
        }
      },
      {
        input: "как добраться до {place}?",
        output: "до {place} можно доехать на метро или автобусе",
        variables: {
          place: ['центра', 'аэропорта', 'вокзала', 'торгового центра', 'парка', 'театра']
        }
      }
    ];

    let added = 0;
    while (added < needed) {
      for (const template of templates) {
        if (added >= needed) break;

        // Генерируем диалог из шаблона
        const variables = {};
        for (const [key, values] of Object.entries(template.variables)) {
          variables[key] = values[Math.floor(Math.random() * values.length)];
        }

        let input = template.input;
        let output = template.output;
        
        for (const [key, value] of Object.entries(variables)) {
          input = input.replace(`{${key}}`, value);
          output = output.replace(`{${key}}`, value);
        }

        this.dialogues.push({
          input,
          output,
          domain: 'generated',
          template: true
        });

        added++;
      }
    }

    console.log(`✅ Добавлено ${added} сгенерированных диалогов`);
    console.log(`🎉 Итого диалогов: ${this.dialogues.length}`);
  }

  /**
   * Сохраняет диалоги в файл
   */
  saveDialogues() {
    const filename = 'dialogue-training-data.json';
    const filepath = path.join('.', filename);

    const data = {
      metadata: {
        totalCount: this.dialogues.length,
        createdAt: new Date().toISOString(),
        specialTokens: this.specialTokens,
        domains: [...new Set(this.dialogues.map(d => d.domain))],
        format: 'input-output pairs for teacher forcing'
      },
      dialogues: this.dialogues
    };

    fs.writeFileSync(filepath, JSON.stringify(data, null, 2), 'utf8');
    console.log(`💾 Диалоги сохранены в ${filepath}`);
    
    // Сохраняем также упрощённый формат для быстрого доступа
    const simpleFormat = this.dialogues.map(d => ({
      input: d.input,
      output: d.output
    }));
    
    fs.writeFileSync('dialogue-simple-format.json', JSON.stringify(simpleFormat, null, 2), 'utf8');
    console.log(`💾 Упрощённый формат сохранён в dialogue-simple-format.json`);

    return filepath;
  }

  /**
   * Главная функция генерации
   */
  async generateAllDialogues() {
    console.log('🚀 Запуск генерации диалоговых данных...');
    console.log(`🎯 Цель: ${this.targetCount} диалогов`);

    try {
      // Этап 1: Базовые диалоги
      this.generateBaseDialogues();

      // Этап 2: Вариации
      this.generateVariations();

      // Этап 3: Расширение до нужного количества
      this.expandToTargetCount();

      // Этап 4: Сохранение
      const filepath = this.saveDialogues();

      // Статистика
      const stats = this.analyzeDialogues();
      console.log('\n📊 СТАТИСТИКА ДАННЫХ:');
      console.log(`   Всего диалогов: ${stats.total}`);
      console.log(`   Доменов: ${stats.domains}`);
      console.log(`   Средняя длина входа: ${stats.avgInputLength} символов`);
      console.log(`   Средняя длина выхода: ${stats.avgOutputLength} символов`);
      console.log(`   Файл: ${filepath}`);

      console.log('\n✅ ГЕНЕРАЦИЯ ДИАЛОГОВ ЗАВЕРШЕНА УСПЕШНО!');
      return filepath;

    } catch (error) {
      console.error('❌ Ошибка генерации диалогов:', error);
      throw error;
    }
  }

  /**
   * Анализирует созданные диалоги
   */
  analyzeDialogues() {
    const domains = [...new Set(this.dialogues.map(d => d.domain))];
    const inputLengths = this.dialogues.map(d => d.input.length);
    const outputLengths = this.dialogues.map(d => d.output.length);

    return {
      total: this.dialogues.length,
      domains: domains.length,
      avgInputLength: Math.round(inputLengths.reduce((a, b) => a + b, 0) / inputLengths.length),
      avgOutputLength: Math.round(outputLengths.reduce((a, b) => a + b, 0) / outputLengths.length),
      domainList: domains
    };
  }
}

module.exports = { DialogueDataGenerator };

// Если запущен напрямую, генерируем данные
if (require.main === module) {
  const generator = new DialogueDataGenerator();
  generator.generateAllDialogues()
    .then(filepath => {
      console.log(`🎉 Готово! Данные сохранены в ${filepath}`);
      process.exit(0);
    })
    .catch(error => {
      console.error('❌ Ошибка:', error);
      process.exit(1);
    });
}