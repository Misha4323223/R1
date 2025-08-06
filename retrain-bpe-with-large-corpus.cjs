#!/usr/bin/env node

/**
 * КРИТИЧЕСКОЕ ИСПРАВЛЕНИЕ: Полная переподготовка BPE с расширенным корпусом
 * Проблема: малый корпус (108 строк) дает плохое качество токенизации
 * Решение: большой корпус (300+ строк) + правильные параметры BPE
 */

const fs = require('fs');
const path = require('path');

// Импортируем модули
const { BooomerangsNeuralCore } = require('./server/neural-network-core.cjs');

async function retrainWithLargeCorpus() {
  console.log('🔥 КРИТИЧЕСКАЯ ПЕРЕПОДГОТОВКА: Создание качественной BPE модели');
  
  try {
    // Проверяем размер корпуса
    const corpusPath = './training-corpus.txt';
    const corpusText = fs.readFileSync(corpusPath, 'utf8');
    const lines = corpusText.split('\n').filter(line => line.trim().length > 0);
    
    console.log(`📚 Размер корпуса: ${lines.length} строк`);
    console.log(`📄 Общий объем текста: ${corpusText.length} символов`);
    
    if (lines.length < 200) {
      console.error('❌ ОШИБКА: Корпус слишком маленький для качественного BPE');
      console.error('   Нужно минимум 200-300 предложений для хорошего качества');
      return false;
    }
    
    // Удаляем старую модель
    const oldModelPath = './neural-models/bpe-model.json';
    if (fs.existsSync(oldModelPath)) {
      fs.unlinkSync(oldModelPath);
      console.log('🗑️ Удалена старая BPE модель');
    }
    
    // Создаем новую модель с большим корпусом
    console.log('🏗️ Создание Neural Network Core...');
    const core = new BooomerangsNeuralCore();
    
    console.log('🎓 Начинаем обучение BPE на расширенном корпусе...');
    await core.initialize();
    
    console.log('✅ BPE модель переобучена с расширенным корпусом');
    console.log(`📊 Финальный размер словаря: ${core.bpeTokenizer.vocabulary.size} токенов`);
    
    // Тестируем качество
    console.log('\n🧪 ТЕСТИРОВАНИЕ КАЧЕСТВА:');
    const testPhrases = [
      'Привет как дела',
      'Расскажи про искусственный интеллект', 
      'Машинное обучение помогает решать задачи',
      'Программирование требует внимания к деталям'
    ];
    
    for (const phrase of testPhrases) {
      console.log(`\n📝 Тест: "${phrase}"`);
      const tokenized = core.bpeTokenizer.tokenize(phrase);
      const detokenized = core.bpeTokenizer.detokenize(tokenized);
      console.log(`🔤 Результат: "${detokenized}"`);
    }
    
    return true;
    
  } catch (error) {
    console.error('❌ Критическая ошибка переподготовки:', error);
    return false;
  }
}

// Запускаем переподготовку
if (require.main === module) {
  retrainWithLargeCorpus()
    .then(success => {
      if (success) {
        console.log('\n🎉 ПЕРЕПОДГОТОВКА ЗАВЕРШЕНА УСПЕШНО!');
        process.exit(0);
      } else {
        console.log('\n💥 ПЕРЕПОДГОТОВКА НЕУДАЧНА!');
        process.exit(1);
      }
    })
    .catch(error => {
      console.error('💥 Фатальная ошибка:', error);
      process.exit(1);
    });
}

module.exports = { retrainWithLargeCorpus };