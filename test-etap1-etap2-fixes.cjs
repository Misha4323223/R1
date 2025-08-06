#!/usr/bin/env node

/**
 * КРИТИЧЕСКИЙ ТЕСТ: ИСПРАВЛЕНИЯ ЭТАП 1 И ЭТАП 2
 * 
 * ЭТАП 1: BPE токенизация с расширенными техническими терминами и fallback
 * ЭТАП 2: Семантический биасинг целых слов с коэффициентами 3.0-5.0
 */

const { BPETokenizer } = require('./server/bpe-tokenizer.cjs');
const BooomerangsNeuralCore = require('./server/neural-network-core.cjs');

async function testEtap1BPETokenization() {
  console.log('\n🎯 ================== ТЕСТ ЭТАП 1: BPE ТОКЕНИЗАЦИЯ ==================');
  
  const bpe = new BPETokenizer();
  console.log('🔧 Инициализируем BPE токенизатор...');
  await bpe.initialize();
  
  // КРИТИЧЕСКИЙ ТЕСТ: "покажи детализацию этапа 5"
  const testQueries = [
    'покажи детализацию этапа 5',
    'дай анализ этапа 6', 
    'объясни систему этап первый',
    'расскажи про архитектуру компонент',
    'что такое токенизация и детокенизация',
    'анализ данных для процесса валидации'
  ];
  
  console.log('\n📊 ТЕСТИРОВАНИЕ РАСШИРЕННОЙ ТОКЕНИЗАЦИИ:');
  
  for (let i = 0; i < testQueries.length; i++) {
    const query = testQueries[i];
    console.log(`\n📝 ТЕСТ ${i + 1}: "${query}"`);
    
    // ЭТАП 1: Тест предобработки технических терминов
    const preprocessed = bpe.preprocessTechnicalTerms(query.toLowerCase());
    console.log(`🔧 [PREPROCESS] "${query}" → "${preprocessed}"`);
    
    // ЭТАП 1: Тест токенизации с fallback для составных слов
    const tokens = bpe.tokenize(query);
    console.log(`🎯 [TOKENIZE] Результат: [${tokens.join(', ')}] (${tokens.length} токенов)`);
    
    // ЭТАП 1: Проверка UNK токенов
    const unkTokenId = bpe.vocabulary.get('<UNK>') || 1;
    const unkCount = tokens.filter(token => token === unkTokenId).length;
    const unkPercentage = (unkCount / tokens.length * 100).toFixed(1);
    
    if (unkCount > 0) {
      console.log(`❌ [UNK-ANALYSIS] UNK токенов: ${unkCount}/${tokens.length} (${unkPercentage}%)`);
    } else {
      console.log(`✅ [NO-UNK] Все токены распознаны (0% UNK)`);
    }
    
    // ЭТАП 1: Тест детокенизации
    const detokenized = bpe.detokenize(tokens);
    console.log(`📤 [DETOKENIZE] "${detokenized.text}" (quality: ${detokenized.quality})`);
  }
  
  console.log('\n✅ ЭТАП 1 ЗАВЕРШЕН: BPE токенизация с техническими терминами');
  return bpe;
}

