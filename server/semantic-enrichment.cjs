/**
 * СЕМАНТИЧЕСКОЕ ОБОГАЩЕНИЕ ТЕКСТА
 * Добавляет семантические метки перед токенизацией
 * Интегрирует результаты всех семантических компонентов
 */

const SmartLogger = {
  enrichment: (message, data) => {
    const timestamp = new Date().toISOString();
    console.log(`🏷️ [${timestamp}] SEMANTIC-ENRICHMENT: ${message}`, data ? JSON.stringify(data, null, 2) : '');
  }
};

class SemanticEnrichment {
  constructor() {
    this.enrichmentTemplates = new Map();
    this.metadataKeys = new Set();
    this.initializeEnrichmentTemplates();
    
    SmartLogger.enrichment('Модуль семантического обогащения инициализирован');
  }

  initializeEnrichmentTemplates() {
    // Шаблоны для разных типов обогащения
    this.enrichmentTemplates.set('full', {
      format: '#intent:{intent}|#emotion:{emotion}|#context:{context}|#complexity:{complexity}|#project:{project}|{text}',
      required: ['intent', 'emotion', 'context', 'complexity'],
      optional: ['project', 'style', 'tone']
    });

    this.enrichmentTemplates.set('minimal', {
      format: '#intent:{intent}|#emotion:{emotion}|{text}',
      required: ['intent', 'emotion'],
      optional: []
    });

    this.enrichmentTemplates.set('extended', {
      format: '#intent:{intent}|#emotion:{emotion}|#context:{context}|#complexity:{complexity}|#project:{project}|#style:{style}|#tone:{tone}|#goals:{goals}|{text}',
      required: ['intent', 'emotion', 'context', 'complexity'],
      optional: ['project', 'style', 'tone', 'goals', 'entities', 'relationships']
    });

    // Регистрируем ключи метаданных
    this.metadataKeys.add('intent');
    this.metadataKeys.add('emotion');
    this.metadataKeys.add('context');
    this.metadataKeys.add('complexity');
    this.metadataKeys.add('project');
    this.metadataKeys.add('style');
    this.metadataKeys.add('tone');
    this.metadataKeys.add('goals');
  }

  /**
   * Основная функция обогащения текста
   */
  async enrichText(text, semanticData, enrichmentLevel = 'full') {
    try {
      SmartLogger.enrichment(`Обогащение текста: "${text.substring(0, 50)}..." уровень: ${enrichmentLevel}`);

      // Получаем шаблон обогащения
      const template = this.enrichmentTemplates.get(enrichmentLevel);
      if (!template) {
        throw new Error(`Неизвестный уровень обогащения: ${enrichmentLevel}`);
      }

      // Извлекаем и нормализуем семантические данные
      const normalizedData = this.extractSemanticData(semanticData);
      
      // Проверяем наличие обязательных полей
      const missingRequired = template.required.filter(key => !normalizedData[key]);
      if (missingRequired.length > 0) {
        SmartLogger.enrichment(`Отсутствуют обязательные поля: ${missingRequired.join(', ')}, используем fallback`);
        normalizedData = this.fillMissingData(normalizedData, missingRequired);
      }

      // Формируем обогащенный текст
      const enrichedText = this.buildEnrichedText(template.format, normalizedData, text);
      
      // Валидация результата
      const validation = this.validateEnrichedText(enrichedText);
      if (!validation.isValid) {
        SmartLogger.enrichment(`Ошибка валидации: ${validation.errors.join(', ')}`);
        return this.createFallbackEnrichment(text, normalizedData);
      }

      SmartLogger.enrichment(`Обогащение завершено: ${enrichedText.length} символов`);
      return {
        enrichedText,
        metadata: normalizedData,
        enrichmentLevel,
        statistics: this.calculateEnrichmentStats(enrichedText),
        success: true
      };

    } catch (error) {
      SmartLogger.enrichment(`Ошибка обогащения: ${error.message}`);
      return this.createErrorFallback(text, error);
    }
  }

  /**
   * Извлечение семантических данных из разных источников
   */
  extractSemanticData(semanticData) {
    const extracted = {};

    // Из SemanticAnalyzer
    if (semanticData.semanticAnalysis) {
      extracted.intent = semanticData.semanticAnalysis.intent || 
                        semanticData.semanticAnalysis.cluster_name || 
                        'general_conversation';
      extracted.context = semanticData.semanticAnalysis.category || 
                         semanticData.semanticAnalysis.context || 
                         'general';
      extracted.complexity = semanticData.semanticAnalysis.semantic_depth_level || 
                            semanticData.semanticAnalysis.complexity || 2;
    }

    // Из SemanticIntuition
    if (semanticData.intuition) {
      extracted.style = semanticData.intuition.preferredStyle || 
                       semanticData.intuition.communicationStyle || 
                       'conversational';
      extracted.tone = semanticData.intuition.emotionalTone || 
                      semanticData.intuition.tone || 
                      'neutral';
    }

    // Из MetaSemanticEngine
    if (semanticData.metaAnalysis) {
      extracted.goals = semanticData.metaAnalysis.inferredGoals?.join(',') || 
                       semanticData.metaAnalysis.objectives?.join(',') || 
                       'understand,respond';
    }

    // Из SemanticProjectManager
    if (semanticData.projectContext) {
      extracted.project = semanticData.projectContext.projectType || 
                         semanticData.projectContext.concept || 
                         'general';
    }

    // Из эмоционального анализа
    if (semanticData.emotion || semanticData.emotionalContext) {
      extracted.emotion = semanticData.emotion?.primary_emotion || 
                         semanticData.emotionalContext?.dominant_emotion || 
                         'neutral';
    }

    // Fallback из прямых данных
    Object.keys(semanticData).forEach(key => {
      if (this.metadataKeys.has(key) && !extracted[key]) {
        extracted[key] = semanticData[key];
      }
    });

    return extracted;
  }

