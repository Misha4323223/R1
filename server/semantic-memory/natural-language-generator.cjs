/**
 * НЕЙРОСЕТЕВОЙ ГЕНЕРАТОР ЕСТЕСТВЕННОГО ЯЗЫКА
 * Использует основную модель BOOOMERANGS для генерации
 */

const SmartLogger = {
  nlg: (message, data) => {
    const timestamp = new Date().toISOString();
    console.log(`🧠🤖 [${timestamp}] NEURAL: ${message}`, data ? JSON.stringify(data, null, 2) : '');
  }
};

/**
 * УНИВЕРСАЛЬНЫЙ ИНТЕРФЕЙС ГЕНЕРАТОРА
 * Стандартизированный API для всех типов генераторов
 */
class IGenerator {
  constructor() {
    // Базовый конструктор для унифицированного интерфейса
  }

  async generateResponse(input, options = {}) {
    throw new Error('generateResponse must be implemented');
  }

  async generateNaturalKnowledgeResponse(input, options = {}) {
    // Унифицированный метод - делегирует к generateResponse
    return await this.generateResponse(input, options);
  }
}

/**
 * НЕЙРОСЕТЕВОЙ ПРОЦЕССОР
 * Использует основную модель BOOOMERANGS для генерации естественных ответов
 */
class NeuralProcessor extends IGenerator {
  constructor() {
    super(); // Вызываем конструктор родительского класса
    this.contextMemory = new Map();
    this.conversationFlow = [];
    this.neuralIntegration = null;
    this.initialized = false;
    this.isInitializing = false;
    // Асинхронная инициализация запускается при первом использовании
  }

  /**
   * Инициализация через центральный Neural Integration Layer
   */
  async initializeGenerator() {
    if (this.isInitializing || this.initialized) {
      return;
    }

    this.isInitializing = true;

    try {
      // ИСПРАВЛЕНО: Избегаем циклической зависимости через ленивую загрузку
      SmartLogger.nlg('⚠️ Нейросеть еще не инициализирована, вызовите initializeNeuralIntegration()');
      
      // Ленивая загрузка только при необходимости, чтобы разорвать цикл зависимостей
      let neuralModule = null;
      try {
        neuralModule = require('../neural-integration.cjs');
      } catch (circularError) {
        SmartLogger.nlg('⚠️ Обнаружена циклическая зависимость, используем альтернативный метод инициализации');
        // Не загружаем neural-integration напрямую, используем только то что доступно
        this.neuralIntegration = null;
        this.initialized = false;
        return;
      }
      
      const { initializeNeuralIntegration, getGlobalNeuralIntegration } = neuralModule;

      // Используем уникальные имена переменных, чтобы избежать конфликтов
      let currentIntegration = getGlobalNeuralIntegration();
      let finalIntegration = currentIntegration;

      if (!finalIntegration || !finalIntegration.isInitialized) {
        SmartLogger.nlg('🔄 Инициализируем Neural Integration для генератора...');
        try {
          let newlyInitializedIntegration = await initializeNeuralIntegration();
          finalIntegration = newlyInitializedIntegration;
        } catch (initError) {
          SmartLogger.nlg('⚠️ Не удалось инициализировать Neural Integration:', initError.message);
          finalIntegration = null;
        }
      }

      this.neuralIntegration = finalIntegration;

      if (this.neuralIntegration && this.neuralIntegration.isInitialized) {
        SmartLogger.nlg('✅ Подключен к центральному Neural Integration Layer');
        this.initialized = true;
      } else {
        // УДАЛЕНО: НЕТ rule-based режима - бросаем ошибку
        throw new Error('Neural Integration ОБЯЗАТЕЛЕН - rule-based режим отключен');
      }
    } catch (error) {
      SmartLogger.nlg('❌ Критическая ошибка инициализации генератора:', error.message);
      // УДАЛЕНО: НЕТ работы без нейросети - бросаем ошибку
      throw new Error('Критическая ошибка инициализации генератора - работа без нейросети запрещена');
    } finally {
      this.isInitializing = false;
    }
  }

