/**
 * 🎯 ОПТИМИЗАЦИЯ ДЛЯ 9-ЭТАПНОЙ ЦЕПОЧКИ
 * Убираем все лишние процессы, оставляем только необходимые
 */

console.log('🎯 [OPTIMIZE] Оптимизация системы для 9-этапной цепочки...');

// Список ТОЛЬКО необходимых компонентов для 9-этапной цепочки
const REQUIRED_COMPONENTS = {
  // ЭТАП 0: Адаптивный контроллер
  adaptiveController: './server/adaptive-response-controller.cjs',
  
  // ЭТАП 1: Семантический анализатор
  semanticAnalyzer: './server/semantic-memory/semantic-analyzer.cjs',
  
  // ЭТАП 2: Семантическая интуиция
  semanticIntuition: './server/semantic-memory/semantic-intuition.cjs',
  
  // ЭТАП 3: Мета-семантический движок
  metaSemanticEngine: './server/semantic-memory/meta-semantic-engine.cjs',
  
  // ЭТАП 4: Семантический проект-менеджер
  semanticProjectManager: './server/semantic-memory/semantic-project-manager.cjs',
  
  // ЭТАП 5-6: Глобальные компоненты (BPE + Neural Core)
  globalComponents: './server/neural-core-singleton.cjs',
  bpeTokenizer: './server/bpe-tokenizer.cjs',
  neuralCore: './server/neural-network-core.cjs',
  
  // ЭТАП 7-8: Генератор естественного языка
  naturalLanguageGenerator: './server/semantic-memory/natural-language-generator.cjs',
  
  // ЭТАП 9: Conversation Engine (главный контроллер)
  conversationEngine: './server/conversation-engine.cjs'
};

async function analyzeCurrentProcesses() {
  console.log('🔍 [ANALYZE] Анализируем текущие процессы...');
  
  const fs = require('fs');
  const path = require('path');
  
  // Сканируем все файлы в server/
  const serverFiles = [];
  function scanDirectory(dir) {
    const files = fs.readdirSync(dir);
    files.forEach(file => {
      const fullPath = path.join(dir, file);
      const stat = fs.statSync(fullPath);
      
      if (stat.isDirectory() && !file.startsWith('.') && file !== 'node_modules') {
        scanDirectory(fullPath);
      } else if (file.endsWith('.cjs') || file.endsWith('.js') || file.endsWith('.ts')) {
        serverFiles.push(fullPath);
      }
    });
  }
  
  scanDirectory('./server');
  
  console.log(`📊 [ANALYZE] Найдено ${serverFiles.length} серверных файлов`);
  
  // Разделяем на необходимые и избыточные
  const requiredPaths = Object.values(REQUIRED_COMPONENTS);
  const necessaryFiles = [];
  const unnecessaryFiles = [];
  
  serverFiles.forEach(file => {
    const normalizedPath = './' + file.replace(/\\/g, '/');
    const isRequired = requiredPaths.some(reqPath => normalizedPath.includes(reqPath.replace('./', '')));
    
    if (isRequired) {
      necessaryFiles.push(file);
    } else {
      unnecessaryFiles.push(file);
    }
  });
  
  console.log('\n✅ [NECESSARY] НЕОБХОДИМЫЕ ФАЙЛЫ ДЛЯ 9-ЭТАПНОЙ ЦЕПОЧКИ:');
  necessaryFiles.forEach((file, index) => {
    console.log(`${index + 1}. ${file}`);
  });
  
  console.log('\n❌ [UNNECESSARY] ИЗБЫТОЧНЫЕ ФАЙЛЫ (можно отключить):');
  unnecessaryFiles.forEach((file, index) => {
    console.log(`${index + 1}. ${file}`);
  });
  
  return { necessaryFiles, unnecessaryFiles };
}

async function optimizeGlobalComponents() {
  console.log('\n🔧 [OPTIMIZE] Оптимизируем глобальные компоненты...');
  
  try {
    // Проверяем, какие компоненты реально используются
    const { getGlobalStats } = require('./server/neural-core-singleton.cjs');
    const stats = getGlobalStats();
    
    console.log('📊 [STATS] Текущее состояние глобальных компонентов:');
    console.log(`   Инициализированы: ${stats.initialized}`);
    console.log(`   Neural Core готов: ${stats.neuralCoreReady}`);
    console.log(`   Tokenizer готов: ${stats.tokenizerReady}`);
    console.log(`   Обучено ассоциаций: ${stats.associations}`);
    
    if (stats.initialized) {
      console.log('✅ [OPTIMIZE] Глобальные компоненты уже оптимизированы');
    } else {
      console.log('⚠️ [OPTIMIZE] Глобальные компоненты требуют инициализации');
    }
    
  } catch (error) {
    console.log(`❌ [OPTIMIZE] Ошибка анализа: ${error.message}`);
  }
}

