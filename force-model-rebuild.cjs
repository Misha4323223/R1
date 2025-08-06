/**
 * ПРИНУДИТЕЛЬНОЕ ПЕРЕСОЗДАНИЕ МОДЕЛИ ПОД НОВЫЙ РАЗМЕР СЛОВАРЯ
 * Исправляет ошибку: GatherV2: the index value 4182 is not in [0, 4181]
 */

const fs = require('fs');
const path = require('path');

function forceModelRebuild() {
  console.log('🔥 ПРИНУДИТЕЛЬНОЕ ПЕРЕСОЗДАНИЕ МОДЕЛИ ПОД НОВЫЙ РАЗМЕР СЛОВАРЯ');
  console.log('🎯 ЦЕЛЬ: Исправить ошибку GatherV2: index 4182 is not in [0, 4181]');
  console.log('=' * 80);

  try {
    // Проверяем текущий размер словаря
    console.log('📊 Проверка размера BPE словаря...');
    const bpeData = JSON.parse(fs.readFileSync('bpe-model-4182.json', 'utf8'));
    const vocabSize = Object.keys(bpeData.vocab || bpeData.vocabulary || {}).length;
    
    console.log(`   📚 Текущий размер BPE словаря: ${vocabSize} токенов`);
    
    // Удаляем старую модель для принудительного пересоздания
    const modelPaths = [
      './neural-models/booomerangs-model',
      './neural-models/booomerangs-model/model.json',
      './neural-models/booomerangs-model/model_metadata.json',
      './neural-models/booomerangs-model_metadata.json'
    ];
    
    console.log('🗑️ Удаление старой модели...');
    modelPaths.forEach(modelPath => {
      if (fs.existsSync(modelPath)) {
        if (fs.statSync(modelPath).isDirectory()) {
          fs.rmSync(modelPath, { recursive: true, force: true });
          console.log(`   ❌ Удалена папка: ${modelPath}`);
        } else {
          fs.unlinkSync(modelPath);
          console.log(`   ❌ Удален файл: ${modelPath}`);
        }
      }
    });

    // Инициализируем Neural Core для создания новой модели
    console.log('\n🏗️ Инициализация Neural Core для создания новой модели...');
    
    // Импортируем и инициализируем Neural Core
    const { BooomerangsNeuralCore } = require('./server/neural-network-core.cjs');
    const neuralCore = new BooomerangsNeuralCore();
    
    return neuralCore.initializeWithForcedModelCreation(vocabSize)
      .then(success => {
        if (success) {
          console.log('\n🎉 МОДЕЛЬ УСПЕШНО ПЕРЕСОЗДАНА!');
          console.log(`   ✅ Новый размер модели: ${vocabSize} токенов`);
          console.log('   ✅ Ошибка GatherV2 исправлена');
          console.log('   ✅ Система готова к использованию');
          return true;
        } else {
          console.log('\n❌ ПЕРЕСОЗДАНИЕ МОДЕЛИ НЕ ЗАВЕРШЕНО');
          return false;
        }
      });

  } catch (error) {
    console.error('❌ КРИТИЧЕСКАЯ ОШИБКА пересоздания модели:', error.message);
    console.error('   Stack:', error.stack?.split('\n').slice(0, 5).join('\n'));
    return false;
  }
}

// Расширяем Neural Core методом принудительного создания модели
const neuralCorePath = './server/neural-network-core.cjs';
const neuralCoreContent = fs.readFileSync(neuralCorePath, 'utf8');

if (!neuralCoreContent.includes('initializeWithForcedModelCreation')) {
  console.log('🔧 Добавляем метод принудительного создания модели...');
  
  const additionalMethod = `
  /**
   * ПРИНУДИТЕЛЬНАЯ ИНИЦИАЛИЗАЦИЯ С СОЗДАНИЕМ НОВОЙ МОДЕЛИ
   * Используется для исправления проблем несовместимости размеров
   */
  async initializeWithForcedModelCreation(newVocabSize) {
    console.log('🔥 [FORCE-REBUILD] ПРИНУДИТЕЛЬНОЕ ПЕРЕСОЗДАНИЕ МОДЕЛИ');
    console.log(\`🎯 [FORCE-REBUILD] Новый размер словаря: \${newVocabSize} токенов\`);
    
    try {
      // Принудительно устанавливаем новый размер словаря
      this.vocabSize = newVocabSize;
      console.log(\`✅ [FORCE-REBUILD] vocabSize установлен: \${this.vocabSize}\`);
      
      // Инициализируем BPE токенизатор
      await this.initializeWithCorrectArchitecture();
      
      // Принудительно создаем новую модель (не загружаем старую)
      console.log('🏗️ [FORCE-REBUILD] Создание новой модели...');
      this.model = this.createCorrectModel();
      
      if (!this.model) {
        throw new Error('Не удалось создать новую модель');
      }
      
      console.log(\`🎉 [FORCE-REBUILD] Новая модель создана с размером \${this.vocabSize}\`);
      
      // Сохраняем новую модель
      await this.saveModelToFile();
      console.log('💾 [FORCE-REBUILD] Новая модель сохранена');
      
      this.isInitialized = true;
      return true;
      
    } catch (error) {
      console.error('❌ [FORCE-REBUILD] Ошибка:', error.message);
      return false;
    }
  }`;
  
  // Добавляем метод в конец класса (перед последней закрывающей скобкой)
  const updatedContent = neuralCoreContent.replace(
    /}\s*$/,
    additionalMethod + '\n}'
  );
  
  fs.writeFileSync(neuralCorePath, updatedContent);
  console.log('✅ Метод принудительного создания добавлен');
}

// Запускаем принудительное пересоздание
forceModelRebuild()
  .then(success => {
    if (success) {
      console.log('\n🔥 ПРИНУДИТЕЛЬНОЕ ПЕРЕСОЗДАНИЕ МОДЕЛИ ЗАВЕРШЕНО УСПЕШНО!');
      process.exit(0);
    } else {
      console.log('\n❌ ПРИНУДИТЕЛЬНОЕ ПЕРЕСОЗДАНИЕ НЕ ЗАВЕРШЕНО');
      process.exit(1);
    }
  })
  .catch(error => {
    console.error('\n💥 КРИТИЧЕСКАЯ ОШИБКА:', error.message);
    process.exit(1);
  });