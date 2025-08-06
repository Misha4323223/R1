/**
 * МЕНЕДЖЕР КЭША СЕМАНТИЧЕСКОГО АНАЛИЗА
 * Устраняет дублирование и оптимизирует производительность
 * 16 июля 2025 - Оптимизация исполнения
 */

const crypto = require('crypto');

/**
 * Класс для управления кэшем семантического анализа
 */
class SemanticCacheManager {
  constructor() {
    this.cache = new Map();
    this.analysisTypes = new Map();
    this.hitCount = 0;
    this.missCount = 0;
    this.maxCacheSize = 1000;
    this.ttl = 300000; // 5 минут
    
    // Очистка кэша каждые 10 минут
    this.cleanupInterval = setInterval(() => this.cleanup(), 600000);
  }

  /**
   * Генерирует ключ кэша для запроса
   */
  generateCacheKey(input, context = {}) {
    const normalized = {
      input: input.toLowerCase().trim(),
      userId: context.userId || 'anonymous',
      sessionId: context.sessionId || 'default',
      language: context.language || 'ru',
      // Игнорируем timestamp для кэширования
      hasImage: !!context.hasImage,
      analysisType: context.analysisType || 'full'
    };
    
    const keyString = JSON.stringify(normalized);
    return crypto.createHash('md5').update(keyString).digest('hex');
  }

  /**
   * Проверяет есть ли результат в кэше
   */
  get(input, context = {}) {
    const key = this.generateCacheKey(input, context);
    const cached = this.cache.get(key);
    
    if (cached && Date.now() - cached.timestamp < this.ttl) {
      this.hitCount++;
      console.log(`💾 [CACHE HIT] Используем кэшированный результат для: "${input.substring(0, 50)}..."`);
      return cached.result;
    }
    
    this.missCount++;
    return null;
  }

  /**
   * Сохраняет результат в кэш
   */
  set(input, context = {}, result) {
    const key = this.generateCacheKey(input, context);
    
    // Если кэш переполнен, удаляем старые записи
    if (this.cache.size >= this.maxCacheSize) {
      const oldestKey = this.cache.keys().next().value;
      this.cache.delete(oldestKey);
    }
    
    this.cache.set(key, {
      result: result,
      timestamp: Date.now(),
      input: input.substring(0, 100), // Для отладки
      context: context.analysisType || 'full'
    });
    
    console.log(`💾 [CACHE SET] Сохранен результат для: "${input.substring(0, 50)}..."`);
  }

  /**
   * Очищает устаревшие записи кэша
   */
  cleanup() {
    const now = Date.now();
    let cleaned = 0;
    
    for (const [key, value] of this.cache.entries()) {
      if (now - value.timestamp > this.ttl) {
        this.cache.delete(key);
        cleaned++;
      }
    }
    
    if (cleaned > 0) {
      console.log(`🧹 [CACHE CLEANUP] Очищено ${cleaned} устаревших записей`);
    }
  }

  /**
   * Получает статистику кэша
   */
  getStats() {
    const total = this.hitCount + this.missCount;
    const hitRate = total > 0 ? (this.hitCount / total * 100).toFixed(1) : 0;
    
    return {
      size: this.cache.size,
      maxSize: this.maxCacheSize,
      hits: this.hitCount,
      misses: this.missCount,
      hitRate: `${hitRate}%`,
      memoryUsage: `${Math.round(JSON.stringify([...this.cache.entries()]).length / 1024)}KB`,
      averageAge: this.getAverageAge(),
      oldestEntry: this.getOldestEntry(),
      performanceImpact: this.calculatePerformanceImpact()
    };
  }

  /**
   * Вычисляет средний возраст записей в кэше
   */
  getAverageAge() {
    if (this.cache.size === 0) return 0;
    
    const now = Date.now();
    let totalAge = 0;
    
    for (const [key, value] of this.cache.entries()) {
      totalAge += now - value.timestamp;
    }
    
    return Math.round(totalAge / this.cache.size / 1000); // в секундах
  }

  /**
   * Находит самую старую запись в кэше
   */
  getOldestEntry() {
    if (this.cache.size === 0) return null;
    
    let oldest = null;
    let oldestTime = Date.now();
    
    for (const [key, value] of this.cache.entries()) {
      if (value.timestamp < oldestTime) {
        oldestTime = value.timestamp;
        oldest = {
          key: key.substring(0, 8) + '...',
          input: value.input,
          age: Math.round((Date.now() - value.timestamp) / 1000)
        };
      }
    }
    
    return oldest;
  }

  /**
   * Оценивает влияние кэширования на производительность
   */
  calculatePerformanceImpact() {
    const total = this.hitCount + this.missCount;
    if (total === 0) return { timeSaved: 0, efficiency: 0 };
    
    // Примерно 150мс экономится на каждом cache hit
    const avgAnalysisTime = 150;
    const timeSaved = this.hitCount * avgAnalysisTime;
    const efficiency = (this.hitCount / total * 100).toFixed(1);
    
    return {
      timeSaved: `${timeSaved}мс`,
      efficiency: `${efficiency}%`,
      avgSavingsPerHit: `${avgAnalysisTime}мс`,
      totalRequests: total
    };
  }

  /**
   * Очищает весь кэш
   */
  clear() {
    this.cache.clear();
    this.hitCount = 0;
    this.missCount = 0;
    console.log('🧹 [CACHE] Кэш полностью очищен');
  }

  /**
   * Проверяет должен ли запрос кэшироваться
   */
  shouldCache(input, context = {}) {
    // Не кэшируем слишком короткие запросы
    if (input.length < 3) return false;
    
    // Не кэшируем запросы с изображениями (они уникальны)
    if (context.hasImage) return false;
    
    // Не кэшируем персональные данные
    const personalMarkers = ['мой', 'моя', 'моё', 'я ', 'меня', 'мне'];
    if (personalMarkers.some(marker => input.toLowerCase().includes(marker))) {
      return false;
    }
    
    return true;
  }
}

// Глобальный экземпляр кэш-менеджера
const globalCacheManager = new SemanticCacheManager();

// Graceful shutdown
process.on('SIGTERM', () => {
  if (globalCacheManager.cleanupInterval) {
    clearInterval(globalCacheManager.cleanupInterval);
  }
});

module.exports = {
  SemanticCacheManager,
  getGlobalCacheManager: () => globalCacheManager
};