/**
 * МОДУЛЬНЫЙ МЕНЕДЖЕР ИЕРАРХИИ - Устраняет циклические зависимости
 * Правильная архитектура вызовов модулей
 * 
 * АРХИТЕКТУРА:
 * conversation-engine (уровень 1) 
 *   ├── semantic-memory (уровень 2)
 *   └── neural-integration (уровень 2)
 * 
 * ПРАВИЛА:
 * - Модули уровня 2 НЕ МОГУТ вызывать друг друга
 * - Все взаимодействие только через conversation-engine
 * - Каждый модуль имеет четкую область ответственности
 */

class ModuleHierarchyManager {
  constructor() {
    this.modules = new Map();
    this.callStack = new Set();
    this.maxCallDepth = 3;
    this.moduleRoles = {
      // УРОВЕНЬ 1: Координатор
      'conversation-engine': {
        level: 1,
        role: 'coordinator',
        canCall: ['semantic-memory', 'neural-integration', 'natural-language-generator']
      },
      
      // УРОВЕНЬ 2: Специализированные процессоры
      'semantic-memory': {
        level: 2,
        role: 'semantic_processor',
        canCall: ['semantic-analyzer', 'meta-semantic-engine', 'emotional-semantic-matrix', 'user-profiler']
      },
      
      'neural-integration': {
        level: 2,
        role: 'neural_processor',
        canCall: ['neural-network-core', 'bpe-tokenizer']
      },
      
      // УРОВЕНЬ 3: Атомарные модули
      'natural-language-generator': {
        level: 3,
        role: 'generator',
        canCall: []
      },
      
      'semantic-analyzer': {
        level: 3,
        role: 'analyzer',
        canCall: []
      },
      
      'meta-semantic-engine': {
        level: 3,
        role: 'meta_analyzer',
        canCall: []
      }
    };
  }

  /**
   * Проверяет, может ли модуль вызвать другой модуль
   */
  canModuleCall(fromModule, toModule) {
    const fromRole = this.moduleRoles[fromModule];
    const toRole = this.moduleRoles[toModule];
    
    if (!fromRole || !toRole) {
      console.warn(`⚠️ Неизвестный модуль: ${fromModule} -> ${toModule}`);
      return false;
    }
    
    // Модули уровня 2 не могут вызывать друг друга
    if (fromRole.level === 2 && toRole.level === 2) {
      console.error(`🚨 ЗАБЛОКИРОВАН циклический вызов: ${fromModule} -> ${toModule}`);
      return false;
    }
    
    // Проверяем разрешенные вызовы
    if (!fromRole.canCall.includes(toModule)) {
      console.warn(`⚠️ Запрещенный вызов: ${fromModule} -> ${toModule}`);
      return false;
    }
    
    return true;
  }

  /**
   * Регистрирует начало вызова модуля
   */
  startModuleCall(moduleName, caller) {
    const callId = `${caller}->${moduleName}`;
    
    if (this.callStack.has(callId)) {
      console.error(`🚨 РЕКУРСИЯ ОБНАРУЖЕНА: ${callId}`);
      return false;
    }
    
    if (this.callStack.size >= this.maxCallDepth) {
      console.error(`🚨 ПРЕВЫШЕНА ГЛУБИНА ВЫЗОВОВ: ${this.callStack.size}`);
      return false;
    }
    
    if (!this.canModuleCall(caller, moduleName)) {
      return false;
    }
    
    this.callStack.add(callId);
    console.log(`📞 Вызов: ${callId} (глубина: ${this.callStack.size})`);
    return true;
  }

  /**
   * Регистрирует завершение вызова модуля
   */
  endModuleCall(moduleName, caller) {
    const callId = `${caller}->${moduleName}`;
    this.callStack.delete(callId);
    console.log(`✅ Завершен: ${callId} (глубина: ${this.callStack.size})`);
  }

  /**
   * Получает безопасный способ вызова модуля
   */
  getSafeModuleCall(moduleName, caller) {
    if (!this.startModuleCall(moduleName, caller)) {
      console.error(`🚨 Вызов ${caller}->${moduleName} заблокирован`);
      return null;
    }
    
    return {
      execute: async (moduleFunction, ...args) => {
        try {
          const result = await moduleFunction(...args);
          this.endModuleCall(moduleName, caller);
          return result;
        } catch (error) {
          this.endModuleCall(moduleName, caller);
          throw error;
        }
      }
    };
  }

  /**
   * Экстренная очистка при сбоях
   */
  emergencyReset() {
    console.log('🚨 EMERGENCY RESET: Очищаем все активные вызовы');
    this.callStack.clear();
  }

  /**
   * Получение статистики вызовов
   */
  getCallStats() {
    return {
      activeCallsCount: this.callStack.size,
      activeCalls: Array.from(this.callStack),
      maxDepth: this.maxCallDepth
    };
  }
}

// Глобальный экземпляр менеджера
const hierarchyManager = new ModuleHierarchyManager();

module.exports = {
  hierarchyManager,
  ModuleHierarchyManager
};