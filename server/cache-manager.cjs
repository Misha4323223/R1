/**
 * ЦЕНТРАЛИЗОВАННЫЙ КЭШH-МЕНЕДЖЕР
 * Управляет всеми кэшами в системе для оптимизации памяти
 */

class CacheManager {
  constructor() {
    // Централизованные кэши вместо множественных Map объектов
    this.neuralCache = new Map();     // Для neural analysis
    this.operationCache = new Map();  // Для matrix operations
    this.embeddingCache = new Map();  // Для embeddings
    this.vectorCache = new Map();     // Для vectorization

    // КРИТИЧЕСКОЕ ИСПРАВЛЕНИЕ: Адаптивные настройки для предотвращения cascade эффектов
    this.maxCacheSize = 500;          // Увеличено для снижения частоты eviction
    this.defaultTTL = 300000;         // Увеличено до 5 минут для стабильности  
    this.cleanupInterval = 60000;     // Очистка каждую минуту (менее агрессивно)
    this.memoryThreshold = 120;       // MB - более мягкий порог очистки

    // Метрики
    this.stats = {
      hits: 0,
      misses: 0,
      cleanups: 0,
      memoryUsed: 0
    };

    // Запуск автоматической очистки
    this.startCleanup();
  }

  /**
   * Получение из кэша
   */
  get(category, key) {
    const cache = this.getCache(category);
    if (!cache) return null;

    const item = cache.get(key);
    if (!item) {
      this.stats.misses++;
      return null;
    }

    // Проверка TTL
    if (Date.now() - item.timestamp > item.ttl) {
      cache.delete(key);
      this.stats.misses++;
      return null;
    }

    this.stats.hits++;
    return item.data;
  }

  /**
   * Сохранение в кэш
   */
  set(category, key, data, ttl = this.defaultTTL) {
    const cache = this.getCache(category);
    if (!cache) return false;

    // Проверка размера кэша
    if (cache.size >= this.maxCacheSize) {
      this.evictOldestEntry(cache);
    }

    cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl,
      size: this.estimateSize(data)
    });

    return true;
  }

  /**
   * Получение кэша по категории
   */
  getCache(category) {
    switch (category) {
      case 'neural': return this.neuralCache;
      case 'operation': return this.operationCache;
      case 'embedding': return this.embeddingCache;
      case 'vector': return this.vectorCache;
      default: return null;
    }
  }

  /**
   * Удаление самой старой записи
   */
  evictOldestEntry(cache) {
    let oldestKey = null;
    let oldestTime = Infinity;

    for (const [key, item] of cache) {
      if (item.timestamp < oldestTime) {
        oldestTime = item.timestamp;
        oldestKey = key;
      }
    }

    if (oldestKey) {
      cache.delete(oldestKey);
    }
  }

  /**
   * КРИТИЧЕСКОЕ ИСПРАВЛЕНИЕ: Интеллектуальная очистка для предотвращения cascade эффектов
   */
  cleanup() {
    const now = Date.now();
    let cleaned = 0;

    // Проверяем использование памяти
    const memUsage = process.memoryUsage();
    const memMB = memUsage.heapUsed / 1024 / 1024;

    // КРИТИЧЕСКОЕ ИСПРАВЛЕНИЕ: Более умная логика очистки
    const isMemoryHigh = memMB > this.memoryThreshold;
    const isMemoryCritical = memMB > 140; // Критический уровень памяти

    // Адаптивные пороги в зависимости от состояния памяти
    let cleanupRatio = 0.1; // Обычная очистка: удаляем 10% записей
    if (isMemoryHigh) {
      cleanupRatio = 0.25; // Высокая память: удаляем 25%
    }
    if (isMemoryCritical) {
      cleanupRatio = 0.5; // Критическая память: удаляем 50%
    }

    [this.neuralCache, this.operationCache, this.embeddingCache, this.vectorCache].forEach(cache => {
      for (const [key, item] of cache) {
        const shouldDelete = isMemoryHigh ? 
          (now - item.timestamp > item.ttl * 0.5) :  // Агрессивная очистка - 50% TTL
          (now - item.timestamp > item.ttl);        // Обычная очистка

        if (shouldDelete) {
          cache.delete(key);
          cleaned++;
        }
      }

      // Если кэш слишком большой - удаляем самые старые записи
      if (cache.size > this.maxCacheSize * 0.8) {
        const entries = Array.from(cache.entries());
        entries.sort((a, b) => a[1].timestamp - b[1].timestamp);
        const toRemove = Math.floor(cache.size * 0.3); // Удаляем 30%

        for (let i = 0;i < toRemove; i++) {
          cache.delete(entries[i][0]);
          cleaned++;
        }
      }
    });

    this.stats.cleanups++;

    if (isMemoryHigh) {
      console.log(`🚨 АГРЕССИВНАЯ очистка: удалено ${cleaned} записей (память: ${memMB.toFixed(1)}MB)`);
    } else {
      console.log(`🧹 Обычная очистка: удалено ${cleaned} записей`);
    }
  }

  /**
   * Запуск автоматической очистки
   */
  startCleanup() {
    setInterval(() => {
      this.cleanup();
    }, this.cleanupInterval);
  }

  /**
   * Оценка размера данных
   */
  estimateSize(data) {
    return JSON.stringify(data).length * 2; // Примерная оценка
  }

  /**
   * Получение статистики
   */
  getStats() {
    const totalEntries = this.neuralCache.size + this.operationCache.size + 
                        this.embeddingCache.size + this.vectorCache.size;

    return {
      ...this.stats,
      totalEntries,
      hitRate: this.stats.hits / (this.stats.hits + this.stats.misses),
      cacheBreakdown: {
        neural: this.neuralCache.size,
        operation: this.operationCache.size,
        embedding: this.embeddingCache.size,
        vector: this.vectorCache.size
      }
    };
  }

  /**
   * Очистка всех кэшей
   */
  clear() {
    this.neuralCache.clear();
    this.operationCache.clear();
    this.embeddingCache.clear();
    this.vectorCache.clear();

    this.stats = {
      hits: 0,
      misses: 0,
      cleanups: 0,
      memoryUsed: 0
    };
  }
}

// Глобальный экземпляр кэш-менеджера
let globalCacheManager = null;

function getCacheManager() {
  if (!globalCacheManager) {
    globalCacheManager = new CacheManager();
  }
  return globalCacheManager;
}

module.exports = {
  CacheManager,
  getCacheManager
};