/**
 * СЕМАНТИЧЕСКИЙ УСИЛИТЕЛЬ ОБУЧЕНИЯ
 * Система для создания семантических ассоциаций и контекстных связей
 * Улучшает качество обучения через понимание смысла
 */

class SemanticTrainingEnhancer {
  constructor(neuralCore) {
    this.neuralCore = neuralCore;
    this.semanticMappings = new Map();
    this.contextPatterns = new Map();
    this.responseQuality = new Map();
  }

  /**
   * Создание семантических ассоциаций из обучающих данных
   */
  createSemanticAssociations(trainingPairs) {
    console.log('🧠 [SEMANTIC-ENHANCE] Создание семантических ассоциаций...');
    
    for (const pair of trainingPairs) {
      const inputText = pair.inputText?.toLowerCase() || '';
      const outputText = pair.outputText || '';
      
      // Анализируем ключевые слова во входном тексте
      const inputWords = this.extractKeywords(inputText);
      const outputWords = this.extractKeywords(outputText);
      
      // Создаем семантическую связь
      const semanticKey = this.createSemanticKey(inputWords);
      
      if (!this.semanticMappings.has(semanticKey)) {
        this.semanticMappings.set(semanticKey, {
          inputTokens: pair.input,
          outputTokens: pair.output,
          inputText: pair.inputText,
          outputText: pair.outputText,
          keywords: inputWords,
          responseKeywords: outputWords,
          frequency: 1,
          lastUsed: Date.now(),
          quality: 1.0
        });
      } else {
        // Обновляем существующую ассоциацию
        const existing = this.semanticMappings.get(semanticKey);
        existing.frequency += 1;
        existing.quality = Math.min(existing.quality + 0.1, 1.0);
      }
    }
    
    console.log(`✅ [SEMANTIC-ENHANCE] Создано ${this.semanticMappings.size} семантических ассоциаций`);
    return this.semanticMappings.size;
  }

  /**
   * Извлечение ключевых слов из текста
   */
  extractKeywords(text) {
    if (!text || typeof text !== 'string') return [];
    
    // Удаляем знаки препинания и разбиваем на слова
    const words = text
      .replace(/[^\w\s]/g, ' ')
      .split(/\s+/)
      .filter(word => word.length > 2)
      .map(word => word.toLowerCase());
    
    // Убираем стоп-слова
    const stopWords = new Set([
      'и', 'в', 'на', 'с', 'по', 'для', 'от', 'до', 'при', 'за', 'под', 'над',
      'что', 'как', 'где', 'когда', 'почему', 'зачем', 'какой', 'который',
      'это', 'то', 'те', 'там', 'тут', 'здесь', 'сейчас', 'тогда',
      'но', 'а', 'или', 'если', 'чтобы', 'потому', 'поэтому',
      'он', 'она', 'оно', 'они', 'я', 'ты', 'мы', 'вы',
      'его', 'её', 'их', 'мой', 'твой', 'наш', 'ваш'
    ]);
    
    return words.filter(word => !stopWords.has(word));
  }

  /**
   * Создание семантического ключа
   */
  createSemanticKey(keywords) {
    return keywords.sort().slice(0, 3).join('|');
  }

  /**
   * Поиск семантически похожих ассоциаций
   */
  findSemanticMatches(inputText, threshold = 0.3) {
    const inputKeywords = this.extractKeywords(inputText.toLowerCase());
    const matches = [];
    
    for (const [key, association] of this.semanticMappings.entries()) {
      const similarity = this.calculateSimilarity(inputKeywords, association.keywords);
      
      if (similarity >= threshold) {
        matches.push({
          ...association,
          similarity,
          semanticKey: key
        });
      }
    }
    
    // Сортируем по убыванию схожести
    return matches.sort((a, b) => b.similarity - a.similarity);
  }

  /**
   * Вычисление семантической схожести
   */
  calculateSimilarity(keywords1, keywords2) {
    if (!keywords1.length || !keywords2.length) return 0;
    
    const set1 = new Set(keywords1);
    const set2 = new Set(keywords2);
    
    const intersection = new Set([...set1].filter(x => set2.has(x)));
    const union = new Set([...set1, ...set2]);
    
    return intersection.size / union.size; // Jaccard similarity
  }

  /**
   * Усиление обучения через семантические ассоциации
   */
  enhanceTrainingWithSemantics(originalPairs) {
    console.log('🔬 [SEMANTIC-ENHANCE] Усиление обучающих данных семантическими связями...');
    
    const enhancedPairs = [...originalPairs];
    
    // Создаем базовые ассоциации
    this.createSemanticAssociations(originalPairs);
    
    // Генерируем дополнительные обучающие примеры
    const generatedPairs = this.generateSimilarExamples(originalPairs);
    enhancedPairs.push(...generatedPairs);
    
    console.log(`✅ [ENHANCE] Расширено до ${enhancedPairs.length} примеров (+${generatedPairs.length} сгенерированных)`);
    
    return enhancedPairs;
  }

