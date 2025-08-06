const { analyzeMessage } = require('./smart-router'); // Импортируем в начале файла
// Импорты будут добавлены динамически при необходимости
const { getConversation } = require('./conversation-memory');

const demoDelay = 1500;

/**
 * Прямая семантическая цепочка обработки без фолбэков
 * Пользователь → SemanticAnalyzer → ConversationEngine → SemanticIntegrationLayer → NaturalLanguageGenerator
 */
async function processSemanticChain(message, sessionId, res) {
  try {
    console.log('🔍 [SEMANTIC] ЭТАП 1: Запуск SemanticAnalyzer...');
    
    // ЭТАП 1: SemanticAnalyzer.analyzeIntent()
    const { getComponent } = require('./initialization-manager.cjs');
    const semanticAnalyzer = getComponent('semantic-analyzer');
    
    if (!semanticAnalyzer) {
      throw new Error('SemanticAnalyzer не инициализирован');
    }
    
    const intentAnalysis = await semanticAnalyzer.analyzeIntent(message);
    console.log('✅ [SEMANTIC] ЭТАП 1 ЗАВЕРШЕН: Intent =', intentAnalysis.intent);
    
    // ЭТАП 2: ConversationEngine.processRequest()
    console.log('🧠 [SEMANTIC] ЭТАП 2: Запуск ConversationEngine...');
    const conversationEngine = getComponent('conversation-engine');
    
    if (!conversationEngine) {
      throw new Error('ConversationEngine не инициализирован');
    }
    
    const processingResult = await conversationEngine.processRequest(message, {
      intent: intentAnalysis.intent,
      confidence: intentAnalysis.confidence,
      sessionId: sessionId
    });
    console.log('✅ [SEMANTIC] ЭТАП 2 ЗАВЕРШЕН: Processing result готов');
    
    // ЭТАП 3: SemanticIntegrationLayer.chooseStrategy()
    console.log('🧬 [SEMANTIC] ЭТАП 3: Запуск SemanticIntegrationLayer...');
    const semanticIntegration = getComponent('semantic-integration-layer');
    
    if (!semanticIntegration) {
      throw new Error('SemanticIntegrationLayer не инициализирован');
    }
    
    const strategy = await semanticIntegration.chooseStrategy(processingResult, {
      intent: intentAnalysis.intent,
      userMessage: message
    });
    console.log('✅ [SEMANTIC] ЭТАП 3 ЗАВЕРШЕН: Strategy =', strategy.type);
    
    // ЭТАП 4: NaturalLanguageGenerator.generateResponse()
    console.log('🤖 [SEMANTIC] ЭТАП 4: Запуск NaturalLanguageGenerator...');
    const nlGenerator = getComponent('natural-language-generator');
    
    if (!nlGenerator) {
      throw new Error('NaturalLanguageGenerator не инициализирован');
    }
    
    const generatedResponse = await nlGenerator.generateResponse(strategy, {
      originalMessage: message,
      intent: intentAnalysis.intent,
      processingContext: processingResult
    });
    console.log('✅ [SEMANTIC] ЭТАП 4 ЗАВЕРШЕН: Response сгенерирован');
    
    // ЭТАП 5: SemanticPostProcessor.rewrite() (опционально)
    console.log('✍️ [SEMANTIC] ЭТАП 5: Финальная обработка...');
    let finalResponse = generatedResponse.text || generatedResponse.response || generatedResponse;
    
    // Постобработка для улучшения качества
    if (typeof finalResponse === 'string' && finalResponse.length > 0) {
      // Убираем технические артефакты
      finalResponse = finalResponse.replace(/\[SYSTEM\].*?\[\/SYSTEM\]/g, '');
      finalResponse = finalResponse.replace(/\{.*?\}/g, '');
      finalResponse = finalResponse.trim();
    }
    
    console.log('🎉 [SEMANTIC] ВСЯ ЦЕПОЧКА ЗАВЕРШЕНА УСПЕШНО!');
    
    // Отправляем результат через streaming
    res.write(`event: message\n`);
    res.write(`data: ${JSON.stringify({
      role: 'assistant',
      content: finalResponse,
      provider: 'BOOOMERANGS-Semantic-Chain',
      semantic: {
        intent: intentAnalysis.intent,
        confidence: intentAnalysis.confidence,
        strategy: strategy.type,
        processed: true
      }
    })}\n\n`);
    
    res.write(`event: done\n`);
    res.write(`data: {}\n\n`);
    res.end();
    
  } catch (error) {
    console.error('❌ [SEMANTIC] ОШИБКА В СЕМАНТИЧЕСКОЙ ЦЕПОЧКЕ:', error);
    
    res.write(`event: message\n`);
    res.write(`data: ${JSON.stringify({
      role: 'assistant',
      content: `❌ Ошибка семантической обработки: ${error.message}. Проверьте инициализацию модулей.`
    })}\n\n`);
    
    res.write(`event: done\n`);
    res.write(`data: {}\n\n`);
    res.end();
  }
}

module.exports = async function apiChatStream(req, res) {
  try {
    // Получаем sessionId из тела запроса (или заголовков, если нужно)
    const { sessionId } = req.body || {};
    if (!sessionId) {
      res.status(400).json({ error: 'sessionId is required' });
      return;
    }

    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
      'Access-Control-Allow-Origin': '*', // CORS-заголовок для запросов из браузера
      'X-Accel-Buffering': 'no'
    });

    res.flushHeaders();

    // Обрабатываем анализ сообщения
    const message = req.body.message || req.body.text || '';
    console.log('🔍 [STREAMING] ДЕТАЛЬНОЕ ЛОГИРОВАНИЕ НАЧАТО');
    console.log('🔍 [STREAMING] Исходное сообщение:', JSON.stringify(message));
    console.log('🔍 [STREAMING] Тип сообщения:', typeof message);
    console.log('🔍 [STREAMING] Длина сообщения:', message.length);
    console.log('🔍 [STREAMING] SessionId:', sessionId);

    // КРИТИЧЕСКОЕ ИСПРАВЛЕНИЕ: Прямое обращение к семантической цепочке
    console.log('🧠 [STREAMING] СЕМАНТИЧЕСКАЯ ЦЕПОЧКА: Активируем полную семантическую обработку');
    
    // Проверяем принудительный семантический режим
    const forceSemanticMode = req.body.forceSemantic || false;
    console.log('🎯 [STREAMING] Принудительный семантический режим:', forceSemanticMode);

    // ИСПРАВЛЕНО: Прямой путь к семантической обработке
    if (forceSemanticMode || true) { // ВСЕГДА используем семантику
      console.log('🧠 [STREAMING] АКТИВИРОВАНА СЕМАНТИЧЕСКАЯ ЦЕПОЧКА');
      await processSemanticChain(message, sessionId, res);
      return;
    }

    // Этот код больше не выполняется - семантическая цепочка всегда активна
    console.log('⚠️ [STREAMING] Пропуск: Старый код не выполняется в семантическом режиме');
    
  } catch (error) {
    console.error('❌ [STREAMING] Общая ошибка маршрутизации:', error);
    res.status(500).json({ error: 'Ошибка внутреннего сервера' });
  }
};