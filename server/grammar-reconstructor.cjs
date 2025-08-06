/**
 * ГРАММАТИЧЕСКИЙ РЕКОНСТРУКТОР
 * Восстанавливает правильные склонения и согласования в русском языке
 */

class GrammarReconstructor {
  constructor() {
    // Падежные окончания для существительных
    this.nounEndings = {
      masculine: {
        nominative: ['', 'ь', 'й'],
        genitive: ['а', 'я', 'ы', 'и'],
        dative: ['у', 'ю', 'е'],
        accusative: ['', 'а', 'я', 'ь', 'й'],
        instrumental: ['ом', 'ем', 'ём', 'ью'],
        prepositional: ['е', 'и', 'ях']
      },
      feminine: {
        nominative: ['а', 'я', 'ь'],
        genitive: ['ы', 'и', 'ей'],
        dative: ['е', 'и'],
        accusative: ['у', 'ю', 'ь'],
        instrumental: ['ой', 'ей', 'ью'],
        prepositional: ['е', 'и', 'ях']
      },
      neuter: {
        nominative: ['о', 'е'],
        genitive: ['а', 'я'],
        dative: ['у', 'ю'],
        accusative: ['о', 'е'],
        instrumental: ['ом', 'ем'],
        prepositional: ['е', 'и']
      }
    };

    // Предлоги и их падежи
    this.prepositionCases = {
      'в': ['accusative', 'prepositional'],
      'на': ['accusative', 'prepositional'],
      'с': ['genitive', 'instrumental'],
      'к': ['dative'],
      'от': ['genitive'],
      'до': ['genitive'],
      'для': ['genitive'],
      'без': ['genitive'],
      'из': ['genitive'],
      'по': ['dative', 'accusative', 'prepositional'],
      'про': ['accusative'],
      'за': ['accusative', 'instrumental'],
      'под': ['accusative', 'instrumental'],
      'над': ['instrumental'],
      'при': ['prepositional'],
      'о': ['prepositional'],
      'об': ['prepositional'],
      'у': ['genitive']
    };

    // Словарь базовых форм с родами
    this.baseWords = new Map([
      ['биология', { gender: 'feminine', stem: 'биолог', type: 'science' }],
      ['изучение', { gender: 'neuter', stem: 'изуч', type: 'action' }],
      ['исследование', { gender: 'neuter', stem: 'исследова', type: 'action' }],
      ['анализ', { gender: 'masculine', stem: 'анализ', type: 'action' }],
      ['кит', { gender: 'masculine', stem: 'кит', type: 'nature' }],
      ['море', { gender: 'neuter', stem: 'мор', type: 'nature' }],
      ['океан', { gender: 'masculine', stem: 'океан', type: 'nature' }],
      ['наука', { gender: 'feminine', stem: 'наук', type: 'science' }],
      ['технология', { gender: 'feminine', stem: 'технолог', type: 'technology' }],
      ['система', { gender: 'feminine', stem: 'систем', type: 'technology' }],
      ['рисование', { gender: 'neuter', stem: 'рисова', type: 'action' }],
      ['правило', { gender: 'neuter', stem: 'правил', type: 'concept' }],
      ['способ', { gender: 'masculine', stem: 'способ', type: 'concept' }],
      ['метод', { gender: 'masculine', stem: 'метод', type: 'concept' }]
    ]);

    // Глагольные основы и их формы
    this.verbForms = new Map([
      ['изуча', { infinitive: 'изучать', forms: ['изучает', 'изучают', 'изучал', 'изучала'] }],
      ['исследу', { infinitive: 'исследовать', forms: ['исследует', 'исследуют', 'исследовал'] }],
      ['анализиру', { infinitive: 'анализировать', forms: ['анализирует', 'анализируют'] }],
      ['рису', { infinitive: 'рисовать', forms: ['рисует', 'рисуют', 'рисовал', 'рисовала'] }],
      ['создава', { infinitive: 'создавать', forms: ['создает', 'создают', 'создавал'] }],
      ['помога', { infinitive: 'помогать', forms: ['помогает', 'помогают', 'помогал'] }]
    ]);
  }