  /**
   * Генерация похожих примеров на основе семантических паттернов
   */
  generateSimilarExamples(originalPairs) {
    const generated = [];
    const maxGenerated = Math.min(50, originalPairs.length * 0.2); // Максимум 20% от оригинальных данных
    
    const templates = {
      greeting: {
        inputs: ["Привет", "Здравствуй", "Добрый день", "Приветствую"],
        outputs: ["Привет! Рад общению", "Здравствуйте! Как дела?", "Добро пожаловать!", "Приветствую! Готов помочь"]
      },
      question: {
        inputs: ["Что такое {topic}?", "Объясни {topic}", "Расскажи про {topic}", "Как работает {topic}?"],
        topics: ["программирование", "алгоритм", "нейросеть", "компьютер", "интернет", "система"],
        outputs: ["{topic} это важная технология", "Позвольте объяснить {topic}", "{topic} работает следующим образом"]
      },
      thanks: {
        inputs: ["Спасибо", "Благодарю", "Спасибо за помощь"],
        outputs: ["Пожалуйста!", "Всегда рад помочь", "Обращайтесь еще!"]
      }
    };
    
    // Генерируем примеры по шаблонам
    let generatedCount = 0;
    
    for (const [category, template] of Object.entries(templates)) {
      if (generatedCount >= maxGenerated) break;
      
      if (template.topics) {
        // Генерируем с подстановкой тем
        for (const topic of template.topics) {
          if (generatedCount >= maxGenerated) break;
          
          for (const inputTemplate of template.inputs) {
            if (generatedCount >= maxGenerated) break;
            
            const input = inputTemplate.replace('{topic}', topic);
            const outputTemplate = template.outputs[Math.floor(Math.random() * template.outputs.length)];
            const output = outputTemplate.replace('{topic}', topic);
            
            try {
              const inputTokens = this.neuralCore.tokenize(input);
              const outputTokens = this.neuralCore.tokenize(output);
              
              if (inputTokens.length > 0 && outputTokens.length > 0) {
                generated.push({
                  input: inputTokens,
                  output: outputTokens,
                  inputText: input,
                  outputText: output,
                  generated: true,
                  category: category
                });
                generatedCount++;
              }
            } catch (error) {
              console.warn(`⚠️ [GEN-ERROR] Ошибка генерации: ${error.message}`);
            }
          }
        }
      } else {
        // Прямые шаблоны без подстановки
        for (let i = 0; i < template.inputs.length && generatedCount < maxGenerated; i++) {
          const input = template.inputs[i];
          const output = template.outputs[i % template.outputs.length];
          
          try {
            const inputTokens = this.neuralCore.tokenize(input);
            const outputTokens = this.neuralCore.tokenize(output);
            
            if (inputTokens.length > 0 && outputTokens.length > 0) {
              generated.push({
                input: inputTokens,
                output: outputTokens,
                inputText: input,
                outputText: output,
                generated: true,
                category: category
              });
              generatedCount++;
            }
          } catch (error) {
            console.warn(`⚠️ [GEN-ERROR] Ошибка генерации: ${error.message}`);
          }
        }
      }
    }
    
    return generated;
  }

  /**
   * Сохранение семантических ассоциаций в Neural Core
   */
  applySemanticMappings() {
    if (this.neuralCore) {
      // КРИТИЧЕСКОЕ ИСПРАВЛЕНИЕ: ОТКЛЮЧАЕМ семантические подмены
      // this.neuralCore.semanticMappings = this.semanticMappings; // ОТКЛЮЧЕНО
      console.log(`🚫 [APPLY] Семантические подмены ОТКЛЮЧЕНЫ для чистой нейросетевой работы`);
    }
  }

  /**
   * Получение статистики семантических ассоциаций
   */
  getSemanticStats() {
    const stats = {
      totalAssociations: this.semanticMappings.size,
      averageQuality: 0,
      topKeywords: new Map(),
      categories: new Map()
    };
    
    let qualitySum = 0;
    
    for (const association of this.semanticMappings.values()) {
      qualitySum += association.quality;
      
      // Подсчитываем частоту ключевых слов
      for (const keyword of association.keywords) {
        stats.topKeywords.set(keyword, (stats.topKeywords.get(keyword) || 0) + 1);
      }
    }
    
    stats.averageQuality = stats.totalAssociations > 0 ? qualitySum / stats.totalAssociations : 0;
    
    return stats;
  }
}

module.exports = { SemanticTrainingEnhancer };