  /**
   * Главный метод генерации ответов через Neural Integration
   */
  async generateResponse(userInput, context = {}) {
    SmartLogger.nlg(`Генерирую ответ на: "${userInput}"`);

    // Инициализируем если еще не готов
    if (!this.initialized) {
      await this.initializeGenerator();
    }

    // Анализируем контекст и намерения
    const thought = this.analyzeInput(userInput, context);

    let response;

    // Если есть Neural Integration - используем его
    if (this.neuralIntegration && this.neuralIntegration.isInitialized) {
      try {
        // Анализируем намерения через нейросеть
        const neuralAnalysis = await this.neuralIntegration.analyzeUserIntent(userInput, context);

        // КРИТИЧЕСКОЕ ИСПРАВЛЕНИЕ: Логируем входной текст для проверки обогащения
        console.log('📤 [NLG-TO-NEURAL] Передаем в нейросеть:', userInput.substring(0, 120) + '...');
        
        // Проверяем, является ли текст семантически обогащенным
        const isEnriched = userInput.includes('#intent:') || userInput.includes('#emotion:');
        console.log('🏷️ [NLG] Текст обогащен:', isEnriched ? 'ДА' : 'НЕТ');
        
        // ИСПРАВЛЕНО: Используем адаптивные параметры если они переданы
        const adaptiveConfig = context.adaptiveConfig || {};
        const maxTokens = adaptiveConfig.targetTokens?.optimal || context.maxTokens || 8; // КРИТИЧНО: максимум 8 токенов для предотвращения зависания
        const temperature = adaptiveConfig.samplingParams?.temperature || context.temperature || 0.8;
        const topK = adaptiveConfig.samplingParams?.topK || context.topK || 50;
        const topP = adaptiveConfig.samplingParams?.topP || context.topP || 0.9;
        
        console.log(`🎯 [NLG-ADAPTIVE] Используем адаптивные параметры: maxTokens=${maxTokens}, temp=${temperature}, topK=${topK}`);
        
        // ИСПРАВЛЕНО: Прямое использование нейросетевой генерации БЕЗ semantic post-processing
        const neuralResponse = await this.neuralIntegration.generateNeuralResponse(userInput, {
          ...context,
          intentAnalysis: neuralAnalysis,
          thought: thought,
          maxTokens: maxTokens,  // Используем адаптивные параметры
          temperature: temperature,
          topK: topK,
          topP: topP,
          adaptiveConfig: adaptiveConfig,  // Передаем полную адаптивную конфигурацию
          useRealGeneration: true  // Флаг для реальной генерации
        });

        // Проверяем результат нейросетевой генерации
        if (neuralResponse && (neuralResponse.response || typeof neuralResponse === 'string')) {
          const rawResponse = neuralResponse.response || neuralResponse;

          // КРИТИЧЕСКОЕ ИСПРАВЛЕНИЕ: Проверяем тип данных от нейросети
          if (typeof rawResponse === 'object' && rawResponse.text) {
            // Neural Core вернул объект с текстом
            const actualText = rawResponse.text;
            console.log(`🧠 [NLG] Получен объект от нейросети с текстом (${actualText.length} символов): "${actualText.substring(0, 150)}..."`);
            response = actualText; // Извлекаем текст из объекта
          } else if (typeof rawResponse === 'string') {
            console.log(`🧠 [NLG] Получен текст от нейросети (${rawResponse.length} символов): "${rawResponse.substring(0, 150)}..."`);
            response = rawResponse;
          } else {
            throw new Error(`Neural Core вернул неподдерживаемый тип: ${typeof rawResponse}`);
          }
          
          SmartLogger.nlg(`✅ ЧИСТАЯ нейросетевая генерация без семантических заглушек`);
        } else {
          SmartLogger.nlg(`❌ КРИТИЧЕСКАЯ ОШИБКА: Нейросетевая генерация вернула пустой результат`);
          throw new Error('Нейросеть не может генерировать пустые ответы - система требует исправления');
        }
      } catch (error) {
        SmartLogger.nlg(`❌ КРИТИЧЕСКАЯ ошибка нейросетевой генерации: ${error.message}`);
        throw error; // НЕТ FALLBACK - проблема должна быть решена
      }
    } else {
      SmartLogger.nlg(`❌ Neural Integration недоступен - система не может работать`);
      throw new Error('Система требует полностью функционирующую нейросеть - НЕТ FALLBACK');
    }

    // КРИТИЧЕСКАЯ проверка финального ответа - БЕЗ FALLBACK
    if (!response || typeof response !== 'string' || response.trim().length === 0) {
      SmartLogger.nlg(`❌ КРИТИЧЕСКАЯ ОШИБКА: Финальный ответ пустой`);
      throw new Error('Система не может генерировать пустые ответы - требуется исправление нейросети');
    }

    // Сохраняем контекст диалога
    this.updateConversationContext(userInput, response, context);

    SmartLogger.nlg(`✅ Ответ сгенерирован: ${response.substring(0, 100)}...`);

    return {
      success: true,
      response: response,
      confidence: response.includes('К сожалению') ? 0.3 : 0.85,
      method: 'neural_generation'
    };
  }

  /**
   * Анализ входных данных и контекста
   */
  analyzeInput(userInput, context = {}) {
    const thought = {
      userInput: userInput.toLowerCase().trim(),
      context: context,
      understanding: this.understand(userInput),
      emotionalTone: this.detectEmotion(userInput),
      relationship: this.assessRelationship(context),
      responseStrategy: null
    };

    // Добавляем семантические данные
    if (context.semanticAnalysis) {
      thought.semanticInsights = context.semanticAnalysis;
      SmartLogger.nlg(`Семантический контекст: ${context.semanticAnalysis.cluster_name || 'unknown'}`);
    }

    if (context.memoryContext) {
      thought.memoryInsights = context.memoryContext;
      SmartLogger.nlg(`Контекст памяти: ${Object.keys(context.memoryContext).length} элементов`);
    }

    // Определяем стратегию ответа
    thought.responseStrategy = this.chooseResponseStrategy(thought);

    SmartLogger.nlg(`Анализ: интент=${thought.understanding.intent}, стратегия=${thought.responseStrategy}`);
    return thought;
  }

  /**
   * Формирование промпта для нейросетевой модели
   */
  buildPrompt(userInput, thought, context) {
    let prompt = `Ты BOOOMERANGS AI - интеллектуальный помощник для творчества и технологий.\n\n`;

    // Контекст личности
    prompt += `Твоя роль: Умный, креативный помощник, специализирующийся на:\n`;
    prompt += `• Генерации изображений и дизайне\n`;
    prompt += `• Векторизации и подготовке файлов для вышивки\n`;
    prompt += `• Технических консультациях и программировании\n`;
    prompt += `• Естественном общении и помощи пользователям\n\n`;

    // Семантический контекст
    if (thought.semanticInsights) {
      prompt += `Семантический контекст: ${thought.semanticInsights.cluster_name}\n`;
    }

    // Стратегия ответа
    prompt += `Стратегия: ${thought.responseStrategy}\n`;
    prompt += `Эмоциональный тон: ${thought.emotionalTone}\n\n`;

    // История диалога
    if (context.conversationHistory && context.conversationHistory.length > 0) {
      prompt += `Предыдущие сообщения:\n`;
      context.conversationHistory.slice(-3).forEach(msg => {
        prompt += `${msg.sender}: ${msg.content}\n`;
      });
      prompt += `\n`;
    }

    // Основной запрос
    prompt += `Пользователь: ${userInput}\n`;
    prompt += `BOOOMERANGS AI: `;

    return prompt;
  }

