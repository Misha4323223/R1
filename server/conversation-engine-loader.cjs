/**
 * УТИЛИТА ДЛЯ ЦЕНТРАЛИЗОВАННОЙ ЗАГРУЗКИ CONVERSATION ENGINE
 * Заменяет прямые require('./conversation-engine.cjs') на использование менеджера
 */

async function loadConversationEngine() {
  // КРИТИЧЕСКОЕ ИСПРАВЛЕНИЕ: Используем централизованный менеджер для conversation-engine
  let conversationEngine = null;
  
  try {
    const { getComponent, isComponentInitialized, getInitializationManager } = require('./initialization-manager.cjs');
    const manager = getInitializationManager();
    
    // Проверяем, зарегистрирован ли компонент
    if (manager.components.has('conversation-engine')) {
      // Если зарегистрирован, но не инициализирован, инициализируем его
      if (!isComponentInitialized('conversation-engine')) {
        console.log('🔄 Инициализируем conversation-engine через менеджер...');
        conversationEngine = await manager.initialize('conversation-engine');
      } else {
        conversationEngine = getComponent('conversation-engine');
      }
      console.log('✅ Conversation Engine загружен из централизованного менеджера');
      return conversationEngine;
    }
  } catch (managerError) {
    console.log('⚠️ Централизованный менеджер недоступен, используем прямую загрузку');
  }
  
  // Fallback к прямой загрузке
  if (!conversationEngine) {
    conversationEngine = require('./conversation-engine.cjs');
    console.log('✅ Conversation Engine загружен через fallback');
  }
  
  return conversationEngine;
}

module.exports = {
  loadConversationEngine
};