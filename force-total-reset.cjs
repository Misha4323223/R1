#!/usr/bin/env node

/**
 * РАДИКАЛЬНАЯ ОЧИСТКА ВСЕХ СИНГЛТОНОВ И КЭШЕЙ
 * Проблема: Система использует множественные синглтоны которые кэшируют старые модели
 * Решение: Принудительный сброс всех экземпляров и кэшей в системе
 */

const fs = require('fs');
const path = require('path');

async function forceTotalReset() {
  console.log('💣 РАДИКАЛЬНАЯ ОЧИСТКА ВСЕХ СИНГЛТОНОВ И КЭШЕЙ');
  
  try {
    // 1. Очищаем все файлы моделей
    console.log('\n🗑️ ШАГ 1: Удаление всех файлов моделей...');
    const modelFiles = [
      './neural-models/bpe-model.json',
      './neural-models/booomerangs-model/model.json', 
      './neural-models/booomerangs-model_metadata.json',
      './neural-models/booomerangs-model/weights.bin'
    ];
    
    for (const file of modelFiles) {
      if (fs.existsSync(file)) {
        fs.unlinkSync(file);
        console.log(`  ✅ Удален: ${file}`);
      }
    }
    
    // 2. Очищаем все папки моделей
    console.log('\n🗑️ ШАГ 2: Очистка папок...');
    const modelDirs = [
      './neural-models/booomerangs-model',
      './temp',
      './cache'
    ];
    
    for (const dir of modelDirs) {
      if (fs.existsSync(dir)) {
        fs.rmSync(dir, { recursive: true, force: true });
        console.log(`  ✅ Удалена папка: ${dir}`);
      }
    }
    
    // 3. Очищаем require.cache для всех модулей
    console.log('\n🔄 ШАГ 3: Очистка require.cache...');
    const modulePatterns = [
      'neural-network-core',
      'bpe-tokenizer', 
      'initialization-manager',
      'neural-integration',
      'cache-manager'
    ];
    
    for (const key of Object.keys(require.cache)) {
      for (const pattern of modulePatterns) {
        if (key.includes(pattern)) {
          delete require.cache[key];
          console.log(`  ✅ Очищен кэш: ${pattern}`);
          break;
        }
      }
    }
    
    // 4. Принудительное пересоздание BPE модели с новым корпусом
    console.log('\n🏗️ ШАГ 4: Пересоздание BPE модели...');
    
    // Создаем папку заново
    if (!fs.existsSync('./neural-models')) {
      fs.mkdirSync('./neural-models', { recursive: true });
    }
    
    // Загружаем НОВЫЙ BPE токенизатор
    delete require.cache[require.resolve('./server/bpe-tokenizer.cjs')];
    const { BPETokenizer } = require('./server/bpe-tokenizer.cjs');
    const tokenizer = new BPETokenizer();
    
    // Принудительная инициализация с новым корпусом
    await tokenizer.initialize();
    console.log(`  ✅ BPE модель пересоздана: ${tokenizer.vocabulary.size} токенов`);
    
    // 5. Проверяем качество новой модели
    console.log('\n🧪 ШАГ 5: Тестирование новой модели...');
    const testPhrases = [
      'привет как дела',
      'что такое машинное обучение',
      'расскажи про искусственный интеллект'
    ];
    
    for (const phrase of testPhrases) {
      const tokenized = tokenizer.tokenize(phrase);
      const detokenized = tokenizer.detokenize(tokenized);
      console.log(`  📝 "${phrase}" → "${detokenized}"`);
    }
    
    console.log('\n✅ РАДИКАЛЬНАЯ ОЧИСТКА ЗАВЕРШЕНА УСПЕШНО!');
    console.log('💡 Теперь все синглтоны будут пересозданы с новой моделью');
    return true;
    
  } catch (error) {
    console.error('\n❌ ОШИБКА РАДИКАЛЬНОЙ ОЧИСТКИ:', error);
    console.error(error.stack);
    return false;
  }
}

// Запускаем
if (require.main === module) {
  forceTotalReset()
    .then(success => {
      if (success) {
        console.log('\n🎉 ГОТОВО! Теперь перезапустите сервер');
        process.exit(0);
      } else {
        console.log('\n💥 НЕУДАЧА! Проверьте ошибки выше');
        process.exit(1);
      }
    });
}

module.exports = { forceTotalReset };