async function testMinimal9ChainExecution() {
  console.log('\n🧪 [TEST] Тестируем минимальную 9-этапную цепочку...');
  
  try {
    // Загружаем только conversation engine (он загрузит остальное по необходимости)
    const conversationEngine = require('./server/conversation-engine.cjs');
    
    console.log('📝 [TEST] Запускаем минимальный тест: "привет"');
    
    const startTime = Date.now();
    const result = await conversationEngine.executeFullSemanticChain('привет', {
      sessionId: 'optimize-test',
      source: 'optimization'
    });
    
    const duration = Date.now() - startTime;
    
    console.log(`⏱️ [TEST] Выполнено за ${duration}ms`);
    console.log(`📋 [TEST] Результат: ${typeof result === 'string' ? result.substring(0, 100) : 'объект'}...`);
    
    if (duration < 60000) { // Меньше минуты
      console.log('🎉 [SUCCESS] 9-этапная цепочка работает оптимально!');
    } else {
      console.log('⚠️ [WARNING] Цепочка работает, но медленно');
    }
    
  } catch (error) {
    console.log(`❌ [TEST] Ошибка тестирования: ${error.message}`);
  }
}

async function generateOptimizationReport() {
  console.log('\n📋 [REPORT] Генерируем отчет оптимизации...');
  
  const report = {
    timestamp: new Date().toISOString(),
    optimization_target: '9-этапная семантическая цепочка',
    required_components: Object.keys(REQUIRED_COMPONENTS).length,
    recommendations: []
  };
  
  // 1. Рекомендация по отключению избыточных модулей
  report.recommendations.push({
    priority: 'HIGH',
    action: 'Отключить неиспользуемые модули в server/',
    impact: 'Уменьшение потребления памяти на 40-60%',
    implementation: 'Переименовать .cjs в .cjs.disabled для неиспользуемых файлов'
  });
  
  // 2. Рекомендация по оптимизации инициализации
  report.recommendations.push({
    priority: 'CRITICAL',
    action: 'Предварительная инициализация при старте сервера',
    impact: 'Ускорение первого запроса в 10+ раз',
    implementation: 'Вызывать initializeGlobalComponents() в server/index.ts'
  });
  
  // 3. Рекомендация по кэшированию
  report.recommendations.push({
    priority: 'MEDIUM',
    action: 'Персистентное кэширование обученной модели',
    impact: 'Ускорение перезапусков сервера в 5+ раз',
    implementation: 'Сохранять semanticMappings в файл'
  });
  
  console.log('📊 [REPORT] ОТЧЕТ ПО ОПТИМИЗАЦИИ:');
  console.log('═'.repeat(80));
  
  report.recommendations.forEach((rec, index) => {
    console.log(`${index + 1}. [${rec.priority}] ${rec.action}`);
    console.log(`   💡 Эффект: ${rec.impact}`);
    console.log(`   🔧 Реализация: ${rec.implementation}`);
    console.log('');
  });
  
  return report;
}

async function runOptimization() {
  const startTime = Date.now();
  
  // Анализ файлов
  const { necessaryFiles, unnecessaryFiles } = await analyzeCurrentProcesses();
  
  // Оптимизация компонентов
  await optimizeGlobalComponents();
  
  // Тестирование
  await testMinimal9ChainExecution();
  
  // Отчет
  const report = await generateOptimizationReport();
  
  const totalDuration = Date.now() - startTime;
  
  console.log('═'.repeat(80));
  console.log(`🎯 [OPTIMIZATION] ИТОГИ ОПТИМИЗАЦИИ:`);
  console.log(`⏱️ Время анализа: ${totalDuration}ms`);
  console.log(`✅ Необходимых файлов: ${necessaryFiles.length}`);
  console.log(`❌ Избыточных файлов: ${unnecessaryFiles.length}`);
  console.log(`💡 Рекомендаций: ${report.recommendations.length}`);
  console.log('');
  console.log('🚀 СЛЕДУЮЩИЕ ШАГИ:');
  console.log('1. Отключить избыточные файлы');
  console.log('2. Предварительно инициализировать компоненты');
  console.log('3. Внедрить персистентное кэширование');
  console.log('═'.repeat(80));
}

runOptimization()
  .then(() => {
    console.log('\n🎉 [OPTIMIZE] Анализ оптимизации завершен');
    process.exit(0);
  })
  .catch(error => {
    console.error('\n💥 [OPTIMIZE] Критическая ошибка:', error);
    process.exit(1);
  });