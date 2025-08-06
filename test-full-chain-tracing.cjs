/**
 * 🔍 ПОЛНОЕ ОТСЛЕЖИВАНИЕ 9-ЭТАПНОЙ НЕЙРОСЕМАНТИЧЕСКОЙ ЦЕПОЧКИ
 * Тестирует весь путь: HTTP запрос → streaming-routes → conversation-engine → все 9 этапов → ответ
 */

const axios = require('axios');
const EventSource = require('eventsource');

console.log('🚀 [FULL-TRACE] Запуск полного отслеживания 9-этапной цепочки...');

class FullChainTracer {
  constructor() {
    this.serverUrl = 'http://localhost:5000';
    this.traceSteps = [];
    this.startTime = Date.now();
  }

  addTrace(stage, description, data = null) {
    const timestamp = Date.now() - this.startTime;
    this.traceSteps.push({
      stage,
      timestamp,
      description,
      data
    });
    console.log(`📍 [${timestamp}ms] Stage ${stage}: ${description}`);
    if (data) {
      console.log(`   📊 Data:`, typeof data === 'object' ? JSON.stringify(data).substring(0, 100) + '...' : data);
    }
  }

  async checkServerHealth() {
    try {
      this.addTrace(0, 'Проверка состояния сервера');
      const response = await axios.get(`${this.serverUrl}/`, { timeout: 5000 });
      this.addTrace(0, 'Сервер отвечает', { status: response.status });
      return true;
    } catch (error) {
      this.addTrace(0, 'Сервер недоступен', { error: error.message });
      return false;
    }
  }

  async testStreamingEndpoint() {
    try {
      this.addTrace(1, 'Тестирование /api/streaming эндпоинта');
      
      const testMessage = "Привет! Как дела?";
      const requestData = {
        message: testMessage,
        sessionId: 'tracer-session-' + Date.now(),
        context: {
          source: 'full-chain-tracer',
          traceId: 'trace-' + Date.now()
        }
      };

      this.addTrace(1, 'Отправка POST запроса к /api/streaming', requestData);

      const response = await axios.post(`${this.serverUrl}/api/streaming`, requestData, {
        timeout: 60000,
        headers: {
          'Content-Type': 'application/json'
        }
      });

      this.addTrace(1, 'Получен ответ от /api/streaming', {
        status: response.status,
        hasData: !!response.data,
        success: response.data?.success
      });

      if (response.data?.success) {
        this.addTrace(1, 'Streaming эндпоинт работает корректно');
        return response.data;
      } else {
        this.addTrace(1, 'Streaming эндпоинт вернул ошибку', response.data);
        return null;
      }

    } catch (error) {
      this.addTrace(1, 'Ошибка при тестировании /api/streaming', {
        error: error.message,
        response: error.response?.data
      });
      return null;
    }
  }

  async testDirectConversationEngine() {
    try {
      this.addTrace(2, 'Прямое тестирование ConversationEngine');
      
      // Прямое подключение к conversation-engine
      const conversationEngine = require('./server/conversation-engine.cjs');
      
      this.addTrace(2, 'ConversationEngine загружен', {
        hasExecuteMethod: !!conversationEngine.executeFullSemanticChain,
        methods: Object.keys(conversationEngine).slice(0, 5)
      });

      if (!conversationEngine.executeFullSemanticChain) {
        this.addTrace(2, 'КРИТИЧЕСКАЯ ОШИБКА: executeFullSemanticChain недоступен');
        return null;
      }

      this.addTrace(2, 'Запуск executeFullSemanticChain');
      
      const testMessage = "Привет! Как дела?";
      const result = await conversationEngine.executeFullSemanticChain(testMessage, {
        sessionId: 'tracer-session-001',
        context: {
          source: 'direct-tracer',
          traceId: 'direct-trace-' + Date.now()
        }
      });

      this.addTrace(2, 'Результат executeFullSemanticChain получен', {
        hasResult: !!result,
        resultType: typeof result,
        resultLength: result?.length || 0
      });

      return result;

    } catch (error) {
      this.addTrace(2, 'Ошибка при прямом тестировании ConversationEngine', {
        error: error.message,
        stack: error.stack?.substring(0, 200) + '...'
      });
      return null;
    }
  }

  async testGlobalComponents() {
    try {
      this.addTrace(3, 'Проверка глобальных компонентов');
      
      const globalCache = require('./server/global-components-cache.cjs');
      
      this.addTrace(3, 'Проверка готовности глобальной системы');
      const isReady = globalCache.isGlobalSystemReady();
      
      this.addTrace(3, 'Статус глобальной системы', { isReady });

      if (!isReady) {
        this.addTrace(3, 'Инициализация глобальных компонентов');
        await globalCache.getGlobalBPE();
        await globalCache.getGlobalNeuralCore();
      }

      const cacheStats = globalCache.getCacheStats();
      this.addTrace(3, 'Статистика кэша', cacheStats);

      return isReady;

    } catch (error) {
      this.addTrace(3, 'Ошибка при проверке глобальных компонентов', {
        error: error.message
      });
      return false;
    }
  }

