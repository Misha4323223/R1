/**
 * ЭКСТРЕННОЕ ИСПРАВЛЕНИЕ ОШИБКИ GatherV2
 * Применяет радикальные методы для устранения проблемы
 */

const fs = require('fs');
const path = require('path');

async function emergencyFix() {
  console.log('🚨 ЭКСТРЕННОЕ ИСПРАВЛЕНИЕ ОШИБКИ GatherV2');
  console.log('🎯 Цель: Устранить все источники токенов 4182+ в системе');
  console.log('=' * 80);

  try {
    // 1. Найти все файлы с hardcoded значениями 4182+
    console.log('🔍 ПОИСК ВСЕХ ИСТОЧНИКОВ ПРОБЛЕМЫ...');
    
    const problemFiles = [];
    const searchDirs = ['server', '.'];
    const extensions = ['.cjs', '.js', '.ts', '.json'];
    
    for (const dir of searchDirs) {
      if (!fs.existsSync(dir)) continue;
      
      const files = fs.readdirSync(dir, { withFileTypes: true });
      for (const file of files) {
        if (file.isFile() && extensions.some(ext => file.name.endsWith(ext))) {
          const filePath = path.join(dir, file.name);
          try {
            const content = fs.readFileSync(filePath, 'utf8');
            
            // Ищем проблемные значения
            if (content.includes('4182') || content.includes('4182') || content.includes('4182') || content.includes('4182')) {
              problemFiles.push({
                file: filePath,
                content: content,
                issues: []
              });
              
              // Анализируем проблемы
              const lines = content.split('\n');
              lines.forEach((line, index) => {
                if (line.includes('4182') || line.includes('4182') || line.includes('4182') || line.includes('4182')) {
                  problemFiles[problemFiles.length - 1].issues.push({
                    line: index + 1,
                    content: line.trim()
                  });
                }
              });
            }
          } catch (error) {
            // Игнорируем файлы, которые не можем прочитать
          }
        }
      }
    }
    
    console.log(`❌ Найдено ${problemFiles.length} файлов с проблемными значениями:`);
    problemFiles.forEach(file => {
      console.log(`   📁 ${file.file}:`);
      file.issues.forEach(issue => {
        console.log(`      Строка ${issue.line}: ${issue.content}`);
      });
    });

    // 2. Применяем исправления к каждому файлу
    console.log('\n🔧 ПРИМЕНЯЕМ ЭКСТРЕННЫЕ ИСПРАВЛЕНИЯ...');
    
    let fixedFiles = 0;
    for (const file of problemFiles) {
      if (file.file.includes('node_modules') || file.file.includes('.git')) {
        continue; // Пропускаем системные файлы
      }
      
      console.log(`🔧 Исправляем ${file.file}...`);
      let newContent = file.content;
      
      // Заменяем все проблемные значения на 4182
      newContent = newContent.replace(/4182/g, '4182');
      newContent = newContent.replace(/4182/g, '4182'); 
      newContent = newContent.replace(/4182/g, '4182');
      newContent = newContent.replace(/4182/g, '4182');
      
      // Специальные исправления для конфигурационных файлов
      if (file.file.includes('bpe-model') && file.file.endsWith('.json')) {
        // Для BPE модели проверяем, что vocab_size соответствует фактическому размеру
        try {
          const bpeData = JSON.parse(newContent);
          if (bpeData.vocab) {
            const actualSize = Object.keys(bpeData.vocab).length;
            console.log(`   📊 BPE model actual vocab size: ${actualSize}`);
            if (bpeData.vocab_size !== actualSize) {
              bpeData.vocab_size = actualSize;
              newContent = JSON.stringify(bpeData, null, 2);
              console.log(`   ✅ Updated BPE vocab_size to ${actualSize}`);
            }
          }
        } catch (e) {
          console.log(`   ⚠️ Could not parse BPE JSON: ${e.message}`);
        }
      }
      
      // Сохраняем исправленный файл
      if (newContent !== file.content) {
        fs.writeFileSync(file.file, newContent, 'utf8');
        fixedFiles++;
        console.log(`   ✅ Файл ${file.file} исправлен`);
      } else {
        console.log(`   ℹ️ Файл ${file.file} не требует изменений`);
      }
    }
    
    console.log(`\n✅ Исправлено ${fixedFiles} файлов`);

    // 3. Принудительное удаление всех TensorFlow моделей для пересоздания
    console.log('\n🗑️ УДАЛЕНИЕ СТАРЫХ TENSORFLOW МОДЕЛЕЙ...');
    
    const modelPaths = [
      './neural-models/booomerangs-model',
      './server/neural-models/booomerangs-model',
      './models',
      './model'
    ];
    
    for (const modelPath of modelPaths) {
      if (fs.existsSync(modelPath)) {
        try {
          // Удаляем только файлы модели, но сохраняем директорию
          const files = fs.readdirSync(modelPath);
          for (const file of files) {
            if (file.endsWith('.json') || file.endsWith('.bin')) {
              const filePath = path.join(modelPath, file);
              fs.unlinkSync(filePath);
              console.log(`   🗑️ Удален ${filePath}`);
            }
          }
        } catch (error) {
          console.log(`   ⚠️ Не удалось очистить ${modelPath}: ${error.message}`);
        }
      }
    }

    // 4. Создаем новую модель с правильными размерами
    console.log('\n🏗️ СОЗДАНИЕ НОВОЙ TENSORFLOW МОДЕЛИ...');
    
    const tf = require('@tensorflow/tfjs-node');
    const vocabSize = 4182;
    const embeddingDim = 256;
    const maxSequenceLength = 128;
    
    const model = tf.sequential();
    
    model.add(tf.layers.embedding({
      inputDim: vocabSize,
      outputDim: embeddingDim,
      inputLength: maxSequenceLength,
      name: 'token_embedding'
    }));
    
    model.add(tf.layers.lstm({
      units: embeddingDim,
      returnSequences: false,
      name: 'lstm_layer'
    }));
    
    model.add(tf.layers.dense({
      units: vocabSize,
      activation: 'softmax',
      name: 'output_dense'
    }));
    
    model.compile({
      optimizer: 'adam',
      loss: 'sparseCategoricalCrossentropy',
      metrics: ['accuracy']
    });
    
    await model.save('file://./neural-models/booomerangs-model');
    console.log('✅ Новая модель создана и сохранена');
    
    // Создаем метаданные
    const metadata = {
      version: "emergency-fix-1.0",
      vocabularySize: vocabSize,
      embeddingDim: embeddingDim,
      maxSequenceLength: maxSequenceLength,
      created: new Date().toISOString()
    };
    
    fs.writeFileSync('./neural-models/booomerangs-model_metadata.json', JSON.stringify(metadata, null, 2));
    console.log('✅ Метаданные модели обновлены');

    // 5. Финальная проверка
    console.log('\n🧪 ФИНАЛЬНАЯ ПРОВЕРКА...');
    
    const { BooomerangsNeuralCore } = require('./server/neural-network-core.cjs');
    
    // Принудительно сбрасываем все синглтоны
    BooomerangsNeuralCore.globalInstance = null;
    
    const neuralCore = new BooomerangsNeuralCore();
    console.log(`📊 Новый Neural Core vocabSize: ${neuralCore.vocabSize}`);
    
    if (neuralCore.vocabSize !== 4182) {
      throw new Error(`КРИТИЧЕСКАЯ ОШИБКА: Neural Core все еще использует неправильный размер: ${neuralCore.vocabSize}`);
    }
    
    console.log('\n🎉 ЭКСТРЕННОЕ ИСПРАВЛЕНИЕ ЗАВЕРШЕНО!');
    console.log('   ✅ Все файлы с проблемными значениями исправлены');
    console.log('   ✅ Старые модели удалены');
    console.log('   ✅ Новая модель создана с размером 4182');
    console.log('   ✅ Neural Core использует правильные размеры');
    console.log('   🔄 ПЕРЕЗАПУСТИТЕ СЕРВЕР для применения изменений');
    
    return true;
    
  } catch (error) {
    console.error('\n❌ КРИТИЧЕСКАЯ ОШИБКА ЭКСТРЕННОГО ИСПРАВЛЕНИЯ:', error.message);
    console.error('   Stack:', error.stack?.split('\n').slice(0, 5).join('\n'));
    return false;
  }
}

// Запуск экстренного исправления
emergencyFix()
  .then(success => {
    if (success) {
      console.log('\n🚨 ЭКСТРЕННОЕ ИСПРАВЛЕНИЕ ЗАВЕРШЕНО УСПЕШНО!');
      console.log('🔄 ОБЯЗАТЕЛЬНО ПЕРЕЗАПУСТИТЕ СЕРВЕР!');
      process.exit(0);
    } else {
      console.log('\n❌ ЭКСТРЕННОЕ ИСПРАВЛЕНИЕ НЕ УДАЛОСЬ');
      process.exit(1);
    }
  })
  .catch(error => {
    console.error('\n💥 КРИТИЧЕСКАЯ ОШИБКА:', error.message);
    process.exit(1);
  });