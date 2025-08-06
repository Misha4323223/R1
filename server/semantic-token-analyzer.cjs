/**
 * СЕМАНТИЧЕСКИЙ АНАЛИЗАТОР ТОКЕНОВ
 * Система анализа связей между токенами для улучшенной детокенизации
 * 
 * ЭТАП 2: СЕМАНТИЧЕСКИЙ АНАЛИЗАТОР ТОКЕНОВ
 * - Анализ связей между токенами
 * - Группировка токенов по смысловым блокам
 * - Определение частей речи и грамматических ролей
 * - Интеграция с семантической цепочкой
 */

class SemanticTokenAnalyzer {
  constructor(bpeTokenizer) {
    this.bpeTokenizer = bpeTokenizer;
    this.grammarPatterns = new Map();
    this.semanticGroups = new Map();
    this.contextMemory = [];
    
    // Инициализируем базовые грамматические паттерны
    this.initializeGrammarPatterns();
    this.initializeSemanticGroups();
  }

  /**
   * ОСНОВНОЙ МЕТОД: Анализ токенов с интеллектуальным восстановлением BPE субтокенов
   */
  analyzeTokens(tokens, context = {}) {
    console.log('🧠 [SEMANTIC ANALYZER] Анализируем', tokens.length, 'токенов');
    
    // ЭТАП 1: Восстановление целых слов из BPE субтокенов
    const reconstructedWords = this.reconstructWordsFromSubtokens(tokens);
    console.log('🔤 [SEMANTIC ANALYZER] Восстановлено', reconstructedWords.length, 'полных слов');
    
    // ЭТАП 2: Семантический анализ восстановленных слов
    const semanticBlocks = this.createIntelligentSemanticBlocks(reconstructedWords);
    
    // ЭТАП 3: Грамматический анализ с учетом семантики
    const grammarAnalysis = this.performAdvancedGrammarAnalysis(semanticBlocks);
    
    // ЭТАП 4: Контекстуальные связи между словами
    const contextualConnections = this.analyzeWordConnections(semanticBlocks, context);
    
    const analysis = {
      originalTokens: tokens,
      reconstructedWords: reconstructedWords,
      semanticBlocks: semanticBlocks,
      grammarAnalysis: grammarAnalysis,
      contextualConnections: contextualConnections,
      reconstructionStrategy: this.determineOptimalReconstructionStrategy(semanticBlocks, grammarAnalysis)
    };
    
    console.log('✅ [SEMANTIC ANALYZER] Интеллектуальный анализ завершен:', {
      words: reconstructedWords.length,
      blocks: semanticBlocks.length,
      strategy: analysis.reconstructionStrategy.type,
      quality: analysis.reconstructionStrategy.quality
    });
    
    return analysis;
  }

  /**
   * ЭТАП 1: Интеллектуальное восстановление целых слов из BPE субтокенов
   */
  reconstructWordsFromSubtokens(tokens) {
    const words = [];
    let currentWord = null;
    
    for (let i = 0; i < tokens.length; i++) {
      const tokenId = tokens[i];
      const tokenText = this.bpeTokenizer.reverseVocabulary.get(tokenId);
      
      if (!tokenText || typeof tokenText !== 'string' || this.bpeTokenizer.specialTokens.includes(tokenText)) {
        continue;
      }
      
      const isWordEnd = tokenText.endsWith('</w>');
      const cleanSubtoken = tokenText.replace('</w>', '');
      
      if (!currentWord) {
        // Начинаем новое слово
        currentWord = {
          subtokens: [cleanSubtoken],
          tokenIds: [tokenId],
          startPosition: i,
          endPosition: i
        };
      } else {
        // Продолжаем текущее слово
        currentWord.subtokens.push(cleanSubtoken);
        currentWord.tokenIds.push(tokenId);
        currentWord.endPosition = i;
      }
      
      // Если это конец слова, завершаем его
      if (isWordEnd) {
        const fullWord = this.assembleWord(currentWord);
        if (fullWord) {
          words.push(fullWord);
        }
        currentWord = null;
      }
    }
    
    // Если остался незавершенный фрагмент, все равно добавляем
    if (currentWord) {
      const fullWord = this.assembleWord(currentWord);
      if (fullWord) {
        words.push(fullWord);
      }
    }
    
    return words;
  }
  
