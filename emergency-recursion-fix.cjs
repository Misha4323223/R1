/**
 * КРИТИЧЕСКОЕ ИСПРАВЛЕНИЕ РЕКУРСИИ
 * Устраняет бесконечные циклы в семантических модулях
 */

// Глобальная защита от рекурсии
global.PROCESSING_REQUESTS = new Map();
global.MAX_RECURSIVE_DEPTH = 3;
global.REQUEST_TIMEOUT = 30000; // 30 секунд максимум

function preventRecursion(requestId, depth = 0) {
  if (depth > global.MAX_RECURSIVE_DEPTH) {
    console.error(`🚨 КРИТИЧЕСКАЯ РЕКУРСИЯ: ${requestId} достиг глубины ${depth}`);
    return false;
  }
  
  const existing = global.PROCESSING_REQUESTS.get(requestId);
  if (existing) {
    const timeDiff = Date.now() - existing.startTime;
    if (timeDiff > global.REQUEST_TIMEOUT) {
      console.error(`🚨 ТАЙМАУТ ЗАПРОСА: ${requestId} превысил ${global.REQUEST_TIMEOUT}мс`);
      global.PROCESSING_REQUESTS.delete(requestId);
      return false;
    }
    
    if (existing.depth >= global.MAX_RECURSIVE_DEPTH) {
      console.error(`🚨 РЕКУРСИЯ ЗАБЛОКИРОВАНА: ${requestId}`);
      return false;
    }
  }
  
  global.PROCESSING_REQUESTS.set(requestId, {
    startTime: Date.now(),
    depth: depth
  });
  
  return true;
}

function releaseRequest(requestId) {
  global.PROCESSING_REQUESTS.delete(requestId);
}

// Принудительная очистка памяти
function emergencyCleanup() {
  console.log('🧹 EMERGENCY CLEANUP INITIATED');
  
  // Очищаем глобальные кэши
  if (global.gc) {
    global.gc();
  }
  
  // Очищаем processing requests
  global.PROCESSING_REQUESTS.clear();
  
  // Принудительная очистка require cache
  Object.keys(require.cache).forEach(key => {
    if (key.includes('semantic-memory') || key.includes('neural-integration')) {
      delete require.cache[key];
    }
  });
  
  console.log('✅ Emergency cleanup completed');
}

// Автоматическая очистка каждые 60 секунд
setInterval(() => {
  const now = Date.now();
  for (const [requestId, request] of global.PROCESSING_REQUESTS.entries()) {
    if (now - request.startTime > global.REQUEST_TIMEOUT) {
      console.warn(`🧹 Автоочистка зависшего запроса: ${requestId}`);
      global.PROCESSING_REQUESTS.delete(requestId);
    }
  }
}, 60000);

module.exports = {
  preventRecursion,
  releaseRequest,
  emergencyCleanup
};