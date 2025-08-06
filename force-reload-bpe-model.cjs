#!/usr/bin/env node

/**
 * ПРИНУДИТЕЛЬНАЯ ПЕРЕЗАГРУЗКА BPE МОДЕЛИ
 * Проблема: Система кэширует старую модель с плохим качеством
 * Решение: Принудительно пересоздаем и загружаем новую модель
 */

const fs = require('fs');
const { BooomerangsNeuralCore } = require('./server/neural-network-core.cjs');

async function forceReloadBPEModel() {
  console.log('🔥 ПРИНУДИТЕЛЬНАЯ ПЕРЕЗАГРУЗКА BPE МОДЕЛИ');
  
  try {
    // Удаляем все старые кэши
    const filesToDelete = [
      './neural-models/bpe-model.json',
      './neural-models/booomerangs-model/model.json',
      './neural-models/booomerangs-model_metadata.json'
    ];
    
    for (const file of filesToDelete) {
      if (fs.existsSync(file)) {
        fs.unlinkSync(file);
        console.log(`🗑️ Удален: ${file}`);
      }
    }
    
    // Создаем новую модель с чистого листа
    console.log('🏗️ Создание новой модели с расширенным корпусом...');
    const core = new BooomerangsNeuralCore();
    
    // Принудительная инициализация
    console.log('⚡ Принудительная инициализация...');
    await core.initialize();
    
    console.log('✅ Новая BPE модель создана и загружена');
    
    // Тестируем сразу
    console.log('\n🧪 ТЕСТИРОВАНИЕ НОВОЙ МОДЕЛИ:');
    const testPhrases = [
      'Привет как дела',
      'Расскажи про искусственный интеллект', 
      'Что такое машинное обучение'
    ];
    
    for (const phrase of testPhrases) {
      console.log(`\n📝 Тест: "${phrase}"`);
      const tokenized = core.bpeTokenizer.tokenize(phrase);
      const detokenized = core.bpeTokenizer.detokenize(tokenized);
      console.log(`🔤 Результат: "${detokenized}"`);
    }
    
    return true;
    
  } catch (error) {
    console.error('❌ Ошибка принудительной перезагрузки:', error);
    return false;
  }
}

// Запускаем
if (require.main === module) {
  forceReloadBPEModel()
    .then(success => {
      if (success) {
        console.log('\n🎉 ПРИНУДИТЕЛЬНАЯ ПЕРЕЗАГРУЗКА ЗАВЕРШЕНА!');
        console.log('💡 Теперь перезапустите сервер для применения изменений');
        process.exit(0);
      } else {
        console.log('\n💥 ПРИНУДИТЕЛЬНАЯ ПЕРЕЗАГРУЗКА НЕУДАЧНА!');
        process.exit(1);
      }
    });
}

module.exports = { forceReloadBPEModel };