  /**
   * Умная сборка слова из субтокенов с учетом морфологии
   */
  assembleWord(wordData) {
    // Фильтруем пустые субтокены
    const validSubtokens = wordData.subtokens.filter(subtoken => 
      subtoken && typeof subtoken === 'string' && subtoken.trim() !== ''
    );
    
    if (validSubtokens.length === 0) {
      return null;
    }
    
    const reconstructedText = validSubtokens.join('');
    
    // Проверяем, получилось ли валидное слово
    if (reconstructedText.length < 1) {
      return null;
    }
    
    return {
      text: reconstructedText,
      originalSubtokens: wordData.subtokens,
      tokenIds: wordData.tokenIds,
      startPosition: wordData.startPosition,
      endPosition: wordData.endPosition,
      semanticType: this.determineWordSemanticType(reconstructedText),
      grammarRole: this.determineWordGrammarRole(reconstructedText),
      morphology: this.analyzeMorphology(reconstructedText),
      confidence: this.calculateWordConfidence(wordData.subtokens, reconstructedText)
    };
  }
  
  /**
   * Улучшенное определение семантического типа для целых слов
   */
  determineWordSemanticType(word) {
    if (!word || typeof word !== 'string') {
      return 'general';
    }
    const cleanWord = word.toLowerCase();
    
    // Наука и технологии
    if (/^(физи|хими|биоло|матема|геоме|алгебр|астроно)/.test(cleanWord) ||
        /^(компьют|програм|интерне|техноло|цифров)/.test(cleanWord)) {
      return 'science_technology';
    }
    
    // Действия и процессы
    if (/^(делать|создав|строи|изуча|анализир|исследо|разраба)/.test(cleanWord) ||
        cleanWord.match(/(ать|ить|еть|ова|ыва)$/)) {
      return 'action_process';
    }
    
    // Объекты и сущности
    if (/^(дом|машин|стол|книг|челове|живот|расте)/.test(cleanWord) ||
        cleanWord.match(/(ость|ние|ция|тель|щик)$/)) {
      return 'entity_object';
    }
    
    // Качества и свойства
    if (/^(хорош|плох|красив|умн|больш|малень|быстр)/.test(cleanWord) ||
        cleanWord.match(/(ый|ая|ое|ий|ский|ный)$/)) {
      return 'quality_property';
    }
    
    // Отношения и связи
    if (/^(и|но|или|потому|поэтому|значит|следовательно)/.test(cleanWord)) {
      return 'relation_connection';
    }
    
    return 'general';
  }
  
  /**
   * Улучшенное определение грамматической роли для целых слов
   */
  determineWordGrammarRole(word) {
    if (!word || typeof word !== 'string') {
      return 'unknown';
    }
    const cleanWord = word.toLowerCase();
    
    // Существительные
    if (cleanWord.match(/(ость|ние|ция|тель|щик|ка|ок|ёк|ик)$/) ||
        /^(стол|дом|книг|челове|живот|работ|учеб)/.test(cleanWord)) {
      return 'noun';
    }
    
    // Глаголы
    if (cleanWord.match(/(ать|ить|еть|ова|ыва|ся)$/) ||
        /^(делать|идти|говор|смотр|читать|писать)/.test(cleanWord)) {
      return 'verb';
    }
    
    // Прилагательные
    if (cleanWord.match(/(ый|ая|ое|ий|ский|ный|ной)$/) ||
        /^(хорош|плох|красив|умн|больш|малень)/.test(cleanWord)) {
      return 'adjective';
    }
    
    // Местоимения
    if (/^(я|ты|он|она|оно|мы|вы|они|этот|тот|какой|который)/.test(cleanWord)) {
      return 'pronoun';
    }
    
    // Предлоги
    if (/^(в|на|за|под|над|между|через|без|для|от|до|при)$/.test(cleanWord)) {
      return 'preposition';
    }
    
    // Союзы
    if (/^(и|а|но|или|что|чтобы|если|когда|потому|поэтому)$/.test(cleanWord)) {
      return 'conjunction';
    }
    
    return 'unknown';
  }
  
  /**
   * Морфологический анализ слова
   */
  analyzeMorphology(word) {
    if (!word || typeof word !== 'string') {
      return {
        root: '',
        prefix: '',
        suffix: '',
        case: 'unknown',
        number: 'unknown',
        gender: 'unknown'
      };
    }
    const cleanWord = word.toLowerCase();
    const morphology = {
      root: this.extractRoot(cleanWord),
      prefix: this.extractPrefix(cleanWord),
      suffix: this.extractSuffix(cleanWord),
      case: this.determineCase(cleanWord),
      number: this.determineNumber(cleanWord),
      gender: this.determineGender(cleanWord)
    };
    
    return morphology;
  }
  
