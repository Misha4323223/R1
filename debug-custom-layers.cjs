const tf = require('@tensorflow/tfjs-node');

// Тестируем кастомные слои отдельно
console.log('🧪 ТЕСТ КАСТОМНЫХ СЛОЕВ');

// Импортируем классы
const { AttentionSumLayer, ContextRepeatLayer, LastStepLayer } = require('./server/neural-models/three-lstm-attention-model.cjs');

async function testCustomLayers() {
  try {
    console.log('\n1️⃣ Тестируем AttentionSumLayer:');
    const testTensor3D = tf.randomUniform([2, 128, 256]); // [batch, timeSteps, features]
    console.log(`📥 Вход: shape=${testTensor3D.shape}`);
    
    const attentionSum = new AttentionSumLayer({name: 'test_attention_sum'});
    const sumResult = attentionSum.apply(testTensor3D);
    console.log(`📤 AttentionSum выход: shape=${sumResult.shape}`);
    
    testTensor3D.dispose();
    sumResult.dispose();
    
    console.log('\n2️⃣ Тестируем ContextRepeatLayer:');
    const testTensor2D = tf.randomUniform([2, 256]); // [batch, features]
    console.log(`📥 Вход: shape=${testTensor2D.shape}`);
    
    const contextRepeat = new ContextRepeatLayer({steps: 10, name: 'test_context_repeat'});
    const repeatResult = contextRepeat.apply(testTensor2D);
    console.log(`📤 ContextRepeat выход: shape=${repeatResult.shape}`);
    
    testTensor2D.dispose();
    
    console.log('\n3️⃣ Тестируем LastStepLayer:');
    console.log(`📥 Вход: shape=${repeatResult.shape}`);
    
    const lastStep = new LastStepLayer({name: 'test_last_step'});
    const lastResult = lastStep.apply(repeatResult);
    console.log(`📤 LastStep выход: shape=${lastResult.shape}`);
    
    repeatResult.dispose();
    lastResult.dispose();
    
    console.log('\n✅ Все кастомные слои работают!');
    return true;
    
  } catch (error) {
    console.error('❌ Ошибка в кастомных слоях:', error.message);
    console.error('Стек:', error.stack);
    return false;
  }
}

testCustomLayers().then(success => {
  if (success) {
    console.log('\n🎉 КАСТОМНЫЕ СЛОИ ГОТОВЫ!');
    process.exit(0);
  } else {
    console.log('\n💥 ПРОБЛЕМЫ В КАСТОМНЫХ СЛОЯХ');
    process.exit(1);
  }
});