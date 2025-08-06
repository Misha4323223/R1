#!/usr/bin/env node

/**
 * ГЛУБОКАЯ ДИАГНОСТИКА: Анализ функции chooseStrategy и семантической цепочки
 * Проверяет все компоненты и их состояние
 */

console.log('\n🔍 ========== ГЛУБОКАЯ ДИАГНОСТИКА СЕМАНТИЧЕСКОЙ ЦЕПОЧКИ ==========\n');

async function deepDiagnosis() {
  const results = {
    existingComponents: {},
    missingComponents: [],
    workingComponents: {},
    brokenComponents: {},
    semanticChain: {}
  };

  console.log('📋 ЭТАП 1: Анализ существующих компонентов...\n');

  // Проверяем существование файлов
  const fs = require('fs');
  const components = {
    'conversation-memory.js': '✅ СУЩЕСТВУЕТ - управление историей диалогов',
    'semantic-integration-layer.cjs': '✅ СУЩЕСТВУЕТ - интеграционный слой',
    'semantic-memory/index.cjs': '✅ СУЩЕСТВУЕТ - точка входа семантики',
    'natural-language-generator.cjs': '❌ НЕ НАЙДЕН',
    'retrival-chain.js': '❌ НЕ НАЙДЕН', 
    'semantic-memory/user-memory-manager.cjs': 'ПРОВЕРИМ',
    'smart-router.js': '✅ СУЩЕСТВУЕТ - маршрутизатор'
  };

  for (const [file, status] of Object.entries(components)) {
    const fullPath = `./server/${file}`;
    const exists = fs.existsSync(fullPath);
    console.log(`${exists ? '✅' : '❌'} ${file}: ${exists ? 'НАЙДЕН' : 'НЕ НАЙДЕН'}`);
    results.existingComponents[file] = exists;
  }

  console.log('\n📋 ЭТАП 2: Тестирование chooseStrategy...\n');

  // Тестируем SemanticIntegrationLayer.chooseStrategy
  try {
    delete require.cache[require.resolve('./server/semantic-integration-layer.cjs')];
    const semanticLayer = require('./server/semantic-integration-layer.cjs');
    console.log('✅ semantic-integration-layer.cjs загружен успешно');

    // Проверяем экспорт chooseStrategy
    if (semanticLayer.chooseStrategy) {
      console.log('✅ chooseStrategy функция найдена');
      
      // Пытаемся вызвать chooseStrategy
      const testInput = "здравствуй";
      const testContext = { sessionId: 'test', language: 'ru' };
      
      console.log('🧪 Тестируем chooseStrategy с входом:', testInput);
      const result = await semanticLayer.chooseStrategy(testInput, testContext);
      console.log('✅ chooseStrategy выполнена успешно!');
      console.log('📊 Результат chooseStrategy:', JSON.stringify(result, null, 2));
      results.workingComponents['chooseStrategy'] = true;
      
    } else {
      console.log('❌ chooseStrategy функция НЕ НАЙДЕНА в экспорте');
      results.brokenComponents['chooseStrategy'] = 'function not found';
    }
    
  } catch (error) {
    console.error('❌ Ошибка при тестировании chooseStrategy:', error.message);
    results.brokenComponents['chooseStrategy'] = error.message;
  }

  console.log('\n📋 ЭТАП 3: Анализ семантической памяти...\n');

  // Проверяем semantic-memory
  try {
    delete require.cache[require.resolve('./server/semantic-memory/index.cjs')];
    const semanticMemory = require('./server/semantic-memory/index.cjs');
    console.log('✅ semantic-memory/index.cjs загружен');
    
    // Проверяем экспорты
    const exports = Object.keys(semanticMemory);
    console.log('📦 Экспорты semantic-memory:', exports);
    results.semanticChain.semanticMemoryExports = exports;
    
  } catch (error) {
    console.error('❌ Ошибка semantic-memory:', error.message);
    results.brokenComponents['semantic-memory'] = error.message;
  }

  console.log('\n📋 ЭТАП 4: Проверка conversation-memory...\n');

  // Тестируем conversation-memory  
  try {
    delete require.cache[require.resolve('./server/conversation-memory.js')];
    const conversationMemory = require('./server/conversation-memory.js');
    console.log('✅ conversation-memory.js загружен');
    
    // Проверяем основные функции
    const functions = Object.keys(conversationMemory);
    console.log('🔧 Функции conversation-memory:', functions);
    results.semanticChain.conversationMemoryFunctions = functions;
    
    if (conversationMemory.getSessionContext) {
      console.log('✅ getSessionContext найдена');
      results.workingComponents['getSessionContext'] = true;
    }
    
  } catch (error) {
    console.error('❌ Ошибка conversation-memory:', error.message);
    results.brokenComponents['conversation-memory'] = error.message;
  }

  console.log('\n📋 ЭТАП 5: Поиск недостающих компонентов...\n');

  // Ищем какие компоненты нужно создать
  if (!fs.existsSync('./server/natural-language-generator.cjs')) {
    console.log('❌ natural-language-generator.cjs НЕ НАЙДЕН - нужно создать');
    results.missingComponents.push('natural-language-generator.cjs');
  }

  // Проверяем semantic-memory подкомпоненты
  const semanticSubComponents = [
    'semantic-analyzer.cjs',
    'conversation-engine.cjs', 
    'user-memory-manager.cjs'
  ];

  for (const component of semanticSubComponents) {
    const path = `./server/semantic-memory/${component}`;
    const exists = fs.existsSync(path);
    console.log(`${exists ? '✅' : '❌'} semantic-memory/${component}: ${exists ? 'НАЙДЕН' : 'НЕ НАЙДЕН'}`);
    if (!exists) {
      results.missingComponents.push(`semantic-memory/${component}`);
    }
  }

  console.log('\n🎯 ========== РЕЗУЛЬТАТЫ ДИАГНОСТИКИ ==========\n');

  console.log('✅ РАБОТАЮЩИЕ КОМПОНЕНТЫ:');
  Object.keys(results.workingComponents).forEach(comp => {
    console.log(`  - ${comp}`);
  });

  console.log('\n❌ ПРОБЛЕМНЫЕ КОМПОНЕНТЫ:');
  Object.entries(results.brokenComponents).forEach(([comp, error]) => {
    console.log(`  - ${comp}: ${error}`);
  });

  console.log('\n🚧 НЕДОСТАЮЩИЕ КОМПОНЕНТЫ:');
  results.missingComponents.forEach(comp => {
    console.log(`  - ${comp}`);
  });

  console.log('\n🔍 РЕКОМЕНДАЦИИ:');
  
  if (Object.keys(results.brokenComponents).length === 0) {
    console.log('✅ Все найденные компоненты работают - проблема может быть в маршрутизации');
  } else {
    console.log('❌ Найдены проблемные компоненты - требуется исправление');
  }

  if (results.missingComponents.length > 0) {
    console.log('🚧 Нужно создать недостающие компоненты');
  }

  return results;
}

deepDiagnosis().catch(error => {
  console.error('\n💥 КРИТИЧЕСКАЯ ОШИБКА ДИАГНОСТИКИ:', error);
  process.exit(1);
});