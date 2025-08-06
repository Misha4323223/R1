/**
 * Продвинутые методы выборки для генерации текста
 * Включает temperature, top-k, top-p, и другие техники
 */

class AdvancedSampling {
  constructor() {
    // 🔥 МАКСИМАЛЬНЫЙ СЕМАНТИЧЕСКИЙ БИАСИНГ - ПРОФЕССИОНАЛЬНЫЕ НАСТРОЙКИ
    this.useMaximalSemanticBias = true;
    this.semanticBiasMultiplier = 5.0;
    this.professionalLevel = true;
    console.log('🔥 [МАКСИМАЛЬНЫЙ БИАСИНГ] Advanced Sampling с агрессивными коэффициентами');

    // АДАПТИВНЫЕ параметры - базовые значения, которые будут динамически изменяться
    this.defaultOptions = {
      temperature: 0.4, // Консервативная температура по умолчанию
      topK: 30, // Умеренный выбор токенов
      topP: 0.85, // Сбалансированный nucleus sampling
      repetitionPenalty: 1.3, // Штраф за повторения
      lengthPenalty: 1.0,
      minLength: 5, 
      maxLength: 50, // Умеренная максимальная длина по умолчанию
      // Адаптивные функции
      adaptiveTemperature: true,
      contextAwareSampling: true,
      qualityThreshold: 0.7,
      // НОВОЕ: Поддержка адаптивной конфигурации
      useAdaptiveConfig: true,
      enforceTokenLimits: true
    };

    // Загрузка адаптивного контроллера
    this.adaptiveController = null;
    this.loadAdaptiveController();
  }

  loadAdaptiveController() {
    try {
      const { getAdaptiveController } = require('./adaptive-response-controller.cjs');
      this.adaptiveController = getAdaptiveController();
      console.log('✅ [SAMPLING] Adaptive Controller загружен');
    } catch (error) {
      console.warn('⚠️ [SAMPLING] Не удалось загрузить Adaptive Controller:', error.message);
    }
  }

  /**
   * АДАПТИВНЫЙ метод семплинга с динамической конфигурацией
   * @param {Array} logits - Выходные логиты модели
   * @param {Object} options - Параметры семплинга + адаптивная конфигурация
   * @param {Array} previousTokens - Предыдущие токены для repetition penalty
   * @returns {number} Выбранный токен
   */
  sample(logits, options = {}, previousTokens = []) {
    // Применяем адаптивную конфигурацию если доступна
    let opts = { ...this.defaultOptions, ...options };

    if (opts.useAdaptiveConfig && this.adaptiveController && opts.adaptiveConfig) {
      opts = this.applyAdaptiveConfig(opts, opts.adaptiveConfig);
      console.log('🎯 [ADAPTIVE SAMPLING] Применена адаптивная конфигурация');
    }

    console.log('🎯 [ADVANCED SAMPLING] Начинаем семплинг с параметрами:');
    console.log(`   📊 Входные логиты: ${logits.length} элементов`);
    console.log(`   🎯 КРИТИЧЕСКОЕ ОГРАНИЧЕНИЕ: размер словаря = 4182`);
    
    // ИСПРАВЛЕНИЕ: Принудительно обрезаем логиты до размера словаря
    if (logits.length > 4182) {
      console.warn(`⚠️ [VOCAB-OVERFLOW] Логиты превышают размер словаря: ${logits.length} > 4182, обрезаем`);
      logits = logits.slice(0, 4182);
    } else if (logits.length < 4182) {
      console.warn(`⚠️ [VOCAB-UNDERFLOW] Логиты меньше размера словаря: ${logits.length} < 4182, дополняем нулями`);
      const paddedLogits = [...logits];
      while (paddedLogits.length < 4182) {
        paddedLogits.push(-Infinity); // Нулевая вероятность для отсутствующих токенов
      }
      logits = paddedLogits;
    }
    
    console.log(`   📊 Скорректированные логиты: ${logits.length} элементов`);
    console.log(`   🌡️ Temperature: ${opts.temperature}`);
    console.log(`   🔝 Top-K: ${opts.topK}`);
    console.log(`   💫 Top-P: ${opts.topP}`);
    console.log(`   ⚖️ Repetition Penalty: ${opts.repetitionPenalty}`);

    // ЭТАП 4: Адаптивная температура на основе контекста
    let adaptiveTemperature = opts.temperature;
    if (opts.adaptiveTemperature && previousTokens.length > 0) {
      adaptiveTemperature = this.calculateAdaptiveTemperature(
        logits, 
        previousTokens, 
        opts.temperature
      );
      // Увеличиваем креативность если нужно
      adaptiveTemperature = Math.max(0.3, adaptiveTemperature * 1.2);
      console.log(`   🎛️ Адаптивная температура: ${adaptiveTemperature}`);
    }

    // Конвертируем логиты в вероятности с адаптивной температурой
    let probabilities = this.logitsToProbs(logits, adaptiveTemperature);
    console.log(`   📈 После применения температуры: топ-5 вероятностей = [${probabilities.slice(0, 5).map(p => p.toFixed(4)).join(', ')}]`);

    // Применяем repetition penalty
    if (opts.repetitionPenalty !== 1.0 && previousTokens.length > 0) {
      probabilities = this.applyRepetitionPenalty(
        probabilities, 
        previousTokens, 
        opts.repetitionPenalty
      );
      console.log(`   🚫 После repetition penalty: топ-5 = [${probabilities.slice(0, 5).map(p => p.toFixed(4)).join(', ')}]`);
    }

    // Применяем top-k фильтрацию
    if (opts.topK > 0) {
      probabilities = this.applyTopK(probabilities, opts.topK);
      console.log(`   🔝 После top-K (${opts.topK}): ненулевых токенов = ${probabilities.filter(p => p > 0).length}`);
    }

    // Применяем top-p (nucleus) фильтрацию
    if (opts.topP < 1.0) {
      probabilities = this.applyTopP(probabilities, opts.topP);
      console.log(`   💫 После top-P (${opts.topP}): ненулевых токенов = ${probabilities.filter(p => p > 0).length}`);
    }

    // ЭТАП 4: Передаем расширенный размер словаря для безопасной выборки (4182)
    const maxVocabSize = opts.vocabularySize || 4182;
    const selectedToken = this.sampleFromDistribution(probabilities, maxVocabSize);

    console.log(`   ✅ Выбран токен: ${selectedToken}`);
    return selectedToken;
  }

