/**
 * Диагностика ошибки Cannot read properties of undefined (reading 'toLowerCase')
 */

const { BPETokenizer } = require('./bpe-tokenizer.cjs');
const { SemanticTokenAnalyzer } = require('./semantic-token-analyzer.cjs');

async function debugSemanticTokenizer() {
  console.log('🔍 ДИАГНОСТИКА: Поиск ошибки toLowerCase');
  console.log('=====================================');
  
  try {
    // Инициализация токенизатора
    console.log('📂 Инициализация BPE токенизатора...');
    const tokenizer = new BPETokenizer();
    await tokenizer.initialize();
    
    console.log('📊 Словарь токенизатора:');
    console.log(`- Размер словаря: ${tokenizer.vocabulary ? Object.keys(tokenizer.vocabulary).length : 'undefined'}`);
    console.log(`- Размер обратного словаря: ${tokenizer.reverseVocabulary ? tokenizer.reverseVocabulary.size : 'undefined'}`);
    
    // Создание семантического анализатора
    console.log('\n🧠 Создание семантического анализатора...');
    const analyzer = new SemanticTokenAnalyzer(tokenizer);
    
    // Простое тестирование
    const testText = "привет";
    console.log(`\n🔤 ТЕСТ: "${testText}"`);
    
    const tokens = tokenizer.tokenize(testText);
    console.log(`📊 Токены: [${tokens.join(', ')}]`);
    
    // Отладка каждого токена
    console.log('\n🔍 ОТЛАДКА ТОКЕНОВ:');
    for (let i = 0; i < tokens.length; i++) {
      const tokenId = tokens[i];
      console.log(`- Токен ${i}: ID=${tokenId}`);
      
      const tokenText = tokenizer.reverseVocabulary.get(tokenId);
      console.log(`  - Текст токена: "${tokenText}" (тип: ${typeof tokenText})`);
      
      if (tokenText) {
        const cleanToken = tokenText.replace('</w>', '');
        console.log(`  - Очищенный токен: "${cleanToken}" (тип: ${typeof cleanToken})`);
        
        if (cleanToken && typeof cleanToken === 'string') {
          console.log(`  - toLowerCase доступен: ${typeof cleanToken.toLowerCase === 'function'}`);
          if (typeof cleanToken.toLowerCase === 'function') {
            console.log(`  - toLowerCase результат: "${cleanToken.toLowerCase()}"`);
          }
        }
      }
    }
    
    // Попытка восстановления слов
    console.log('\n🧠 ТЕСТ ВОССТАНОВЛЕНИЯ СЛОВ:');
    try {
      const words = analyzer.reconstructWordsFromSubtokens(tokens);
      console.log(`✅ Восстановлено слов: ${words.length}`);
      words.forEach((word, i) => {
        console.log(`  - Слово ${i}: "${word.text}" (уверенность: ${word.confidence})`);
      });
    } catch (error) {
      console.log(`❌ ОШИБКА в восстановлении: ${error.message}`);
      console.log(`   Stack: ${error.stack}`);
    }
    
  } catch (error) {
    console.log(`❌ КРИТИЧЕСКАЯ ОШИБКА: ${error.message}`);
    console.log(`   Stack: ${error.stack}`);
  }
}

debugSemanticTokenizer();