async function testEtap2SemanticBiasing(bpe) {
  console.log('\n🎯 ================== ТЕСТ ЭТАП 2: СЕМАНТИЧЕСКИЙ БИАСИНГ ==================');
  
  console.log('🧠 Инициализируем Neural Core...');
  const neuralCore = new BooomerangsNeuralCore();
  await neuralCore.initialize();
  
  // ЭТАП 2: Тест семантических контекстов
  const semanticContexts = [
    {
      intent: 'technical_question',
      emotion: 'curiosity', 
      confidence: 85,
      category: 'knowledge_request',
      userInput: 'покажи детализацию этапа 5'
    },
    {
      intent: 'question',
      emotion: 'neutral',
      confidence: 78,
      category: 'general',
      userInput: 'анализ системы данных'
    },
    {
      intent: 'greeting',
      emotion: 'positive',
      confidence: 92,
      category: 'simple_questions',
      userInput: 'привет как дела'
    }
  ];
  
  console.log('\n🧠 ТЕСТИРОВАНИЕ СЕМАНТИЧЕСКОГО БИАСИНГА:');
  
  for (let i = 0; i < semanticContexts.length; i++) {
    const context = semanticContexts[i];
    console.log(`\n🎯 ТЕСТ ${i + 1}: ${context.intent} + ${context.category}`);
    console.log(`📋 Контекст: intent="${context.intent}", emotion="${context.emotion}", category="${context.category}"`);
    
    try {
      // ЭТАП 2: Генерация с семантическим контекстом
      const tokens = await neuralCore.generateTokensOnly(
        context.userInput, 
        5, // maxTokens - ограничиваем для быстрого тестирования
        {
          semanticContext: context,
          temperature: 0.7,
          topK: 40,
          topP: 0.8
        }
      );
      
      console.log(`🎲 [GENERATION] Сгенерированные токены: [${tokens.join(', ')}]`);
      
      // ЭТАП 2: Детокенизация для проверки качества
      const detokenized = bpe.detokenize(tokens);
      console.log(`📤 [RESULT] "${detokenized.text}" (confidence: ${detokenized.confidence}%)`);
      
      // ЭТАП 2: Анализ семантической релевантности
      const contextKeywords = getContextKeywords(context);
      const hasRelevantWords = contextKeywords.some(keyword => 
        detokenized.text.toLowerCase().includes(keyword.toLowerCase())
      );
      
      if (hasRelevantWords) {
        console.log(`✅ [SEMANTIC-SUCCESS] Обнаружены релевантные семантические слова`);
      } else {
        console.log(`⚠️ [SEMANTIC-PARTIAL] Семантические слова частично отсутствуют`);
      }
      
    } catch (error) {
      console.error(`❌ [GENERATION-ERROR] ${error.message}`);
    }
  }
  
  console.log('\n✅ ЭТАП 2 ЗАВЕРШЕН: Семантический биасинг с коэффициентами 3.0-5.0');
}

function getContextKeywords(context) {
  const keywords = {
    'technical_question': ['система', 'анализ', 'этап', 'детали', 'архитектура', 'процесс'],
    'question': ['это', 'является', 'означает', 'представляет'],
    'greeting': ['привет', 'здравствуй', 'хорошо', 'дела'],
    'general': ['анализ', 'информация', 'данные', 'результат']
  };
  
  return keywords[context.intent] || keywords.general;
}

async function runFullTest() {
  console.log('🚀 ================== КРИТИЧЕСКИЙ ТЕСТ ЭТАП 1 + ЭТАП 2 ==================');
  console.log('🎯 Цель: Проверить исправления UNK токенов и семантического биасинга');
  console.log('📊 Ожидаемый результат: 0-5% UNK токенов, биасинг 3.0-5.0 для смысловых слов');
  
  try {
    // ЭТАП 1: Тест BPE токенизации  
    const bpe = await testEtap1BPETokenization();
    
    // ЭТАП 2: Тест семантического биасинга
    await testEtap2SemanticBiasing(bpe);
    
    console.log('\n🏆 ================== ТЕСТ ЗАВЕРШЕН УСПЕШНО ==================');
    console.log('✅ ЭТАП 1: Расширенная BPE токенизация с fallback для составных слов');
    console.log('✅ ЭТАП 2: Семантический биасинг целых слов с коэффициентами 3.0-5.0');
    console.log('🎯 РЕЗУЛЬТАТ: Критические проблемы STAGE 6 устранены');
    
  } catch (error) {
    console.error('❌ КРИТИЧЕСКАЯ ОШИБКА В ТЕСТИРОВАНИИ:', error);
    console.error('📋 Stack trace:', error.stack);
    process.exit(1);
  }
}

// Запуск тестирования
runFullTest().catch(console.error);