  /**
   * Вычисление уверенности в правильности восстановления слова
   */
  calculateWordConfidence(subtokens, reconstructedText) {
    let confidence = 0.5; // базовая уверенность
    
    // Увеличиваем уверенность за валидную структуру
    if (reconstructedText.length >= 3) confidence += 0.1;
    if (reconstructedText.match(/^[а-яё]+$/i)) confidence += 0.2;
    
    // Уверенность зависит от количества субтокенов
    if (subtokens.length === 1) confidence += 0.2; // цельное слово
    if (subtokens.length <= 3) confidence += 0.1; // разумное количество частей
    if (subtokens.length > 5) confidence -= 0.2; // слишком много частей
    
    return Math.min(Math.max(confidence, 0.1), 1.0);
  }
  
  /**
   * ЭТАП 2: Создание интеллектуальных семантических блоков
   */
  createIntelligentSemanticBlocks(reconstructedWords) {
    const blocks = [];
    let currentBlock = null;
    
    for (let i = 0; i < reconstructedWords.length; i++) {
      const word = reconstructedWords[i];
      const semanticType = word.semanticType;
      
      // Проверяем, нужно ли начать новый блок
      if (this.shouldStartNewBlock(currentBlock, word, i)) {
        if (currentBlock) {
          this.finalizeBlock(currentBlock);
          blocks.push(currentBlock);
        }
        
        currentBlock = this.createNewSemanticBlock(word, i);
      } else {
        // Добавляем к текущему блоку
        this.addWordToBlock(currentBlock, word);
      }
    }
    
    // Финализируем последний блок
    if (currentBlock) {
      this.finalizeBlock(currentBlock);
      blocks.push(currentBlock);
    }
    
    return this.optimizeSemanticBlocks(blocks);
  }
  
  /**
   * Оптимизация семантических блоков
   */
  optimizeSemanticBlocks(blocks) {
    // Объединяем смежные блоки одного типа с высокой связностью
    const optimized = [];
    let currentBlock = null;
    
    for (const block of blocks) {
      if (!currentBlock) {
        currentBlock = block;
        continue;
      }
      
      // Проверяем возможность объединения
      if (this.canMergeBlocks(currentBlock, block)) {
        this.mergeBlocks(currentBlock, block);
      } else {
        optimized.push(currentBlock);
        currentBlock = block;
      }
    }
    
    if (currentBlock) {
      optimized.push(currentBlock);
    }
    
    return optimized;
  }
  
  canMergeBlocks(block1, block2) {
    return block1.semanticType === block2.semanticType && 
           block1.finalConfidence > 0.7 && 
           block2.finalConfidence > 0.7 &&
           (block1.words.length + block2.words.length) <= 5;
  }
  
  mergeBlocks(block1, block2) {
    block1.words = block1.words.concat(block2.words);
    block1.grammarRoles = block1.grammarRoles.concat(block2.grammarRoles);
    block1.endPosition = block2.endPosition;
    block1.confidence = (block1.confidence + block2.confidence) / 2;
    block1.coherenceScore = this.calculateBlockCoherence(block1);
    block1.finalConfidence = this.calculateFinalBlockConfidence(block1);
  }
  
  /**
   * Проверяет, нужно ли начать новый семантический блок
   */
  shouldStartNewBlock(currentBlock, word, position) {
    if (!currentBlock) return true;
    
    // Разные семантические типы = новый блок
    if (currentBlock.semanticType !== word.semanticType) return true;
    
    // Слишком длинный блок = разделяем
    if (currentBlock.words.length >= 4) return true;
    
    // Изменение грамматической роли может означать новый блок
    if (this.isGrammarShift(currentBlock, word)) return true;
    
    return false;
  }
  
  /**
   * Создает новый семантический блок
   */
  createNewSemanticBlock(word, position) {
    return {
      semanticType: word.semanticType,
      words: [word],
      startPosition: position,
      grammarRoles: [word.grammarRole],
      confidence: word.confidence,
      coherenceScore: 1.0
    };
  }
  
