/**
 * Усилитель производительности для нейронной сети
 * Оптимизирует операции, кэширует результаты и ускоряет inference
 */

const { MemoryOptimizer } = require('./memory-optimizer.cjs');
const { getCacheManager } = require('./cache-manager.cjs');

class PerformanceEnhancer {
  constructor() {
    this.memoryOptimizer = new MemoryOptimizer();
    this.cacheManager = getCacheManager(); // ОПТИМИЗАЦИЯ: Централизованный кэш
    this.batchQueue = [];
    this.batchTimeout = null;
    // Удалены: operationCache, precomputedEmbeddings, optimizedOperations - теперь в cache-manager
    
    this.performanceMetrics = {
      inferenceTime: [],
      batchProcessingTime: [],
      cacheHitRate: 0,
      operationsOptimized: 0
    };
  }

  /**
   * Оптимизация матричных операций
   */
  optimizeMatrixOperations(operation, params) {
    const cacheKey = this.generateCacheKey(operation, params);
    
    // ОПТИМИЗАЦИЯ: Используем централизованный кэш
    const cachedResult = this.cacheManager.get('operation', cacheKey);
    if (cachedResult) {
      return cachedResult;
    }
    
    const result = this.executeOptimizedOperation(operation, params);
    
    // Кэшируем результат если он не слишком большой
    if (this.getObjectSize(result) < 1024 * 1024) { // 1MB лимит
      this.cacheManager.set('operation', cacheKey, result, 300000); // 5 минут TTL
    }
    
    return result;
  }

  /**
   * Выполнение оптимизированной операции
   */
  executeOptimizedOperation(operation, params) {
    const startTime = Date.now();
    
    let result;
    switch (operation) {
      case 'matmul':
        result = this.optimizedMatMul(params.a, params.b);
        break;
      case 'softmax':
        result = this.optimizedSoftmax(params.logits);
        break;
      case 'embedding':
        result = this.optimizedEmbedding(params.tokens, params.embeddingMatrix);
        break;
      default:
        throw new Error(`Неизвестная операция: ${operation}`);
    }
    
    const executionTime = Date.now() - startTime;
    this.performanceMetrics.operationsOptimized++;
    
    console.log(`⚡ Оптимизированная ${operation}: ${executionTime}мс`);
    return result;
  }

  /**
   * Оптимизированное умножение матриц
   */
  optimizedMatMul(a, b) {
    // Простая оптимизация для малых матриц
    if (a.length < 100 && b.length < 100) {
      return this.simpleMatMul(a, b);
    }
    
    // Используем блочное умножение для больших матриц
    return this.blockMatMul(a, b);
  }

  /**
   * Простое умножение матриц
   */
  simpleMatMul(a, b) {
    const result = [];
    for (let i = 0; i < a.length; i++) {
      result[i] = [];
      for (let j = 0; j < b[0].length; j++) {
        let sum = 0;
        for (let k = 0; k < b.length; k++) {
          sum += a[i][k] * b[k][j];
        }
        result[i][j] = sum;
      }
    }
    return result;
  }

  /**
   * Блочное умножение матриц
   */
  blockMatMul(a, b, blockSize = 32) {
    const n = a.length;
    const m = b[0].length;
    const p = b.length;
    
    const result = Array(n).fill().map(() => Array(m).fill(0));
    
    for (let i = 0; i < n; i += blockSize) {
      for (let j = 0; j < m; j += blockSize) {
        for (let k = 0; k < p; k += blockSize) {
          const iEnd = Math.min(i + blockSize, n);
          const jEnd = Math.min(j + blockSize, m);
          const kEnd = Math.min(k + blockSize, p);
          
          for (let ii = i; ii < iEnd; ii++) {
            for (let jj = j; jj < jEnd; jj++) {
              for (let kk = k; kk < kEnd; kk++) {
                result[ii][jj] += a[ii][kk] * b[kk][jj];
              }
            }
          }
        }
      }
    }
    
    return result;
  }

  /**
   * Оптимизированный softmax
   */
  optimizedSoftmax(logits) {
    const max = Math.max(...logits);
    const expValues = logits.map(x => Math.exp(x - max));
    const sum = expValues.reduce((a, b) => a + b, 0);
    return expValues.map(x => x / sum);
  }

