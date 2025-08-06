/**
 * ДИАГНОСТИКА ЦИКЛОВ СЕМАНТИЧЕСКОЙ ИНИЦИАЛИЗАЦИИ
 * Проверяет сколько раз и где инициализируется semantic-memory
 */

console.log('🔍 АНАЛИЗ ЦИКЛОВ СЕМАНТИЧЕСКОЙ ИНИЦИАЛИЗАЦИИ');
console.log('=' * 60);

// Счетчики инициализации
let semanticMemoryLoadCount = 0;
let metaSemanticEngineLoadCount = 0;
let conversationEngineLoadCount = 0;

// Перехватчик require для semantic-memory
const originalRequire = require;
function trackingRequire(module) {
  if (module.includes('semantic-memory/index.cjs')) {
    semanticMemoryLoadCount++;
    console.log(`🔄 [${semanticMemoryLoadCount}] ЗАГРУЗКА semantic-memory/index.cjs`);
    console.log(`   Стек вызовов:`);
    const stack = new Error().stack.split('\n').slice(1, 4);
    stack.forEach((line, i) => console.log(`   ${i+1}: ${line.trim()}`));
  }
  
  if (module.includes('meta-semantic-engine.cjs')) {
    metaSemanticEngineLoadCount++;
    console.log(`🧠 [${metaSemanticEngineLoadCount}] ЗАГРУЗКА meta-semantic-engine.cjs`);
  }
  
  if (module.includes('conversation-engine.cjs')) {
    conversationEngineLoadCount++;
    console.log(`💬 [${conversationEngineLoadCount}] ЗАГРУЗКА conversation-engine.cjs`);
  }
  
  return originalRequire(module);
}

// Заменяем глобальный require
require = trackingRequire;

async function testSemanticCycles() {
  console.log('\n🎯 ТЕСТ 1: Загрузка conversation-engine (основной процесс)');
  try {
    const conversationEngine = require('./server/conversation-engine.cjs');
    console.log('✅ conversation-engine загружен');
  } catch (error) {
    console.log('❌ Ошибка загрузки conversation-engine:', error.message);
  }

  console.log('\n🎯 ТЕСТ 2: Прямая загрузка semantic-memory');
  try {
    const semanticMemory = require('./server/semantic-memory/index.cjs');
    console.log('✅ semantic-memory загружен');
  } catch (error) {
    console.log('❌ Ошибка загрузки semantic-memory:', error.message);
  }

  console.log('\n🎯 ТЕСТ 3: Повторная загрузка conversation-engine');
  try {
    const conversationEngine2 = require('./server/conversation-engine.cjs');
    console.log('✅ conversation-engine загружен повторно');
  } catch (error) {
    console.log('❌ Ошибка повторной загрузки:', error.message);
  }

  console.log('\n📊 ИТОГОВАЯ СТАТИСТИКА:');
  console.log(`   semantic-memory загружен: ${semanticMemoryLoadCount} раз(а)`);
  console.log(`   meta-semantic-engine загружен: ${metaSemanticEngineLoadCount} раз(а)`);
  console.log(`   conversation-engine загружен: ${conversationEngineLoadCount} раз(а)`);

  console.log('\n🔍 АНАЛИЗ ПРОБЛЕМ:');
  if (semanticMemoryLoadCount > 1) {
    console.log(`❌ ПРОБЛЕМА: semantic-memory загружается ${semanticMemoryLoadCount} раз!`);
    console.log('   Это создает множественные инициализации и циклы');
  } else {
    console.log('✅ semantic-memory загружается только один раз');
  }

  if (metaSemanticEngineLoadCount > 1) {
    console.log(`❌ ПРОБЛЕМА: meta-semantic-engine загружается ${metaSemanticEngineLoadCount} раз!`);
  } else {
    console.log('✅ meta-semantic-engine загружается правильно');
  }

  console.log('\n🎯 ТЕСТ 4: Проверка singleton паттерна');
  try {
    // Очищаем кэш и загружаем заново
    delete require.cache[require.resolve('./server/semantic-memory/index.cjs')];
    const semanticMemory1 = require('./server/semantic-memory/index.cjs');
    const semanticMemory2 = require('./server/semantic-memory/index.cjs');
    
    if (semanticMemory1 === semanticMemory2) {
      console.log('✅ Singleton работает: один экземпляр для разных require');
    } else {
      console.log('❌ Singleton НЕ работает: разные экземпляры');
    }
  } catch (error) {
    console.log('❌ Ошибка проверки singleton:', error.message);
  }
}

// Запускаем диагностику
testSemanticCycles().then(() => {
  console.log('\n🎉 ДИАГНОСТИКА ЗАВЕРШЕНА');
}).catch(error => {
  console.log('\n❌ КРИТИЧЕСКАЯ ОШИБКА ДИАГНОСТИКИ:', error.message);
});