  /**
   * Добавляет слово к существующему блоку
   */
  addWordToBlock(block, word) {
    block.words.push(word);
    block.grammarRoles.push(word.grammarRole);
    block.confidence = (block.confidence + word.confidence) / 2;
    block.coherenceScore = this.calculateBlockCoherence(block);
  }
  
  /**
   * Финализирует блок, добавляя метаданные
   */
  finalizeBlock(block) {
    block.endPosition = block.startPosition + block.words.length - 1;
    block.dominantGrammarRole = this.getDominantGrammarRole(block);
    block.semanticWeight = this.calculateSemanticWeight(block);
    block.finalConfidence = this.calculateFinalBlockConfidence(block);
  }
  

  
  calculateSemanticWeight(block) {
    const typeWeights = {
      'science_technology': 1.0,
      'action_process': 0.9,
      'entity_object': 0.8,
      'quality_property': 0.7,
      'relation_connection': 0.6,
      'general': 0.5
    };
    
    return typeWeights[block.semanticType] || 0.5;
  }
  
  calculateFinalBlockConfidence(block) {
    const avgWordConfidence = block.words.reduce((sum, word) => sum + word.confidence, 0) / block.words.length;
    return (avgWordConfidence + block.coherenceScore + block.semanticWeight) / 3;
  }

  /**
   * Группировка токенов в семантические блоки (старый метод - оставляем для совместимости)
   */
  groupIntoSemanticBlocks(tokenWords) {
    const blocks = [];
    let currentBlock = null;
    
    for (let i = 0; i < tokenWords.length; i++) {
      const word = tokenWords[i];
      const semanticType = word.semanticType;
      
      // Начинаем новый блок если изменился семантический тип
      if (!currentBlock || currentBlock.type !== semanticType) {
        if (currentBlock) {
          blocks.push(currentBlock);
        }
        
        currentBlock = {
          type: semanticType,
          words: [word],
          startPosition: word.position,
          grammarRoles: [word.grammarRole],
          confidence: this.calculateBlockConfidence(semanticType, [word])
        };
      } else {
        // Добавляем к текущему блоку
        currentBlock.words.push(word);
        currentBlock.grammarRoles.push(word.grammarRole);
        currentBlock.confidence = this.calculateBlockConfidence(semanticType, currentBlock.words);
      }
    }
    
    // Добавляем последний блок
    if (currentBlock) {
      blocks.push(currentBlock);
    }
    
    return this.optimizeBlocks(blocks);
  }

  /**
   * Определение семантического типа токена
   */
  determineSemanticType(tokenText) {
    if (!tokenText || typeof tokenText !== 'string') {
      return 'general';
    }
    const cleanText = tokenText.replace('</w>', '').toLowerCase();
    
    // Проверяем по семантическим группам
    for (const [groupName, patterns] of this.semanticGroups) {
      if (patterns.some(pattern => {
        if (typeof pattern === 'string') {
          return cleanText.includes(pattern);
        } else if (pattern instanceof RegExp) {
          return pattern.test(cleanText);
        }
        return false;
      })) {
        return groupName;
      }
    }
    
    // Определяем по длине и структуре
    if (cleanText.length <= 2) {
      return 'service'; // служебные слова
    } else if (cleanText.length >= 8) {
      return 'concept'; // концептуальные слова
    } else {
      return 'general'; // общие слова
    }
  }

  /**
   * Определение грамматической роли токена
   */
  determineGrammarRole(tokenText) {
    if (!tokenText || typeof tokenText !== 'string') {
      return 'unknown';
    }
    const cleanText = tokenText.replace('</w>', '').toLowerCase();
    
    // Проверяем по грамматическим паттернам
    for (const [role, patterns] of this.grammarPatterns) {
      if (patterns.some(pattern => {
        if (typeof pattern === 'string') {
          return cleanText === pattern || cleanText.endsWith(pattern);
        } else if (pattern instanceof RegExp) {
          return pattern.test(cleanText);
        }
        return false;
      })) {
        return role;
      }
    }
    
    return 'unknown';
  }

