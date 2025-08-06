#!/usr/bin/env node
/**
 * 🔍 ТЕСТ ЭКСПОРТА registerCoreComponents
 * Точная диагностика проблемы с экспортом функции
 */

console.log('🔍 ДИАГНОСТИКА ЭКСПОРТА registerCoreComponents');

try {
  console.log('\n📦 Импортируем initialization-manager...');
  const InitManager = require('./server/initialization-manager.cjs');
  
  console.log('📋 Доступные экспорты:');
  console.log(Object.keys(InitManager));
  
  console.log('\n🔎 Проверяем registerCoreComponents:');
  console.log('Тип:', typeof InitManager.registerCoreComponents);
  console.log('Существует:', !!InitManager.registerCoreComponents);
  
  if (InitManager.registerCoreComponents) {
    console.log('✅ registerCoreComponents найдена в экспорте');
    console.log('Функция:', InitManager.registerCoreComponents.toString().substring(0, 100) + '...');
    
    console.log('\n🧪 Пытаемся вызвать функцию...');
    
    // Тестовый вызов
    InitManager.registerCoreComponents()
      .then(() => {
        console.log('✅ registerCoreComponents выполнена успешно');
      })
      .catch(error => {
        console.log('❌ Ошибка при выполнении registerCoreComponents:', error.message);
        console.log('Stack:', error.stack);
      });
    
  } else {
    console.log('❌ registerCoreComponents НЕ найдена в экспорте');
    
    // Проверим альтернативные имена
    const possibleNames = [
      'registerCoreComponents',
      'registerComponents', 
      'initializeCoreSystem',
      'register',
      'registerComponent'
    ];
    
    console.log('\n🔍 Проверяем альтернативные имена:');
    possibleNames.forEach(name => {
      console.log(`${name}: ${typeof InitManager[name]}`);
    });
  }
  
} catch (error) {
  console.error('💥 КРИТИЧЕСКАЯ ОШИБКА при импорте:', error);
  console.error('Stack trace:', error.stack);
}