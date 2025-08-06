const tf = require('@tensorflow/tfjs-node');

// Тестируем правильный синтаксис для tf.sum с 3D тензором
console.log('🔍 Тестирование tf.sum для 3D тензоров...');

// Создаем тестовый 3D тензор [batch=2, timeSteps=10, features=256] 
const testTensor = tf.randomUniform([2, 10, 256]);
console.log(`📊 Входной тензор: shape=${testTensor.shape}`);

try {
  // Пробуем разные способы суммирования по axis=1 (временные шаги)
  console.log('\n1️⃣ Пробуем tf.sum(tensor, 1):');
  const sum1 = tf.sum(testTensor, 1);
  console.log(`✅ Результат: shape=${sum1.shape}`);
  sum1.dispose();
} catch (e) {
  console.log('❌ Ошибка с axis=1:', e.message);
}

try {
  console.log('\n2️⃣ Пробуем tf.sum(tensor, [1]):');
  const sum2 = tf.sum(testTensor, [1]);
  console.log(`✅ Результат: shape=${sum2.shape}`);
  sum2.dispose();
} catch (e) {
  console.log('❌ Ошибка с axis=[1]:', e.message);
}

try {
  console.log('\n3️⃣ Пробуем tf.sum(tensor, {axis: 1}):');
  const sum3 = tf.sum(testTensor, {axis: 1});
  console.log(`✅ Результат: shape=${sum3.shape}`);
  sum3.dispose();
} catch (e) {
  console.log('❌ Ошибка с {axis: 1}:', e.message);
}

try {
  console.log('\n4️⃣ Пробуем tensor.sum(1):');
  const sum4 = testTensor.sum(1);
  console.log(`✅ Результат: shape=${sum4.shape}`);
  sum4.dispose();
} catch (e) {
  console.log('❌ Ошибка с .sum(1):', e.message);
}

testTensor.dispose();
console.log('\n✅ Тест завершен');