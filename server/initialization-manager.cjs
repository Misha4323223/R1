/**
 * 🏗️ ЦЕНТРАЛИЗОВАННЫЙ МЕНЕДЖЕР ИНИЦИАЛИЗАЦИИ
 * 
 * Singleton паттерн для управления всеми инициализациями в системе
 * Устраняет дублированные инициализации и оптимизирует потребление памяти
 * 
 * АРХИТЕКТУРА:
 * - Одна точка инициализации для всех компонентов
 * - Проверка состояния перед каждой инициализацией
 * - Кэширование инициализированных компонентов
 * - Fallback система для критичных компонентов
 */

const SmartLogger = {
  init: (message, data) => {
    const timestamp = new Date().toISOString();
    console.log(`🏗️ [${timestamp}] INIT-MANAGER: ${message}`, data ? JSON.stringify(data, null, 2) : '');
  },
  error: (message, error) => {
    const timestamp = new Date().toISOString();
    console.error(`🏗️ [${timestamp}] INIT-MANAGER ERROR: ${message}`, error);
  },
  success: (message, data) => {
    const timestamp = new Date().toISOString();
    console.log(`✅ [${timestamp}] INIT-MANAGER SUCCESS: ${message}`, data ? JSON.stringify(data, null, 2) : '');
  }
};

/**
 * ЦЕНТРАЛИЗОВАННЫЙ МЕНЕДЖЕР ИНИЦИАЛИЗАЦИИ
 * Управляет жизненным циклом всех компонентов системы
 */
class InitializationManager {
  constructor() {
    // КРИТИЧЕСКОЕ ИСПРАВЛЕНИЕ: Разрешаем принудительное пересоздание синглтона
    if (InitializationManager.instance && !process.env.FORCE_SINGLETON_RESET) {
      console.log('🔄 Используем существующий экземпляр InitializationManager');
      return InitializationManager.instance;
    }

    if (process.env.FORCE_SINGLETON_RESET) {
      console.log('🔥 ПРИНУДИТЕЛЬНЫЙ СБРОС InitializationManager синглтона');
      InitializationManager.instance = null;
    }

    this.components = new Map();
    this.initializationOrder = [];
    this.criticalComponents = new Set([
      'bpe-tokenizer',
      'neural-network-core', 
      'cache-manager',
      'semantic-memory',
      'conversation-engine',
      'neural-integration',
      'meta-semantic-engine'
    ]);

    this.initializationInProgress = new Set();
    this.failedComponents = new Set();

    // Статистика
    this.stats = {
      totalComponents: 0,
      initializedComponents: 0,
      failedComponents: 0,
      initializationTime: 0,
      memoryUsedMB: 0
    };

    InitializationManager.instance = this;
    SmartLogger.init('Менеджер инициализации создан');
  }

  /**
   * Регистрация компонента в системе
   * @param {string} name - Имя компонента
   * @param {Function} initializerFn - Функция инициализации
   * @param {Object} options - Опции инициализации
   */
  register(name, initializerFn, options = {}) {
    if (this.components.has(name)) {
      SmartLogger.init(`Компонент ${name} уже зарегистрирован, пропускаем`);
      return false;
    }

    const componentInfo = {
      name,
      initializerFn,
      instance: null,
      isInitialized: false,
      initializationTime: 0,
      dependencies: options.dependencies || [],
      priority: options.priority || 50,
      critical: this.criticalComponents.has(name),
      fallbackFn: options.fallbackFn || null,
      registered: Date.now()
    };

    this.components.set(name, componentInfo);
    this.stats.totalComponents++;

    SmartLogger.init(`Компонент ${name} зарегистрирован (приоритет: ${componentInfo.priority}, критичный: ${componentInfo.critical})`);
    return true;
  }

  /**
   * Проверка состояния инициализации компонента
   * @param {string} name - Имя компонента
   * @returns {boolean} Инициализирован ли компонент
   */
  isInitialized(name) {
    const component = this.components.get(name);
    if (!component) {
      return false;
    }
    return component.isInitialized && component.instance !== null;
  }

  /**
   * Получение инициализированного компонента
   * @param {string} name - Имя компонента
   * @returns {Object|null} Экземпляр компонента или null
   */
  get(name) {
    const component = this.components.get(name);
    if (!component || !component.isInitialized) {
      SmartLogger.init(`Компонент ${name} не инициализирован или недоступен`);
      return null;
    }
    return component.instance;
  }