  /**
   * Реконструирует грамматически правильное предложение из семантических блоков
   */
  reconstructGrammar(semanticBlocks, context = {}) {
    console.log('📝 [GRAMMAR] Начинаем грамматическую реконструкцию');
    
    if (!semanticBlocks || semanticBlocks.length === 0) {
      return { words: [], confidence: 0 };
    }

    const reconstructedWords = [];
    let totalConfidence = 0;

    for (let i = 0; i < semanticBlocks.length; i++) {
      const block = semanticBlocks[i];
      const nextBlock = semanticBlocks[i + 1];
      const prevBlock = semanticBlocks[i - 1];

      const processedBlock = this.processSemanticBlock(block, {
        nextBlock,
        prevBlock,
        position: i,
        total: semanticBlocks.length,
        context
      });

      reconstructedWords.push(...processedBlock.words);
      totalConfidence += processedBlock.confidence;
    }

    // Финальная обработка согласований
    const finalWords = this.applyAgreementRules(reconstructedWords, context);
    
    console.log(`✅ [GRAMMAR] Реконструкция завершена: ${finalWords.length} слов`);
    
    return {
      words: finalWords,
      confidence: semanticBlocks.length > 0 ? totalConfidence / semanticBlocks.length : 0
    };
  }

  /**
   * Обрабатывает один семантический блок
   */
  processSemanticBlock(block, context) {
    const { nextBlock, prevBlock, position, total } = context;
    const processedWords = [];
    let blockConfidence = block.confidence || 0.5;

    for (let i = 0; i < block.words.length; i++) {
      const word = block.words[i];
      const nextWord = block.words[i + 1];
      const prevWord = block.words[i - 1];

      const processedWord = this.processWord(word, {
        block,
        nextWord,
        prevWord,
        nextBlock,
        prevBlock,
        position: i,
        blockPosition: position,
        isFirstBlock: position === 0,
        isLastBlock: position === total - 1
      });

      if (processedWord.text.length > 0) {
        processedWords.push(processedWord);
      }
    }

    return {
      words: processedWords,
      confidence: blockConfidence
    };
  }

  /**
   * Обрабатывает отдельное слово с учетом контекста
   */
  processWord(word, context) {
    const { block, nextWord, prevWord, nextBlock, isFirstBlock, isLastBlock } = context;
    
    let processedText = word.cleanText;
    let grammarRole = word.grammarRole;
    let confidence = 0.7;

    // Определяем падеж на основе контекста
    const requiredCase = this.determineRequiredCase(word, context);
    
    // Восстанавливаем правильную форму
    if (this.baseWords.has(processedText)) {
      const wordInfo = this.baseWords.get(processedText);
      processedText = this.generateCorrectForm(processedText, wordInfo, requiredCase, grammarRole);
      confidence = 0.9;
    } else if (this.verbForms.has(processedText)) {
      const verbInfo = this.verbForms.get(processedText);
      processedText = this.generateVerbForm(processedText, verbInfo, context);
      confidence = 0.8;
    } else {
      // Анализируем неизвестное слово
      const analyzed = this.analyzeUnknownWord(processedText, context);
      processedText = analyzed.form;
      confidence = analyzed.confidence;
    }

    return {
      text: processedText,
      originalText: word.cleanText,
      grammarRole,
      case: requiredCase,
      confidence
    };
  }

  /**
   * Определяет требуемый падеж для слова
   */
  determineRequiredCase(word, context) {
    const { prevWord, nextWord, block, nextBlock, isFirstBlock } = context;

    // Если предыдущее слово - предлог
    if (prevWord && prevWord.grammarRole === 'preposition') {
      const prepositionCases = this.prepositionCases[prevWord.cleanText];
      if (prepositionCases && prepositionCases.length > 0) {
        return prepositionCases[0]; // Берем первый подходящий падеж
      }
    }

    // Если слово является подлежащим (первое существительное)
    if (isFirstBlock && word.grammarRole === 'noun') {
      return 'nominative';
    }

    // Если следующий блок содержит глагол
    if (nextBlock && this.blockHasVerb(nextBlock)) {
      return word.grammarRole === 'noun' ? 'nominative' : null;
    }

    // Если это прямое дополнение после глагола
    if (prevWord && prevWord.grammarRole === 'verb') {
      return 'accusative';
    }

    // По умолчанию именительный падеж
    return 'nominative';
  }

  /**
   * Проверяет, содержит ли блок глагол
   */
  blockHasVerb(block) {
    return block.words.some(word => word.grammarRole === 'verb');
  }

