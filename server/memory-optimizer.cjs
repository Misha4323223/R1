/**
 * Оптимизатор памяти для нейронной сети
 * Управляет памятью, кэшированием и garbage collection
 */

const fs = require('fs');
const path = require('path');

class MemoryOptimizer {
  constructor() {
    this.memoryLimits = {
      max: 150 * 1024 * 1024, // 150MB лимит Replit
      warning: 120 * 1024 * 1024, // 120MB предупреждение
      critical: 140 * 1024 * 1024  // 140MB критический уровень
    };
    
    this.caches = new Map();
    this.memoryStats = {
      tensorsCreated: 0,
      tensorsDisposed: 0,
      cacheHits: 0,
      cacheMisses: 0,
      gcRuns: 0
    };
    
    this.monitoringInterval = null;
    this.startMemoryMonitoring();
  }

  /**
   * Запуск мониторинга памяти
   */
  startMemoryMonitoring() {
    this.monitoringInterval = setInterval(() => {
      this.checkMemoryUsage();
    }, 10000); // Проверка каждые 10 секунд
  }

  /**
   * Остановка мониторинга
   */
  stopMemoryMonitoring() {
    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
      this.monitoringInterval = null;
    }
  }

  /**
   * Проверка использования памяти
   */
  checkMemoryUsage() {
    const used = process.memoryUsage();
    const heapUsed = used.heapUsed;
    
    if (heapUsed > this.memoryLimits.critical) {
      console.warn('🚨 Критический уровень памяти! Запуск экстренной очистки...');
      this.emergencyCleanup();
    } else if (heapUsed > this.memoryLimits.warning) {
      console.warn('⚠️ Высокое использование памяти, выполняем очистку...');
      this.performGarbageCollection();
    }
    
    // Логируем каждую минуту
    if (Date.now() % 60000 < 10000) {
      console.log(`📊 Память: ${(heapUsed / 1024 / 1024).toFixed(1)}MB / ${(this.memoryLimits.max / 1024 / 1024).toFixed(1)}MB`);
    }
  }

  /**
   * Экстренная очистка памяти
   */
  emergencyCleanup() {
    console.log('🧹 Экстренная очистка памяти...');
    
    // Очищаем все кэши
    this.clearAllCaches();
    
    // Запускаем garbage collection
    this.performGarbageCollection();
    
    // Принудительная очистка Node.js
    if (global.gc) {
      global.gc();
    }
    
    this.memoryStats.gcRuns++;
    console.log('✅ Экстренная очистка завершена');
  }

  /**
   * Оптимизированное кэширование эмбеддингов
   */
  getCachedEmbedding(tokenId) {
    const cacheKey = `embedding_${tokenId}`;
    
    if (this.caches.has(cacheKey)) {
      this.memoryStats.cacheHits++;
      return this.caches.get(cacheKey);
    }
    
    this.memoryStats.cacheMisses++;
    return null;
  }

  /**
   * Сохранение эмбеддинга в кэш
   */
  cacheEmbedding(tokenId, embedding) {
    const cacheKey = `embedding_${tokenId}`;
    
    // Проверяем лимит кэша
    if (this.caches.size > 1000) {
      this.evictOldestCacheEntries(100);
    }
    
    this.caches.set(cacheKey, {
      data: embedding,
      timestamp: Date.now(),
      accessCount: 1
    });
  }

  /**
   * Удаление старых записей из кэша
   */
  evictOldestCacheEntries(count) {
    const entries = Array.from(this.caches.entries())
      .sort((a, b) => a[1].timestamp - b[1].timestamp)
      .slice(0, count);
    
    for (const [key] of entries) {
      this.caches.delete(key);
    }
    
    console.log(`🗑️ Удалено ${count} записей из кэша`);
  }

  /**
   * Очистка всех кэшей
   */
  clearAllCaches() {
    const cacheSize = this.caches.size;
    this.caches.clear();
    console.log(`🧹 Очищено ${cacheSize} записей кэша`);
  }

  /**
   * Lazy loading для большого словаря
   */
  createLazyVocabulary(vocabularyPath) {
    return new LazyVocabulary(vocabularyPath, this);
  }

  /**
   * Batch processing с управлением памятью
   */
  async processBatch(items, processor, batchSize = 8) {
    const results = [];
    
    for (let i = 0; i < items.length; i += batchSize) {
      const batch = items.slice(i, i + batchSize);
      const batchResults = await processor(batch);
      results.push(...batchResults);
      
      // Проверяем память после каждого батча
      if (i % (batchSize * 4) === 0) {
        this.checkMemoryUsage();
      }
    }
    
    return results;
  }

  /**
   * Оптимизированная работа с тензорами
   */
  createManagedTensor(data, shape) {
    const tf = require('@tensorflow/tfjs-node');
    const tensor = tf.tensor(data, shape);
    
    this.memoryStats.tensorsCreated++;
    
    // Оборачиваем в управляемый объект
    return {
      tensor,
      dispose: () => {
        tensor.dispose();
        this.memoryStats.tensorsDisposed++;
      }
    };
  }

  /**
   * Tile-based обработка для больших изображений
   */
  async processTiled(imageData, tileSize = 512, processor) {
    const { width, height } = imageData;
    const results = [];
    
    for (let y = 0; y < height; y += tileSize) {
      for (let x = 0; x < width; x += tileSize) {
        const tileWidth = Math.min(tileSize, width - x);
        const tileHeight = Math.min(tileSize, height - y);
        
        const tile = this.extractTile(imageData, x, y, tileWidth, tileHeight);
        const result = await processor(tile);
        results.push({ x, y, width: tileWidth, height: tileHeight, data: result });
        
        // Очищаем память после каждого тайла
        if (results.length % 4 === 0) {
          this.performGarbageCollection();
        }
      }
    }
    
    return results;
  }

  /**
   * Извлечение тайла из изображения
   */
  extractTile(imageData, x, y, width, height) {
    // Простая реализация для демонстрации
    return {
      x, y, width, height,
      data: imageData.data.slice(y * imageData.width * 4 + x * 4, (y + height) * imageData.width * 4 + (x + width) * 4)
    };
  }

  /**
   * Garbage collection
   */
  performGarbageCollection() {
    // Очищаем слабые ссылки
    this.clearWeakReferences();
    
    // Принудительный GC если доступен
    if (global.gc) {
      global.gc();
    }
    
    this.memoryStats.gcRuns++;
  }

  /**
   * Очистка слабых ссылок
   */
  clearWeakReferences() {
    // Очищаем старые записи кэша
    const now = Date.now();
    const maxAge = 5 * 60 * 1000; // 5 минут
    
    for (const [key, value] of this.caches.entries()) {
      if (now - value.timestamp > maxAge) {
        this.caches.delete(key);
      }
    }
  }

  /**
   * Получение статистики памяти
   */
  getMemoryStats() {
    const memUsage = process.memoryUsage();
    
    return {
      heap: {
        used: memUsage.heapUsed,
        total: memUsage.heapTotal,
        limit: this.memoryLimits.max,
        percentage: (memUsage.heapUsed / this.memoryLimits.max) * 100
      },
      tensors: {
        created: this.memoryStats.tensorsCreated,
        disposed: this.memoryStats.tensorsDisposed,
        active: this.memoryStats.tensorsCreated - this.memoryStats.tensorsDisposed
      },
      cache: {
        size: this.caches.size,
        hits: this.memoryStats.cacheHits,
        misses: this.memoryStats.cacheMisses,
        hitRate: this.memoryStats.cacheHits / (this.memoryStats.cacheHits + this.memoryStats.cacheMisses) * 100
      },
      gc: {
        runs: this.memoryStats.gcRuns
      }
    };
  }

  /**
   * Создание отчета о производительности
   */
  generatePerformanceReport() {
    const stats = this.getMemoryStats();
    
    return {
      timestamp: new Date().toISOString(),
      memory: stats,
      recommendations: this.getOptimizationRecommendations(stats),
      status: this.getSystemStatus(stats)
    };
  }

  /**
   * Получение рекомендаций по оптимизации
   */
  getOptimizationRecommendations(stats) {
    const recommendations = [];
    
    if (stats.heap.percentage > 80) {
      recommendations.push('Критический уровень памяти - требуется очистка');
    }
    
    if (stats.tensors.active > 100) {
      recommendations.push('Много активных тензоров - проверьте dispose()');
    }
    
    if (stats.cache.hitRate < 50) {
      recommendations.push('Низкий hit rate кэша - оптимизируйте стратегию');
    }
    
    if (stats.gc.runs > 10) {
      recommendations.push('Частые GC - оптимизируйте управление памятью');
    }
    
    return recommendations;
  }

  /**
   * Получение статуса системы
   */
  getSystemStatus(stats) {
    if (stats.heap.percentage > 90) return 'critical';
    if (stats.heap.percentage > 75) return 'warning';
    return 'healthy';
  }

  /**
   * Деструктор
   */
  destroy() {
    this.stopMemoryMonitoring();
    this.clearAllCaches();
  }
}

