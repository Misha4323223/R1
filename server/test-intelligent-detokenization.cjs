/**
 * ТЕСТ ИНТЕЛЛЕКТУАЛЬНОЙ ДЕТОКЕНИЗАЦИИ
 * Проверяем работу нового SemanticTokenAnalyzer и улучшенного BPE детокенизатора
 */

const { BPETokenizer } = require('./bpe-tokenizer.cjs');

async function testIntelligentDetokenization() {
  console.log('🧪 ТЕСТ: Интеллектуальная детокенизация с семантическим восстановлением');
  console.log('='.repeat(80));
  
  // Инициализируем BPE токенизатор
  const tokenizer = new BPETokenizer();
  await tokenizer.initialize();
  
  // Тестовые фразы
  const testPhrases = [
    'Как правильно рисовать красивые картины',
    'Биология изучает живых организмов',
    'Программирование помогает создавать приложения',
    'Физика объясняет законы природы',
    'Математика решает сложные задачи',
    'здорова'  // простая фраза для проверки
  ];
  
  for (let i = 0; i < testPhrases.length; i++) {
    const phrase = testPhrases[i];
    console.log(`\n🔤 ТЕСТ ${i + 1}: "${phrase}"`);
    console.log('-'.repeat(50));
    
    try {
      // Этап 1: Токенизация
      const tokens = tokenizer.tokenize(phrase);
      console.log(`📊 Токенизировано в ${tokens.length} токенов:`, tokens);
      
      // Этап 2: Интеллектуальная детокенизация
      console.log('🧠 Запускаем интеллектуальную детокенизацию...');
      const detokenizationResult = tokenizer.detokenize(tokens, {
        userInput: phrase,
        intent: 'analysis'
      });
      
      // Этап 3: Анализ результатов
      console.log('✅ РЕЗУЛЬТАТЫ ДЕТОКЕНИЗАЦИИ:');
      console.log(`📝 Восстановленный текст: "${detokenizationResult.text}"`);
      console.log(`🎯 Качество: ${(detokenizationResult.detokenizationMeta.qualityScore * 100).toFixed(1)}%`);
      console.log(`🔢 Статистика: ${detokenizationResult.detokenizationMeta.originalTokenCount} токенов → ${detokenizationResult.detokenizationMeta.reconstructedWordCount} слов`);
      console.log(`🏗️ Стратегия: ${detokenizationResult.detokenizationMeta.strategyUsed}`);
      console.log(`🧩 Семантических блоков: ${detokenizationResult.detokenizationMeta.semanticBlockCount}`);
      
      // Проверяем семантические блоки
      if (detokenizationResult.semanticContext.blocks.length > 0) {
        console.log('🔍 СЕМАНТИЧЕСКИЕ БЛОКИ:');
        detokenizationResult.semanticContext.blocks.forEach((block, idx) => {
          const words = block.words.map(w => w.text).join(' ');
          console.log(`  ${idx + 1}. [${block.semanticType}] "${words}" (${(block.finalConfidence * 100).toFixed(1)}%)`);
        });
      }
      
      // Проверяем флаги качества
      console.log('🚩 ФЛАГИ КАЧЕСТВА:');
      Object.entries(detokenizationResult.qualityFlags).forEach(([flag, value]) => {
        console.log(`  • ${flag}: ${value ? '✓' : '✗'}`);
      });
      
      // Сравнение с оригиналом
      const similarity = calculateSimilarity(phrase, detokenizationResult.text);
      console.log(`📊 Сходство с оригиналом: ${(similarity * 100).toFixed(1)}%`);
      
      if (similarity > 0.8) {
        console.log('🎉 ОТЛИЧНЫЙ РЕЗУЛЬТАТ!');
      } else if (similarity > 0.6) {
        console.log('👍 ХОРОШИЙ РЕЗУЛЬТАТ');
      } else {
        console.log('⚠️ ТРЕБУЕТСЯ УЛУЧШЕНИЕ');
      }
      
    } catch (error) {
      console.error(`❌ ОШИБКА в тесте "${phrase}":`, error.message);
    }
  }
  
  console.log('\n' + '='.repeat(80));
  console.log('🏁 ТЕСТИРОВАНИЕ ЗАВЕРШЕНО');
}

/**
 * Простая функция для вычисления сходства строк
 */
function calculateSimilarity(str1, str2) {
  const words1 = str1.toLowerCase().split(/\s+/);
  const words2 = str2.toLowerCase().split(/\s+/);
  
  let matches = 0;
  const totalWords = Math.max(words1.length, words2.length);
  
  words1.forEach(word1 => {
    if (words2.some(word2 => 
      word1 === word2 || 
      word1.includes(word2) || 
      word2.includes(word1)
    )) {
      matches++;
    }
  });
  
  return totalWords > 0 ? matches / totalWords : 0;
}

// Запускаем тест
if (require.main === module) {
  testIntelligentDetokenization().catch(error => {
    console.error('❌ Критическая ошибка теста:', error);
    process.exit(1);
  });
}

module.exports = { testIntelligentDetokenization };