  /**
   * Анализ грамматических связей между блоками
   */
  analyzeGrammar(semanticBlocks) {
    const analysis = {
      subjectBlocks: [],
      predicateBlocks: [],
      objectBlocks: [],
      modifierBlocks: [],
      connections: []
    };
    
    for (let i = 0; i < semanticBlocks.length; i++) {
      const block = semanticBlocks[i];
      const dominantRole = this.getDominantGrammarRole(block);
      
      switch (dominantRole) {
        case 'noun':
        case 'pronoun':
          if (i < semanticBlocks.length / 2) {
            analysis.subjectBlocks.push({...block, grammarFunction: 'subject'});
          } else {
            analysis.objectBlocks.push({...block, grammarFunction: 'object'});
          }
          break;
        case 'verb':
          analysis.predicateBlocks.push({...block, grammarFunction: 'predicate'});
          break;
        case 'adjective':
        case 'adverb':
          analysis.modifierBlocks.push({...block, grammarFunction: 'modifier'});
          break;
      }
    }
    
    // Анализируем связи между блоками
    analysis.connections = this.findGrammarConnections(semanticBlocks);
    
    return analysis;
  }

  /**
   * Анализ контекстуальных связей
   */
  analyzeContextualConnections(semanticBlocks, context) {
    const connections = {
      topicalRelevance: this.calculateTopicalRelevance(semanticBlocks, context),
      logicalFlow: this.analyzeLogicalFlow(semanticBlocks),
      semanticCoherence: this.calculateSemanticCoherence(semanticBlocks),
      contextualFit: this.assessContextualFit(semanticBlocks, context)
    };
    
    return connections;
  }

  /**
   * Определение стратегии реконструкции текста
   */
  determineReconstructionStrategy(semanticBlocks, grammarAnalysis) {
    const strategy = {
      type: 'adaptive',
      approach: 'semantic-guided',
      parameters: {
        respectGrammar: true,
        preserveMeaning: true,
        optimizeFlow: true
      }
    };
    
    // Адаптируем стратегию под содержимое
    if (grammarAnalysis.predicateBlocks.length > 0) {
      strategy.type = 'narrative';
      strategy.parameters.narrativeStructure = true;
    } else if (semanticBlocks.every(block => block.type === 'concept')) {
      strategy.type = 'conceptual';
      strategy.parameters.conceptualConnections = true;
    } else {
      strategy.type = 'balanced';
    }
    
    return strategy;
  }

  /**
   * Инициализация грамматических паттернов
   */
  initializeGrammarPatterns() {
    this.grammarPatterns.set('noun', [
      // Существительные
      /.*ия$/i, /.*ость$/i, /.*ение$/i, /.*ание$/i,
      'биология', 'экология', 'история', 'технология', 'китов', 'киты'
    ]);
    
    this.grammarPatterns.set('verb', [
      // Глаголы
      /.*ует$/i, /.*ает$/i, /.*ит$/i, /.*ет$/i,
      'исследует', 'изучает', 'анализирует', 'создает', 'помогает', 'является', 'позволяет', 'использует'
    ]);
    
    this.grammarPatterns.set('adjective', [
      // Прилагательные
      /.*ный$/i, /.*ская$/i, /.*ское$/i, /.*ные$/i,
      'большой', 'важный', 'новый', 'основной'
    ]);
    
    this.grammarPatterns.set('preposition', [
      // Предлоги
      'в', 'на', 'для', 'с', 'к', 'от', 'до', 'по', 'за', 'из', 'между', 'о', 'у'
    ]);
    
    this.grammarPatterns.set('conjunction', [
      // Союзы
      'и', 'а', 'но', 'или', 'что', 'как', 'если'
    ]);
  }

  /**
   * Инициализация семантических групп
   */
  initializeSemanticGroups() {
    this.semanticGroups.set('science', [
      'биология', 'экология', 'исследования', 'анализ', 'изучения', 'наука'
    ]);
    
    this.semanticGroups.set('technology', [
      'технология', 'интеллект', 'система', 'метод', 'процесс'
    ]);
    
    this.semanticGroups.set('nature', [
      'китов', 'киты', 'животные', 'океан', 'море', 'жизни'
    ]);
    
    this.semanticGroups.set('action', [
      'исследует', 'изучает', 'анализирует', 'создает', 'помогает', 'использует'
    ]);
    
    this.semanticGroups.set('relation', [
      'между', 'для', 'в', 'на', 'с', 'к', 'из'
    ]);
  }

  // Вспомогательные методы
  calculateBlockConfidence(type, words) {
    return Math.min(0.9, 0.5 + (words.length * 0.1));
  }