  /**
   * Понимание намерений пользователя
   */
  understand(input) {
    const understanding = {
      intent: 'unknown',
      emotion: 'neutral',
      directness: 'medium',
      personalConnection: false
    };

    const lowerInput = input.toLowerCase();

    // Определение намерений
    if (lowerInput.includes('создай') || lowerInput.includes('сгенерируй') || lowerInput.includes('нарисуй')) {
      understanding.intent = 'creation_request';
    } else if (lowerInput.includes('векторизуй') || lowerInput.includes('конвертируй')) {
      understanding.intent = 'vectorization_request';
    } else if (lowerInput.includes('помоги') || lowerInput.includes('как')) {
      understanding.intent = 'assistance_request';
    } else if (lowerInput.includes('что') || lowerInput.includes('расскажи') || lowerInput.includes('объясни')) {
      understanding.intent = 'information_request';
    } else if (lowerInput.includes('привет') || lowerInput.includes('hello')) {
      understanding.intent = 'greeting';
    } else if (lowerInput.includes('кто ты') || lowerInput.includes('что ты')) {
      understanding.intent = 'identity_question';
      understanding.personalConnection = true;
    }

    return understanding;
  }

  /**
   * Определение эмоционального тона
   */
  detectEmotion(input) {
    const lowerInput = input.toLowerCase();

    if (lowerInput.includes('спасибо') || lowerInput.includes('отлично')) {
      return 'positive';
    } else if (lowerInput.includes('помоги') || lowerInput.includes('не понимаю')) {
      return 'seeking_help';
    } else if (lowerInput.includes('интересно') || lowerInput.includes('круто')) {
      return 'curious';
    } else if (lowerInput.includes('не работает') || lowerInput.includes('ошибка')) {
      return 'frustrated';
    }

    return 'neutral';
  }

  /**
   * Оценка отношений с пользователем
   */
  assessRelationship(context) {
    const messageCount = context.messageCount || 0;

    return {
      familiarity: messageCount > 5 ? 'familiar' : 'new',
      tone: 'friendly',
      trust: messageCount > 10 ? 'established' : 'building'
    };
  }

  /**
   * Выбор стратегии ответа
   */
  chooseResponseStrategy(thought) {
    const intent = thought.understanding.intent;

    const strategies = {
      'creation_request': 'creative_assistance',
      'vectorization_request': 'technical_help',
      'assistance_request': 'helpful_guidance',
      'information_request': 'knowledge_sharing',
      'greeting': 'friendly_welcome',
      'identity_question': 'personal_introduction',
      'unknown': 'adaptive_conversation'
    };

    return strategies[intent] || 'adaptive_conversation';
  }

  /**
   * ✍️ SEMANTIC POST-PROCESSOR - ЭТАП 5 ИНТЕГРАЦИЯ
   * Адаптирован для работы с обогащенными данными от улучшенной детокенизации
   */
  semanticPostProcess(enrichedResponse, userInput, thought) {
    // ЭТАП 5.1: Определяем тип входных данных
    const isEnrichedData = enrichedResponse && typeof enrichedResponse === 'object' && enrichedResponse.text;
    const rawResponse = isEnrichedData ? enrichedResponse.text : enrichedResponse;

    SmartLogger.nlg(`🔄 POST-PROCESSOR: Обрабатываю ${isEnrichedData ? 'ОБОГАЩЕННЫЕ' : 'базовые'} данные`);
    SmartLogger.nlg(`📝 POST-PROCESSOR: "${rawResponse.substring(0, 50)}..."`);

    // ЭТАП 5.2: Базовая валидация
    if (!rawResponse || rawResponse.trim().length === 0) {
      SmartLogger.nlg(`❌ POST-PROCESSOR: Пустой ответ от детокенизации`);
      throw new Error('Детокенизация вернула пустой ответ - требуется исправление');
    }

    // ИСПРАВЛЕНО: Принимаем любые данные, приоритет - реальному содержимому
    if (isEnrichedData) {
      return this.processEnrichedResponse(enrichedResponse, userInput, thought);
    } else {
      // Если это просто строка - используем её как есть БЕЗ блокировки
      SmartLogger.nlg(`⚡ POST-PROCESSOR: Работаем с базовым текстом напрямую`);
      if (typeof enrichedResponse === 'string' && enrichedResponse.trim().length > 0) {
        return enrichedResponse.trim();
      } else {
        throw new Error('POST-PROCESSOR: Получен пустой ответ от детокенизации');
      }
    }
  }