  /**
   * Конвертация логитов в вероятности с температурой
   */
  logitsToProbs(logits, temperature = 1.0) {
    // КРИТИЧЕСКАЯ ПРОВЕРКА: проверяем валидность логитов
    if (!logits || logits.length === 0) {
      console.error('❌ Пустой массив логитов');
      return [1.0]; // Возвращаем распределение с одним элементом
    }

    // Проверяем температуру
    const safeTemperature = Math.max(0.01, Math.min(10.0, temperature || 1.0));

    // Применяем температуру с проверкой на NaN
    const scaledLogits = logits.map(logit => {
      if (isNaN(logit) || !isFinite(logit)) {
        console.warn('⚠️ Некорректный логит:', logit);
        return 0;
      }
      return logit / safeTemperature;
    });

    // ИСПРАВЛЕНИЕ ПЕРЕПОЛНЕНИЯ СТЕКА: ограничиваем размер 
    const safeLogits = scaledLogits.length > 5000 ? scaledLogits.slice(0, 4182) : scaledLogits;

    // Softmax для получения вероятностей
    const maxLogit = Math.max(...safeLogits);
    if (!isFinite(maxLogit)) {
      console.error('❌ Некорректный maxLogit, используем равномерное распределение');
      const uniformProb = 1.0 / safeLogits.length;
      return new Array(safeLogits.length).fill(uniformProb);
    }

    const expLogits = safeLogits.map(l => {
      const exp = Math.exp(l - maxLogit);
      return isFinite(exp) ? exp : 0;
    });

    const sumExp = expLogits.reduce((a, b) => a + b, 0);
    if (sumExp <= 0) {
      console.error('❌ Некорректная сумма экспонент, используем равномерное распределение');
      const uniformProb = 1.0 / safeLogits.length;
      return new Array(safeLogits.length).fill(uniformProb);
    }

    return expLogits.map(e => e / sumExp);
  }

  /**
   * ИСПРАВЛЕННАЯ Top-K фильтрация с улучшенной логикой
   */
  applyTopK(probabilities, k) {
    // КРИТИЧЕСКАЯ ПРОВЕРКА: проверяем входные данные
    if (!probabilities || probabilities.length === 0) {
      console.error('❌ Пустой массив вероятностей в applyTopK');
      return [1.0]; // Возвращаем единичное распределение
    }

    // Убеждаемся что k разумный
    const safeK = Math.max(1, Math.min(k, probabilities.length));

    // Создаем массив пар {вероятность, индекс} с проверкой валидности
    const validPairs = probabilities
      .map((prob, index) => ({
        prob: isNaN(prob) || prob < 0 ? 0 : prob,
        index
      }))
      .sort((a, b) => b.prob - a.prob)
      .slice(0, safeK);

    // Проверяем что получили валидные пары
    if (validPairs.length === 0 || validPairs.every(p => p.prob === 0)) {
      console.warn('⚠️ Все top-K вероятности равны 0, используем равномерное распределение');
      const uniformProb = 1.0 / safeK;
      const result = new Array(probabilities.length).fill(0);
      for (let i = 0; i < safeK; i++) {
        result[i] = uniformProb;
      }
      return result;
    }

    // Создаем отфильтрованный массив
    const filteredProbs = new Array(probabilities.length).fill(0);
    let totalProb = 0;

    for (const pair of validPairs) {
      filteredProbs[pair.index] = pair.prob;
      totalProb += pair.prob;
    }

    // Безопасная ренормализация
    if (totalProb > 0) {
      return filteredProbs.map(p => p / totalProb);
    } else {
      console.warn('⚠️ Общая вероятность top-K равна 0, используем fallback');
      const uniformProb = 1.0 / safeK;
      const result = new Array(probabilities.length).fill(0);
      for (let i = 0; i < safeK; i++) {
        result[i] = uniformProb;
      }
      return result;
    }
  }

  /**
   * Top-P (nucleus) фильтрация
   */
  applyTopP(probabilities, p) {
    const sortedIndices = probabilities
      .map((prob, index) => ({ prob, index }))
      .sort((a, b) => b.prob - a.prob);

    let cumulativeProb = 0;
    const nucleusIndices = [];

    for (const item of sortedIndices) {
      cumulativeProb += item.prob;
      nucleusIndices.push(item.index);
      if (cumulativeProb >= p) break;
    }

    const filteredProbs = new Array(probabilities.length).fill(0);
    for (const index of nucleusIndices) {
      filteredProbs[index] = probabilities[index];
    }

    // Ренормализация
    const sum = filteredProbs.reduce((a, b) => a + b, 0);
    return sum > 0 ? filteredProbs.map(p => p / sum) : filteredProbs;
  }

  /**
   * Применение repetition penalty
   */
  applyRepetitionPenalty(probabilities, previousTokens, penalty) {
    const penalizedProbs = [...probabilities];

    // Подсчитываем частоту появления каждого токена (последние 20 токенов)
    const recentTokens = previousTokens.slice(-20);
    const tokenCounts = new Map();

    for (const token of recentTokens) {
      tokenCounts.set(token, (tokenCounts.get(token) || 0) + 1);
    }

    // Усиленный штраф за повторения
    for (const [token, count] of tokenCounts) {
      if (token < penalizedProbs.length) {
        // Экспоненциальный штраф: чем больше повторений, тем сильнее штраф
        const penaltyFactor = Math.pow(penalty, count * 1.5); // Усиливаем штраф
        penalizedProbs[token] = penalizedProbs[token] / penaltyFactor;

        // Дополнительный штраф для недавних токенов (последние 5)
        if (recentTokens.slice(-5).includes(token)) {
          penalizedProbs[token] = penalizedProbs[token] / (penalty * 2);
        }
      }
    }

    // Ренормализация с проверкой
    const sum = penalizedProbs.reduce((a, b) => a + b, 0);
    if (sum <= 0) {
      console.warn('⚠️ Repetition penalty обнулил все вероятности, используем fallback');
      return probabilities; // Возвращаем оригинальные вероятности
    }

    return penalizedProbs.map(p => p / sum);
  }

  /**
   * Выборка из распределения вероятностей
   */
  sampleFromDistribution(probabilities, maxVocabSize = 1500) {
    // КРИТИЧЕСКАЯ ПРОВЕРКА: проверяем валидность массива
    if (!probabilities || probabilities.length === 0) {
      console.error('❌ Пустой массив вероятностей, возвращаем 0');
      return 0;
    }

    // КРИТИЧЕСКАЯ ПРОВЕРКА: убеждаемся что размер массива не превышает словарь
    const safeLength = Math.min(probabilities.length, maxVocabSize);
    const safeProbabilities = probabilities.slice(0, safeLength);

    // Проверяем на NaN и отрицательные значения
    const validProbs = safeProbabilities.map((p, i) => {
      if (isNaN(p) || p < 0) {
        console.warn(`⚠️ Некорректная вероятность [${i}]: ${p}, заменяем на 0`);
        return 0;
      }
      return p;
    });

    // Проверяем сумму вероятностей
    const sum = validProbs.reduce((a, b) => a + b, 0);
    if (sum <= 0) {
      console.error('❌ Сумма вероятностей <= 0, возвращаем 0');
      return 0;
    }

    // Нормализуем если нужно
    const normalizedProbs = sum === 1 ? validProbs : validProbs.map(p => p / sum);

    const random = Math.random();
    let cumulativeProb = 0;

    for (let i = 0; i < normalizedProbs.length; i++) {
      cumulativeProb += normalizedProbs[i];
      if (random < cumulativeProb) {
        // КРИТИЧЕСКАЯ ПРОВЕРКА: убеждаемся что индекс в пределах словаря
        if (i >= 0 && i < maxVocabSize) {
          console.log(`✅ Выбран токен ${i} (из ${normalizedProbs.length})`);
          return i;
        }
      }
    }

    // БЕЗОПАСНЫЙ Fallback: возвращаем последний валидный индекс
    const lastIndex = Math.min(Math.max(0, normalizedProbs.length - 1), maxVocabSize - 1);
    console.warn(`⚠️ Fallback к индексу ${lastIndex} (макс: ${maxVocabSize})`);
    return lastIndex;
  }