  /**
   * Заполнение отсутствующих данных fallback значениями
   */
  fillMissingData(data, missingKeys) {
    const fallbacks = {
      intent: 'general_conversation',
      emotion: 'neutral',
      context: 'general',
      complexity: 2,
      project: 'conversation',
      style: 'conversational',
      tone: 'friendly',
      goals: 'understand,respond'
    };

    const filled = { ...data };
    missingKeys.forEach(key => {
      filled[key] = fallbacks[key] || 'unknown';
    });

    return filled;
  }

  /**
   * Построение обогащенного текста по шаблону
   */
  buildEnrichedText(template, data, originalText) {
    let enriched = template;

    // Заменяем плейсхолдеры данными
    Object.keys(data).forEach(key => {
      const placeholder = `{${key}}`;
      if (enriched.includes(placeholder)) {
        enriched = enriched.replace(placeholder, data[key]);
      }
    });

    // Заменяем основной текст
    enriched = enriched.replace('{text}', originalText);

    // Убираем пустые метки
    enriched = enriched.replace(/\|#\w+:\s*\|/g, '|');
    enriched = enriched.replace(/\|#\w+:undefined\|/g, '|');
    enriched = enriched.replace(/\|#\w+:null\|/g, '|');
    
    // Очищаем двойные разделители
    enriched = enriched.replace(/\|\|+/g, '|');
    
    return enriched;
  }

  /**
   * Валидация обогащенного текста
   */
  validateEnrichedText(enrichedText) {
    const errors = [];

    // Проверка длины
    if (enrichedText.length > 2000) {
      errors.push('Обогащенный текст слишком длинный');
    }

    if (enrichedText.length < 10) {
      errors.push('Обогащенный текст слишком короткий');
    }

    // Проверка формата
    if (!enrichedText.includes('|')) {
      errors.push('Отсутствуют разделители метаданных');
    }

    // Проверка наличия основного текста
    const lastPipeIndex = enrichedText.lastIndexOf('|');
    const mainText = enrichedText.substring(lastPipeIndex + 1);
    if (mainText.length < 3) {
      errors.push('Основной текст отсутствует или слишком короткий');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * Создание fallback обогащения
   */
  createFallbackEnrichment(text, data) {
    const fallbackText = `#intent:${data.intent || 'general'}|#emotion:${data.emotion || 'neutral'}|${text}`;
    
    return {
      enrichedText: fallbackText,
      metadata: data,
      enrichmentLevel: 'fallback',
      statistics: this.calculateEnrichmentStats(fallbackText),
      success: true,
      warning: 'Использовано упрощенное обогащение'
    };
  }

  /**
   * Создание error fallback
   */
  createErrorFallback(text, error) {
    return {
      enrichedText: text, // возвращаем исходный текст
      metadata: {},
      enrichmentLevel: 'none',
      statistics: { tags: 0, metadata_ratio: 0 },
      success: false,
      error: error.message
    };
  }

  /**
   * Расчет статистики обогащения
   */
  calculateEnrichmentStats(enrichedText) {
    const tags = (enrichedText.match(/#\w+:/g) || []).length;
    const totalLength = enrichedText.length;
    const lastPipeIndex = enrichedText.lastIndexOf('|');
    const metadataLength = lastPipeIndex > 0 ? lastPipeIndex : 0;
    
    return {
      tags,
      total_length: totalLength,
      metadata_length: metadataLength,
      text_length: totalLength - metadataLength,
      metadata_ratio: metadataLength / totalLength
    };
  }

  /**
   * Быстрое обогащение для экспериментов
   */
  quickEnrich(text, intent = 'general', emotion = 'neutral') {
    return {
      enrichedText: `#intent:${intent}|#emotion:${emotion}|${text}`,
      metadata: { intent, emotion },
      enrichmentLevel: 'quick',
      success: true
    };
  }

  /**
   * Извлечение метаданных из обогащенного текста
   */
  extractMetadata(enrichedText) {
    const metadata = {};
    const tagPattern = /#(\w+):([^|]+)/g;
    let match;

    while ((match = tagPattern.exec(enrichedText)) !== null) {
      metadata[match[1]] = match[2];
    }

    // Извлекаем основной текст
    const lastPipeIndex = enrichedText.lastIndexOf('|');
    metadata.originalText = lastPipeIndex > 0 ? 
      enrichedText.substring(lastPipeIndex + 1) : 
      enrichedText;

    return metadata;
  }
}

module.exports = SemanticEnrichment;