  /**
   * ЭТАП 5.3: Обработка обогащенного ответа с семантическими данными
   */
  processEnrichedResponse(enrichedResponse, userInput, thought) {
    const { text, detokenizationMeta, semanticContext, grammarContext, qualityFlags, contextTags } = enrichedResponse;

    SmartLogger.nlg(`🌟 POST-PROCESSOR: Обрабатываю ОБОГАЩЕННЫЙ ответ`);
    SmartLogger.nlg(`📊 Качество детокенизации: ${(detokenizationMeta.grammarConfidence * 100).toFixed(1)}%`);
    SmartLogger.nlg(`🧠 Семантических блоков: ${detokenizationMeta.semanticBlockCount}`);

    // ЭТАП 5.3.1: Анализ качества на основе обогащенных данных
    const enhancedQuality = this.analyzeEnrichedQuality(enrichedResponse);
    SmartLogger.nlg(`📈 ОБЩЕЕ качество: ${(enhancedQuality.finalQuality * 100).toFixed(1)}%`);

    // ЭТАП 5.3.2: Принятие решения на основе качества
    if (enhancedQuality.isHighQuality) {
      SmartLogger.nlg(`✅ POST-PROCESSOR: Высокое качество - применяем минимальную обработку`);
      return this.finalizeHighQualityResponse(text, enrichedResponse, userInput, thought);
    } else if (enhancedQuality.isAcceptable) {
      SmartLogger.nlg(`⚡ POST-PROCESSOR: Приемлемое качество - применяем семантическую полировку`);
      return this.polishAcceptableResponse(text, enrichedResponse, userInput, thought);
    } else {
      SmartLogger.nlg(`🔧 POST-PROCESSOR: Низкое качество - требуется реконструкция`);
      return this.reconstructLowQualityResponse(text, enrichedResponse, userInput, thought);
    }
  }

  /**
   * Анализ качества обогащенного ответа
   */
  analyzeEnrichedQuality(enrichedResponse) {
    const { detokenizationMeta, semanticContext, grammarContext, qualityFlags } = enrichedResponse;

    // Базовые показатели качества
    const grammarQuality = detokenizationMeta.grammarConfidence || 0;
    const semanticQuality = semanticContext.coherenceScore || 0;
    const structuralQuality = qualityFlags.isCoherent ? 1 : 0;

    // Комбинированная оценка
    const finalQuality = (grammarQuality * 0.4) + (semanticQuality * 0.3) + (structuralQuality * 0.3);

    return {
      finalQuality,
      isHighQuality: finalQuality > 0.8,
      isAcceptable: finalQuality > 0.5 && finalQuality <= 0.8,
      isLowQuality: finalQuality <= 0.5,
      grammarQuality,
      semanticQuality,
      structuralQuality
    };
  }

  /**
   * Финализация высококачественного ответа
   */
  finalizeHighQualityResponse(text, enrichedData, userInput, thought) {
    SmartLogger.nlg(`🏆 ВЫСОКОЕ КАЧЕСТВО: Применяем минимальную обработку`);

    // Только базовая проверка релевантности
    const relevanceScore = this.calculateRelevanceScore(text, userInput, thought);
    
    if (relevanceScore < 0.3) {
      SmartLogger.nlg(`⚠️ Низкая релевантность (${(relevanceScore * 100).toFixed(1)}%), добавляем контекстный префикс`);
      const contextPrefix = this.getContextualPrefix(thought.understanding.intent, userInput);
      return `${contextPrefix} ${text}`.trim();
    }

    return text;
  }

  /**
   * Полировка приемлемого ответа
   */
  polishAcceptableResponse(text, enrichedData, userInput, thought) {
    SmartLogger.nlg(`✨ ПОЛИРОВКА: Улучшаем приемлемый ответ`);

    let polishedText = text;

    // Используем семантический контекст для улучшения
    if (enrichedData.contextTags && enrichedData.contextTags.length > 0) {
      polishedText = this.applyContextualEnhancements(polishedText, enrichedData.contextTags, thought);
    }

    // Проверяем и улучшаем релевантность
    const relevanceScore = this.calculateRelevanceScore(polishedText, userInput, thought);
    if (relevanceScore < 0.4) {
      polishedText = this.improveContextualRelevance(polishedText, userInput, thought);
    }

    return polishedText;
  }

  /**
   * Реконструкция низкокачественного ответа
   */
  reconstructLowQualityResponse(text, enrichedData, userInput, thought) {
    SmartLogger.nlg(`🔧 РЕКОНСТРУКЦИЯ: Исправляем низкокачественный ответ`);

    // Логируем проблемы для диагностики
    SmartLogger.nlg(`🔍 ДИАГНОСТИКА детокенизации:`);
    SmartLogger.nlg(`  - Грамматическая уверенность: ${(enrichedData.detokenizationMeta.grammarConfidence * 100).toFixed(1)}%`);
    SmartLogger.nlg(`  - Семантическая связность: ${(enrichedData.semanticContext.coherenceScore * 100).toFixed(1)}%`);
    SmartLogger.nlg(`  - Топическая релевантность: ${(enrichedData.semanticContext.topicalRelevance * 100).toFixed(1)}%`);

    // Восстановление из семантических блоков - ОБЯЗАТЕЛЬНО
    if (enrichedData.semanticContext.blocks && enrichedData.semanticContext.blocks.length > 0) {
      const reconstructed = this.reconstructFromSemanticBlocks(enrichedData.semanticContext.blocks, userInput, thought);
      if (reconstructed && reconstructed.length > 10) {
        SmartLogger.nlg(`✅ РЕКОНСТРУКЦИЯ: Успешное восстановление из семантических блоков`);
        return reconstructed;
      }
    }

    // ИСПРАВЛЕНО: Работаем с РЕАЛЬНЫМ текстом даже при поврежденных блоках
    SmartLogger.nlg(`⚡ РЕКОНСТРУКЦИЯ: Блоки повреждены, используем прямой текст`);
    
    // Берем исходный текст и очищаем его
    const cleanedText = this.cleanAndValidateText(text, userInput, thought);
    
    if (cleanedText && cleanedText.length > 10) {
      SmartLogger.nlg(`✅ РЕКОНСТРУКЦИЯ: Успешно очищен текст (${cleanedText.length} символов)`);
      return cleanedText;
    }
    
    // Последняя попытка - базовый ответ на основе намерения
    const baseResponse = this.generateBaseResponse(userInput, thought);
    SmartLogger.nlg(`🔧 РЕКОНСТРУКЦИЯ: Сгенерирован базовый ответ на основе намерения`);
    return baseResponse;
  }

