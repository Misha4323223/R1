#!/usr/bin/env node

/**
 * ПОЛНАЯ ОЧИСТКА ВСЕХ КЭШЕЙ СИСТЕМЫ
 * Проблема: Система может загружать старые кэшированные модели 
 * Решение: Принудительно очищаем все возможные кэши
 */

const fs = require('fs');
const path = require('path');

function clearAllCaches() {
  console.log('🧹 ПОЛНАЯ ОЧИСТКА ВСЕХ КЭШЕЙ СИСТЕМЫ');
  
  // Список всех возможных кэшей
  const cachesToClear = [
    // BPE модели
    './neural-models/bpe-model.json',
    
    // Neural модели  
    './neural-models/booomerangs-model/model.json',
    './neural-models/booomerangs-model_metadata.json',
    './neural-models/booomerangs-model/weights.bin',
    
    // Другие возможные кэши
    './neural-models/cached-bpe.json',
    './neural-models/vocabulary.json',
    './server/cached-vocabulary.json',
    
    // Temp файлы
    './temp/bpe-cache.json',
    './temp/model-cache.json'
  ];
  
  let clearedCount = 0;
  
  for (const cachePath of cachesToClear) {
    if (fs.existsSync(cachePath)) {
      try {
        if (fs.statSync(cachePath).isDirectory()) {
          fs.rmSync(cachePath, { recursive: true, force: true });
        } else {
          fs.unlinkSync(cachePath);
        }
        console.log(`🗑️ Удален: ${cachePath}`);
        clearedCount++;
      } catch (error) {
        console.warn(`⚠️ Не удалось удалить ${cachePath}: ${error.message}`);
      }
    }
  }
  
  // Очищаем папки с кэшами
  const cacheDirs = [
    './neural-models/booomerangs-model',
    './temp',
    './cache'
  ];
  
  for (const dir of cacheDirs) {
    if (fs.existsSync(dir)) {
      try {
        fs.rmSync(dir, { recursive: true, force: true });
        console.log(`📁 Очищена папка: ${dir}`);
        clearedCount++;
      } catch (error) {
        console.warn(`⚠️ Не удалось очистить ${dir}: ${error.message}`);
      }
    }
  }
  
  // Пересоздаем необходимые папки
  if (!fs.existsSync('./neural-models')) {
    fs.mkdirSync('./neural-models', { recursive: true });
  }
  
  console.log(`✅ Очищено ${clearedCount} кэшей`);
  console.log('🚀 Все кэши удалены - система будет пересоздавать модели с нуля');
  
  return clearedCount;
}

if (require.main === module) {
  const cleared = clearAllCaches();
  console.log(`\n🎉 ОЧИСТКА ЗАВЕРШЕНА: ${cleared} элементов удалено`);
}

module.exports = { clearAllCaches };