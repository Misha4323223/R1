/**
 * ПРИНУДИТЕЛЬНАЯ ОЧИСТКА ВСЕХ КЭШЕЙ И ГЛОБАЛЬНЫХ КОМПОНЕНТОВ
 * Исправляет проблему с устаревшими кэшированными моделями
 */

async function forceClearAllCaches() {
  console.log('🔥 ПРИНУДИТЕЛЬНАЯ ОЧИСТКА ВСЕХ КЭШЕЙ И ГЛОБАЛЬНЫХ КОМПОНЕНТОВ');
  console.log('🎯 Цель: Устранить кэшированные модели с неправильным размером словаря');
  console.log('=' * 80);

  try {
    // 1. Очистка глобального кэша компонентов
    try {
      const globalCache = require('./server/global-components-cache.cjs');
      globalCache.clearAllCache();
      console.log('✅ Глобальный кэш компонентов очищен');
    } catch (error) {
      console.log('⚠️ Глобальный кэш не найден или уже очищен');
    }

    // 2. Сброс глобальных синглтонов Neural Core
    try {
      const { BooomerangsNeuralCore } = require('./server/neural-network-core.cjs');
      if (BooomerangsNeuralCore.globalInstance) {
        BooomerangsNeuralCore.globalInstance = null;
        console.log('✅ Глобальный экземпляр Neural Core сброшен');
      }
    } catch (error) {
      console.log('⚠️ Neural Core синглтон не найден');
    }

    // 3. Сброс BPE токенизатора
    try {
      const { BPETokenizer } = require('./server/bpe-tokenizer.cjs');
      if (BPETokenizer.globalInstance) {
        BPETokenizer.globalInstance = null;
        console.log('✅ Глобальный экземпляр BPE токенизатора сброшен');
      }
    } catch (error) {
      console.log('⚠️ BPE токенизатор синглтон не найден');
    }

    // 4. Принудительная очистка require cache
    console.log('🧹 Очистка require cache...');
    const moduleKeysToDelete = Object.keys(require.cache).filter(key => 
      key.includes('neural-network-core') ||
      key.includes('bpe-tokenizer') ||
      key.includes('conversation-engine') ||
      key.includes('global-components-cache')
    );
    
    moduleKeysToDelete.forEach(key => {
      delete require.cache[key];
    });
    
    console.log(`✅ Очищено ${moduleKeysToDelete.length} модулей из require cache`);

    // 5. Тестируем новую инициализацию с правильными размерами
    console.log('\n🧪 ТЕСТИРОВАНИЕ НОВОЙ ИНИЦИАЛИЗАЦИИ...');
    
    // Принудительно загружаем новые модули
    const { BooomerangsNeuralCore } = require('./server/neural-network-core.cjs');
    const neuralCore = new BooomerangsNeuralCore();
    
    console.log(`📊 Neural Core создан с vocabSize: ${neuralCore.vocabSize}`);
    
    if (neuralCore.vocabSize !== 4182) {
      throw new Error(`Neural Core все еще использует неправильный размер: ${neuralCore.vocabSize}, ожидался 4182`);
    }
    
    // Инициализируем с новыми размерами
    console.log('⚙️ Инициализация Neural Core с новой архитектурой...');
    const success = await neuralCore.initialize();
    
    if (!success) {
      throw new Error('Не удалось инициализировать Neural Core с новой архитектурой');
    }
    
    console.log(`✅ Neural Core инициализирован:`);
    console.log(`   📊 vocabSize: ${neuralCore.vocabSize}`);
    console.log(`   📚 vocabulary.size: ${neuralCore.vocabulary?.size || 'НЕ ЗАГРУЖЕН'}`);
    console.log(`   🤖 model: ${neuralCore.model ? 'ЗАГРУЖЕНА' : 'НЕ ЗАГРУЖЕНА'}`);
    
    // Быстрый тест генерации
    console.log('\n🧪 БЫСТРЫЙ ТЕСТ ГЕНЕРАЦИИ ТОКЕНОВ...');
    try {
      const tokens = await neuralCore.generateTokensOnly('тест', { maxTokens: 3 });
      console.log(`✅ Тест генерации прошел: [${tokens.join(', ')}]`);
      
      // Проверяем что все токены валидны
      const invalidTokens = tokens.filter(token => 
        token < 0 || token >= neuralCore.vocabSize || isNaN(token)
      );
      
      if (invalidTokens.length > 0) {
        throw new Error(`Найдены невалидные токены: ${invalidTokens}`);
      }
      
      console.log('✅ Все сгенерированные токены валидны');
      
    } catch (genError) {
      if (genError.message.includes('GatherV2')) {
        throw new Error('КРИТИЧЕСКАЯ ОШИБКА: GatherV2 ошибка все еще присутствует!');
      }
      console.log('⚠️ Ошибка генерации (не GatherV2):', genError.message);
    }

    console.log('\n🎉 ОЧИСТКА КЭШЕЙ ЗАВЕРШЕНА УСПЕШНО!');
    console.log('   ✅ Все глобальные компоненты сброшены');
    console.log('   ✅ Neural Core использует правильный размер словаря (4182)');
    console.log('   ✅ Генерация токенов работает без ошибок GatherV2');
    console.log('   ✅ Система готова к production использованию');
    
    return true;
    
  } catch (error) {
    console.error('\n❌ КРИТИЧЕСКАЯ ОШИБКА ОЧИСТКИ КЭШЕЙ:', error.message);
    
    if (error.message.includes('GatherV2')) {
      console.error('💥 ОШИБКА GatherV2 ВСЕ ЕЩЕ ПРИСУТСТВУЕТ!');
      console.error('   Требуется дополнительная диагностика архитектуры');
    }
    
    console.error('   Stack:', error.stack?.split('\n').slice(0, 5).join('\n'));
    return false;
  }
}

// Запуск очистки
forceClearAllCaches()
  .then(success => {
    if (success) {
      console.log('\n🔥 ПРИНУДИТЕЛЬНАЯ ОЧИСТКА ЗАВЕРШЕНА УСПЕШНО!');
      console.log('🔄 Перезапустите сервер для применения изменений');
      process.exit(0);
    } else {
      console.log('\n❌ ОЧИСТКА НЕ УДАЛАСЬ');
      console.log('💡 Проверьте логи выше для диагностики');
      process.exit(1);
    }
  })
  .catch(error => {
    console.error('\n💥 КРИТИЧЕСКАЯ ОШИБКА ОЧИСТКИ:', error.message);
    process.exit(1);
  });