  optimizeBlocks(blocks) {
    // Объединяем соседние блоки одного типа с низкой уверенностью
    const optimized = [];
    
    for (let i = 0; i < blocks.length; i++) {
      const block = blocks[i];
      const nextBlock = blocks[i + 1];
      
      if (nextBlock && block.type === nextBlock.type && 
          (block.confidence < 0.7 || nextBlock.confidence < 0.7)) {
        // Объединяем блоки
        const merged = {
          type: block.type,
          words: [...block.words, ...nextBlock.words],
          startPosition: block.startPosition,
          grammarRoles: [...block.grammarRoles, ...nextBlock.grammarRoles],
          confidence: Math.max(block.confidence, nextBlock.confidence)
        };
        optimized.push(merged);
        i++; // Пропускаем следующий блок
      } else {
        optimized.push(block);
      }
    }
    
    return optimized;
  }

  getDominantGrammarRole(block) {
    const roleCount = new Map();
    block.grammarRoles.forEach(role => {
      roleCount.set(role, (roleCount.get(role) || 0) + 1);
    });
    
    let maxCount = 0;
    let dominantRole = 'unknown';
    
    for (const [role, count] of roleCount) {
      if (count > maxCount) {
        maxCount = count;
        dominantRole = role;
      }
    }
    
    return dominantRole;
  }

  findGrammarConnections(blocks) {
    const connections = [];
    
    for (let i = 0; i < blocks.length - 1; i++) {
      const current = blocks[i];
      const next = blocks[i + 1];
      
      const connection = {
        from: i,
        to: i + 1,
        type: this.determineConnectionType(current, next),
        strength: this.calculateConnectionStrength(current, next)
      };
      
      connections.push(connection);
    }
    
    return connections;
  }

  determineConnectionType(block1, block2) {
    const role1 = this.getDominantGrammarRole(block1);
    const role2 = this.getDominantGrammarRole(block2);
    
    if (role1 === 'noun' && role2 === 'verb') {
      return 'subject-predicate';
    } else if (role1 === 'verb' && role2 === 'noun') {
      return 'predicate-object';
    } else if (role1 === 'adjective' && role2 === 'noun') {
      return 'modifier-modified';
    } else if (role1 === 'preposition') {
      return 'prepositional';
    } else {
      return 'sequential';
    }
  }

  calculateConnectionStrength(block1, block2) {
    // Базовая сила связи на основе типов блоков
    let strength = 0.5;
    
    if (block1.type === block2.type) {
      strength += 0.2; // Блоки одного типа сильнее связаны
    }
    
    if (block1.confidence > 0.8 && block2.confidence > 0.8) {
      strength += 0.2; // Высокая уверенность усиливает связь
    }
    
    return Math.min(1.0, strength);
  }

  calculateTopicalRelevance(blocks, context) {
    if (!context || !context.userInput || typeof context.userInput !== 'string') return 0.5;
    
    const userWords = context.userInput.toLowerCase().split(/\s+/);
    const blockWords = blocks.flatMap(block => 
      block.words.map(word => word.cleanText && typeof word.cleanText === 'string' ? word.cleanText.toLowerCase() : '')
    ).filter(word => word.length > 0);
    
    let matches = 0;
    let total = userWords.length;
    
    userWords.forEach(userWord => {
      if (blockWords.some(blockWord => 
        blockWord.includes(userWord) || userWord.includes(blockWord)
      )) {
        matches++;
      }
    });
    
    return total > 0 ? matches / total : 0.5;
  }

  analyzeLogicalFlow(blocks) {
    let coherenceScore = 0;
    let totalConnections = blocks.length - 1;
    
    if (totalConnections <= 0) {
      return { coherent: false, score: 0 };
    }
    
    for (let i = 0; i < blocks.length - 1; i++) {
      const current = blocks[i];
      const next = blocks[i + 1];
      
      // Проверяем логические связи
      if (this.hasLogicalConnection(current, next)) {
        coherenceScore++;
      }
    }
    
    const finalScore = coherenceScore / totalConnections;
    return { 
      coherent: finalScore > 0.5, 
      score: finalScore,
      brokenConnections: totalConnections - coherenceScore
    };
  }

  hasLogicalConnection(block1, block2) {
    const role1 = this.getDominantGrammarRole(block1);
    const role2 = this.getDominantGrammarRole(block2);
    
    // Логические пары
    const logicalPairs = [
      ['noun', 'verb'],
      ['verb', 'noun'],
      ['adjective', 'noun'],
      ['preposition', 'noun'],
      ['noun', 'preposition']
    ];
    
    return logicalPairs.some(([r1, r2]) => 
      (role1 === r1 && role2 === r2) || 
      block1.type === block2.type
    );
  }