  /**
   * Алиас для get() - используется в legacy коде
   * @param {string} name - Имя компонента
   * @returns {Object|null} Экземпляр компонента или null
   */
  getComponent(name) {
    return this.get(name);
  }

  /**
   * Проверка инициализации компонента - алиас для isInitialized
   * @param {string} name - Имя компонента
   * @returns {boolean} Инициализирован ли компонент
   */
  isComponentInitialized(name) {
    return this.isInitialized(name);
  }

  /**
   * Инициализация компонента
   * @param {string} name - Имя компонента
   * @param {Object} context - Контекст инициализации
   * @returns {Promise<Object|null>} Инициализированный компонент
   */
  async initialize(name, context = {}) {
    // Проверка на уже инициализированный компонент
    if (this.isInitialized(name)) {
      SmartLogger.init(`Компонент ${name} уже инициализирован, возвращаем существующий`);
      return this.get(name);
    }

    // Проверка на инициализацию в процессе
    if (this.initializationInProgress.has(name)) {
      SmartLogger.init(`Компонент ${name} уже инициализируется, ожидаем завершения...`);
      return this.waitForInitialization(name);
    }

    const component = this.components.get(name);
    if (!component) {
      SmartLogger.error(`Компонент ${name} не зарегистрирован`);
      return null;
    }

    this.initializationInProgress.add(name);
    const startTime = Date.now();

    try {
      SmartLogger.init(`Начинаем инициализацию компонента ${name}...`);

      // Инициализируем зависимости сначала
      for (const dependency of component.dependencies) {
        if (!this.isInitialized(dependency)) {
          SmartLogger.init(`Инициализируем зависимость ${dependency} для ${name}`);
          await this.initialize(dependency, context);
        }
      }

      // Инициализируем сам компонент
      let instance;
      try {
        instance = await component.initializerFn(context, this);
      } catch (initError) {
        SmartLogger.error(`Ошибка инициализации ${name}:`, initError);

        // Пробуем fallback если доступен
        if (component.fallbackFn) {
          SmartLogger.init(`Пытаемся fallback инициализацию для ${name}`);
          instance = await component.fallbackFn(context, this);
        } else {
          throw initError;
        }
      }

      if (instance) {
        component.instance = instance;
        component.isInitialized = true;
        component.initializationTime = Date.now() - startTime;

        this.stats.initializedComponents++;
        this.initializationOrder.push({ name, time: component.initializationTime });

        SmartLogger.success(`Компонент ${name} успешно инициализирован за ${component.initializationTime}мс`);
        return instance;
      } else {
        throw new Error(`Компонент ${name} вернул null/undefined`);
      }

    } catch (error) {
      SmartLogger.error(`Критическая ошибка инициализации ${name}:`, error);

      this.failedComponents.add(name);
      this.stats.failedComponents++;

      // Для критичных компонентов продолжаем попытки
      if (component.critical) {
        SmartLogger.init(`Критичный компонент ${name} упал, система может работать нестабильно`);
      }

      return null;
    } finally {
      this.initializationInProgress.delete(name);
    }
  }

  /**
   * Ожидание завершения инициализации компонента
   * @param {string} name - Имя компонента
   * @returns {Promise<Object|null>} Результат инициализации
   */
  async waitForInitialization(name, timeout = 30000) {
    const startWait = Date.now();

    while (this.initializationInProgress.has(name)) {
      if (Date.now() - startWait > timeout) {
        SmartLogger.error(`Таймаут ожидания инициализации ${name}`);
        return null;
      }
      await new Promise(resolve => setTimeout(resolve, 100));
    }

    return this.get(name);
  }

  /**
   * Инициализация всех критичных компонентов
   * @param {Object} context - Глобальный контекст
   * @returns {Promise<boolean>} Успешность инициализации критичных компонентов
   */
  async initializeCriticalComponents(context = {}) {
    SmartLogger.init('Начинаем инициализацию критичных компонентов...');

    const criticalComponents = Array.from(this.components.values())
      .filter(c => c.critical)
      .sort((a, b) => b.priority - a.priority); // Высокий приоритет первым

    let successCount = 0;

    for (const component of criticalComponents) {
      try {
        const instance = await this.initialize(component.name, context);
        if (instance) {
          successCount++;
        }
      } catch (error) {
        SmartLogger.error(`Критичный компонент ${component.name} не удалось инициализировать:`, error);
      }
    }

    const success = successCount === criticalComponents.length;
    SmartLogger.init(`Инициализация критичных компонентов: ${successCount}/${criticalComponents.length} успешно`);

    return success;
  }