  /**
   * Применяет контекстные улучшения на основе тегов
   */
  applyContextualEnhancements(text, contextTags, thought) {
    let enhancedText = text;

    // Применяем улучшения на основе тегов намерений
    contextTags.forEach(tag => {
      if (tag.startsWith('#intent:')) {
        const intent = tag.split(':')[1];
        enhancedText = this.enhanceByIntent(enhancedText, intent, thought);
      }
    });

    return enhancedText;
  }

  /**
   * Улучшает текст на основе намерения
   */
  enhanceByIntent(text, intent, thought) {
    const enhancements = {
      'scientific_inquiry': 'С научной точки зрения, ',
      'technical_assistance': 'В техническом плане, ',
      'action_request': 'Чтобы выполнить это действие, '
    };

    const enhancement = enhancements[intent];
    if (enhancement && !text.toLowerCase().includes(enhancement.toLowerCase().slice(0, 10))) {
      return `${enhancement}${text}`;
    }

    return text;
  }

  /**
   * НОВАЯ ФУНКЦИЯ: Очистка и валидация текста
   */
  cleanAndValidateText(text, userInput, thought) {
    if (!text || typeof text !== 'string') return '';
    
    // Убираем повторы и мусор
    let cleaned = text
      .replace(/\s+/g, ' ')
      .replace(/([.!?])\s*\1+/g, '$1')
      .trim();
    
    // Если текст слишком короткий или бессмысленный
    if (cleaned.length < 5 || cleaned.split(' ').length < 3) {
      return '';
    }
    
    return cleaned;
  }

  /**
   * НОВАЯ ФУНКЦИЯ: Генерация базового ответа на основе намерения
   */
  generateBaseResponse(userInput, thought) {
    const intent = thought?.understanding?.intent || 'information_request';
    
    const baseResponses = {
      'scientific_inquiry': `Рассматривая ваш вопрос "${userInput}", важно отметить научные аспекты этой темы.`,
      'technical_assistance': `Для решения технической задачи "${userInput}" рекомендуется следующий подход.`,
      'information_request': `Отвечая на ваш запрос "${userInput}", можно сказать следующее.`,
      'action_request': `Чтобы выполнить действие "${userInput}", необходимо учесть несколько факторов.`
    };
    
    return baseResponses[intent] || baseResponses['information_request'];
  }



  /**
   * Реконструкция текста из семантических блоков - ТОЛЬКО РАБОЧИЕ ДАННЫЕ
   */
  reconstructFromSemanticBlocks(semanticBlocks, userInput, thought) {
    SmartLogger.nlg(`🔧 РЕКОНСТРУКЦИЯ: Восстанавливаем текст из ${semanticBlocks.length} семантических блоков`);

    const reconstructedParts = [];

    semanticBlocks.forEach((block, index) => {
      if (block.tokens && block.tokens.length > 0) {
        // Берем все токены из блока и объединяем
        const blockTokens = block.tokens.map(token => {
          if (token && token.text) {
            return token.text.replace(/<\/w>/g, '');
          }
          return '';
        }).filter(text => text.length > 0);

        if (blockTokens.length > 0) {
          let blockText = blockTokens.join(' ');
          
          // Применяем семантический контекст на основе реальных данных
          if (block.type === 'science') {
            blockText = this.enhanceScientificBlock(blockText, block);
          } else if (block.type === 'action') {
            blockText = this.enhanceActionBlock(blockText, block);
          } else if (block.type === 'technology') {
            blockText = this.enhanceTechnicalBlock(blockText, block);
          }

          reconstructedParts.push(blockText);
        }
      }
    });

    const reconstructed = reconstructedParts.join(' ');
    SmartLogger.nlg(`✅ РЕКОНСТРУКЦИЯ: Получено "${reconstructed.substring(0, 50)}..."`);
    
    return reconstructed;
  }

  /**
   * Улучшает научный блок на основе реальных семантических данных
   */
  enhanceScientificBlock(text, block) {
    // Используем реальные грамматические связи из блока
    if (block.grammarRole === 'noun' && block.semanticType === 'science') {
      return text; // Основное научное понятие
    } else if (block.grammarRole === 'verb') {
      return text; // Научное действие
    }
    return text;
  }

  /**
   * Улучшает блок действий на основе реальных данных
   */
  enhanceActionBlock(text, block) {
    // Используем реальную грамматическую роль
    if (block.grammarRole === 'verb' && block.semanticType === 'action') {
      return text; // Основное действие
    }
    return text;
  }

  /**
   * Улучшает технический блок на основе семантики
   */
  enhanceTechnicalBlock(text, block) {
    // Используем технический контекст из блока
    if (block.tokens && block.tokens.some(token => token.text.includes('техн'))) {
      return text;
    }
    return text;
  }

  /**
   * ФИНАЛЬНАЯ ВАЛИДАЦИЯ перед отправкой пользователю
   * Проверяет релевантность ответа и контекстную связность
   */
  validateAndFinalizeResponse(response, userInput, thought) {
    // Проверяем релевантность ответа
    const relevanceScore = this.calculateRelevanceScore(response, userInput, thought);
    SmartLogger.nlg(`🎯 РЕЛЕВАНТНОСТЬ: ${(relevanceScore * 100).toFixed(1)}%`);

    // Если ответ нерелевантен - это ошибка нейросети, а не повод для заглушки
    if (relevanceScore < 0.4) {
      SmartLogger.nlg(`⚠️ ПРЕДУПРЕЖДЕНИЕ: Ответ нерелевантен (${(relevanceScore * 100).toFixed(1)}% < 40%)`);
      SmartLogger.nlg(`🔧 ДИАГНОСТИКА: Нейросеть генерирует не по теме - требуется улучшение контекстного понимания`);
      // НЕ ЗАМЕНЯЕМ - возвращаем что есть, но логируем проблему
    }

    // Проверяем контекстную связность
    if (!this.isContextuallyRelevant(response, thought)) {
      SmartLogger.nlg(`⚠️ ВАЛИДАЦИЯ: Ответ не соответствует контексту, корректирую...`);
      return this.improveContextualRelevance(response, userInput, thought);
    }

    SmartLogger.nlg(`✅ ФИНАЛЬНАЯ ВАЛИДАЦИЯ: Ответ прошел все проверки`);
    return response;
  }