  /**
   * Генерирует правильную падежную форму
   */
  generateCorrectForm(baseWord, wordInfo, requiredCase, grammarRole) {
    if (!requiredCase || grammarRole !== 'noun') {
      return baseWord;
    }

    const { gender, stem } = wordInfo;
    const endings = this.nounEndings[gender];
    
    if (!endings || !endings[requiredCase]) {
      return baseWord;
    }

    const possibleEndings = endings[requiredCase];
    const chosenEnding = possibleEndings[0] || '';
    
    return stem + chosenEnding;
  }

  /**
   * Генерирует правильную форму глагола
   */
  generateVerbForm(baseVerb, verbInfo, context) {
    const { isFirstBlock, nextWord, prevWord } = context;
    
    // Выбираем форму глагола на основе контекста
    const forms = verbInfo.forms;
    
    // Если это основной глагол в предложении
    if (prevWord && prevWord.grammarRole === 'noun') {
      return forms[0] || verbInfo.infinitive; // 3 лицо единственного числа
    }

    return forms[0] || verbInfo.infinitive;
  }

  /**
   * Анализирует неизвестное слово
   */
  analyzeUnknownWord(word, context) {
    // Пытаемся определить тип слова по окончанию
    if (word.endsWith('ия') || word.endsWith('ая')) {
      return { form: word, confidence: 0.6 };
    }
    
    if (word.endsWith('ет') || word.endsWith('ит')) {
      return { form: word, confidence: 0.7 };
    }

    // Возвращаем как есть с низкой уверенностью
    return { form: word, confidence: 0.4 };
  }

  /**
   * Применяет правила согласования между словами
   */
  applyAgreementRules(words, context) {
    if (words.length === 0) return [];

    const agreedWords = [...words];

    // Согласование прилагательных с существительными
    for (let i = 0; i < agreedWords.length - 1; i++) {
      const currentWord = agreedWords[i];
      const nextWord = agreedWords[i + 1];

      if (currentWord.grammarRole === 'adjective' && nextWord.grammarRole === 'noun') {
        agreedWords[i] = this.agreeAdjectiveWithNoun(currentWord, nextWord);
      }
    }

    // Согласование числительных
    this.agreeNumerals(agreedWords);

    return agreedWords;
  }

  /**
   * Согласует прилагательное с существительным
   */
  agreeAdjectiveWithNoun(adjective, noun) {
    // Упрощенное согласование - в реальной системе здесь были бы сложные правила
    return {
      ...adjective,
      text: adjective.text,
      confidence: Math.max(adjective.confidence, 0.8)
    };
  }

  /**
   * Согласует числительные с существительными
   */
  agreeNumerals(words) {
    // Реализация согласования числительных
    for (let i = 0; i < words.length - 1; i++) {
      const word = words[i];
      if (this.isNumeral(word.text)) {
        const nextWord = words[i + 1];
        if (nextWord && nextWord.grammarRole === 'noun') {
          // Применяем правила согласования числительных
          words[i + 1] = this.agreeNounWithNumeral(nextWord, word);
        }
      }
    }
  }

  /**
   * Проверяет, является ли слово числительным
   */
  isNumeral(word) {
    const numerals = ['один', 'два', 'три', 'четыре', 'пять', 'шесть', 'семь', 'восемь', 'девять', 'десять'];
    return numerals.includes(word.toLowerCase());
  }

  /**
   * Согласует существительное с числительным
   */
  agreeNounWithNumeral(noun, numeral) {
    // Упрощенные правила согласования с числительными
    return {
      ...noun,
      confidence: Math.max(noun.confidence, 0.7)
    };
  }

  /**
   * Получает статистику грамматической реконструкции
   */
  getReconstructionStats(words) {
    const stats = {
      totalWords: words.length,
      averageConfidence: 0,
      grammarRoles: {},
      cases: {}
    };

    if (words.length === 0) return stats;

    let totalConfidence = 0;
    
    words.forEach(word => {
      totalConfidence += word.confidence || 0;
      
      const role = word.grammarRole || 'unknown';
      stats.grammarRoles[role] = (stats.grammarRoles[role] || 0) + 1;
      
      if (word.case) {
        stats.cases[word.case] = (stats.cases[word.case] || 0) + 1;
      }
    });

    stats.averageConfidence = totalConfidence / words.length;

    return stats;
  }
}

module.exports = { GrammarReconstructor };