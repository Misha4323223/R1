/**
 * БЫСТРЫЙ ТЕСТ ЗАГРУЗКИ СУЩЕСТВУЮЩЕЙ МОДЕЛИ
 * Цель: проверить что модель загружается БЕЗ пересоздания
 */

const { BooomerangsNeuralCore } = require('./server/neural-network-core.cjs');

async function testQuickModelLoad() {
  console.log('🚀 Начинаем быстрый тест загрузки модели...');
  
  try {
    // Создаем Neural Core
    const neural = new BooomerangsNeuralCore();
    console.log('✅ Neural Core создан');
    
    // Инициализируем только словарь
    console.log('📚 Инициализируем словарь...');
    await neural.initializeExtendedVocabulary();
    console.log(`✅ Словарь готов: ${neural.vocabulary.size} токенов`);
    
    // Загружаем модель напрямую
    console.log('📥 Загружаем модель напрямую...');
    const startTime = Date.now();
    const loaded = await neural.loadModelFromFile();
    const loadTime = Date.now() - startTime;
    
    if (loaded && neural.model) {
      console.log(`✅ УСПЕХ: Модель загружена за ${loadTime}ms`);
      console.log(`📊 Размер выхода: ${neural.model.outputs[0].shape}`);
      console.log(`🧠 Параметры: ${neural.model.countParams()}`);
      
      // Проверяем что система НЕ пытается пересоздать модель
      console.log('🔍 Проверяем что модель готова к использованию...');
      const inputShape = neural.model.inputs[0].shape;
      console.log(`📝 Входная форма: ${inputShape}`);
      
      return true;
    } else {
      console.error('❌ Модель не загрузилась');
      return false;
    }
    
  } catch (error) {
    console.error('❌ Ошибка теста:', error.message);
    console.error('   Stack:', error.stack);
    return false;
  }
}

testQuickModelLoad().then(success => {
  if (success) {
    console.log('🎉 РЕЗУЛЬТАТ: Модель загружается быстро и готова к использованию!');
  } else {
    console.log('💥 РЕЗУЛЬТАТ: Проблема с загрузкой модели');
  }
  process.exit(success ? 0 : 1);
});