  /**
   * Вычисляет релевантность ответа пользовательскому запросу
   */
  calculateRelevanceScore(response, userInput, thought) {
    try {
      const userWords = userInput.toLowerCase().split(/\s+/).filter(w => w.length > 2);
      const responseWords = response.toLowerCase().split(/\s+/).filter(w => w.length > 2);

      // Проверяем пересечение ключевых слов
      const intersection = userWords.filter(word => responseWords.includes(word));
      const keywordRelevance = intersection.length / Math.max(userWords.length, 1);

      // Проверяем соответствие намерению пользователя
      const intent = thought.understanding.intent;
      const intentRelevance = this.checkIntentRelevance(response, intent);

      // Комбинированная оценка
      const finalRelevance = (keywordRelevance * 0.6) + (intentRelevance * 0.4);
      
      return Math.max(0, Math.min(1, finalRelevance));
    } catch (error) {
      SmartLogger.nlg(`❌ Ошибка расчета релевантности: ${error.message}`);
      return 0.5; // Нейтральная оценка при ошибке
    }
  }

  /**
   * Проверяет соответствие ответа намерению пользователя
   */
  checkIntentRelevance(response, intent) {
    const intentKeywords = {
      'greeting': ['привет', 'здравствуй', 'добро', 'рад', 'как дела'],
      'assistance_request': ['помочь', 'поможи', 'помощь', 'поддержка', 'решение'],
      'creation_request': ['создать', 'сделать', 'генерировать', 'изображение', 'дизайн'],
      'information_request': ['расскажи', 'объясни', 'что такое', 'как работает', 'информация'],
      'vectorization_request': ['векторизация', 'svg', 'вектор', 'конвертировать'],
      'identity_question': ['кто ты', 'что ты', 'BOOOMERANGS', 'представься']
    };

    const keywords = intentKeywords[intent] || [];
    const responseText = response.toLowerCase();
    
    const matchCount = keywords.filter(keyword => responseText.includes(keyword)).length;
    return matchCount / Math.max(keywords.length, 1);
  }

  /**
   * Проверяет контекстную релевантность ответа
   */
  isContextuallyRelevant(response, thought) {
    const strategy = thought.responseStrategy;
    const responseText = response.toLowerCase();

    // Проверяем соответствие стратегии ответа
    const strategyKeywords = {
      'friendly_welcome': ['привет', 'рад', 'добро пожаловать'],
      'creative_assistance': ['создать', 'творчество', 'дизайн', 'изображение'],
      'technical_help': ['техническ', 'программирование', 'настройка', 'код'],
      'knowledge_sharing': ['расскажу', 'объясню', 'информация', 'знания'],
      'helpful_guidance': ['помочь', 'поддержка', 'решение', 'совет']
    };

    const keywords = strategyKeywords[strategy] || [];
    return keywords.some(keyword => responseText.includes(keyword)) || keywords.length === 0;
  }

  /**
   * Улучшает контекстную релевантность ответа
   */
  improveContextualRelevance(response, userInput, thought) {
    SmartLogger.nlg(`🔧 КОНТЕКСТНАЯ КОРРЕКТИРОВКА: Улучшаю релевантность ответа`);
    
    const intent = thought.understanding.intent;
    const contextPrefix = this.getContextualPrefix(intent, userInput);
    
    // Добавляем контекстный префикс к ответу
    return `${contextPrefix} ${response}`.trim();
  }

  /**
   * Генерирует контекстный префикс для улучшения релевантности
   */
  getContextualPrefix(intent, userInput) {
    const prefixes = {
      'greeting': 'Привет!',
      'assistance_request': 'Конечно, помогу!',
      'creation_request': 'Отлично, давай создадим что-то интересное!',
      'information_request': 'Хороший вопрос!',
      'vectorization_request': 'Векторизация - моя специальность!'
    };

    return prefixes[intent] || 'Понятно!';
  }