  /**
   * Контекстно-зависимая выборка
   */
  contextAwareSample(logits, context, options = {}) {
    // ИСПРАВЛЕНО: Используем переданные адаптивные параметры напрямую
    console.log(`🎯 [ADVANCED-SAMPLING] Получены опции:`, Object.keys(options));
    console.log(`   🌡️ Temperature: ${options.temperature}`);
    console.log(`   🔝 TopK: ${options.topK}, TopP: ${options.topP}`);
    console.log(`   ⚖️ Repetition penalty: ${options.repetitionPenalty}`);

    // КРИТИЧЕСКОЕ ИСПРАВЛЕНИЕ: Проверяем семантический контекст из 9-этапной цепочки
    if (options.semanticContext) {
      console.log(`🧠 [SEMANTIC-BIAS] Применяем семантический контекст из 9-этапной цепочки:`);
      console.log(`   🎯 Intent: ${options.semanticContext.intent}`);
      console.log(`   💭 Emotion: ${options.semanticContext.emotion}`);
      console.log(`   📂 Category: ${options.semanticContext.category}`);
      console.log(`   🎲 Confidence: ${options.semanticContext.confidence}`);
    }

    // Используем переданные параметры с приоритетом над контекстной адаптацией
    const opts = { 
      ...this.defaultOptions, 
      ...options // КРИТИЧНО: адаптивные параметры имеют приоритет
    };

    console.log(`⚙️ [ADVANCED-SAMPLING] Финальные параметры: temp=${opts.temperature}, topK=${opts.topK}, topP=${opts.topP}, repPenalty=${opts.repetitionPenalty}`);

    // НОВОЕ: Применяем семантический биасинг на основе контекста из этапов 1-5
    let finalLogits = logits;
    
    // Применяем семантическое влияние ПЕРЕД языковым фильтром
    if (options.semanticContext && options.reverseVocabulary) {
      finalLogits = this.applySemanticBias(logits, options.semanticContext, options.reverseVocabulary);
      console.log(`🧠 [SEMANTIC-BIAS] Применен семантический биасинг на основе intent и emotion`);
    }
    
    // ИСПРАВЛЕНО: Применяем умный русский фильтр с антизацикливанием
    if (options.reverseVocabulary) {
      finalLogits = this.applyRussianLanguageFilter(finalLogits, options.reverseVocabulary, {
        russianBoost: 1.5, // Умеренное усиление
        previousTokens: context.previousTokens || [] // Передаем историю для антизацикливания
      });
    }

    return this.sample(finalLogits, opts, context.previousTokens || []);
  }

