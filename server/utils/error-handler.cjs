/**
 * ЦЕНТРАЛИЗОВАННАЯ СИСТЕМА ОБРАБОТКИ ОШИБОК
 * Унифицированная обработка ошибок для всех модулей системы
 */

class CentralizedErrorHandler {
  constructor() {
    this.errorCounts = new Map();
    this.criticalErrors = [];
    this.maxErrorsPerType = 10;
  }

  /**
   * Обработка ошибки с категоризацией
   */
  handleError(error, context = {}) {
    const errorInfo = {
      message: error.message || 'Unknown error',
      stack: error.stack,
      timestamp: new Date().toISOString(),
      context: context,
      category: this.categorizeError(error),
      severity: this.assessSeverity(error, context)
    };

    // Логирование
    this.logError(errorInfo);

    // Подсчет ошибок
    this.trackError(errorInfo);

    // Генерация fallback ответа
    return this.generateErrorResponse(errorInfo);
  }

  /**
   * Категоризация ошибок
   */
  categorizeError(error) {
    const message = error.message.toLowerCase();
    
    if (message.includes('not a function')) {
      return 'method_not_found';
    }
    if (message.includes('cannot read properties')) {
      return 'null_reference';
    }
    if (message.includes('timeout') || message.includes('network')) {
      return 'network_error';
    }
    if (message.includes('инициализ') || message.includes('не готов')) {
      return 'initialization_error';
    }
    if (message.includes('memory') || message.includes('out of')) {
      return 'memory_error';
    }
    
    return 'general_error';
  }

  /**
   * Оценка серьезности ошибки
   */
  assessSeverity(error, context) {
    const category = this.categorizeError(error);
    const criticalCategories = ['memory_error', 'initialization_error'];
    
    if (criticalCategories.includes(category)) {
      return 'critical';
    }
    
    if (context.module === 'neural-integration' || context.module === 'conversation-engine') {
      return 'high';
    }
    
    return 'medium';
  }

  /**
   * Логирование ошибки
   */
  logError(errorInfo) {
    const timestamp = new Date().toISOString();
    
    if (errorInfo.severity === 'critical') {
      console.error(`🚨 [${timestamp}] CRITICAL ERROR [${errorInfo.category}]:`, errorInfo.message);
      this.criticalErrors.push(errorInfo);
    } else {
      console.warn(`⚠️ [${timestamp}] ERROR [${errorInfo.category}]:`, errorInfo.message);
    }
    
    if (errorInfo.context.module) {
      console.log(`   📍 Module: ${errorInfo.context.module}`);
    }
  }

  /**
   * Отслеживание количества ошибок
   */
  trackError(errorInfo) {
    const key = `${errorInfo.category}_${errorInfo.context.module || 'unknown'}`;
    const count = this.errorCounts.get(key) || 0;
    this.errorCounts.set(key, count + 1);

    if (count >= this.maxErrorsPerType) {
      console.error(`🚨 Критическое количество ошибок типа ${key}: ${count + 1}`);
    }
  }

  /**
   * Генерация ответа в зависимости от ошибки
   */
  generateErrorResponse(errorInfo) {
    switch (errorInfo.category) {
      case 'method_not_found':
        return {
          success: false,
          response: 'Извините, возникла техническая проблема с вызовом функции. Команда уже работает над исправлением.',
          errorCategory: errorInfo.category,
          fallback: true
        };

      case 'null_reference':
        return {
          success: false,
          response: 'К сожалению, не удалось получить корректные данные. Попробуйте переформулировать запрос.',
          errorCategory: errorInfo.category,
          fallback: true
        };

      case 'network_error':
        return {
          success: false,
          response: 'Проблемы с сетевым подключением. Пожалуйста, попробуйте снова через несколько секунд.',
          errorCategory: errorInfo.category,
          fallback: true
        };

      case 'initialization_error':
        return {
          success: false,
          response: 'Система находится в процессе инициализации. Попробуйте через несколько секунд.',
          errorCategory: errorInfo.category,
          fallback: true
        };

      case 'memory_error':
        return {
          success: false,
          response: 'Превышены ресурсы системы. Попробуйте упростить запрос или повторить позже.',
          errorCategory: errorInfo.category,
          fallback: true
        };

      default:
        return {
          success: false,
          response: 'Возникла непредвиденная ошибка. Техническая команда уведомлена об этой проблеме.',
          errorCategory: errorInfo.category,
          fallback: true
        };
    }
  }

  /**
   * Получение статистики ошибок
   */
  getErrorStats() {
    return {
      totalErrors: Array.from(this.errorCounts.values()).reduce((sum, count) => sum + count, 0),
      errorsByCategory: Object.fromEntries(this.errorCounts),
      criticalErrorsCount: this.criticalErrors.length,
      recentCriticalErrors: this.criticalErrors.slice(-5)
    };
  }

  /**
   * Очистка статистики ошибок
   */
  clearErrorStats() {
    this.errorCounts.clear();
    this.criticalErrors = [];
  }
}

// Создаем глобальный экземпляр
const globalErrorHandler = new CentralizedErrorHandler();

module.exports = {
  CentralizedErrorHandler,
  handleError: (error, context) => globalErrorHandler.handleError(error, context),
  getErrorStats: () => globalErrorHandler.getErrorStats(),
  clearErrorStats: () => globalErrorHandler.clearErrorStats()
};