  calculateSemanticCoherence(blocks) {
    if (blocks.length === 0) return 0;
    
    const semanticTypes = blocks.map(block => block.type);
    const uniqueTypes = new Set(semanticTypes);
    
    // Проверяем семантическую связность
    let coherencePoints = 0;
    let totalPossible = blocks.length;
    
    blocks.forEach(block => {
      // Баллы за уверенность блока
      coherencePoints += block.confidence;
      
      // Баллы за семантические связи
      if (this.isSemanticallyCohesive(block, blocks)) {
        coherencePoints += 0.3;
      }
    });
    
    return Math.min(1.0, coherencePoints / totalPossible);
  }

  isSemanticallyCohesive(targetBlock, allBlocks) {
    const relatedBlocks = allBlocks.filter(block => 
      block !== targetBlock && 
      this.areSemanticallySimilar(targetBlock, block)
    );
    
    return relatedBlocks.length > 0;
  }

  areSemanticallySimilar(block1, block2) {
    // Одинаковый семантический тип
    if (block1.type === block2.type) return true;
    
    // Связанные семантические типы
    const relatedTypes = new Map([
      ['science', ['technology', 'nature']],
      ['technology', ['science']],
      ['nature', ['science']],
      ['action', ['science', 'technology']]
    ]);
    
    const related = relatedTypes.get(block1.type) || [];
    return related.includes(block2.type);
  }

  assessContextualFit(blocks, context) {
    const analysis = {
      fits: true,
      score: 0.7,
      issues: []
    };
    
    if (!context) {
      analysis.score = 0.5;
      return analysis;
    }
    
    // Проверяем соответствие тематике
    const topicalRelevance = this.calculateTopicalRelevance(blocks, context);
    analysis.score *= (0.3 + 0.7 * topicalRelevance);
    
    // Проверяем грамматическую корректность
    const logicalFlow = this.analyzeLogicalFlow(blocks);
    analysis.score *= (0.2 + 0.8 * logicalFlow.score);
    
    // Проверяем семантическую связность
    const semanticCoherence = this.calculateSemanticCoherence(blocks);
    analysis.score *= (0.1 + 0.9 * semanticCoherence);
    
    analysis.fits = analysis.score > 0.4;
    
    if (topicalRelevance < 0.3) {
      analysis.issues.push('низкая топическая релевантность');
    }
    if (!logicalFlow.coherent) {
      analysis.issues.push('нарушена логическая связность');
    }
    if (semanticCoherence < 0.5) {
      analysis.issues.push('слабая семантическая связность');
    }
    
    return analysis;
  }
  
  /**
   * Недостающие методы для интеллектуального анализа
   */
  extractRoot(word) {
    if (word.length <= 3) return word;
    const suffixes = ['ость', 'ние', 'ция', 'тель', 'щик', 'ать', 'ить', 'еть', 'ыва', 'ова'];
    for (const suffix of suffixes) {
      if (word.endsWith(suffix) && word.length > suffix.length + 2) {
        return word.slice(0, -suffix.length);
      }
    }
    return word.slice(0, -2);
  }
  
  extractPrefix(word) {
    const prefixes = ['пре', 'при', 'над', 'под', 'раз', 'без', 'воз', 'вос'];
    for (const prefix of prefixes) {
      if (word.startsWith(prefix)) return prefix;
    }
    return '';
  }
  
  extractSuffix(word) {
    const suffixes = ['ость', 'ние', 'ция', 'тель', 'щик', 'ный', 'ский', 'ать', 'ить'];
    for (const suffix of suffixes) {
      if (word.endsWith(suffix)) return suffix;
    }
    return '';
  }
  
  determineCase(word) {
    if (word.match(/(ый|ой|ое)$/)) return 'nominative';
    if (word.match(/(ого|ей|ых)$/)) return 'genitive';
    if (word.match(/(ому|ей|ым)$/)) return 'dative';
    return 'unknown';
  }
  
  determineNumber(word) {
    return word.match(/(ы|и|а|я)$/) ? 'plural' : 'singular';
  }
  