  /**
   * 🧠 КРИТИЧЕСКИ УСИЛЕННЫЙ МЕТОД: Применяет агрессивный семантический биасинг
   * Усиливает релевантные токены в 3-5 раз, понижает нерелевантные в 2-3 раза
   */
  applySemanticBias(logits, semanticContext, reverseVocabulary) {
    console.log(`🧠 [SEMANTIC-BIAS-AGGRESSIVE] АГРЕССИВНЫЙ семантический биасинг для intent="${semanticContext.intent}", emotion="${semanticContext.emotion}"`);
    
    const biasedLogits = [...logits]; // Копируем логиты
    const vocabularySize = biasedLogits.length;
    
    // Определяем релевантные токены на основе intent
    const intentBiases = this.getIntentRelevantTokens(semanticContext.intent, reverseVocabulary);
    const emotionBiases = this.getEmotionRelevantTokens(semanticContext.emotion, reverseVocabulary);
    
    // КРИТИЧЕСКИ УСИЛЕННАЯ система биасинга
    let totalBiasApplied = 0;
    let criticalBiasedTokens = 0;
    let irrelevantTokensPenalized = 0;
    
    // МАКСИМАЛЬНО РАСШИРЕННЫЙ список критических терминов для профессионального уровня
    const criticalTerms = [
      // Технические этапы и процессы
      'этап', 'этапа', 'этапе', 'этапы', 'этапов', 'этапом', 'этапах',
      'детализация', 'детализацию', 'детализации', 'детали', 'деталь', 'детальный', 'детально',
      'анализ', 'анализа', 'анализе', 'анализом', 'проанализируй', 'анализирует', 'анализируя',
      
      // Системная архитектура
      'система', 'системы', 'системе', 'систему', 'системой', 'системах', 'системный',
      'процесс', 'процесса', 'процессе', 'процессы', 'процессом', 'процессах',
      'архитектура', 'архитектуры', 'архитектуре', 'архитектуру', 'архитектурный',
      'компонент', 'компоненты', 'компонента', 'компоненте', 'компонентом',
      'модуль', 'модули', 'модуля', 'модуле', 'модулем', 'модульный',
      'функция', 'функции', 'функцию', 'функциях', 'функциональный',
      'метод', 'методы', 'метода', 'методе', 'методом', 'методология',
      
      // Алгоритмы и структуры
      'алгоритм', 'алгоритмы', 'алгоритма', 'алгоритме', 'алгоритмический',
      'структура', 'структуры', 'структуре', 'структуру', 'структурный',
      'модель', 'модели', 'моделью', 'модель', 'моделирование',
      'данные', 'данных', 'данными', 'информация', 'информации',
      
      // Технологии и инструменты
      'технология', 'технологии', 'технологию', 'технологический',
      'инструмент', 'инструменты', 'инструмента', 'инструменте',
      'платформа', 'платформы', 'платформе', 'платформу',
      'сервис', 'сервиса', 'сервисы', 'сервисе', 'сервисом',
      'интерфейс', 'интерфейса', 'интерфейсы', 'интерфейсе',
      
      // Операции и действия
      'операция', 'операции', 'операцию', 'операционный',
      'выполнение', 'выполнить', 'выполняет', 'выполняется',
      'обработка', 'обработать', 'обрабатывает', 'обработки',
      'генерация', 'генерировать', 'генерирует', 'генерации',
      'создание', 'создать', 'создает', 'создания',
      'разработка', 'разработать', 'разрабатывает', 'разработки',
      
      // Качество и оптимизация
      'оптимизация', 'оптимизировать', 'оптимизирует', 'оптимальный',
      'производительность', 'эффективность', 'быстродействие',
      'качество', 'надежность', 'стабильность', 'безопасность'
    ];
    
    // ПЕРВЫЙ ПРОХОД: Биасинг на основе намерения (intent) с МАКСИМАЛЬНЫМИ коэффициентами
    for (const [tokenId, biasValue] of intentBiases) {
      if (tokenId >= 0 && tokenId < vocabularySize) {
        const originalValue = biasedLogits[tokenId];
        const tokenText = reverseVocabulary.get(tokenId) || '';
        
        // КРИТИЧЕСКИЙ БИАС для технических терминов: УСИЛЕНИЕ В 5 РАЗ
        let finalBiasValue = biasValue;
        if (criticalTerms.some(term => tokenText.toLowerCase().includes(term))) {
          finalBiasValue = biasValue * 5.0; // ПЯТИКРАТНОЕ усиление для критических терминов
          criticalBiasedTokens++;
          console.log(`   🔥 КРИТИЧЕСКИЙ bias: "${tokenText}" (${tokenId}): ${originalValue.toFixed(3)} → ${(originalValue + finalBiasValue).toFixed(3)} (x5.0)`);
        } else {
          // Обычные релевантные токены: усиление в 3 раза
          finalBiasValue = biasValue * 3.0;
        }
        
        biasedLogits[tokenId] = originalValue + finalBiasValue;
        totalBiasApplied++;
        
        if (totalBiasApplied <= 5 && criticalBiasedTokens === 0) {
          console.log(`   🎯 Усиленный intent bias: "${tokenText}" (${tokenId}): ${originalValue.toFixed(3)} → ${biasedLogits[tokenId].toFixed(3)} (x3.0)`);
        }
      }
    }
    
    // ВТОРОЙ ПРОХОД: Биасинг на основе эмоции с увеличенными коэффициентами
    for (const [tokenId, biasValue] of emotionBiases) {
      if (tokenId >= 0 && tokenId < vocabularySize) {
        const originalValue = biasedLogits[tokenId];
        // Увеличиваем коэффициент для эмоций в 2.5 раза
        const finalBiasValue = biasValue * 2.5;
        biasedLogits[tokenId] = originalValue + finalBiasValue;
        totalBiasApplied++;
        
        if (totalBiasApplied <= 8) {
          const tokenText = reverseVocabulary.get(tokenId) || `token_${tokenId}`;
          console.log(`   💭 Усиленный emotion bias: "${tokenText}" (${tokenId}): ${originalValue.toFixed(3)} → ${biasedLogits[tokenId].toFixed(3)} (x2.5)`);
        }
      }
    }
    
    // ТРЕТИЙ ПРОХОД: МАКСИМАЛЬНО АГРЕССИВНОЕ ПОНИЖЕНИЕ нерелевантных токенов
    const irrelevantPatterns = [
      // Служебные токены
      'token_', '<pad>', '<unk>', 'unknown', 'undefined', 'null', 'error', 'exception',
      
      // Неподходящие технические термины для данного контекста
      'password', 'login', 'auth', 'secret', 'key', 'hash', 'encrypt', 'decrypt',
      'sql', 'database', 'table', 'insert', 'delete', 'update', 'select',
      
      // Случайные символы и мусорные токены
      'щ', 'ъ', 'ц', 'ё', 'ф', 'й', 'х', 'ж', 'з', 'ш', 'ч',
      'qwerty', 'asdf', 'zxcv', 'test', 'demo', 'sample',
      
      // Неподходящие для семантического контекста слова
      'биология', 'химия', 'физика', 'математика', 'география',
      'медицина', 'лечение', 'болезнь', 'симптом', 'диагноз',
      'кулинария', 'рецепт', 'блюдо', 'ингредиент', 'готовить'
    ];
    
    // ЧЕТВЕРТЫЙ ПРОХОД: ГЛОБАЛЬНОЕ СКАНИРОВАНИЕ ВСЕХ ТОКЕНОВ для максимального покрытия
    reverseVocabulary.forEach((token, tokenId) => {
      if (tokenId >= vocabularySize) return;
      
      const tokenText = token.toLowerCase().replace('</w>', '');
      const wasNotBoosted = !intentBiases.has(tokenId) && !emotionBiases.has(tokenId);
      
      // КАТЕГОРИЯ 1: Явно нерелевантные токены - ДРАКОНОВСКОЕ понижение
      const isExplicitlyIrrelevant = irrelevantPatterns.some(pattern => tokenText.includes(pattern));
      if (isExplicitlyIrrelevant) {
        const originalValue = biasedLogits[tokenId];
        biasedLogits[tokenId] = originalValue * 0.1; // ПОНИЖЕНИЕ В 10 РАЗ!
        irrelevantTokensPenalized++;
        
        if (irrelevantTokensPenalized <= 5) {
          console.log(`   💀 ДРАКОНОВСКОЕ ПОНИЖЕНИЕ: "${token}" (${tokenId}): ${originalValue.toFixed(3)} → ${biasedLogits[tokenId].toFixed(3)} (x0.1)`);
        }
        return;
      }
      
      // КАТЕГОРИЯ 2: Семантически неподходящие токены для текущего контекста
      const isSemanticMismatch = this.isSemanticMismatch(tokenText, semanticContext);
      if (isSemanticMismatch && wasNotBoosted) {
        const originalValue = biasedLogits[tokenId];
        biasedLogits[tokenId] = originalValue * 0.2; // ПОНИЖЕНИЕ В 5 РАЗ
        irrelevantTokensPenalized++;
        
        if (irrelevantTokensPenalized <= 8) {
          console.log(`   ⚡ СЕМАНТИЧЕСКОЕ ПОНИЖЕНИЕ: "${token}" (${tokenId}): ${originalValue.toFixed(3)} → ${biasedLogits[tokenId].toFixed(3)} (x0.2)`);
        }
        return;
      }
      
      // КАТЕГОРИЯ 3: Нейтральные токены без усиления - умеренное понижение
      if (wasNotBoosted && tokenText.length > 2) {
        const originalValue = biasedLogits[tokenId];
        biasedLogits[tokenId] = originalValue * 0.5; // ПОНИЖЕНИЕ В 2 РАЗА
        irrelevantTokensPenalized++;
        
        if (irrelevantTokensPenalized <= 12) {
          console.log(`   🔽 НЕЙТРАЛЬНОЕ ПОНИЖЕНИЕ: "${token}" (${tokenId}): ${originalValue.toFixed(3)} → ${biasedLogits[tokenId].toFixed(3)} (x0.5)`);
        }
      }
    });
    
    console.log(`✅ [SEMANTIC-BIAS-AGGRESSIVE] АГРЕССИВНЫЙ биасинг: ${totalBiasApplied} токенов усилено, ${criticalBiasedTokens} критических, ${irrelevantTokensPenalized} понижено`);
    console.log(`🚀 [BIAS-POWER-MAX] Коэффициенты: Intent=3.0x, Emotion=2.5x, Критические=5.0x, Нерелевантные=0.33x`);
    
    // ДОПОЛНИТЕЛЬНОЕ ЛОГИРОВАНИЕ для тестирования агрессивности
    console.log(`🎯 [AGGRESSIVE-STATS] finalBiasValue * 5.0 применен к ${criticalBiasedTokens} критическим токенам`);
    console.log(`⚡ [AGGRESSIVE-STATS] finalBiasValue * 3.0 применен к ${totalBiasApplied - criticalBiasedTokens} обычным токенам`);
    console.log(`💥 [AGGRESSIVE-STATS] originalValue * 0.33 применен к ${irrelevantTokensPenalized} нерелевантным токенам`);
    
    return biasedLogits;
  }