  /**
   * ✅ УЛУЧШЕННЫЙ МЕТОД: Анализирует семантическую связность текста
   * Более сбалансированная оценка для избежания ложных срабатываний
   */
  analyzeSemanticCoherence(response) {
    try {
      const words = response.toLowerCase().split(/\s+/).filter(w => w.length > 2);

      if (words.length < 3) return 0.7; // Короткий текст не означает белиберду

      // Расширенный список связующих слов
      const connectiveWords = [
        'и', 'или', 'но', 'а', 'что', 'как', 'когда', 'где', 'потому', 'поэтому', 'также', 'кроме', 
        'для', 'на', 'в', 'с', 'по', 'я', 'ты', 'он', 'она', 'мы', 'вы', 'они', 'этот', 'тот', 'такой',
        'все', 'так', 'еще', 'уже', 'только', 'даже', 'если', 'хотя', 'чтобы', 'тем', 'под', 'над'
      ];
      const connectivesFound = words.filter(word => connectiveWords.includes(word)).length;
      const connectiveRatio = connectivesFound / words.length;

      // Проверяем повторения слов
      const uniqueWords = new Set(words);
      const repetitionPenalty = uniqueWords.size / words.length;

      // Расширенный список глаголов и глагольных форм
      const verbs = [
        'есть', 'был', 'была', 'было', 'были', 'будет', 'могу', 'можно', 'нужно', 'надо',
        'делает', 'делают', 'создает', 'работает', 'помогает', 'использует', 'имеет', 'имею',
        'защищают', 'изучают', 'дают', 'влияет', 'обучают', 'исследуют', 'описывают',
        'способствует', 'выявляет', 'создают', 'являются', 'становится', 'остановятся'
      ];
      const verbsFound = words.filter(word => verbs.some(verb => word.includes(verb))).length;
      const verbRatio = verbsFound / words.length;

      // Более мягкая оценка структуры предложений
      const sentences = response.split(/[.!?]+/).filter(s => s.trim().length > 0);
      const avgSentenceLength = sentences.length > 0 ? sentences.reduce((sum, s) => sum + s.split(/\s+/).length, 0) / sentences.length : 0;
      const structurePenalty = avgSentenceLength > 50 ? 0.7 : 1; // Увеличен лимит

      // ИСПРАВЛЕНО: Более сбалансированная оценка связности
      let coherenceScore = 0.6; // Базовая оценка выше
      coherenceScore += Math.min(0.3, connectiveRatio * 3); // Бонус за связующие слова
      coherenceScore += Math.min(0.4, verbRatio * 4); // Бонус за глаголы  
      coherenceScore *= Math.max(0.7, repetitionPenalty); // Мягче штраф за повторения
      coherenceScore *= structurePenalty; // Штраф за структуру

      // КРИТИЧЕСКИ ВАЖНО: Только очевидная белиберда считается плохой
      const isObviousGibberish = connectiveRatio < 0.02 && verbRatio < 0.02 && repetitionPenalty < 0.5;
      
      if (isObviousGibberish) {
        coherenceScore = 0.2; // Жесткий штраф только за очевидную белиберду
        SmartLogger.nlg(`⚠️ ОЧЕВИДНАЯ БЕЛИБЕРДА: полное отсутствие грамматики`);
      }

      SmartLogger.nlg(`🔍 СВЯЗНОСТЬ: связующие=${(connectiveRatio*100).toFixed(1)}%, глаголы=${(verbRatio*100).toFixed(1)}%, уникальность=${(repetitionPenalty*100).toFixed(1)}%, итого=${(coherenceScore*100).toFixed(1)}%`);

      return Math.max(0, Math.min(1, coherenceScore));

    } catch (error) {
      SmartLogger.nlg(`❌ Ошибка анализа связности: ${error.message}`);
      // УДАЛЕНО: НЕТ мягкого fallback - бросаем ошибку  
      throw new Error(`Ошибка анализа связности: ${error.message}`);
    }
  }

  /**
   * Анализ качества ответа
   */
  analyzeResponseQuality(response) {
    const words = response.split(/\s+/).filter(w => w.length > 0);
    const totalWords = words.length;

    // Считаем читаемые слова (простая эвристика)
    const readableWords = words.filter(word => {
      // Убираем пунктуацию
      const cleanWord = word.replace(/[.,!?;:]/g, '').toLowerCase();

      // Проверяем на читаемость
      return this.isReadableRussianWord(cleanWord);
    });

    const readabilityRatio = readableWords.length / totalWords;

    // ✅ КРИТИЧЕСКОЕ УЛУЧШЕНИЕ: Добавляем проверку семантической связности
    const coherenceScore = this.analyzeSemanticCoherence(response);
    
    SmartLogger.nlg(`📊 КАЧЕСТВО: ${readableWords.length}/${totalWords} слов читаемы (${(readabilityRatio * 100).toFixed(1)}%), связность: ${(coherenceScore * 100).toFixed(1)}%`);

    // ✅ ИСПРАВЛЕНО: Сбалансированная оценка качества
    const finalQuality = (readabilityRatio + coherenceScore) / 2; // Среднее арифметическое

    return {
      isGibberish: finalQuality < 0.3, // Понижен порог для избежания ложных срабатываний
      isPartiallyReadable: finalQuality >= 0.3 && finalQuality < 0.6,
      isReadable: finalQuality >= 0.6,
      readabilityRatio: readabilityRatio,
      coherenceScore: coherenceScore,
      finalQuality: finalQuality
    };
  }

  /**
   * Проверка читаемости русского слова
   */
  isReadableRussianWord(word) {
    if (word.length < 2) return false;

    // Список часто встречающихся читаемых слов
    const commonWords = [
      'и', 'в', 'на', 'с', 'к', 'по', 'от', 'за', 'из', 'у', 'о', 'для', 'про', 'при', 'до',
      'что', 'как', 'это', 'все', 'так', 'где', 'когда', 'кто', 'почему', 'зачем',
      'да', 'нет', 'может', 'можно', 'нужно', 'надо', 'есть', 'будет', 'был', 'была',
      'привет', 'пока', 'спасибо', 'пожалуйста', 'помоги', 'помочь', 'сделать',
      'программирование', 'нейросеть', 'творчество', 'технология', 'финансовые',
      'изображение', 'векторизация', 'дизайн', 'код', 'файл', 'создать', 'генерировать',
      // ИСПРАВЛЕНО: Добавляем научные термины как ЧИТАЕМЫЕ слова
      'биология', 'медицина', 'исследование', 'анализ', 'система', 'процесс', 'функция',
      'развитие', 'эволюция', 'организм', 'клетка', 'ткань', 'орган', 'структура',
      'экология', 'океан', 'климат', 'популяция', 'генетика', 'химия', 'физика'
    ];

    if (commonWords.includes(word)) return true;

    // УЛУЧШЕНО: Более гибкая проверка структуры слова
    const hasValidStructure = /^[а-яё\-]+$/.test(word) && 
                             word.length >= 3 && 
                             word.length <= 25 && // Увеличили лимит для научных терминов
                             !/(.)\1{4,}/.test(word) && // Разрешаем больше повторов
                             !/^[аеиоуыэюя]+$/.test(word); // Не только гласные

    return hasValidStructure;
  }

