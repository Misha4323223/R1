/**
 * ГЛОБАЛЬНАЯ ИНИЦИАЛИЗАЦИЯ NEURAL CORE
 * Единый экземпляр нейросети, инициализированный при старте сервера
 */

// Глобальные переменные для сохранения состояния между запросами
let globalNeuralCore = null;
let globalBPETokenizer = null;
let isInitialized = false;
let isTraining = false;
let isInitializing = false; // КРИТИЧЕСКОЕ ИСПРАВЛЕНИЕ: блокировка параллельных инициализаций
let initializationPromise = null; // Промис для ожидания завершения инициализации

/**
 * Инициализирует глобальные компоненты один раз при старте сервера
 * КРИТИЧЕСКОЕ ИСПРАВЛЕНИЕ: предотвращает параллельные инициализации
 */
async function initializeGlobalComponents() {
  // Если уже инициализированы, возвращаем существующие компоненты
  if (isInitialized) {
    console.log('✅ [GLOBAL] Компоненты уже инициализированы');
    return { neuralCore: globalNeuralCore, tokenizer: globalBPETokenizer };
  }

  // КРИТИЧЕСКОЕ ИСПРАВЛЕНИЕ: Если инициализация уже в процессе, ждем ее завершения
  if (isInitializing && initializationPromise) {
    console.log('⏳ [GLOBAL] Ожидаем завершения текущей инициализации...');
    return await initializationPromise;
  }

  // Блокируем новые инициализации
  isInitializing = true;
  console.log('🚀 [GLOBAL] Инициализация глобальных компонентов (заблокированная)...');

  // Создаем промис инициализации
  initializationPromise = (async () => {
    try {
      // Инициализируем BPE токенизатор
      console.log('📚 [GLOBAL] ЕДИНСТВЕННАЯ загрузка BPE токенизатора...');
      const bpeModule = require('./bpe-tokenizer.cjs');
      console.log('🔍 [GLOBAL-BPE] Тип импорта:', typeof bpeModule);
      console.log('🔍 [GLOBAL-BPE] Доступные поля:', Object.keys(bpeModule));
      
      let BPETokenizer;
      if (typeof bpeModule === 'function') {
        // Если модуль экспортирован как функция/класс
        BPETokenizer = bpeModule;
      } else if (bpeModule.BPETokenizer) {
        // Если модуль экспортирован как объект с полем BPETokenizer
        BPETokenizer = bpeModule.BPETokenizer;
      } else {
        throw new Error('BPETokenizer не найден в экспорте модуля');
      }
      
      console.log('🔍 [GLOBAL-BPE] Тип BPETokenizer:', typeof BPETokenizer);
      globalBPETokenizer = new BPETokenizer();
      await globalBPETokenizer.initialize();
      console.log('✅ [GLOBAL] BPE токенизатор готов');

      // Инициализируем Neural Core
      console.log('🧠 [GLOBAL] ЕДИНСТВЕННАЯ загрузка Neural Core...');
      const BooomerangsNeuralCore = require('./neural-network-core.cjs');
      globalNeuralCore = new BooomerangsNeuralCore();
      await globalNeuralCore.initialize();
      console.log('✅ [GLOBAL] Neural Core готов');

      // Обучаем семантическому пониманию
      await trainSemanticUnderstandingGlobal();

      isInitialized = true;
      isInitializing = false; // Разблокируем
      console.log('🎉 [GLOBAL] Все компоненты инициализированы ЕДИНОЖДЫ');

      return { neuralCore: globalNeuralCore, tokenizer: globalBPETokenizer };

    } catch (error) {
      isInitializing = false; // Разблокируем при ошибке
      initializationPromise = null; // Сбрасываем промис
      console.error('❌ [GLOBAL] Ошибка инициализации:', error.message);
      throw error;
    }
  })();

  return await initializationPromise;
}

/**
 * Обучает глобальную нейросеть семантическому пониманию
 */
async function trainSemanticUnderstandingGlobal() {
  // КРИТИЧЕСКОЕ ИСПРАВЛЕНИЕ: ОТКЛЮЧАЕМ семантические подмены
  // Семантические ассоциации используются ТОЛЬКО для обучения, НЕ для подмены результатов
  console.log('🚫 [SEMANTIC-DISABLE] Семантические подмены ОТКЛЮЧЕНЫ - только нейросетевая генерация');
  console.log('🧠 [NEURAL-ONLY] Система работает исключительно через нейросеть');
  return; // Пропускаем семантическое обучение для избежания подмен

  isTraining = true;
  console.log('🎓 [GLOBAL] Начинаем семантическое обучение...');

  try {
    const { SemanticNeuralTrainer } = require('./semantic-neural-trainer.cjs');
    const trainer = new SemanticNeuralTrainer(globalNeuralCore, globalBPETokenizer);
    await trainer.trainSemanticUnderstanding();

    console.log(`✅ [GLOBAL] Семантическое обучение завершено: ${globalNeuralCore.semanticMappings.size} ассоциаций`);
  } catch (error) {
    console.error('❌ [GLOBAL] Ошибка семантического обучения:', error.message);
  } finally {
    isTraining = false;
  }
}

/**
 * Возвращает глобальные компоненты (для использования в запросах)
 * КРИТИЧЕСКОЕ ИСПРАВЛЕНИЕ: использует блокировку параллельных инициализаций
 */
async function getGlobalComponents() {
  // Если уже инициализированы, возвращаем немедленно
  if (isInitialized && globalNeuralCore && globalBPETokenizer) {
    return { neuralCore: globalNeuralCore, tokenizer: globalBPETokenizer };
  }

  // Если инициализация в процессе, ждем ее завершения
  if (isInitializing && initializationPromise) {
    console.log('⏳ [GET-GLOBAL] Ожидаем завершения инициализации...');
    return await initializationPromise;
  }

  // Если не инициализированы и не в процессе, запускаем инициализацию
  return await initializeGlobalComponents();
}

/**
 * Возвращает глобальный токенизатор (для диагностики)
 */
function getGlobalTokenizer() {
  if (!globalBPETokenizer) {
    throw new Error('Глобальный токенизатор не инициализирован. Вызовите initializeGlobalComponents() сначала');
  }
  return globalBPETokenizer;
}

/**
 * Возвращает глобальный нейросетевой компонент (для диагностики)
 */
function getGlobalNeuralCore() {
  if (!globalNeuralCore) {
    throw new Error('Глобальный Neural Core не инициализирован. Вызовите initializeGlobalComponents() сначала');
  }
  return globalNeuralCore;
}

/**
 * Статистика глобальных компонентов
 */
function getGlobalStats() {
  return {
    initialized: isInitialized,
    neuralCoreReady: globalNeuralCore !== null,
    tokenizerReady: globalBPETokenizer !== null,
    trained: globalNeuralCore && globalNeuralCore.semanticMappings && globalNeuralCore.semanticMappings.size > 0,
    associations: globalNeuralCore && globalNeuralCore.semanticMappings ? globalNeuralCore.semanticMappings.size : 0
  };
}

module.exports = {
  initializeGlobalComponents,
  getGlobalComponents,
  getGlobalTokenizer,
  getGlobalNeuralCore,
  getGlobalStats
};