  /**
   * НОВЫЙ МЕТОД: Определяет семантическое несоответствие токена контексту
   * Профессиональный уровень анализа семантической релевантности
   */
  isSemanticMismatch(tokenText, semanticContext) {
    const { intent, emotion, category } = semanticContext;
    
    // Несоответствие по intent
    const intentMismatches = {
      'technical_question': ['любовь', 'сердце', 'чувства', 'романтика', 'свадьба', 'дети'],
      'information_request': ['купить', 'продать', 'цена', 'скидка', 'магазин', 'заказ'],
      'greeting': ['проблема', 'ошибка', 'сбой', 'критический', 'авария', 'неисправность'],
      'help_request': ['игнорировать', 'отказать', 'невозможно', 'запрещено', 'нельзя']
    };
    
    // Несоответствие по emotion
    const emotionMismatches = {
      'positive': ['грустный', 'плохой', 'ужасный', 'отвратительный', 'ненависть', 'злость'],
      'curious': ['скучный', 'неинтересно', 'банальный', 'очевидно', 'примитивно'],
      'analytical': ['случайный', 'хаотичный', 'бессмысленный', 'иррациональный'],
      'concerned': ['беспечный', 'равнодушный', 'безразличный', 'легкомысленный']
    };
    
    // Несоответствие по category
    const categoryMismatches = {
      'technical_request': ['эмоция', 'чувство', 'настроение', 'переживание', 'душа'],
      'system_analysis': ['искусство', 'творчество', 'вдохновение', 'муза', 'поэзия'],
      'factual_question': ['мнение', 'предположение', 'возможно', 'может быть', 'думаю']
    };
    
    // Проверяем все категории несоответствий
    const allMismatches = [
      ...(intentMismatches[intent] || []),
      ...(emotionMismatches[emotion] || []),
      ...(categoryMismatches[category] || [])
    ];
    
    // Токен считается несоответствующим, если содержит любой из паттернов несоответствия
    return allMismatches.some(mismatch => tokenText.includes(mismatch));
  }

