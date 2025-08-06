/**
 * КОМПЛЕКСНЫЙ ТЕСТ СИСТЕМЫ ГЕНЕРАЦИИ ТЕКСТА
 * Проверяем все компоненты нейросетевой архитектуры
 */

const fs = require('fs');
const path = require('path');

// Цвета для логирования
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m'
};

function log(color, message, ...args) {
  console.log(`${color}${message}${colors.reset}`, ...args);
}

async function checkModuleIntegrity() {
  log(colors.cyan, '\n🔍 === ПРОВЕРКА ЦЕЛОСТНОСТИ МОДУЛЕЙ ===\n');
  
  const criticalModules = [
    'server/neural-network-core.cjs',
    'server/neural-integration.cjs', 
    'server/bpe-tokenizer.cjs',
    'server/advanced-sampling.cjs',
    'server/beam-search.cjs',
    'server/initialization-manager.cjs'
  ];
  
  const results = {};
  
  for (const module of criticalModules) {
    try {
      if (fs.existsSync(module)) {
        log(colors.green, `✅ ${module} - существует`);
        
        // Проверяем синтаксис
        try {
          require(`./${module}`);
          log(colors.green, `   ✅ синтаксис корректен`);
          results[module] = 'OK';
        } catch (syntaxError) {
          log(colors.red, `   ❌ синтаксическая ошибка: ${syntaxError.message}`);
          results[module] = 'SYNTAX_ERROR';
        }
      } else {
        log(colors.red, `❌ ${module} - НЕ СУЩЕСТВУЕТ`);
        results[module] = 'MISSING';
      }
    } catch (error) {
      log(colors.red, `❌ ${module} - ошибка проверки: ${error.message}`);
      results[module] = 'ERROR';
    }
  }
  
  return results;
}

async function checkModelFiles() {
  log(colors.cyan, '\n🧠 === ПРОВЕРКА ФАЙЛОВ МОДЕЛИ ===\n');
  
  const modelDir = 'neural-models';
  const modelFiles = [
    'bpe-model.json',
    'booomerangs-model',
    'booomerangs-model_metadata.json'
  ];
  
  const results = {};
  
  if (!fs.existsSync(modelDir)) {
    log(colors.red, `❌ Папка ${modelDir} не существует`);
    return { status: 'NO_MODEL_DIR' };
  }
  
  log(colors.green, `✅ Папка ${modelDir} существует`);
  
  for (const file of modelFiles) {
    const filePath = path.join(modelDir, file);
    try {
      if (fs.existsSync(filePath)) {
        const stats = fs.statSync(filePath);
        log(colors.green, `✅ ${file} - размер: ${(stats.size / 1024).toFixed(1)}KB`);
        results[file] = { status: 'OK', size: stats.size };
        
        // Специальная проверка для BPE модели
        if (file === 'bpe-model.json') {
          try {
            const bpeData = JSON.parse(fs.readFileSync(filePath, 'utf8'));
            const vocabSize = Object.keys(bpeData.vocabulary || {}).length;
            log(colors.blue, `   📚 BPE словарь: ${vocabSize} токенов`);
            results[file].vocabSize = vocabSize;
            
            if (vocabSize < 500) {
              log(colors.yellow, `   ⚠️ ПРЕДУПРЕЖДЕНИЕ: Словарь слишком мал (${vocabSize} < 500)`);
            }
          } catch (parseError) {
            log(colors.red, `   ❌ Ошибка чтения BPE модели: ${parseError.message}`);
            results[file].status = 'CORRUPT';
          }
        }
      } else {
        log(colors.red, `❌ ${file} - НЕ СУЩЕСТВУЕТ`);
        results[file] = { status: 'MISSING' };
      }
    } catch (error) {
      log(colors.red, `❌ ${file} - ошибка проверки: ${error.message}`);
      results[file] = { status: 'ERROR', error: error.message };
    }
  }
  
  return results;
}

