#!/usr/bin/env node

/**
 * ИСПРАВЛЕНИЕ: Устранение дублирования моделей
 * Удаляет все старые модели и создает единую архитектуру
 */

const fs = require('fs');
const path = require('path');

console.log('\n🔧 ========== ИСПРАВЛЕНИЕ ДУБЛИРОВАНИЯ МОДЕЛЕЙ ==========\n');

async function fixDuplicateModels() {
  try {
    console.log('🧹 Удаление всех старых моделей...');

    // Список всех возможных путей к моделям
    const modelPaths = [
      './neural-models/booomerangs-model',
      './neural-models/booomerangs-transformer', 
      './neural-models/booomerangs-model_metadata.json',
      './neural-models/bpe-model.json'
    ];

    let deletedCount = 0;
    for (const modelPath of modelPaths) {
      try {
        if (fs.existsSync(modelPath)) {
          if (fs.lstatSync(modelPath).isDirectory()) {
            fs.rmSync(modelPath, { recursive: true, force: true });
          } else {
            fs.unlinkSync(modelPath);
          }
          console.log(`   ✅ Удалено: ${modelPath}`);
          deletedCount++;
        } else {
          console.log(`   ℹ️ Не найдено: ${modelPath}`);
        }
      } catch (error) {
        console.log(`   ⚠️ Ошибка удаления ${modelPath}:`, error.message);
      }
    }

    console.log(`\n📊 Удалено ${deletedCount} старых файлов модели`);

    // Теперь создаем ЕДИНУЮ модель
    console.log('\n🏗️ Создание единой модели...');
    
    delete require.cache[require.resolve('./server/neural-network-core.cjs')];
    const { BooomerangsNeuralCore } = require('./server/neural-network-core.cjs');
    
    const neuralCore = new BooomerangsNeuralCore();
    
    console.log('⚙️ Инициализация единой архитектуры...');
    const initSuccess = await neuralCore.initialize();
    
    if (initSuccess) {
      console.log('✅ Единая модель успешно создана');
      console.log(`📚 Размер словаря: ${neuralCore.vocabSize}`);
      console.log(`🏗️ Путь к модели: ${neuralCore.modelPath}`);
      
      // Проверяем что создалась только одна модель
      const existingModels = [];
      if (fs.existsSync('./neural-models/booomerangs-model')) existingModels.push('booomerangs-model');
      if (fs.existsSync('./neural-models/booomerangs-transformer')) existingModels.push('booomerangs-transformer');
      
      console.log(`\n📋 Финальная проверка - существующие модели: ${existingModels.join(', ')}`);
      
      if (existingModels.length === 1 && existingModels[0] === 'booomerangs-model') {
        console.log('🎉 УСПЕХ: Создана только ОДНА модель - booomerangs-model');
        return true;
      } else {
        console.log('❌ ОШИБКА: Все еще есть дублирование моделей');
        return false;
      }
    } else {
      console.log('❌ Не удалось создать единую модель');
      return false;
    }

  } catch (error) {
    console.error('❌ Ошибка исправления дублирования:', error.message);
    return false;
  }
}

fixDuplicateModels().then(success => {
  console.log('\n🏁 Исправление завершено:', success ? 'УСПЕХ' : 'ОШИБКА');
  process.exit(success ? 0 : 1);
}).catch(error => {
  console.error('\n💥 КРИТИЧЕСКАЯ ОШИБКА:', error.message);
  process.exit(1);
});