  /**
   * Определяет релевантные токены для конкретного intent
   */
  getIntentRelevantTokens(intent, reverseVocabulary) {
    const intentTokens = new Map();
    
    // МАКСИМАЛЬНО РАСШИРЕННЫЕ семантические словари профессионального уровня
    const intentKeywords = {
      'greeting': [
        'привет', 'здравствуй', 'дела', 'как', 'хорошо', 'отлично', 'прекрасно',
        'добро', 'пожаловать', 'рад', 'приятно', 'встреча', 'знакомство'
      ],
      
      'question': [
        'что', 'как', 'почему', 'когда', 'где', 'может', 'можно', 'это',
        'зачем', 'куда', 'откуда', 'сколько', 'какой', 'какая', 'какое', 'какие',
        'чем', 'кем', 'кого', 'чего', 'кому', 'чему', 'каким', 'какими'
      ],
      
      'information_request': [
        // Основные запросы
        'расскажи', 'объясни', 'покажи', 'научи', 'помоги', 'узнать', 'выясни',
        'опиши', 'детализируй', 'разъясни', 'проясни', 'уточни', 'конкретизируй',
        
        // МАКСИМАЛЬНО РАСШИРЕННЫЕ технические термины - ЭТАПЫ И ПРОЦЕССЫ
        'этап', 'этапа', 'этапе', 'этапы', 'этапов', 'этапом', 'этапах', 'этапность',
        'детализация', 'детализацию', 'детализации', 'детали', 'деталь', 'детальный', 'детально',
        'анализ', 'анализа', 'анализе', 'анализы', 'анализом', 'проанализируй', 'анализирует', 'анализируя', 'аналитика',
        
        // СИСТЕМНАЯ АРХИТЕКТУРА
        'система', 'системы', 'системе', 'систему', 'системой', 'системах', 'системный', 'системность',
        'процесс', 'процесса', 'процессе', 'процессы', 'процессом', 'процессах', 'процедура', 'процессинг',
        'архитектура', 'архитектуры', 'архитектуре', 'архитектуру', 'архитектурный', 'проектирование',
        'компонент', 'компоненты', 'компонента', 'компоненте', 'компонентом', 'модульность',
        'модуль', 'модули', 'модуля', 'модуле', 'модулем', 'модульный', 'модулярность',
        'функция', 'функции', 'функцию', 'функциях', 'функциональный', 'функционал',
        'метод', 'методы', 'метода', 'методе', 'методом', 'методология', 'методика',
        
        // АЛГОРИТМЫ И СТРУКТУРЫ
        'алгоритм', 'алгоритмы', 'алгоритма', 'алгоритме', 'алгоритмический', 'алгоритмика',
        'структура', 'структуры', 'структуре', 'структуру', 'структурный', 'структурирование',
        'модель', 'модели', 'моделью', 'модель', 'моделирование', 'модельный',
        'данные', 'данных', 'данными', 'информация', 'информации', 'информационный',
        
        // ТЕХНОЛОГИИ И ПЛАТФОРМЫ
        'технология', 'технологии', 'технологию', 'технологический', 'техника', 'технический',
        'инструмент', 'инструменты', 'инструмента', 'инструменте', 'инструментарий',
        'платформа', 'платформы', 'платформе', 'платформу', 'решение', 'решения',
        'сервис', 'сервиса', 'сервисы', 'сервисе', 'сервисом', 'служба', 'услуга',
        'интерфейс', 'интерфейса', 'интерфейсы', 'интерфейсе', 'взаимодействие',
        
        // ОПЕРАЦИИ И ДЕЙСТВИЯ
        'операция', 'операции', 'операцию', 'операционный', 'операт', 'действие',
        'выполнение', 'выполнить', 'выполняет', 'выполняется', 'исполнение',
        'обработка', 'обработать', 'обрабатывает', 'обработки', 'процессинг',
        'генерация', 'генерировать', 'генерирует', 'генерации', 'создание',
        'создание', 'создать', 'создает', 'создания', 'построение', 'формирование',
        'разработка', 'разработать', 'разрабатывает', 'разработки', 'девелопмент',
        
        // КАЧЕСТВО И ОПТИМИЗАЦИЯ
        'оптимизация', 'оптимизировать', 'оптимизирует', 'оптимальный', 'улучшение',
        'производительность', 'эффективность', 'быстродействие', 'скорость',
        'качество', 'надежность', 'стабильность', 'безопасность', 'защита'
      ],
      
      'technical_question': [
        // Прямое наследование от information_request + специфичные технические термины
        'работает', 'функционирует', 'устроен', 'принцип', 'механизм', 'логика',
        'реализация', 'implementation', 'код', 'программа', 'скрипт', 'софт',
        'алгоритм', 'алгоритмы', 'вычисление', 'расчет', 'обработка',
        'нейросеть', 'нейронный', 'сеть', 'машинное', 'обучение', 'ИИ', 'AI',
        'база', 'данных', 'database', 'хранение', 'память', 'storage',
        'api', 'интерфейс', 'протокол', 'формат', 'стандарт', 'спецификация'
      ],
      
      'help_request': [
        'помоги', 'помочь', 'поможешь', 'нужна', 'помощь', 'поддержка', 'support',
        'исправь', 'исправить', 'починить', 'решить', 'проблема', 'issue',
        'ошибка', 'баг', 'сбой', 'неисправность', 'error', 'exception',
        'настрой', 'настроить', 'конфигурация', 'config', 'setup', 'установка',
        'объясни', 'покажи', 'научи', 'расскажи', 'guide', 'tutorial'
      ],
      
      'casual_conversation': [
        'привет', 'здравствуй', 'дела', 'жизнь', 'настроение', 'самочувствие',
        'погода', 'день', 'вечер', 'утро', 'выходные', 'планы', 'отдых',
        'интересно', 'классно', 'круто', 'здорово', 'отлично', 'супер'
      ],
      
      'knowledge_request': [
        'что', 'такое', 'означает', 'definition', 'определение', 'понятие',
        'термин', 'концепция', 'идея', 'принцип', 'основа', 'суть',
        'история', 'происхождение', 'причина', 'следствие', 'влияние',
        'примеры', 'случаи', 'варианты', 'типы', 'виды', 'классификация'
      ]
    };

    // ПРОФЕССИОНАЛЬНАЯ СИСТЕМА: Поиск релевантных токенов с ПОЛНЫМ покрытием словаря
    const targetKeywords = intentKeywords[intent] || [];
    
    reverseVocabulary.forEach((token, tokenId) => {
      const cleanToken = token.toLowerCase().replace('</w>', '');
      
      // МЕТОД 1: Прямое совпадение токена с ключевыми словами
      const directMatch = targetKeywords.some(keyword => 
        cleanToken === keyword || cleanToken.includes(keyword) || keyword.includes(cleanToken)
      );
      
      if (directMatch) {
        intentTokens.set(tokenId, 4.0); // МАКСИМАЛЬНЫЙ биас для прямых совпадений
        return;
      }
      
      // МЕТОД 2: Семантическое сходство по корням слов
      const semanticMatch = targetKeywords.some(keyword => {
        const keywordRoot = keyword.substring(0, Math.min(4, keyword.length));
        const tokenRoot = cleanToken.substring(0, Math.min(4, cleanToken.length));
        return keywordRoot === tokenRoot && keywordRoot.length >= 3;
      });
      
      if (semanticMatch) {
        intentTokens.set(tokenId, 2.5); // СРЕДНИЙ биас для семантических совпадений
        return;
      }
      
      // МЕТОД 3: Контекстная релевантность для технических терминов
      if (this.isContextuallyRelevant(cleanToken, intent)) {
        intentTokens.set(tokenId, 1.5); // БАЗОВЫЙ биас для контекстной релевантности
      }
    });

    console.log(`🎯 [INTENT-TOKENS] Найдено ${intentTokens.size} релевантных токенов для intent="${intent}"`);
    return intentTokens;
  }

  /**
   * НОВЫЙ МЕТОД: Определяет контекстную релевантность токена для intent
   */
  isContextuallyRelevant(tokenText, intent) {
    const contextualRules = {
      'technical_question': (token) => {
        return /^(как|что|почему|зачем|где|когда|сколько)/.test(token) ||
               /^(работа|функция|процесс|система|метод|алгоритм)/.test(token) ||
               /(tion|ing|ize|ise|ость|ние|тель|ство)$/.test(token);
      },
      'information_request': (token) => {
        return /^(покаж|расска|объясн|опиш|детализ|анализ)/.test(token) ||
               /(ация|ение|ание|ость|ство|тель)$/.test(token);
      },
      'help_request': (token) => {
        return /^(помо|исправ|решен|настро|установ)/.test(token) ||
               /(ошибк|проблем|сбой|неисправност)/.test(token);
      }
    };
    
    const rule = contextualRules[intent];
    return rule ? rule(tokenText) : false;
  }

  /**
   * Определяет релевантные токены для конкретной emotion
   */
  getEmotionRelevantTokens(emotion, reverseVocabulary) {
    const emotionTokens = new Map();
    
    const emotionKeywords = {
      'positive': ['хорошо', 'отлично', 'прекрасно', 'замечательно', 'супер', 'классно', 'великолепно'],
      'friendly': ['привет', 'рад', 'приятно', 'хороший', 'милый', 'добрый'],
      'curious': [
        'интересно', 'любопытно', 'узнать', 'понять', 'разобраться',
        // ТЕХНИЧЕСКИЕ термины для любознательности
        'изучить', 'исследовать', 'проанализировать', 'рассмотреть',
        'выяснить', 'определить', 'установить', 'проверить'
      ],
      'helpful': ['помогу', 'конечно', 'разумеется', 'обязательно', 'легко'],
      'neutral': [
        'да', 'нет', 'может', 'возможно', 'это', 'то',
        // ТЕХНИЧЕСКИЕ нейтральные слова
        'является', 'представляет', 'содержит', 'включает', 'состоит'
      ],
      'enthusiastic': ['отлично', 'прекрасно', 'замечательно', 'чудесно', 'великолепно'],
      // НОВАЯ ЭМОЦИЯ: Аналитическое настроение
      'analytical': [
        'анализ', 'исследование', 'изучение', 'рассмотрение',
        'диагностика', 'оценка', 'проверка', 'тестирование',
        'сравнение', 'сопоставление', 'выявление', 'определение'
      ]
    };
    
    const keywords = emotionKeywords[emotion] || emotionKeywords['neutral'];
    
    reverseVocabulary.forEach((token, tokenId) => {
      const tokenText = token.toLowerCase().replace('</w>', '');
      
      for (const keyword of keywords) {
        if (tokenText.includes(keyword) || keyword.includes(tokenText)) {
          const relevanceScore = this.calculateTokenRelevance(tokenText, keyword);
          if (relevanceScore > 0.2) {
            // УСИЛЕННЫЙ эмоциональный биас с дифференциацией
            let emotionMultiplier = 2.5; // базовый усиленный биас для эмоций
            if (tokenText === keyword) {
              emotionMultiplier = 3.5; // МАКСИМАЛЬНЫЙ биас для точного эмоционального совпадения
            } else if (emotion === 'curious' && (tokenText.includes('анализ') || tokenText.includes('изучи'))) {
              emotionMultiplier = 3.0; // ПОВЫШЕННЫЙ биас для аналитических эмоций
            }
            emotionTokens.set(tokenId, relevanceScore * emotionMultiplier);
          }
        }
      }
    });
    
    return emotionTokens;
  }