async function testNeuralCore() {
  log(colors.cyan, '\n🚀 === ТЕСТИРОВАНИЕ NEURAL CORE ===\n');
  
  try {
    log(colors.blue, '📦 Загружаем BooomerangsNeuralCore...');
    const { BooomerangsNeuralCore } = require('./server/neural-network-core.cjs');
    
    log(colors.blue, '🏗️ Создаем экземпляр нейросети...');
    const neuralCore = new BooomerangsNeuralCore();
    
    log(colors.blue, '⚡ Инициализируем нейросеть...');
    const initResult = await neuralCore.initialize();
    
    if (initResult && neuralCore.isInitialized) {
      log(colors.green, '✅ Нейросеть успешно инициализирована!');
      log(colors.green, `   📊 Модель: ${neuralCore.model.countParams()} параметров`);
      log(colors.green, `   📚 Словарь: ${neuralCore.vocabulary.size} токенов`);
      log(colors.green, `   🔧 VocabSize: ${neuralCore.vocabSize}`);
      
      // Тестируем токенизацию
      log(colors.blue, '\n🔤 Тестируем токенизацию...');
      const testText = 'Привет мир';
      const tokens = neuralCore.tokenize(testText);
      log(colors.green, `   Текст: "${testText}"`);
      log(colors.green, `   Токены: [${tokens.join(', ')}]`);
      
      const detokenized = neuralCore.detokenize(tokens);
      log(colors.green, `   Детокенизация: "${detokenized}"`);
      
      // Тестируем генерацию
      log(colors.blue, '\n🎯 Тестируем генерацию текста...');
      try {
        const generated = await neuralCore.generateText('Привет', {
          maxTokens: 5,
          temperature: 0.7,
          topK: 30
        });
        
        log(colors.green, `✅ Генерация успешна: "${generated}"`);
        return {
          status: 'SUCCESS',
          modelParams: neuralCore.model.countParams(),
          vocabSize: neuralCore.vocabulary.size,
          generatedText: generated
        };
      } catch (genError) {
        log(colors.red, `❌ Ошибка генерации: ${genError.message}`);
        return {
          status: 'GENERATION_ERROR',
          error: genError.message,
          modelParams: neuralCore.model.countParams(),
          vocabSize: neuralCore.vocabulary.size
        };
      }
      
    } else {
      log(colors.red, '❌ Инициализация нейросети провалилась');
      return { status: 'INIT_FAILED' };
    }
    
  } catch (error) {
    log(colors.red, `❌ Критическая ошибка Neural Core: ${error.message}`);
    log(colors.red, `   Stack: ${error.stack}`);
    return { status: 'CRITICAL_ERROR', error: error.message };
  }
}

async function testNeuralIntegration() {
  log(colors.cyan, '\n🔗 === ТЕСТИРОВАНИЕ NEURAL INTEGRATION ===\n');
  
  try {
    log(colors.blue, '📦 Загружаем NeuralIntegrationLayer...');
    const { NeuralIntegrationLayer } = require('./server/neural-integration.cjs');
    
    log(colors.blue, '🏗️ Создаем экземпляр интеграции...');
    const integration = new NeuralIntegrationLayer();
    
    log(colors.blue, '⚡ Инициализируем интеграцию...');
    await integration.initialize();
    
    if (integration.isInitialized) {
      log(colors.green, '✅ Neural Integration успешно инициализирован!');
      log(colors.green, `   🎯 Режим работы: ${integration.operationMode}`);
      
      // Тестируем анализ намерений
      log(colors.blue, '\n🧠 Тестируем анализ намерений...');
      const intentResult = await integration.analyzeUserIntent('Привет, как дела?');
      log(colors.green, `   Намерение: ${intentResult.intent}`);
      log(colors.green, `   Уверенность: ${(intentResult.confidence * 100).toFixed(1)}%`);
      log(colors.green, `   Стратегия: ${intentResult.processingStrategy}`);
      
      // Тестируем генерацию ответа
      log(colors.blue, '\n💬 Тестируем генерацию ответа...');
      const response = await integration.generateHybridResponse('Привет');
      log(colors.green, `✅ Ответ сгенерирован: "${response}"`);
      
      return {
        status: 'SUCCESS',
        operationMode: integration.operationMode,
        intentAnalysis: intentResult,
        generatedResponse: response
      };
      
    } else {
      log(colors.red, '❌ Neural Integration не инициализирован');
      return { status: 'NOT_INITIALIZED' };
    }
    
  } catch (error) {
    log(colors.red, `❌ Ошибка Neural Integration: ${error.message}`);
    return { status: 'ERROR', error: error.message };
  }
}

async function testAdvancedComponents() {
  log(colors.cyan, '\n⚡ === ТЕСТИРОВАНИЕ ПРОДВИНУТЫХ КОМПОНЕНТОВ ===\n');
  
  const results = {};
  
  // Тестируем Advanced Sampling
  try {
    log(colors.blue, '🎯 Тестируем Advanced Sampling...');
    const { AdvancedSampling } = require('./server/advanced-sampling.cjs');
    const sampler = new AdvancedSampling();
    
    // Создаем тестовые логиты
    const testLogits = new Array(100).fill(0).map(() => Math.random() - 0.5);
    const sampledToken = sampler.sample(testLogits, { topK: 10, temperature: 0.8 });
    
    log(colors.green, `✅ Advanced Sampling работает, токен: ${sampledToken}`);
    results.advancedSampling = 'SUCCESS';
    
  } catch (error) {
    log(colors.red, `❌ Advanced Sampling ошибка: ${error.message}`);
    results.advancedSampling = 'ERROR';
  }
  
  // Тестируем Beam Search
  try {
    log(colors.blue, '🔍 Тестируем Beam Search...');
    const { BeamSearch } = require('./server/beam-search.cjs');
    const beamSearch = new BeamSearch(100);
    
    log(colors.green, `✅ Beam Search загружен`);
    results.beamSearch = 'SUCCESS';
    
  } catch (error) {
    log(colors.red, `❌ Beam Search ошибка: ${error.message}`);
    results.beamSearch = 'ERROR';
  }
  
  // Тестируем BPE Tokenizer
  try {
    log(colors.blue, '🔤 Тестируем BPE Tokenizer...');
    const { BPETokenizer } = require('./server/bpe-tokenizer.cjs');
    const tokenizer = new BPETokenizer();
    
    log(colors.green, `✅ BPE Tokenizer загружен`);
    results.bpeTokenizer = 'SUCCESS';
    
  } catch (error) {
    log(colors.red, `❌ BPE Tokenizer ошибка: ${error.message}`);
    results.bpeTokenizer = 'ERROR';
  }
  
  return results;
}

