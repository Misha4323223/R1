/**
 * STREAMING ROUTES - ПОЛНАЯ 9-ЭТАПНАЯ НЕЙРОСЕМАНТИЧЕСКАЯ ЦЕПОЧКА
 * Использует conversation-engine.cjs для полной семантической обработки
 * Убран быстрый режим - только полная цепочка из 9 этапов
 */

import express from 'express';
const router = express.Router();

// POST / - главная семантическая цепочка
router.post('/', async (req, res) => {
  try {
    console.log('🔥 [API-STREAMING] Получен запрос к 9-этапной нейросемантической цепочке');
    console.log('📊 [API-STREAMING] Body:', req.body);

    const { message, sessionId } = req.body;

    if (!sessionId) {
      return res.status(400).json({ error: 'sessionId is required' });
    }

    if (!message) {
      return res.status(400).json({ error: 'message is required' });
    }

    console.log(`🧠 [API-STREAMING] Обрабатываем сообщение: "${message}" для сессии ${sessionId}`);

    // 🧠 ПОЛНАЯ 9-ЭТАПНАЯ СЕМАНТИЧЕСКАЯ ЦЕПОЧКА
    try {
      console.log('🧠 [9-STAGE-CHAIN] Запускаем полную 9-этапную семантическую цепочку...');
      console.log('🔍 [DEBUG] Входящий запрос - message:', message);
      console.log('🔍 [DEBUG] Входящий запрос - sessionId:', sessionId);

      // Используем conversation engine для полной обработки
      console.log('🔍 [DEBUG] Загружаем conversation-engine.cjs...');
      // КРИТИЧНО: Используем только глобальный кэш компонентов (БЕЗ инициализации)
    const globalCache = await import('./global-components-cache.cjs');
    const conversationEngine = await globalCache.default.getGlobalConversationEngine();

    console.log('🚫 [STREAMING] Инициализация заблокирована в streaming routes');
      console.log('🔍 [DEBUG] conversation-engine загружен успешно');

      console.log('🔍 [9-STAGE-CHAIN] Запускаем executeFullSemanticChain...');

      // ПОЛНАЯ 9-этапная обработка
      const processingResult = await conversationEngine.executeFullSemanticChain(message, {
        sessionId: sessionId,
        requireFullChain: true,
        streamingMode: true
      });

      console.log('✅ [9-STAGE-CHAIN] Семантическая цепочка завершена');
      console.log('📊 [9-STAGE-CHAIN] Тип результата:', typeof processingResult);

      // Извлекаем финальный ответ из результата полной цепочки
      let finalText = '';
      if (typeof processingResult === 'object' && processingResult !== null) {
        if (processingResult.reply) {
          finalText = processingResult.reply;
        } else if (processingResult.response) {
          finalText = processingResult.response;
        } else if (processingResult.text) {
          finalText = processingResult.text;
        } else {
          finalText = String(processingResult);
        }
      } else if (typeof processingResult === 'string') {
        finalText = processingResult;
      }

      // Проверяем что текст не пустой
      if (!finalText || finalText.trim().length === 0) {
        throw new Error('9-этапная цепочка не вернула текст');
      }

      console.log('📊 [9-STAGE-CHAIN] Финальный ответ:', finalText.substring ? finalText.substring(0, 100) + '...' : finalText);
      console.log('📊 [9-STAGE-CHAIN] Длина ответа:', finalText.length);
      console.log('📊 [9-STAGE-CHAIN] Использована ПОЛНАЯ семантическая цепочка (9 этапов)');

      // Отправляем SSE поток
      res.writeHead(200, {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
        'Access-Control-Allow-Origin': '*'
      });

      console.log('📡 [SSE] Отправляем ответ через Server-Sent Events');

      // Отправляем минимальные данные чтобы избежать разбиения JSON на чанки
      const responseData = {
        success: true,
        text: finalText,
        response: finalText,
        provider: 'BOOOMERANGS',
        category: 'semantic_response'
      };

      res.write(`data: ${JSON.stringify(responseData)}\n\n`);

      // Завершаем поток
      res.write(`data: [DONE]\n\n`);
      res.end();

    } catch (chainError) {
      console.error('❌ [API-STREAMING] Ошибка в 9-этапной цепочке:', chainError);
      console.error('🔍 [DEBUG] Тип ошибки chainError:', typeof chainError);
      console.error('🔍 [DEBUG] Сообщение ошибки:', chainError.message);
      console.error('🔍 [DEBUG] Stack trace:', chainError.stack);
      throw chainError;
    }

  } catch (error) {
    console.error('❌ [API-STREAMING] Ошибка в семантической цепочке:', error);
    console.error('🔍 [DEBUG] Тип ошибки в main catch:', typeof error);
    console.error('🔍 [DEBUG] Сообщение ошибки:', error.message);
    console.error('🔍 [DEBUG] Stack trace:', error.stack);
    console.error('🔍 [DEBUG] Время ошибки:', new Date().toISOString());

    // Если headers еще не отправлены, отправляем SSE error
    if (!res.headersSent) {
      res.writeHead(200, {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
        'Access-Control-Allow-Origin': '*'
      });

      const errorData = {
        success: false,
        text: `❌ Ошибка: ${error.message}`,
        response: `❌ Ошибка: ${error.message}`,
        provider: 'BOOOMERANGS',
        category: 'error',
        error: true
      };

      res.write(`data: ${JSON.stringify(errorData)}\n\n`);

      res.write(`data: [DONE]\n\n`);
    }

    res.end();
  }
});

// КРИТИЧЕСКОЕ ИСПРАВЛЕНИЕ: Экспортируем только роутер с 9-этапной цепочкой
export default router;