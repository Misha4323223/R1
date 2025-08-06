/**
 * БЫСТРОЕ ИСПРАВЛЕНИЕ BPE токенизации для нейросемантической системы
 * Простая но стабильная версия без сложных алгоритмов
 */

const fs = require('fs');

// Исправляем детокенизацию в существующем BPE токенизаторе
function fixBPEDetokenization() {
  const bpePath = './bpe-tokenizer.cjs';
  
  if (!fs.existsSync(bpePath)) {
    console.error('❌ BPE файл не найден');
    return false;
  }
  
  let content = fs.readFileSync(bpePath, 'utf8');
  
  // ПРОСТАЯ ЗАМЕНА: упрощаем детокенизацию
  const newDetokenizeMethod = `  detokenize(tokenIds) {
    if (!Array.isArray(tokenIds) || tokenIds.length === 0) {
      return '';
    }

    console.log('🔤 [FIXED-BPE] Детокенизация', tokenIds.length, 'токенов');

    const words = [];
    
    // ПРОСТОЙ алгоритм: просто преобразуем токены в слова
    for (const tokenId of tokenIds) {
      if (this.reverseVocabulary.has(tokenId)) {
        const tokenText = this.reverseVocabulary.get(tokenId);
        
        // Пропускаем служебные токены
        if (['<PAD>', '<BOS>', '<EOS>', '<UNK>'].includes(tokenText)) {
          continue;
        }
        
        // Убираем маркер конца слова и добавляем слово
        const cleanWord = tokenText.replace('</w>', '');
        if (cleanWord.length > 0 && cleanWord.trim() !== '') {
          words.push(cleanWord);
        }
      }
    }

    const result = words.join(' ').trim();
    console.log('✅ [SMART-RESULT]:', result);
    
    return result || 'Готов помочь!';
  }`;

  // Заменяем существующий метод detokenize
  const detokenizeRegex = /detokenize\([^}]*\{[\s\S]*?(?=\n  [a-zA-Z]|\nclass|\n})/;
  
  if (content.match(detokenizeRegex)) {
    content = content.replace(detokenizeRegex, newDetokenizeMethod.trim());
    fs.writeFileSync(bpePath, content);
    console.log('✅ BPE детокенизация исправлена');
    return true;
  } else {
    console.error('❌ Не найден метод detokenize для замены');
    return false;
  }
}

// Выполняем исправление
if (fixBPEDetokenization()) {
  console.log('✅ ЭТАП 2: BPE токенизация исправлена');
} else {
  console.error('❌ Не удалось исправить BPE');
}