/**
 * Класс для ленивой загрузки словаря
 */
class LazyVocabulary {
  constructor(vocabularyPath, memoryOptimizer) {
    this.vocabularyPath = vocabularyPath;
    this.memoryOptimizer = memoryOptimizer;
    this.loadedChunks = new Map();
    this.chunkSize = 1000;
    this.totalSize = 0;
    
    this.initializeIndex();
  }

  /**
   * Инициализация индекса словаря
   */
  initializeIndex() {
    try {
      if (fs.existsSync(this.vocabularyPath)) {
        const data = JSON.parse(fs.readFileSync(this.vocabularyPath, 'utf8'));
        this.totalSize = Object.keys(data.vocabulary || {}).length;
        console.log(`📚 Lazy vocabulary: ${this.totalSize} токенов`);
      }
    } catch (error) {
      console.error('❌ Ошибка инициализации lazy vocabulary:', error);
    }
  }

  /**
   * Получение токена с ленивой загрузкой
   */
  getToken(tokenId) {
    const chunkIndex = Math.floor(tokenId / this.chunkSize);
    
    if (!this.loadedChunks.has(chunkIndex)) {
      this.loadChunk(chunkIndex);
    }
    
    const chunk = this.loadedChunks.get(chunkIndex);
    return chunk ? chunk[tokenId] : null;
  }