  /**
   * Оптимизированные эмбеддинги
   */
  optimizedEmbedding(tokens, embeddingMatrix) {
    const result = [];
    
    for (const token of tokens) {
      // ИСПРАВЛЕНО: Используем централизованный кэш
      const cacheKey = `embedding_${token}`;
      const cached = this.cacheManager.get('embedding', cacheKey);
      if (cached) {
        result.push(cached);
        continue;
      }
      
      // Вычисляем и кэшируем
      const embedding = embeddingMatrix[token] || embeddingMatrix[1]; // UNK fallback
      this.cacheManager.set('embedding', cacheKey, embedding, 600000); // 10 минут TTL
      result.push(embedding);
    }
    
    return result;
  }

  /**
   * Пакетная обработка запросов
   */
  async processBatch(requests) {
    const startTime = Date.now();
    
    // Группируем запросы по типу
    const groupedRequests = this.groupRequestsByType(requests);
    const results = [];
    
    for (const [type, batch] of groupedRequests) {
      const batchResults = await this.processBatchByType(type, batch);
      results.push(...batchResults);
    }
    
    const processingTime = Date.now() - startTime;
    this.performanceMetrics.batchProcessingTime.push(processingTime);
    
    console.log(`📦 Пакетная обработка: ${requests.length} запросов за ${processingTime}мс`);
    return results;
  }

  /**
   * Группировка запросов по типу
   */
  groupRequestsByType(requests) {
    const groups = new Map();
    
    for (const request of requests) {
      const type = request.type || 'default';
      if (!groups.has(type)) {
        groups.set(type, []);
      }
      groups.get(type).push(request);
    }
    
    return groups;
  }

  /**
   * Обработка пакета по типу
   */
  async processBatchByType(type, batch) {
    switch (type) {
      case 'tokenize':
        return this.batchTokenize(batch);
      case 'embed':
        return this.batchEmbed(batch);
      case 'generate':
        return this.batchGenerate(batch);
      default:
        return batch.map(req => this.processSingleRequest(req));
    }
  }

  /**
   * Пакетная токенизация
   */
  batchTokenize(batch) {
    return batch.map(req => {
      // Предполагаем что токенизатор доступен
      return {
        id: req.id,
        result: req.text.split(' ').map(word => word.toLowerCase())
      };
    });
  }

  /**
   * Пакетная генерация эмбеддингов
   */
  batchEmbed(batch) {
    return batch.map(req => {
      // ИСПРАВЛЕНО: Используем централизованный кэш
      const cacheKey = `embedding_${req.token}`;
      const cached = this.cacheManager.get('embedding', cacheKey);
      return {
        id: req.id,
        result: cached || new Array(64).fill(0) // Fallback
      };
    });
  }

  /**
   * Пакетная генерация
   */
  async batchGenerate(batch) {
    // Группируем по схожим параметрам
    const paramGroups = this.groupByParameters(batch);
    const results = [];
    
    for (const group of paramGroups) {
      const groupResults = await this.processParameterGroup(group);
      results.push(...groupResults);
    }
    
    return results;
  }

  /**
   * Группировка по параметрам
   */
  groupByParameters(batch) {
    const groups = new Map();
    
    for (const req of batch) {
      const key = JSON.stringify({
        temperature: req.temperature,
        maxTokens: req.maxTokens,
        topK: req.topK
      });
      
      if (!groups.has(key)) {
        groups.set(key, []);
      }
      groups.get(key).push(req);
    }
    
    return Array.from(groups.values());
  }

  /**
   * Обработка группы с одинаковыми параметрами
   */
  async processParameterGroup(group) {
    // Здесь можно оптимизировать обработку группы
    return group.map(req => ({
      id: req.id,
      result: `Generated response for: ${req.input}`
    }));
  }

  /**
   * Предвычисление часто используемых операций
   */
  precomputeFrequentOperations(vocabulary) {
    console.log('🔄 Предвычисление часто используемых операций...');
    
    // Предвычисляем эмбеддинги для топ-100 токенов
    const frequentTokens = this.getFrequentTokens(vocabulary, 100);
    
    for (const token of frequentTokens) {
      // ИСПРАВЛЕНО: Используем централизованный кэш
      const cacheKey = `embedding_${token}`;
      if (!this.cacheManager.get('embedding', cacheKey)) {
        const embedding = this.computeEmbedding(token);
        this.cacheManager.set('embedding', cacheKey, embedding, 600000); // 10 минут TTL
      }
    }
    
    console.log(`✅ Предвычислено ${frequentTokens.length} эмбеддингов`);
  }