  /**
   * Получение статистики инициализации
   * @returns {Object} Статистика системы
   */
  getStats() {
    const memoryUsage = process.memoryUsage();
    this.stats.memoryUsedMB = Math.round(memoryUsage.heapUsed / 1024 / 1024);

    return {
      ...this.stats,
      components: Array.from(this.components.entries()).map(([name, info]) => ({
        name,
        initialized: info.isInitialized,
        critical: info.critical,
        initTime: info.initializationTime
      })),
      initializationOrder: this.initializationOrder,
      failedComponents: Array.from(this.failedComponents)
    };
  }

  /**
   * Очистка всех компонентов (для тестирования)
   */
  reset() {
    SmartLogger.init('Сброс менеджера инициализации...');

    // Очищаем все компоненты с dispose если есть
    for (const [name, component] of this.components.entries()) {
      if (component.instance && typeof component.instance.dispose === 'function') {
        try {
          component.instance.dispose();
        } catch (error) {
          SmartLogger.error(`Ошибка при dispose ${name}:`, error);
        }
      }
    }

    this.components.clear();
    this.initializationOrder = [];
    this.initializationInProgress.clear();
    this.failedComponents.clear();

    this.stats = {
      totalComponents: 0,
      initializedComponents: 0,
      failedComponents: 0,
      initializationTime: 0,
      memoryUsedMB: 0
    };
  }
}

// Создаем глобальный singleton экземпляр
const globalInitializationManager = new InitializationManager();

/**
 * Вспомогательные функции для удобства использования
 */
function getInitializationManager() {
  return globalInitializationManager;
}

function isComponentInitialized(name) {
  return globalInitializationManager.isInitialized(name);
}

function getComponent(name) {
  return globalInitializationManager.get(name);
}

async function initializeComponent(name, context = {}) {
  return globalInitializationManager.initialize(name, context);
}

function registerComponent(name, initializerFn, options = {}) {
  return globalInitializationManager.register(name, initializerFn, options);
}

/**
 * Регистрация основных компонентов системы
 * @returns {Promise<void>}
 */
async function registerCoreComponents() {
  SmartLogger.init('🏗️ Регистрация основных компонентов системы...');

  // 1. Cache Manager - высший приоритет
  registerComponent('cache-manager', async () => {
    const { getCacheManager } = require('./cache-manager.cjs');
    return getCacheManager();
  }, { priority: 100, critical: true });

  // 2. BPE Tokenizer
  registerComponent('bpe-tokenizer', async () => {
    const bpeModule = require('./bpe-tokenizer.cjs');
    const BPETokenizer = bpeModule.BPETokenizer || bpeModule;
    const tokenizer = new BPETokenizer();
    await tokenizer.initialize();
    return tokenizer;
  }, { priority: 90, critical: true, dependencies: ['cache-manager'] });

  // 3. Neural Network Core
  registerComponent('neural-network-core', async () => {
    const BooomerangsNeuralCore = require('./neural-network-core.cjs');
    const core = new BooomerangsNeuralCore();
    await core.initialize();
    return core;
  }, { priority: 85, critical: true, dependencies: ['bpe-tokenizer', 'cache-manager'] });

  // 4. Neural Integration
  registerComponent('neural-integration', async () => {
    const NeuralIntegration = require('./neural-integration.cjs');
    const integration = new NeuralIntegration.NeuralIntegrationLayer();
    await integration.initialize();
    return integration;
  }, { priority: 80, critical: true, dependencies: ['neural-network-core'] });

  // 5. Semantic Memory - ВОССТАНОВЛЕН для корректной работы мета-анализа
  registerComponent('semantic-memory', async () => {
    try {
      const semanticMemoryModule = require('./semantic-memory/index.cjs');
      return semanticMemoryModule;
    } catch (error) {
      SmartLogger.error(`Ошибка инициализации semantic-memory: ${error.message}`);
      throw error;
    }
  }, { priority: 75, critical: true });

  // 6. Meta Semantic Engine - КРИТИЧЕСКИ ВАЖЕН для 9-этапной цепочки
  registerComponent('meta-semantic-engine', async () => {
    try {
      const { MetaSemanticEngine } = require('./semantic-memory/meta-semantic-engine.cjs');
      const engine = new MetaSemanticEngine();
      SmartLogger.success('Meta Semantic Engine инициализирован успешно');
      return engine;
    } catch (error) {
      SmartLogger.error(`Ошибка инициализации meta-semantic-engine: ${error.message}`);
      throw error;
    }
  }, { priority: 74, critical: true, dependencies: ['semantic-memory'] });

  // 7. Conversation Engine  
  registerComponent('conversation-engine', async () => {
    try {
      const conversationEngine = require('./conversation-engine.cjs');
      SmartLogger.success('Conversation Engine инициализирован успешно');
      return conversationEngine;
    } catch (error) {
      SmartLogger.error(`Ошибка инициализации conversation-engine: ${error.message}`);
      throw error;
    }
  }, { priority: 70, critical: true, dependencies: ['semantic-memory', 'neural-integration'] });

  // 8. Semantic Integration Layer
  registerComponent('semantic-integration-layer', async () => {
    return require('./semantic-integration-layer.cjs');
  }, { priority: 65, critical: true, dependencies: ['semantic-memory'] });

  SmartLogger.success('✅ Основные компоненты зарегистрированы');
}