  determineGender(word) {
    if (word.match(/(ый|ой)$/)) return 'masculine';
    if (word.match(/(ая|яя)$/)) return 'feminine';
    if (word.match(/(ое|ее)$/)) return 'neuter';
    return 'unknown';
  }
  
  analyzeSyntacticStructure(blocks) {
    return {
      hasSubject: blocks.some(b => b.dominantGrammarRole === 'noun'),
      hasPredicate: blocks.some(b => b.dominantGrammarRole === 'verb'),
      hasObject: blocks.filter(b => b.dominantGrammarRole === 'noun').length > 1,
      structure: 'complex'
    };
  }
  
  assignSemanticRoles(blocks) {
    return blocks.map((block, i) => ({
      ...block,
      semanticRole: i === 0 ? 'theme' : 'support'
    }));
  }
  
  analyzeDependencies(blocks) {
    return blocks.map((block, i) => ({
      blockIndex: i,
      dependencies: i > 0 ? [i-1] : [],
      dependents: i < blocks.length-1 ? [i+1] : []
    }));
  }
  
  calculateCoherenceMetrics(blocks) {
    return {
      averageConfidence: blocks.reduce((sum, b) => sum + b.confidence, 0) / blocks.length,
      semanticCoherence: this.calculateSemanticCoherence(blocks),
      syntacticCoherence: 0.8
    };
  }
  
  findSemanticConnections(blocks) {
    const connections = [];
    for (let i = 0; i < blocks.length - 1; i++) {
      connections.push({
        from: i,
        to: i + 1,
        type: 'semantic',
        strength: blocks[i].semanticType === blocks[i+1].semanticType ? 0.8 : 0.4
      });
    }
    return connections;
  }
  
  findSyntacticConnections(blocks) {
    return this.findGrammarConnections(blocks);
  }
  
  assessContextualRelevance(blocks, context) {
    return this.calculateTopicalRelevance(blocks, context);
  }
  
  calculateOverallCoherence(blocks) {
    const semantic = this.calculateSemanticCoherence(blocks);
    const logical = this.analyzeLogicalFlow(blocks).score;
    return (semantic + logical) / 2;
  }
  
  assessTextComplexity(blocks) {
    const avgWordsPerBlock = blocks.reduce((sum, b) => sum + b.words.length, 0) / blocks.length;
    const uniqueSemanticTypes = new Set(blocks.map(b => b.semanticType)).size;
    
    if (avgWordsPerBlock > 3 && uniqueSemanticTypes > 3) {
      return { level: 'high', score: 0.8 };
    } else if (avgWordsPerBlock < 2 && uniqueSemanticTypes < 2) {
      return { level: 'low', score: 0.2 };
    }
    return { level: 'medium', score: 0.5 };
  }
  
  /**
   * ЭТАП 3: Продвинутый грамматический анализ
   */
  performAdvancedGrammarAnalysis(semanticBlocks) {
    const analysis = {
      syntacticStructure: this.analyzeSyntacticStructure(semanticBlocks),
      semanticRoles: this.assignSemanticRoles(semanticBlocks),
      dependencies: this.analyzeDependencies(semanticBlocks),
      coherenceMetrics: this.calculateCoherenceMetrics(semanticBlocks)
    };
    
    return analysis;
  }
  
  /**
   * ЭТАП 4: Анализ связей между словами
   */
  analyzeWordConnections(semanticBlocks, context) {
    return {
      semanticConnections: this.findSemanticConnections(semanticBlocks),
      syntacticConnections: this.findSyntacticConnections(semanticBlocks),
      contextualRelevance: this.assessContextualRelevance(semanticBlocks, context),
      overallCoherence: this.calculateOverallCoherence(semanticBlocks)
    };
  }
  
  /**
   * Определение оптимальной стратегии реконструкции
   */
  determineOptimalReconstructionStrategy(semanticBlocks, grammarAnalysis) {
    const strategy = {
      type: 'intelligent',
      quality: 'high',
      approach: 'semantic_guided',
      confidence: 0.9
    };
    
    // Анализируем сложность текста
    const complexity = this.assessTextComplexity(semanticBlocks);
    
    if (complexity.level === 'high') {
      strategy.approach = 'multi_stage_reconstruction';
      strategy.confidence = 0.8;
    } else if (complexity.level === 'low') {
      strategy.approach = 'direct_reconstruction';
      strategy.confidence = 0.95;
    }
    
    return strategy;
  }
}

module.exports = { SemanticTokenAnalyzer };