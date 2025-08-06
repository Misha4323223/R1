/**
 * LOGGER COMPATIBILITY MODULE (CommonJS)
 * Совместимая версия логгера для .cjs файлов
 */

class SimpleLogger {
  constructor() {
    this.logs = [];
    this.maxLogs = 1000;
  }

  info(message, ...args) {
    const timestamp = new Date().toISOString();
    console.log(`ℹ️ [${timestamp}] ${message}`, ...args);
    this.logs.push({ level: 'INFO', message, args, timestamp });
    this.trimLogs();
  }

  debug(message, ...args) {
    const timestamp = new Date().toISOString();
    console.log(`🔍 [${timestamp}] ${message}`, ...args);
    this.logs.push({ level: 'DEBUG', message, args, timestamp });
    this.trimLogs();
  }

  warn(message, ...args) {
    const timestamp = new Date().toISOString();
    console.warn(`⚠️ [${timestamp}] ${message}`, ...args);
    this.logs.push({ level: 'WARN', message, args, timestamp });
    this.trimLogs();
  }

  error(message, ...args) {
    const timestamp = new Date().toISOString();
    console.error(`❌ [${timestamp}] ${message}`, ...args);
    this.logs.push({ level: 'ERROR', message, args, timestamp });
    this.trimLogs();
  }

  log(message, ...args) {
    this.info(message, ...args);
  }

  trimLogs() {
    if (this.logs.length > this.maxLogs) {
      this.logs = this.logs.slice(-this.maxLogs);
    }
  }

  getLogs() {
    return this.logs;
  }
}

// Создаем единственный экземпляр
const logger = new SimpleLogger();

module.exports = logger;