  /**
   * Загрузка чанка словаря
   */
  loadChunk(chunkIndex) {
    try {
      const data = JSON.parse(fs.readFileSync(this.vocabularyPath, 'utf8'));
      const vocabulary = data.vocabulary || {};
      
      const chunk = {};
      const startId = chunkIndex * this.chunkSize;
      const endId = (chunkIndex + 1) * this.chunkSize;
      
      for (const [token, id] of Object.entries(vocabulary)) {
        if (id >= startId && id < endId) {
          chunk[id] = token;
        }
      }
      
      this.loadedChunks.set(chunkIndex, chunk);
      console.log(`📦 Загружен чанк ${chunkIndex} (${Object.keys(chunk).length} токенов)`);
      
      // Управляем размером кэша
      if (this.loadedChunks.size > 10) {
        this.evictOldestChunk();
      }
    } catch (error) {
      console.error(`❌ Ошибка загрузки чанка ${chunkIndex}:`, error);
    }
  }

  /**
   * Удаление старого чанка
   */
  evictOldestChunk() {
    const firstKey = this.loadedChunks.keys().next().value;
    this.loadedChunks.delete(firstKey);
    console.log(`🗑️ Удален чанк ${firstKey}`);
  }
}

module.exports = { MemoryOptimizer, LazyVocabulary };