/**
 * Инициализация с конфигурацией
 * @param {Object} config - Конфигурация компонентов
 * @returns {Promise<void>}
 */
async function initializeWithConfig(config) {
  SmartLogger.init('🚀 Начинаем инициализацию с конфигурацией...');

  if (!config || !config.priorities) {
    throw new Error('Конфигурация должна содержать массив priorities');
  }

  // Регистрируем все компоненты из конфигурации
  for (const priority of config.priorities) {
    const { component, path, weight = 1 } = priority;

    globalInitializationManager.register(component, async (context, manager) => {
      try {
        const module = require(path);

        // Пытаемся найти подходящую функцию инициализации
        if (typeof module.initialize === 'function') {
          return await module.initialize(context);
        } else if (typeof module[`initialize${component.charAt(0).toUpperCase() + component.slice(1)}`] === 'function') {
          const initFn = module[`initialize${component.charAt(0).toUpperCase() + component.slice(1)}`];
          return await initFn(context);
        } else if (typeof module === 'function') {
          return new module();
        } else {
          return module;
        }
      } catch (error) {
        SmartLogger.error(`Ошибка загрузки компонента ${component}:`, error);
        return null;
      }
    }, {
      priority: weight,
      critical: weight <= 2
    });
  }

  // Инициализируем все компоненты по порядку приоритета
  const sortedPriorities = config.priorities.sort((a, b) => (a.weight || 1) - (b.weight || 1));

  for (const priority of sortedPriorities) {
    try {
      await globalInitializationManager.initialize(priority.component);
      SmartLogger.success(`✅ Компонент ${priority.component} инициализирован`);
    } catch (error) {
      SmartLogger.error(`❌ Ошибка инициализации ${priority.component}:`, error);
    }
  }

  SmartLogger.success('🎯 Инициализация с конфигурацией завершена');
}

// КРИТИЧЕСКОЕ ИСПРАВЛЕНИЕ: Добавление недостающих функций API
const globalManager = getInitializationManager();

function get(name) {
  return globalManager.get(name);
}

function isInitialized(name) {
  return globalManager.isInitialized(name);
}

function register(name, initializerFn, options) {
  return globalManager.register(name, initializerFn, options);
}

function unregister(name) {
  return globalManager.unregister(name);
}

function stats() {
  return globalManager.getStats();
}

async function initializeCoreSystem() {
  await registerCoreComponents();
  SmartLogger.success('Ядро системы инициализировано');
}

module.exports = {
  // Главный класс
  InitializationManager,
  getInitializationManager,
  globalInitializationManager,

  // КРИТИЧЕСКОЕ ИСПРАВЛЕНИЕ: Стандартизированное API
  get,
  isInitialized,
  register,
  unregister,
  stats,
  initializeCoreSystem,

  // Legacy поддержка
  isComponentInitialized: isInitialized,
  getComponent: get,
  initializeComponent: (name) => globalManager.initialize(name),
  registerComponent: register,
  registerCoreComponents,
  initializeWithConfig,

  // Новые функции
  has: isInitialized // Алиас для удобства
};