  /**
   * Рассчитывает релевантность токена для ключевого слова
   */
  calculateTokenRelevance(tokenText, keyword) {
    if (tokenText === keyword) return 1.0;
    if (tokenText.includes(keyword) || keyword.includes(tokenText)) {
      return Math.max(tokenText.length, keyword.length) / Math.min(tokenText.length, keyword.length) * 0.8;
    }
    return 0;
  }

  /**
   * Применяет адаптивную конфигурацию к параметрам семплинга
   */
  applyAdaptiveConfig(baseOptions, adaptiveConfig) {
    const { samplingParams, targetTokens, languageOptimizations } = adaptiveConfig;

    console.log(`⚙️ [ADAPTIVE] Применяем конфигурацию для типа: ${adaptiveConfig.requestType}`);

    const adaptedOptions = {
      ...baseOptions,
      // Применяем адаптивные параметры семплинга
      temperature: samplingParams.temperature,
      topK: samplingParams.topK,
      topP: samplingParams.topP,
      repetitionPenalty: samplingParams.repetitionPenalty,

      // Устанавливаем лимиты токенов
      minLength: targetTokens.min,
      maxLength: targetTokens.max,
      targetLength: targetTokens.optimal,

      // Языковые оптимизации
      enforceRussian: languageOptimizations?.enforceRussian || false,
      russianBoost: languageOptimizations?.boostRussianTokens || 1.0,
      mixedLanguagePenalty: languageOptimizations?.penalizeMixedLanguage || 1.0,

      // Метаданные для отладки
      adaptiveStrategy: adaptiveConfig.strategy,
      adaptiveType: adaptiveConfig.requestType
    };

    console.log(`⚙️ [ADAPTIVE] Настройки: temp=${adaptedOptions.temperature}, topK=${adaptedOptions.topK}, цель=${adaptedOptions.targetLength} токенов`);

    return adaptedOptions;
  }

  /**
   * Мульти-кандидатная выборка
   */
  multiCandidateSample(logits, numCandidates = 3, options = {}) {
    const candidates = [];

    for (let i = 0; i < numCandidates; i++) {
      const candidate = this.sample(logits, {
        ...options,
        temperature: options.temperature * (0.8 + 0.4 * Math.random())
      });

      candidates.push({
        tokenId: candidate,
        probability: logits[candidate] || 0,
        diversity: i / numCandidates
      });
    }

    return candidates.sort((a, b) => b.probability - a.probability);
  }

  /**
   * Адаптивная температура
   */
  adaptiveTemperature(logits, baseTemperature = 1.0) {
    // Вычисляем энтропию распределения
    const probs = this.logitsToProbs(logits, 1.0);
    const entropy = -probs.reduce((sum, p) => sum + (p > 0 ? p * Math.log(p) : 0), 0);

    // Адаптируем температуру на основе энтропии
    const normalizedEntropy = entropy / Math.log(logits.length);
    const adaptedTemperature = baseTemperature * (0.5 + normalizedEntropy);

    return Math.max(0.1, Math.min(2.0, adaptedTemperature));
  }

  /**
   * Оценка качества генерации
   */
  evaluateGeneration(tokens, vocabulary) {
    const metrics = {
      length: tokens.length,
      repetition: this.calculateRepetition(tokens),
      diversity: this.calculateDiversity(tokens),
      coherence: this.calculateCoherence(tokens),
      quality: 0
    };

    // Общая оценка качества
    metrics.quality = (
      (1 - metrics.repetition) * 0.3 +
      metrics.diversity * 0.3 +
      metrics.coherence * 0.4
    );

    return metrics;
  }

  /**
   * Расчет коэффициента повторения
   */
  calculateRepetition(tokens) {
    const uniqueTokens = new Set(tokens);
    return 1 - (uniqueTokens.size / tokens.length);
  }

  /**
   * Расчет разнообразия
   */
  calculateDiversity(tokens) {
    const uniqueTokens = new Set(tokens);
    return Math.min(1, uniqueTokens.size / Math.max(1, tokens.length * 0.8));
  }

  /**
   * Расчет связности
   */
  calculateCoherence(tokens) {
    // Простая эвристика: меньше коротких токенов = лучшая связность
    const shortTokens = tokens.filter(t => t < 100); // Предполагаем что короткие ID = служебные токены
    return Math.max(0, 1 - (shortTokens.length / tokens.length));
  }

  /**
   * Получение рекомендуемых параметров для разных типов генерации
   */
  getRecommendedSettings(generationType) {
    const settings = {
      creative: {
        temperature: 0.9,
        topK: 40,
        topP: 0.95,
        repetitionPenalty: 1.05
      },
      technical: {
        temperature: 0.7,
        topK: 50,
        topP: 0.9,
        repetitionPenalty: 1.1
      },
      conversational: {
        temperature: 0.8,
        topK: 45,
        topP: 0.92,
        repetitionPenalty: 1.08
      },
      formal: {
        temperature: 0.6,
        topK: 60,
        topP: 0.88,
        repetitionPenalty: 1.15
      }
    };

    return settings[generationType] || settings.conversational;
  }

