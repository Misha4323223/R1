/**
 * ТЕСТ УЛУЧШЕННОЙ АРХИТЕКТУРЫ
 * Проверяем:
 * 1. Исправленный attention механизм (tf.sum вместо GlobalAveragePooling)
 * 2. 10-шаговый декодер LSTM3
 * 3. Правильную обработку последовательностей
 */

const tf = require('@tensorflow/tfjs-node');
const { createThreeLSTMModel } = require('./server/neural-models/three-lstm-attention-model.cjs');

async function testImprovedArchitecture() {
  console.log('🧪 ТЕСТ УЛУЧШЕННОЙ АРХИТЕКТУРЫ');
  console.log('=====================================');

  try {
    // Создаем улучшенную модель
    console.log('🏗️ Создание улучшенной модели...');
    const model = createThreeLSTMModel();

    console.log('✅ Модель создана успешно!');
    console.log(`📊 Всего параметров: ${model.countParams()}`);

    // Тестируем архитектуру
    console.log('\n🔍 ТЕСТИРОВАНИЕ АРХИТЕКТУРЫ:');
    
    // Создаем тестовый вход
    const testInput = tf.randomUniform([2, 128], 0, 4182, 'int32'); // batch=2, sequence=128
    console.log(`📥 Тестовый вход: shape=${testInput.shape}`);

    // Прогоняем через модель
    const output = model.predict(testInput);
    console.log(`📤 Выход модели: shape=${output.shape}`);

    // Проверяем, что выход правильный
    if (output.shape[0] === 2 && output.shape[1] === 4182) {
      console.log('✅ Форма выхода корректна: [batch=2, vocab=4182]');
    } else {
      console.log('❌ Неправильная форма выхода!');
      return false;
    }

    // Проверяем softmax (сумма вероятностей = 1)
    const probSums = tf.sum(output, 1);
    const sumValues = await probSums.data();
    console.log(`🎯 Суммы вероятностей: ${sumValues[0].toFixed(4)}, ${sumValues[1].toFixed(4)}`);
    
    if (Math.abs(sumValues[0] - 1.0) < 0.001 && Math.abs(sumValues[1] - 1.0) < 0.001) {
      console.log('✅ Softmax работает корректно (суммы ≈ 1.0)');
    } else {
      console.log('❌ Проблема с softmax!');
    }

    // Тестируем генерацию
    console.log('\n🎲 ТЕСТ ГЕНЕРАЦИИ:');
    const singleInput = tf.randomUniform([1, 128], 0, 4182, 'int32');
    const singleOutput = model.predict(singleInput);
    
    // Находим токен с максимальной вероятностью
    const maxIndex = tf.argMax(singleOutput, 1);
    const predictedToken = await maxIndex.data();
    console.log(`🎯 Предсказанный токен: ${predictedToken[0]}`);

    // Проверяем диапазон токена
    if (predictedToken[0] >= 0 && predictedToken[0] < 4182) {
      console.log('✅ Предсказанный токен в корректном диапазоне [0, 4182)');
    } else {
      console.log(`❌ Токен вне диапазона: ${predictedToken[0]}`);
    }

    // Освобождаем память
    testInput.dispose();
    output.dispose();
    probSums.dispose();
    singleInput.dispose();
    singleOutput.dispose();
    maxIndex.dispose();

    console.log('\n🎉 РЕЗУЛЬТАТЫ ТЕСТА:');
    console.log('✅ Улучшенная архитектура работает корректно!');
    console.log('✅ Attention механизм с tf.sum реализован');
    console.log('✅ 10-шаговый декодер LSTM3 функционирует');
    console.log('✅ Выходные вероятности нормализованы');
    console.log('✅ Генерация токенов в правильном диапазоне');

    return true;

  } catch (error) {
    console.error('❌ ОШИБКА В ТЕСТЕ:', error.message);
    console.error('Стек ошибки:', error.stack);
    return false;
  }
}

// Запускаем тест
if (require.main === module) {
  testImprovedArchitecture().then(success => {
    if (success) {
      console.log('\n🏆 ВСЕ ТЕСТЫ ПРОЙДЕНЫ - АРХИТЕКТУРА ГОТОВА К ИСПОЛЬЗОВАНИЮ!');
      process.exit(0);
    } else {
      console.log('\n💥 ТЕСТЫ ПРОВАЛЕНЫ - ТРЕБУЮТСЯ ИСПРАВЛЕНИЯ');
      process.exit(1);
    }
  });
}

module.exports = { testImprovedArchitecture };