  async traceNeuralCoreGeneration() {
    try {
      this.addTrace(4, 'Отслеживание Neural Core генерации');
      
      const globalCache = require('./server/global-components-cache.cjs');
      const neuralCore = await globalCache.getGlobalNeuralCore();
      
      if (!neuralCore) {
        this.addTrace(4, 'Neural Core недоступен');
        return null;
      }

      this.addTrace(4, 'Neural Core получен', {
        isInitialized: neuralCore.isInitialized,
        hasGenerateMethod: !!neuralCore.generateTokensOnly
      });

      // Тест генерации токенов
      this.addTrace(4, 'Тестирование generateTokensOnly');
      
      const testInput = "привет как дела";
      const tokens = await neuralCore.generateTokensOnly(testInput, {
        maxTokens: 10,
        temperature: 0.7
      });

      this.addTrace(4, 'Результат generateTokensOnly', {
        tokensGenerated: tokens?.length || 0,
        tokensPreview: tokens?.slice(0, 5)
      });

      return tokens;

    } catch (error) {
      this.addTrace(4, 'Ошибка при отслеживании Neural Core', {
        error: error.message
      });
      return null;
    }
  }

  printFullTrace() {
    console.log('\n🔍 [FULL-TRACE] ПОЛНЫЙ ОТЧЕТ О ПРОХОЖДЕНИИ ЦЕПОЧКИ:');
    console.log('=' .repeat(80));
    
    this.traceSteps.forEach((step, index) => {
      console.log(`\n${index + 1}. [${step.timestamp}ms] Stage ${step.stage}: ${step.description}`);
      if (step.data) {
        console.log(`   📊 Данные:`, step.data);
      }
    });
    
    console.log('\n' + '='.repeat(80));
    console.log(`🎯 [TRACE-SUMMARY] Общее время выполнения: ${Date.now() - this.startTime}ms`);
    console.log(`📋 [TRACE-SUMMARY] Всего этапов отслежено: ${this.traceSteps.length}`);
    
    // Анализ успешности каждого этапа
    const successStages = this.traceSteps.filter(step => 
      !step.description.includes('ошибка') && 
      !step.description.includes('КРИТИЧЕСКАЯ') &&
      !step.description.includes('недоступен')
    ).length;
    
    console.log(`✅ [TRACE-SUMMARY] Успешных этапов: ${successStages}/${this.traceSteps.length}`);
  }
}

// Запуск полного отслеживания
async function runFullTracing() {
  const tracer = new FullChainTracer();
  
  try {
    console.log('🎯 [MAIN] Начинаем полное отслеживание 9-этапной цепочки...\n');

    // Этап 0: Проверка сервера
    const serverOk = await tracer.checkServerHealth();
    if (!serverOk) {
      console.log('❌ [MAIN] Сервер недоступен, тестируем только прямые компоненты\n');
    }

    // Этап 1: Тестирование HTTP эндпоинта (если сервер доступен)
    let streamingResult = null;
    if (serverOk) {
      streamingResult = await tracer.testStreamingEndpoint();
    }

    // Этап 2: Прямое тестирование ConversationEngine
    const directResult = await tracer.testDirectConversationEngine();

    // Этап 3: Проверка глобальных компонентов
    const globalOk = await tracer.testGlobalComponents();

    // Этап 4: Отслеживание Neural Core
    const neuralTokens = await tracer.traceNeuralCoreGeneration();

    // Печать полного отчета
    tracer.printFullTrace();

    // Финальный анализ
    console.log('\n🎉 [MAIN] ФИНАЛЬНЫЙ АНАЛИЗ:');
    console.log(`🌐 HTTP эндпоинт: ${streamingResult ? '✅ Работает' : '❌ Проблемы'}`);
    console.log(`🧠 ConversationEngine: ${directResult ? '✅ Работает' : '❌ Проблемы'}`);
    console.log(`🏗️ Глобальные компоненты: ${globalOk ? '✅ Работают' : '❌ Проблемы'}`);
    console.log(`🤖 Neural Core генерация: ${neuralTokens && neuralTokens.length > 0 ? '✅ Работает' : '❌ Проблемы'}`);

    if (directResult || streamingResult) {
      console.log('\n✅ [MAIN] 9-этапная цепочка ФУНКЦИОНАЛЬНА (частично или полностью)');
      return true;
    } else {
      console.log('\n❌ [MAIN] 9-этапная цепочка НЕ ФУНКЦИОНАЛЬНА');
      return false;
    }

  } catch (error) {
    tracer.addTrace(-1, 'КРИТИЧЕСКАЯ ОШИБКА трассировки', {
      error: error.message,
      stack: error.stack
    });
    tracer.printFullTrace();
    return false;
  }
}

// Запуск
runFullTracing()
  .then(success => {
    if (success) {
      console.log('\n🎉 [РЕЗУЛЬТАТ] Трассировка завершена УСПЕШНО!');
      process.exit(0);
    } else {
      console.log('\n❌ [РЕЗУЛЬТАТ] Трассировка выявила КРИТИЧЕСКИЕ ПРОБЛЕМЫ!');
      process.exit(1);
    }
  })
  .catch(error => {
    console.error('\n💥 [КРИТИЧЕСКАЯ ОШИБКА]:', error);
    process.exit(1);
  });