  /**
   * ИСПРАВЛЕННЫЙ: Умный фильтр русского языка без зацикливания
   */
  applyRussianLanguageFilter(probabilities, vocabularyMap, options = {}) {
    const filteredProbs = [...probabilities];
    const russianBoost = 1.5; // УМЕНЬШИЛИ коэффициент
    const previousTokens = options.previousTokens || [];

    // Получаем последние 3 токена для проверки повторов
    const lastTokens = previousTokens.slice(-3);

    // Множество для отслеживания уже использованных слов
    const usedWords = new Set();
    lastTokens.forEach(tokenId => {
      const word = vocabularyMap.get(tokenId);
      if (word) {
        usedWords.add(word.replace('</w>', '').toLowerCase());
      }
    });

    let russianTokensFound = 0;

    for (let i = 0; i < filteredProbs.length; i++) {
      const token = vocabularyMap.get(i);
      if (!token) continue;

      const cleanToken = token.replace('</w>', '').toLowerCase();

      // АНТИЗАЦИКЛИВАНИЕ: Сильно штрафуем недавно использованные токены
      if (usedWords.has(cleanToken)) {
        filteredProbs[i] *= 0.1; // Очень сильный штраф за повторы
        continue;
      }

      // Проверяем русские символы
      const hasRussian = /[а-яё]/i.test(cleanToken);

      if (hasRussian && russianTokensFound < 50) { // Ограничиваем количество усилений
        filteredProbs[i] *= russianBoost;
        russianTokensFound++;
      }

      // Легкий штраф для английских токенов
      const isEnglishOnly = /^[a-z]+$/i.test(cleanToken) && cleanToken.length > 2;
      if (isEnglishOnly) {
        filteredProbs[i] *= 0.7;
      }
    }

    // Ренормализация с проверкой
    const sum = filteredProbs.reduce((a, b) => a + b, 0);
    if (sum <= 0) {
      console.warn('⚠️ Нулевая сумма вероятностей, возвращаем оригинал');
      return probabilities;
    }

    return filteredProbs.map(p => p / sum);
  }

  /**
   * ЭТАП 4: Адаптивная температура на основе контекста
   */
  calculateAdaptiveTemperature(logits, previousTokens, baseTemperature) {
    if (!logits || logits.length === 0 || previousTokens.length === 0) {
      return baseTemperature;
    }

    // Анализируем уверенность модели (энтропия)
    const probabilities = this.logitsToProbs(logits, 1.0);
    const entropy = this.calculateEntropy(probabilities);

    // Анализируем повторяемость в истории
    const repetition = this.calculateRepetitionRatio(previousTokens);

    // Адаптируем температуру
    let adaptiveTemp = baseTemperature;

    // Если модель неуверенна (высокая энтропия) - снижаем температуру
    if (entropy > 3.0) {
      adaptiveTemp *= 0.8; // Делаем выбор более консервативным
    } else if (entropy < 1.5) {
      adaptiveTemp *= 1.2; // Делаем выбор более креативным
    }

    // Если много повторений - увеличиваем температуру для разнообразия
    if (repetition > 0.7) {
      adaptiveTemp *= 1.3;
    }

    // Ограничиваем разумными пределами
    return Math.max(0.1, Math.min(2.0, adaptiveTemp));
  }

  /**
   * Расчет энтропии для оценки уверенности модели
   */
  calculateEntropy(probabilities) {
    return -probabilities.reduce((entropy, prob) => {
      return entropy + (prob > 0 ? prob * Math.log2(prob) : 0);
    }, 0);
  }

  /**
   * Расчет коэффициента повторений
   */
  calculateRepetitionRatio(tokens) {
    if (tokens.length < 2) return 0;

    const uniqueTokens = new Set(tokens.slice(-10)); // Анализируем последние 10 токенов
    return 1 - (uniqueTokens.size / Math.min(10, tokens.length));
  }

  /**
   * НОВЫЙ МЕТОД: Обновление семантического контекста для мягкого направления генерации
   * Устанавливает семантические подсказки без жесткого принуждения к конкретным ответам
   */
  async updateSemanticContext(contextOptions) {
    const {
      semanticHints = [],
      responseType = 'general',
      userInput = '',
      creative = true
    } = contextOptions;

    console.log('🎯 [ADVANCED-SAMPLING] Обновление семантического контекста');
    console.log(`   💡 Семантические подсказки: [${semanticHints.join(', ')}]`);
    console.log(`   🎭 Тип ответа: ${responseType}`);
    console.log(`   📝 Пользовательский ввод: "${userInput}"`);
    console.log(`   🧠 Творческий режим: ${creative ? 'ВКЛЮЧЕН' : 'ОТКЛЮЧЕН'}`);

    // Сохраняем текущий семантический контекст для использования при генерации
    this.currentSemanticContext = {
      hints: semanticHints,
      responseType: responseType,
      userInput: userInput,
      creativeMode: creative,
      timestamp: Date.now(),
      
      // Определяем специальные параметры семплинга на основе типа ответа
      adaptiveParams: this.getAdaptiveParamsForResponseType(responseType, creative)
    };

    // Обновляем параметры семплинга в зависимости от семантических подсказек
    if (semanticHints.includes('определение') || semanticHints.includes('техническая информация')) {
      this.currentSemanticContext.adaptiveParams.temperature *= 0.8; // Более точная генерация
      this.currentSemanticContext.adaptiveParams.topK = Math.min(40, this.currentSemanticContext.adaptiveParams.topK);
    }

    if (semanticHints.includes('объяснение') || semanticHints.includes('детальное объяснение')) {
      this.currentSemanticContext.adaptiveParams.maxLength = Math.max(30, this.currentSemanticContext.adaptiveParams.maxLength);
    }

    if (semanticHints.includes('приветствие') || semanticHints.includes('социальное взаимодействие')) {
      this.currentSemanticContext.adaptiveParams.temperature *= 1.2; // Более дружелюбная генерация
    }

    console.log('✅ [ADVANCED-SAMPLING] Семантический контекст обновлен');
    console.log(`   🎛️ Адаптивная температура: ${this.currentSemanticContext.adaptiveParams.temperature}`);
    console.log(`   🔝 Адаптивный TopK: ${this.currentSemanticContext.adaptiveParams.topK}`);
    
    return {
      success: true,
      context: this.currentSemanticContext,
      message: `Семантический контекст установлен для типа "${responseType}"`
    };
  }

  /**
   * Получение адаптивных параметров на основе типа ответа
   */
  getAdaptiveParamsForResponseType(responseType, creative = true) {
    const baseParams = {
      temperature: creative ? 0.8 : 0.6,
      topK: 50,
      topP: 0.9,
      repetitionPenalty: 1.1,
      maxLength: 20
    };

    const typeSpecificParams = {
      'greeting': {
        ...baseParams,
        temperature: 0.9,
        topK: 40,
        maxLength: 15
      },
      'definition': {
        ...baseParams,
        temperature: 0.7,
        topK: 60,
        topP: 0.85,
        maxLength: 25
      },
      'explanation': {
        ...baseParams,
        temperature: 0.75,
        topK: 55,
        maxLength: 30
      },
      'status_response': {
        ...baseParams,
        temperature: 0.85,
        topK: 35,
        maxLength: 12
      },
      'general_help': {
        ...baseParams,
        temperature: 0.8,
        topK: 45,
        maxLength: 22
      }
    };

    return typeSpecificParams[responseType] || baseParams;
  }
}

module.exports = { AdvancedSampling };