  /**
   * Получение часто используемых токенов
   */
  getFrequentTokens(vocabulary, count) {
    // Возвращаем первые N токенов как часто используемые
    return Array.from(vocabulary.keys()).slice(0, count);
  }

  /**
   * Вычисление эмбеддинга
   */
  computeEmbedding(token) {
    // Простая эмуляция эмбеддинга
    const hash = this.simpleHash(token);
    return Array(64).fill(0).map((_, i) => Math.sin(hash + i) * 0.1);
  }

  /**
   * Простая хэш-функция
   */
  simpleHash(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Конвертируем в 32bit integer
    }
    return hash;
  }

  /**
   * Адаптивное кэширование
   */
  adaptiveCache(key, value, priority = 'normal') {
    const cacheEntry = {
      value,
      timestamp: Date.now(),
      accessCount: 1,
      priority,
      size: this.getObjectSize(value)
    };
    
    this.operationCache.set(key, cacheEntry);
    
    // Управляем размером кэша
    this.manageCacheSize();
  }

  /**
   * Управление размером кэша
   */
  manageCacheSize() {
    const maxCacheSize = 50 * 1024 * 1024; // 50MB
    let currentSize = 0;
    
    for (const entry of this.operationCache.values()) {
      currentSize += entry.size;
    }
    
    if (currentSize > maxCacheSize) {
      this.evictLeastUsedEntries();
    }
  }

  /**
   * Удаление редко используемых записей
   */
  evictLeastUsedEntries() {
    const entries = Array.from(this.operationCache.entries())
      .sort((a, b) => {
        const scoreA = a[1].accessCount / (Date.now() - a[1].timestamp);
        const scoreB = b[1].accessCount / (Date.now() - b[1].timestamp);
        return scoreA - scoreB;
      });
    
    const toRemove = entries.slice(0, Math.floor(entries.length * 0.3));
    
    for (const [key] of toRemove) {
      this.operationCache.delete(key);
    }
    
    console.log(`🗑️ Удалено ${toRemove.length} записей кэша`);
  }

  /**
   * Получение размера объекта
   */
  getObjectSize(obj) {
    return JSON.stringify(obj).length * 2; // Примерная оценка
  }

  /**
   * Генерация ключа кэша
   */
  generateCacheKey(operation, params) {
    return `${operation}_${JSON.stringify(params)}`;
  }

  /**
   * Обработка единичного запроса
   */
  processSingleRequest(request) {
    return {
      id: request.id,
      result: `Processed: ${request.data}`
    };
  }

  /**
   * Профилирование производительности
   */
  startProfiling() {
    this.profilingStart = Date.now();
    this.profilingData = {
      operations: [],
      memorySnapshots: []
    };
  }

  /**
   * Завершение профилирования
   */
  endProfiling() {
    const duration = Date.now() - this.profilingStart;
    const memoryStats = this.memoryOptimizer.getMemoryStats();
    
    return {
      duration,
      operations: this.profilingData.operations,
      memoryStats,
      recommendations: this.generateOptimizationRecommendations()
    };
  }

  /**
   * Генерация рекомендаций по оптимизации
   */
  generateOptimizationRecommendations() {
    const recommendations = [];
    
    const avgInferenceTime = this.performanceMetrics.inferenceTime.reduce((a, b) => a + b, 0) / this.performanceMetrics.inferenceTime.length;
    
    if (avgInferenceTime > 1000) {
      recommendations.push('Высокое время inference - рассмотрите батчинг');
    }
    
    if (this.performanceMetrics.cacheHitRate < 0.5) {
      recommendations.push('Низкий cache hit rate - оптимизируйте кэширование');
    }
    
    // ИСПРАВЛЕНО: Используем централизованный кэш
    const cacheStats = this.cacheManager.getStats();
    if (cacheStats.totalEntries > 10000) {
      recommendations.push('Большой размер кэша - включите eviction');
    }
    
    return recommendations;
  }

  /**
   * Получение метрик производительности
   */
  getPerformanceMetrics() {
    // ИСПРАВЛЕНО: Используем централизованный кэш
    const cacheStats = this.cacheManager.getStats();
    return {
      ...this.performanceMetrics,
      memoryStats: this.memoryOptimizer.getMemoryStats(),
      cacheStats: cacheStats
    };
  }

  /**
   * Деструктор
   */
  destroy() {
    this.memoryOptimizer.destroy();
    // ИСПРАВЛЕНО: Кэш теперь централизован, очищается автоматически
    this.cacheManager.clear();
  }
}

module.exports = { PerformanceEnhancer };