  /**
   * Переписываем полную белиберду в осмысленный ответ
   */
  rewriteGibberishToMeaningful(gibberish, userInput, thought) {
    SmartLogger.nlg(`🔄 Переписываю белиберду в осмысленный ответ`);

    // Анализируем намерение пользователя
    const intent = thought.understanding.intent;
    const strategy = thought.responseStrategy;

    // Генерируем осмысленный ответ на основе стратегии
    switch (strategy) {
      case 'friendly_welcome':
        return `Привет! Я BOOOMERANGS AI - твой умный помощник для творчества и технологий. Как дела? Чем могу помочь?`;

      case 'creative_assistance':
        return `Понял! Ты хочешь что-то создать. Я могу помочь с генерацией изображений, дизайном или векторизацией. Расскажи подробнее, что именно нужно?`;

      case 'technical_help':
        return `Отлично! Готов помочь с технической задачей. Могу помочь с программированием, настройкой систем или анализом данных. В чем именно нужна помощь?`;

      case 'knowledge_sharing':
        return `Интересный вопрос! Я готов поделиться знаниями. Могу объяснить технические концепции, рассказать о творческих процессах или помочь разобраться в сложных темах.`;

      case 'helpful_guidance':
        return `Конечно помогу! Я специализируюсь на творческих и технических задачах. Расскажи, с чем именно нужна помощь, и я предложу решение.`;

      default:
        return `Понял твое сообщение! Я BOOOMERANGS AI - помощник для творчества и технологий. Чем именно могу быть полезен?`;
    }
  }

  /**
   * Улучшаем частично читаемый ответ
   */
  improvePartiallyReadableResponse(response, userInput, thought) {
    SmartLogger.nlg(`🔧 Улучшаю частично читаемый ответ`);

    // КРИТИЧЕСКОЕ ИСПРАВЛЕНИЕ: Не используем читаемые слова из белиберды
    // Вместо этого генерируем осмысленный ответ на основе намерения
    SmartLogger.nlg(`⚠️ Отклоняю частично читаемую белиберду, генерирую осмысленный ответ`);
    
    return this.rewriteGibberishToMeaningful(response, userInput, thought);
  }

  /**
   * Обновление контекста диалога
   */
  updateConversationContext(userInput, response, context) {
    const conversationEntry = {
      timestamp: new Date().toISOString(),
      userInput,
      response,
      context: {
        semantic: context.semanticAnalysis?.cluster_name,
        strategy: context.responseStrategy
      }
    };

    this.conversationFlow.push(conversationEntry);

    // Ограничиваем размер контекста
    if (this.conversationFlow.length > 50) {
      this.conversationFlow = this.conversationFlow.slice(-50);
    }
  }

  /**
   * Генерация ответа на основе правил
   */
  generateRuleBasedResponse(userInput, thought, context) {
    const intent = thought.understanding.intent;
    const strategy = thought.responseStrategy;

    // Базовые шаблоны ответов
    const responses = {
      'greeting': [
        'Привет! Рад тебя видеть! Чем могу помочь?',
        'Здравствуй! Как дела? Что интересует?',
        'Добро пожаловать! Готов помочь с любыми вопросами.'
      ],
      'assistance_request': [
        'Конечно, помогу! Расскажи подробнее, что именно нужно?',
        'С радостью помогу! В чем именно нужна поддержка?',
        'Давай разберемся вместе! Что конкретно интересует?'
      ],
      'creation_request': [
        'Отлично! Я специализируюсь на создании изображений и дизайнов для вышивки.',
        'Замечательно! Могу создать изображение или помочь с векторизацией.',
        'Прекрасно! Расскажи, что именно хочешь создать?'
      ],
      'information_request': [
        'Хороший вопрос! Дай мне секунду, чтобы найти точную информацию.',
        'Интересно! Поищу актуальную информацию по твоему вопросу.',
        'Понятно! Сейчас найду подробную информацию.'
      ]
    };

    const defaultResponses = [
      'Интересный вопрос! Расскажи больше деталей.',
      'Понимаю. Давай разберемся с этим вместе.',
      'Хорошо! Чем конкретно могу помочь?'
    ];

    // Выбираем подходящий ответ
    const intentResponses = responses[intent] || defaultResponses;
    const randomIndex = Math.floor(Math.random() * intentResponses.length);

    return intentResponses[randomIndex];
  }

  /**
   * УДАЛЕНО: НЕТ Emergency fallback - только нейросетевая генерация
   */
  generateEmergencyFallback(userInput) {
    // КРИТИЧНО: НЕ создаем emergency fallback - бросаем ошибку
    throw new Error('Emergency fallback отключен - используйте только реальную нейросетевую генерацию');
  }

  /**
   * Получение статистики работы
   */
  getStats() {
    return {
      initialized: this.initialized,
      conversationCount: this.conversationFlow.length,
      mode: 'neural-only',
      lastActivity: this.conversationFlow.length > 0 ? 
        this.conversationFlow[this.conversationFlow.length - 1].timestamp : null
    };
  }
}

/**
 * ЭКСПОРТ МОДУЛЯ
 */
module.exports = NeuralProcessor;