async function generateTestReport(results) {
  log(colors.cyan, '\n📊 === ИТОГОВЫЙ ОТЧЕТ ===\n');
  
  const overallStatus = {
    modules: Object.values(results.moduleIntegrity).every(status => status === 'OK'),
    models: Object.values(results.modelFiles).every(file => file.status === 'OK'),
    neuralCore: results.neuralCore.status === 'SUCCESS',
    integration: results.neuralIntegration.status === 'SUCCESS',
    components: Object.values(results.advancedComponents).every(status => status === 'SUCCESS')
  };
  
  const allSystemsWorking = Object.values(overallStatus).every(status => status === true);
  
  if (allSystemsWorking) {
    log(colors.green, '🎉 ВСЕ СИСТЕМЫ РАБОТАЮТ ИДЕАЛЬНО!');
    log(colors.green, '✅ Модель обучена и готова к генерации текста');
    log(colors.green, '✅ Все компоненты функционируют корректно');
    log(colors.green, '✅ Нейросетевая архитектура стабильна');
  } else {
    log(colors.yellow, '⚠️ ОБНАРУЖЕНЫ ПРОБЛЕМЫ:');
    
    if (!overallStatus.modules) {
      log(colors.red, '❌ Проблемы с модулями');
    }
    if (!overallStatus.models) {
      log(colors.red, '❌ Проблемы с файлами модели');
    }
    if (!overallStatus.neuralCore) {
      log(colors.red, '❌ Проблемы с Neural Core');
    }
    if (!overallStatus.integration) {
      log(colors.red, '❌ Проблемы с Neural Integration');
    }
    if (!overallStatus.components) {
      log(colors.red, '❌ Проблемы с продвинутыми компонентами');
    }
  }
  
  // Детальная информация
  log(colors.blue, '\n📋 Детальная информация:');
  if (results.neuralCore.status === 'SUCCESS') {
    log(colors.green, `   🧠 Модель: ${results.neuralCore.modelParams} параметров`);
    log(colors.green, `   📚 Словарь: ${results.neuralCore.vocabSize} токенов`);
    if (results.neuralCore.generatedText) {
      log(colors.green, `   💬 Пример генерации: "${results.neuralCore.generatedText}"`);
    }
  }
  
  if (results.neuralIntegration.status === 'SUCCESS') {
    log(colors.green, `   🔗 Режим интеграции: ${results.neuralIntegration.operationMode}`);
    if (results.neuralIntegration.generatedResponse) {
      log(colors.green, `   💭 Пример ответа: "${results.neuralIntegration.generatedResponse}"`);
    }
  }
  
  return {
    overallStatus: allSystemsWorking ? 'SUCCESS' : 'ISSUES_FOUND',
    details: overallStatus,
    results
  };
}

async function runCompleteTest() {
  log(colors.bright, '🚀 ЗАПУСК КОМПЛЕКСНОГО ТЕСТИРОВАНИЯ СИСТЕМЫ ГЕНЕРАЦИИ ТЕКСТА');
  log(colors.bright, '===========================================================\n');
  
  const results = {};
  
  try {
    // 1. Проверка модулей
    results.moduleIntegrity = await checkModuleIntegrity();
    
    // 2. Проверка файлов модели
    results.modelFiles = await checkModelFiles();
    
    // 3. Тестирование Neural Core
    results.neuralCore = await testNeuralCore();
    
    // 4. Тестирование Neural Integration
    results.neuralIntegration = await testNeuralIntegration();
    
    // 5. Тестирование продвинутых компонентов
    results.advancedComponents = await testAdvancedComponents();
    
    // 6. Генерация отчета
    const report = await generateTestReport(results);
    
    log(colors.bright, '\n===========================================================');
    log(colors.bright, '🏁 ТЕСТИРОВАНИЕ ЗАВЕРШЕНО');
    
    return report;
    
  } catch (error) {
    log(colors.red, `❌ КРИТИЧЕСКАЯ ОШИБКА ТЕСТИРОВАНИЯ: ${error.message}`);
    log(colors.red, `   Stack: ${error.stack}`);
    return {
      overallStatus: 'CRITICAL_ERROR',
      error: error.message,
      results
    };
  }
}

// Запускаем тестирование если файл вызван напрямую
if (require.main === module) {
  runCompleteTest().then(result => {
    console.log('\n📄 Результат тестирования сохранен в объект result');
    process.exit(result.overallStatus === 'SUCCESS' ? 0 : 1);
  }).catch(error => {
    console.error('Фатальная ошибка тестирования:', error);
    process.exit(1);
  });
}

module.exports = {
  runCompleteTest,
  checkModuleIntegrity,
  checkModelFiles,
  testNeuralCore,
  testNeuralIntegration,
  testAdvancedComponents
};