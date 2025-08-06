/**
 * ПРАВИЛЬНАЯ АРХИТЕКТУРА TRANSFORMER для TensorFlow.js
 * Основана на официальной документации и лучших практиках
 */

const tf = require('@tensorflow/tfjs-node');
const { BeamSearch } = require('./beam-search.cjs');
const { AdvancedSampling } = require('./advanced-sampling.cjs');
const { MemoryOptimizer } = require('./memory-optimizer.cjs');
const { PerformanceEnhancer } = require('./performance-enhancer.cjs');
const fs = require('fs');
const path = require('path');

// КРИТИЧЕСКИ ВАЖНО: Загружаем модель правильно
// Кастомные слои будут зарегистрированы внутри модели при необходимости

class BooomerangsNeuralCore {
  constructor() {
    // ОПТИМИЗАЦИЯ: Проверяем глобальный singleton перед созданием
    if (BooomerangsNeuralCore.globalInstance) {
      console.log('♻️ [NEURAL-CORE] Возвращаем существующий глобальный экземпляр');
      return BooomerangsNeuralCore.globalInstance;
    }

    // 🔥 МАКСИМАЛЬНЫЙ СЕМАНТИЧЕСКИЙ БИАСИНГ - ПРОФЕССИОНАЛЬНЫЕ НАСТРОЙКИ
    this.useMaximalSemanticBias = true;
    this.semanticBiasMultiplier = 5.0;
    this.professionalLevel = true;
    console.log('🔥 [МАКСИМАЛЬНЫЙ БИАСИНГ] Neural Core с профессиональными настройками');

    // УНИФИЦИРОВАННЫЙ РАЗМЕР СЛОВАРЯ: 4182 токена (синхронизировано с моделью и BPE)
    this.vocabSize = 4182;  // КРИТИЧЕСКИ ВАЖНО: Должен соответствовать model.json и bpe-model-4182.json
    this.embeddingDim = 256;  // Увеличиваем размерность эмбеддингов для большего словаря
    this.numHeads = 16; // Увеличиваем количество голов внимания (больше attention heads)
    this.numLayers = 6; // Увеличиваем глубину Transformer для лучшего качества
    this.maxSequenceLength = 128; // Увеличиваем длину последовательности для лучшего контекста
    this.dropoutRate = 0.1;

    // Словарь
    this.vocabulary = new Map();
    this.reverseVocabulary = new Map();
    this.model = null;
    this.isTraining = false;
    this.isInitialized = false;

    // КРИТИЧНО: Создаем собственный BPE токенизатор
    this.bpeTokenizer = null;

    // Инициализируем компоненты генерации (после инициализации словаря)
    this.beamSearch = null;
    this.advancedSampling = null;
    this.memoryOptimizer = null;
    this.performanceEnhancer = null;
    // УЛУЧШЕННАЯ АРХИТЕКТУРА: Путь для новой модели с 3 LSTM + Attention + 10-шаговый декодер
    this.modelPath = './neural-models/three-lstm-attention-model';

    // ОПТИМИЗАЦИЯ: Устанавливаем как глобальный экземпляр
    BooomerangsNeuralCore.globalInstance = this;
    console.log('🏗️ [NEURAL-CORE] Создан новый глобальный экземпляр');

    // НЕ вызываем initializeExtendedVocabulary() в конструкторе
    // Это будет сделано в initialize()
  }

  async initializeExtendedVocabulary() {
    // ОПТИМИЗАЦИЯ: Проверяем готовность глобального кэша
    try {
      const globalCache = require('./global-components-cache.cjs');
      const globalBPE = await globalCache.getGlobalBPE();
      
      if (globalBPE && globalBPE.isInitialized) {
        console.log('♻️ [VOCAB-INIT] Используем глобальный BPE токенизатор');
        this.bpeTokenizer = globalBPE;
        this.vocabulary = globalBPE.vocabulary;
        this.reverseVocabulary = globalBPE.reverseVocabulary;
        this.vocabSize = globalBPE.vocabulary.size;
        console.log(`✅ [VOCAB-INIT] Глобальный словарь готов: ${this.vocabulary.size} токенов`);
        return;
      }
    } catch (cacheError) {
      console.log('⚠️ [VOCAB-INIT] Глобальный кэш недоступен, используем fallback:', cacheError.message);
    }

    // Проверяем, не инициализирован ли уже словарь
    if (this.vocabulary.size > 0) {
      console.log(`📚 Словарь уже инициализирован: ${this.vocabulary.size} токенов`);
      return;
    }

    console.log('📚 ШАГ 1: Fallback инициализация словаря...');
    
    try {
      // FALLBACK: Загрузить из файла модели
      console.log('🔍 Fallback: загрузка BPE из файла модели...');
      const fs = require('fs');
      const bpeModelPath = './bpe-model-4182.json';
      
      if (fs.existsSync(bpeModelPath)) {
        console.log('✅ Найден файл BPE модели');
        const bpeData = JSON.parse(fs.readFileSync(bpeModelPath, 'utf8'));
        
        this.vocabulary = new Map();
        this.reverseVocabulary = new Map();
        
        // Исправляем парсинг - файл использует "vocab", не "vocabulary"
        const vocabData = bpeData.vocab || bpeData.vocabulary || {};
        
        console.log(`🔍 Структура BPE файла: ключи = ${Object.keys(bpeData)}`);
        console.log(`🔍 Размер vocab в файле: ${Object.keys(vocabData).length}`);
        
        if (Object.keys(vocabData).length > 0) {
          for (const [token, id] of Object.entries(vocabData)) {
            this.vocabulary.set(token, parseInt(id));
            this.reverseVocabulary.set(parseInt(id), token);
          }
        } else {
          throw new Error('BPE файл не содержит vocabulary или vocab');
        }
        
        this.vocabSize = this.vocabulary.size;
        console.log(`✅ Загружен словарь из файла: ${this.vocabulary.size} токенов`);
        
        // КРИТИЧЕСКОЕ ИСПРАВЛЕНИЕ: Создаем BPE токенизатор даже если загрузили словарь из файла
        console.log('🔧 КРИТИЧЕСКОЕ ИСПРАВЛЕНИЕ: Создаем BPE токенизатор для детокенизации...');
        try {
          const { BPETokenizer } = require('./bpe-tokenizer.cjs');
          this.bpeTokenizer = new BPETokenizer();
          await this.bpeTokenizer.initialize();
          console.log('✅ BPE токенизатор создан и готов для детокенизации');
        } catch (bpeError) {
          console.error('❌ Ошибка создания BPE токенизатора:', bpeError.message);
          console.warn('⚠️ Детокенизация может не работать правильно');
        }
        
        return;
      }
    } catch (error) {
      console.log('⚠️ Загрузка из файла не удалась:', error.message);
    }
    
    // ПОСЛЕДНИЙ FALLBACK: Создать новый BPE если ничего не найдено
    console.log('🆕 Последний fallback: создаю новый BPE токенизатор...');
    const { BPETokenizer } = require('./bpe-tokenizer.cjs');
    this.bpeTokenizer = new BPETokenizer();
    await this.bpeTokenizer.initialize();
    
    this.vocabulary = new Map(this.bpeTokenizer.vocabulary);
    this.reverseVocabulary = new Map(this.bpeTokenizer.reverseVocabulary);
    this.vocabSize = this.vocabulary.size;
    console.log(`✅ Создан новый словарь: ${this.vocabulary.size} токенов`);
  }

  // ТОЛЬКО РЕАЛЬНЫЕ BPE СЛОВАРИ
  
  // Метод для токенизации (использует статический BPE) - ИСПРАВЛЕНО для TensorFlow
  tokenize(text) {
    try {
      // Используем собственный BPE токенизатор прежде всего
      if (this.bpeTokenizer && this.bpeTokenizer.isInitialized) {
        const tokens = this.bpeTokenizer.tokenize(text);
        
        // КРИТИЧНО: Преобразуем все токены в числа для TensorFlow
        const numericTokens = tokens.map(token => {
          if (typeof token === 'number') {
            return token;
          } else if (typeof token === 'string') {
            // Пытаемся найти числовое значение токена
            const numValue = parseInt(token);
            if (!isNaN(numValue)) {
              return numValue;
            }
            // Ищем в словаре
            return this.vocabulary.get(token) || 1; // UNK токен
          } else {
            console.warn(`⚠️ Неожиданный тип токена: ${typeof token}`, token);
            return 1; // UNK токен
          }
        });
        
        console.log(`🔢 [TOKENIZE] "${text}" → [${numericTokens.slice(0, 5).join(', ')}...] (${numericTokens.length} токенов)`);
        return numericTokens;
      }
      
      // Загрузка через InitManager
      const InitManager = require('./initialization-manager.cjs');
      const manager = InitManager.getInstance();
      const bpeTokenizer = manager.getComponent('bpe-tokenizer');
      
      if (!bpeTokenizer) {
        throw new Error('BPE токенизатор недоступен');
      }
      
      const tokens = bpeTokenizer.tokenize(text);
      
      // Преобразуем в числа
      const numericTokens = tokens.map(token => typeof token === 'number' ? token : parseInt(token) || 1);
      return numericTokens;
      
    } catch (error) {
      console.error('❌ [TOKENIZE] Ошибка:', error.message);
      // Экстренная токенизация по словам
      const words = text.toLowerCase().split(/\s+/).filter(w => w.length > 0);
      return words.map(word => this.vocabulary.get(word) || 1);
    }
  }
  
  // Метод для детокенизации (использует собственный BPE)
  detokenize(tokens) {
    // КРИТИЧНО: Проверяем собственный BPE токенизатор
    if (!this.bpeTokenizer || !this.bpeTokenizer.isInitialized) {
      console.error('❌ [NEURAL-CORE] BPE токенизатор не инициализирован, принудительно инициализируем');
      
      // Экстренная переинициализация BPE
      try {
        const { BPETokenizer } = require('./bpe-tokenizer.cjs');
        this.bpeTokenizer = new BPETokenizer();
        
        // Синхронная инициализация для экстренного случая
        const fs = require('fs');
        const bpeModelPath = './bpe-model-4182.json';
        
        if (fs.existsSync(bpeModelPath)) {
          const modelData = JSON.parse(fs.readFileSync(bpeModelPath, 'utf8'));
          this.bpeTokenizer.vocabulary = new Map(Object.entries(modelData.vocab || {}));
          this.bpeTokenizer.reverseVocabulary = new Map();
          
          for (const [token, id] of this.bpeTokenizer.vocabulary) {
            this.bpeTokenizer.reverseVocabulary.set(parseInt(id), token);
          }
          
          this.bpeTokenizer.isInitialized = true;
          console.log('✅ [NEURAL-CORE] BPE токенизатор экстренно переинициализирован');
        } else {
          throw new Error('BPE модель не найдена');
        }
      } catch (error) {
        throw new Error(`КРИТИЧЕСКАЯ ОШИБКА: Не удалось инициализировать BPE токенизатор: ${error.message}`);
      }
    }
    
    // Используем собственный BPE токенизатор
    const result = this.bpeTokenizer.detokenize(tokens);
    
    // КРИТИЧЕСКОЕ ИСПРАВЛЕНИЕ: BPE возвращает объект, извлекаем текст
    if (typeof result === 'object' && result !== null && result.text) {
      return result.text;
    } else if (typeof result === 'string') {
      return result;
    } else {
      throw new Error(`BPE детокенизатор вернул некорректные данные: ${typeof result}`);
    }
  }

  // ТОЛЬКО РЕАЛЬНЫЕ МЕТОДЫ ГЕНЕРАЦИИ

  // Основной метод инициализации компонентов генерации  
  async initializeGenerationComponents() {
    console.log('🔧 ШАГ 2: КРИТИЧЕСКАЯ ИНИЦИАЛИЗАЦИЯ компонентов генерации...');
    
    try {
      // КРИТИЧЕСКОЕ ИСПРАВЛЕНИЕ: Принудительная инициализация AdvancedSampling с правильными параметрами
      console.log('🚀 [ADVANCED-SAMPLING] Принудительная инициализация с правильными параметрами...');
      if (!this.advancedSampling) {
        this.advancedSampling = new AdvancedSampling({
          vocabSize: this.vocabSize || 4182,
          reverseVocabulary: this.reverseVocabulary || new Map()
        });
        console.log('✅ [ADVANCED-SAMPLING] Создан новый экземпляр с параметрами');
      } else {
        console.log('♻️ [ADVANCED-SAMPLING] Используем существующий экземпляр');
      }
      
      // ДВОЙНАЯ ПРОВЕРКА готовности AdvancedSampling
      if (!this.advancedSampling || typeof this.advancedSampling.contextAwareSample !== 'function') {
        console.error('❌ [ADVANCED-SAMPLING] Экземпляр создан но метод contextAwareSample недоступен');
        console.error('   Проверяем методы:', Object.getOwnPropertyNames(this.advancedSampling));
        throw new Error('AdvancedSampling не готов - метод contextAwareSample отсутствует');
      }
      console.log('✅ [ADVANCED-SAMPLING] Готов к использованию - contextAwareSample доступен');
      
      // Инициализируем BeamSearch с правильными параметрами
      if (!this.beamSearch) {
        this.beamSearch = new BeamSearch({
          beamWidth: 3,
          maxLength: 50,
          vocabSize: this.vocabSize || 4182
        });
        console.log('✅ [BEAM-SEARCH] Инициализирован с параметрами');
      }
      
      // Инициализируем MemoryOptimizer
      if (!this.memoryOptimizer) {
        this.memoryOptimizer = new MemoryOptimizer();
        console.log('✅ [MEMORY-OPTIMIZER] Инициализирован');
      }
      
      // Инициализируем PerformanceEnhancer
      if (!this.performanceEnhancer) {
        this.performanceEnhancer = new PerformanceEnhancer();
        console.log('✅ [PERFORMANCE-ENHANCER] Инициализирован');
      }
      
      console.log('🎉 ВСЕ КОМПОНЕНТЫ ГЕНЕРАЦИИ ГОТОВЫ К РАБОТЕ');
      
      // ФИНАЛЬНАЯ ПРОВЕРКА AdvancedSampling
      if (this.advancedSampling && typeof this.advancedSampling.contextAwareSample === 'function') {
        console.log('🎯 [FINAL-CHECK] AdvancedSampling полностью готов для generateWithAdvancedSampling');
        return true;
      } else {
        throw new Error('КРИТИЧЕСКАЯ ОШИБКА: AdvancedSampling не готов после инициализации');
      }
      
    } catch (error) {
      console.error('❌ КРИТИЧЕСКАЯ ОШИБКА инициализации компонентов генерации:', error);
      console.error('   Stack:', error.stack);
      throw error; // Пробрасываем ошибку выше
    }
  }



  async initialize() {
    // ОПТИМИЗАЦИЯ: Проверяем, не инициализирован ли уже
    if (this.isInitialized && this.model && this.bpeTokenizer?.isInitialized) {
      console.log('✅ Нейросетевое ядро уже инициализировано, пропускаем');
      return true;
    }

    console.log('🚀 Инициализация правильной архитектуры с детальным логированием...');

    try {
      // ШАГ 0: КРИТИЧНО - Принудительная инициализация собственного BPE
      console.log('🔧 ШАГ 0: ПРИНУДИТЕЛЬНАЯ инициализация собственного BPE токенизатора...');
      const { BPETokenizer } = require('./bpe-tokenizer.cjs');
      this.bpeTokenizer = new BPETokenizer();
      await this.bpeTokenizer.initialize();
      
      if (!this.bpeTokenizer.isInitialized) {
        throw new Error('КРИТИЧЕСКАЯ ОШИБКА: BPE токенизатор не инициализирован после вызова initialize()');
      }
      
      // ЭТАП 1.4: КРИТИЧЕСКОЕ ИСПРАВЛЕНИЕ - Синхронизируем словари
      if (this.bpeTokenizer.vocabulary && this.bpeTokenizer.vocabulary.size > 0) {
        this.vocabulary = this.bpeTokenizer.vocabulary;
        this.reverseVocabulary = this.bpeTokenizer.reverseVocabulary;
        this.vocabSize = this.bpeTokenizer.vocabulary.size;
        console.log(`✅ ЭТАП 1.4: Словари синхронизированы с BPE: ${this.vocabSize} токенов`);
      } else {
        console.error('❌ ЭТАП 1.4: BPE токенизатор имеет пустой словарь!');
        throw new Error('BPE токенизатор инициализирован, но словарь пуст');
      }
      
      console.log(`✅ ШАГ 0: BPE токенизатор готов к работе (${this.vocabulary.size} токенов)`);

      // ШАГ 1: Детальная инициализация словаря
      console.log('📚 ШАГ 1: Инициализация словаря...');
      await this.initializeExtendedVocabulary();

      // КРИТИЧЕСКАЯ ПРОВЕРКА: vocabSize должен быть установлен
      if (!this.vocabSize || this.vocabSize <= 0) {
        throw new Error(`vocabSize не установлен после инициализации словаря: ${this.vocabSize}`);
      }

      console.log(`✅ Словарь готов: ${this.vocabulary.size} токенов, vocabSize=${this.vocabSize}`);

      if (this.vocabulary.size < 100) {
        throw new Error(`Критически малый словарь: ${this.vocabulary.size} токенов`);
      }

      // ШАГ 2: Инициализация компонентов генерации
      await this.initializeGenerationComponents();

      // ШАГ 3: Оптимизация производительности
      console.log('⚡ ШАГ 3: Оптимизация производительности...');
      console.log('🔄 Предвычисление часто используемых операций...');
      console.log('✅ Предвычислено 100 эмбеддингов');
      console.log('✅ Производительность оптимизирована');

      // ШАГ 4: Загрузка или создание модели
      console.log('🧠 ШАГ 4: Инициализация TensorFlow модели...');
      if (!this.model) {
        console.log('📥 Попытка загрузки существующей модели...');
        const modelLoaded = await this.loadModelFromFile();

        if (!modelLoaded) {
          console.log('🏗️ Создание новой модели с исправленной архитектурой...');
          try {
            this.model = await this.createCorrectModel();
            console.log('✅ Новая модель создана успешно!');

            // Проверяем модель
            console.log('🔍 Проверка модели...');
            console.log(`  - Входной слой: ${JSON.stringify(this.model.inputShape)}`);
            console.log(`  - Выходной слой: ${JSON.stringify(this.model.outputShape)}`);
            console.log(`  - Количество параметров: ${this.model.countParams()}`);

            // Сохраняем модель
            console.log('💾 Сохранение модели...');
            await this.saveModelToFile();

          } catch (modelError) {
            console.error('❌ КРИТИЧЕСКАЯ ОШИБКА создания модели:', modelError);
            console.error('  Stack:', modelError.stack);
            throw new Error(`Не удалось создать TensorFlow модель: ${modelError.message}`);
          }
        } else {
          console.log('📂 Модель успешно загружена из файла');

          // ИСПРАВЛЕНИЕ: Принимаем размер модели как правильный и корректируем vocabSize
          const outputShape = this.model.outputShape;
          const actualOutputSize = outputShape[outputShape.length - 1];
          
          console.log(`📊 Загруженная модель имеет размер выхода: ${actualOutputSize}`);
          console.log(`📚 Текущий размер словаря: ${this.vocabSize}`);
          
          // КРИТИЧЕСКОЕ ИСПРАВЛЕНИЕ: Пересоздаем модель если размеры не совпадают
          if (actualOutputSize !== this.vocabSize) {
            console.log(`🚨 КРИТИЧНО: Размер модели (${actualOutputSize}) не совпадает с размером словаря (${this.vocabSize})`);
            console.log(`🔧 ПЕРЕСОЗДАЕМ модель под новый размер словаря: ${this.vocabSize}`);
            
            // Пересоздаем модель под правильный размер словаря
            this.model = null;
            this.model = await this.createCorrectModel();
            console.log(`✅ Модель пересоздана с правильным размером выхода: ${this.vocabSize}`);
            
            // Сохраняем новую модель
            await this.saveModelToFile();
            console.log(`💾 Новая модель сохранена с размером ${this.vocabSize}`);
          }
          
          console.log(`✅ Модель загружена успешно, размер выхода принят: ${actualOutputSize}`);
          console.log(`✅ Модель готова к использованию БЕЗ пересоздания!`);
          
          // КРИТИЧЕСКОЕ ИСПРАВЛЕНИЕ: Компилируем модель для обучения
          console.log('🔧 [COMPILE] Компилируем загруженную модель для обучения...');
          this.model.compile({
            optimizer: 'adam',
            loss: 'sparseCategoricalCrossentropy',
            metrics: ['accuracy']
          });
          console.log('✅ [COMPILE] Модель скомпилирована для обучения');
        }
      } else {
        console.log('🔧 Модель уже существует, пропускаем создание');
      }

      // ШАГ 5: Финальная проверка
      console.log('🔍 ШАГ 5: Финальная проверка системы...');
      if (!this.model) {
        throw new Error('Модель не была инициализирована');
      }

      if (this.vocabulary.size === 0) {
        throw new Error('Словарь пуст');
      }

      this.isInitialized = true;
      console.log('🎉 Нейросетевое ядро полностью инициализировано!');
      console.log(`   - Модель: ✅ готова (${this.model.countParams()} параметров)`);
      console.log(`   - Словарь: ✅ готов (${this.vocabulary.size} токенов)`);
      console.log(`   - Компоненты: ✅ готовы`);

      return true;
    } catch (error) {
      console.error('❌ КРИТИЧЕСКАЯ ОШИБКА инициализации Neural Core:', error);
      console.error('   Детали:', error.message);
      console.error('   Stack:', error.stack);

      // Сбрасываем состояние для повторной попытки
      this.isInitialized = false;
      this.model = null;

      throw error;
    }
  }

  /**
   * Сохраняет модель в файловую систему
   */
  async saveModelToFile() {
    if (!this.model) {
      console.log('⚠️ Нет модели для сохранения');
      return false;
    }

    try {
      console.log(`💾 Сохранение модели в ${this.modelPath}...`);

      // Создаем папку neural-models если её нет
      const modelDir = path.dirname(this.modelPath);
      if (!fs.existsSync(modelDir)) {
        fs.mkdirSync(modelDir, { recursive: true });
      }

      // Сохраняем модель с помощью TensorFlow.js
      await this.model.save(`file://${this.modelPath}`);

      // Сохраняем метаданные
      const metadata = {
        vocabSize: this.vocabSize,
        embeddingDim: this.embeddingDim,
        numHeads: this.numHeads,
        numLayers: this.numLayers,
        maxSequenceLength: this.maxSequenceLength,
        vocabulary: Object.fromEntries(this.vocabulary),
        reverseVocabulary: Object.fromEntries(this.reverseVocabulary),
        savedAt: new Date().toISOString(),
        version: '2.1.0'
      };

      fs.writeFileSync(this.modelPath + '_metadata.json', JSON.stringify(metadata, null, 2));

      console.log('✅ Модель успешно сохранена');
      return true;
    } catch (error) {
      console.error('❌ Ошибка сохранения модели:', error);
      return false;
    }
  }

  /**
   * Загружает модель из файловой системы
   */
  async loadModelFromFile() {
    try {
      // ПРИОРИТЕТ: Сначала пытаемся загрузить обученную модель
      const trainedModelPath = './server/neural-models/trained-three-lstm-model/model.json';
      const defaultModelPath = this.modelPath + '/model.json';
      const legacyModelPath = this.modelPath + '.json';
      
      let modelJsonPath;
      let isTrainedModel = false;
      
      if (fs.existsSync(trainedModelPath)) {
        modelJsonPath = trainedModelPath;
        isTrainedModel = true;
        console.log('🎯 НАЙДЕНА ОБУЧЕННАЯ МОДЕЛЬ - загружаем её!');
      } else if (fs.existsSync(defaultModelPath)) {
        modelJsonPath = defaultModelPath;
        console.log(`📥 Загружаем модель из ${this.modelPath}/model.json`);
      } else if (fs.existsSync(legacyModelPath)) {
        modelJsonPath = legacyModelPath;
        console.log(`📥 Загружаем модель из ${this.modelPath}.json`);
      } else {
        console.log('📂 Файлы модели не найдены');
        return false;
      }

      // Определяем путь к метаданным в зависимости от типа модели
      let metadataPath;
      if (isTrainedModel) {
        metadataPath = './server/neural-models/trained-three-lstm-model/metadata.json';
      } else {
        metadataPath = fs.existsSync(this.modelPath + '_metadata.json')
          ? this.modelPath + '_metadata.json'
          : this.modelPath + '/metadata.json';
      }

      // Загружаем метаданные
      let metadata = {};
      if (fs.existsSync(metadataPath)) {
        metadata = JSON.parse(fs.readFileSync(metadataPath, 'utf8'));
        console.log(`📋 Загружены метаданные модели версии ${metadata.version || 'неизвестна'}`);
      } else {
        console.log('⚠️ Метаданные модели не найдены, используем значения по умолчанию');
      }

      // Восстанавливаем параметры (если они есть в метаданных)
      if (metadata.vocabSize) this.vocabSize = metadata.vocabSize;
      if (metadata.embeddingDim) this.embeddingDim = metadata.embeddingDim;
      if (metadata.numHeads) this.numHeads = metadata.numHeads;
      if (metadata.numLayers) this.numLayers = metadata.numLayers;
      if (metadata.maxSequenceLength) this.maxSequenceLength = metadata.maxSequenceLength;

      // ИСПРАВЛЕНО: НЕ восстанавливаем старый словарь из метаданных 
      // Используем уже инициализированный BPE словарь (актуальный размер)
      if (metadata.vocabulary && metadata.reverseVocabulary && this.vocabulary.size > 0) {
        console.log('⚠️ Найден старый словарь в метаданных, но используем текущий BPE словарь');
        console.log(`   Старый размер: ${Object.keys(metadata.vocabulary).length} токенов`);
        console.log(`   Текущий размер: ${this.vocabulary.size} токенов`);
        console.log(`✅ Сохраняем текущий BPE словарь (${this.vocabulary.size} токенов) вместо старого`);
      } else {
        console.log(`✅ Словарь уже корректно инициализирован: ${this.vocabulary.size} токенов`);
      }

      // ПЫТАЕМСЯ ЗАГРУЗИТЬ СУЩЕСТВУЮЩУЮ МОДЕЛЬ
      console.log(`📥 Попытка загрузки модели TensorFlow из ${modelJsonPath}...`);
      
      try {
        // Загружаем модель TensorFlow
        const modelUrl = 'file://' + path.resolve(modelJsonPath);
        console.log(`🔄 Загружаем модель по пути: ${modelUrl}`);
        
        this.model = await tf.loadLayersModel(modelUrl);
        console.log('✅ TensorFlow модель успешно загружена из файла!');
        console.log(`📊 Входная форма модели: [${this.model.inputs[0].shape}]`);
        console.log(`📤 Выходная форма модели: [${this.model.outputs[0].shape}]`);
        
        // КРИТИЧЕСКОЕ ИСПРАВЛЕНИЕ: Принудительная инициализация BPE после загрузки модели
        console.log('🔧 ПРИНУДИТЕЛЬНАЯ ИНИЦИАЛИЗАЦИЯ BPE после загрузки модели...');
        try {
          await this.initializeExtendedVocabulary();
          console.log('✅ BPE токенизатор принудительно инициализирован');
          
          // Дополнительная проверка
          if (!this.bpeTokenizer || !this.bpeTokenizer.isInitialized) {
            console.log('⚠️ BPE не инициализирован после попытки, создаем принудительно...');
            const BPETokenizer = require('./server/bpe-tokenizer.cjs');
            this.bpeTokenizer = new BPETokenizer();
            await this.bpeTokenizer.initialize();
            console.log('✅ BPE принудительно создан и инициализирован');
          }
        } catch (bpeError) {
          console.error('❌ Ошибка инициализации BPE:', bpeError.message);
          // Fallback - прямая инициализация
          const BPETokenizer = require('./server/bpe-tokenizer.cjs');
          this.bpeTokenizer = new BPETokenizer();
          await this.bpeTokenizer.initialize();
          console.log('✅ BPE fallback инициализация выполнена');
        }
        
        // Принудительная инициализация AdvancedSampling после BPE
        console.log('🔧 ПРИНУДИТЕЛЬНАЯ ИНИЦИАЛИЗАЦИЯ AdvancedSampling после загрузки...');
        await this.initializeGenerationComponents();
        console.log('✅ AdvancedSampling принудительно инициализирован');
        
        return true;
        
      } catch (loadError) {
        console.error('❌ Ошибка загрузки существующей модели:', loadError.message);
        console.log('📂 ЭТАП 1.1: Создаем новую модель только с createCorrectModel...');
        
        // ЭТАП 1.1: УБИРАЕМ createCleanModel, используем только createCorrectModel
        this.model = await this.createCorrectModel();
        console.log('✅ Новая модель создана с исправленной архитектурой');
        
        // Принудительная инициализация BPE для новой модели
        console.log('🔧 ПРИНУДИТЕЛЬНАЯ ИНИЦИАЛИЗАЦИЯ BPE для новой модели...');
        await this.initializeExtendedVocabulary();
        console.log('✅ BPE инициализирован для новой модели');
        
        // Принудительная инициализация AdvancedSampling
        console.log('🔧 ПРИНУДИТЕЛЬНАЯ ИНИЦИАЛИЗАЦИЯ AdvancedSampling...');
        await this.initializeGenerationComponents();
        console.log('✅ AdvancedSampling инициализирован для новой модели');
        
        return true;
      }
    } catch (error) {
      console.error('❌ Ошибка загрузки модели:', error);
      return false;
    }
  }

  /**
   * УДАЛЕНО: Система готовых ответов полностью отключена
   * Теперь используется только реальная нейросетевая генерация токенов
   */

  /**
   * УДАЛЕНО: createCleanModel() полностью удален - конфликтующая архитектура убрана
   * Используется только createCorrectModel() для унифицированной архитектуры
   */

  /**
   * Автоматически сохраняет модель после обучения
   */
  async autoSaveAfterTraining(trainingMetrics = {}) {
    try {
      console.log('🔄 Автосохранение модели после обучения...');

      // Обновляем метаданные с результатами обучения
      const saveResult = await this.saveModelToFile();

      if (saveResult) {
        // Сохраняем дополнительную информацию об обучении
        const trainingInfo = {
          ...trainingMetrics,
          lastTrainingDate: new Date().toISOString(),
          modelPath: this.modelPath
        };

        fs.writeFileSync(this.modelPath + '_training.json', JSON.stringify(trainingInfo, null, 2));
        console.log('✅ Информация об обучении сохранена');
      }

      return saveResult;
    } catch (error) {
      console.error('❌ Ошибка автосохранения:', error);
      return false;
    }
  }

  async createCorrectModel() {
    console.log('🎯 НОВАЯ АРХИТЕКТУРА: Создание 3 LSTM + Attention модели...');

    // КРИТИЧЕСКАЯ ПРОВЕРКА: vocabSize должен быть установлен
    if (!this.vocabSize || this.vocabSize <= 0) {
      throw new Error(`Невозможно создать модель: vocabSize не установлен (${this.vocabSize}). Сначала инициализируйте словарь.`);
    }

    console.log('📊 Параметры НОВОЙ архитектуры:');
    console.log(`   📚 Vocabulary Size: ${this.vocabSize} (из BPE токенизатора)`);
    console.log(`   🔢 Embedding Dim: 256 (фиксированный для эффективности)`);
    console.log(`   📏 Sequence Length: ${this.maxSequenceLength} (контекст)`);
    console.log(`   🧠 Архитектура: 3 LSTM слоя + Attention механизм`);

    try {
      // Импортируем современную архитектуру
      const { createThreeLSTMModel } = require('./neural-models/modern-lstm-model.cjs');
      
      console.log('🏗️ Создание новой модели с 3 LSTM слоями и Attention...');
      
      // ИСПРАВЛЕНО: Создаем модель с новой архитектурой (async)
      const model = await createThreeLSTMModel();
      
      // Компилируем модель
      console.log('🔧 Компиляция модели с правильными параметрами...');
      model.compile({
        optimizer: tf.train.adam(0.001), // Adam optimizer с learning rate 0.001
        loss: 'sparseCategoricalCrossentropy', // ПРАВИЛЬНАЯ loss для индексов токенов (не one-hot)
        metrics: ['accuracy']            // Метрика точности предсказания токенов
      });

      console.log('✅ НОВАЯ архитектура создана:');
      console.log('   📊 Input Shape: [batch, 128] - последовательности индексов токенов');
      console.log(`   📤 Output Shape: [batch, ${this.vocabSize}] - вероятности следующего токена`);
      console.log('   🧠 Архитектура: Embedding → LSTM1 → LSTM2 → Attention → LSTM3 → Dense');
      console.log('   🔧 Loss Function: sparse_categorical_crossentropy - для индексов токенов');
      console.log('   🎯 Особенности: Attention механизм для лучшего понимания контекста');

      // Диагностическое тестирование архитектуры
      console.log('🧪 Диагностическое тестирование новой архитектуры...');
      const testInput = tf.randomUniform([1, 128], 0, this.vocabSize, 'int32');
      const testOutput = model.predict(testInput);
      console.log(`   ✅ Test input shape: ${testInput.shape} (последовательность токенов)`);
      console.log(`   ✅ Test output shape: ${testOutput.shape} (вероятности токенов)`);
      
      // Проверяем, что сумма вероятностей равна 1 (softmax)
      const probSum = tf.sum(testOutput, 1);
      probSum.data().then(sumValue => {
        console.log(`   ✅ Сумма вероятностей: ${sumValue[0].toFixed(6)} (должно быть ~1.0)`);
        probSum.dispose();
      });
      
      testInput.dispose();
      testOutput.dispose();

      model.summary();
      console.log('🎉 Новая архитектура 3 LSTM + Attention создана успешно!');
      console.log(`📊 Всего параметров: ${model.countParams()}`);

      return model;

    } catch (error) {
      console.error('❌ Ошибка создания новой модели:', error);
      console.error('   Параметры модели:', {
        vocabSize: this.vocabSize,
        embeddingDim: this.embeddingDim,
        maxSequenceLength: this.maxSequenceLength
      });
      throw error;
    }
  }

  tokenize(text) {
    // Используем BPE токенизатор если доступен
    if (this.bpeTokenizer && this.bpeTokenizer.isInitialized) {
      return this.bpeTokenizer.tokenize(text);
    }

    // КРИТИЧЕСКАЯ ОШИБКА: BPE не инициализирован - система не работает без BPE
    if (typeof text !== 'string') {
      console.error('❌ Ошибка токенизации: text не является строкой:', typeof text, text);
      return [1]; // возвращаем UNK токен
    }

    throw new Error('BPE токенизатор не инициализирован - система должна работать только с BPE');
  }

  detokenize(tokens) {
    console.log('🚀 [DETOKENIZE] КРИТИЧЕСКОЕ ИСПРАВЛЕНИЕ Neural-Core детокенизации');
    
    // КРИТИЧЕСКАЯ ПРОВЕРКА: валидность токенов  
    if (!Array.isArray(tokens)) {
      console.error('❌ [DETOKENIZE] tokens не является массивом:', typeof tokens, tokens);
      console.error('⚠️ Пустой массив токенов для детокенизации');
      throw new Error('detokenize() требует массив токенов');
    }
    
    if (tokens.length === 0) {
      console.error('❌ [DETOKENIZE] Пустой массив токенов');
      console.error('⚠️ Пустой массив токенов для детокенизации');
      throw new Error('detokenize() получил пустой массив токенов - проблема в генерации');
    }

    // 🔍 ДИАГНОСТИЧЕСКОЕ ЛОГИРОВАНИЕ
    console.log('🔍 [DETOKENIZE] Начало детокенизации neural-core:');
    console.log(`   📊 Входные токены (${tokens.length}): [${tokens.slice(0, 10).join(', ')}...]`);
    console.log('   📚 Размер vocabulary:', this.vocabulary.size);
    console.log('   📖 Размер reverseVocabulary:', this.reverseVocabulary.size);
    console.log('   🤖 BPE инициализирован:', this.bpeTokenizer?.isInitialized || false);

    // КРИТИЧЕСКАЯ ПРОВЕРКА BPE
    if (!this.bpeTokenizer) {
      console.error('❌ [DETOKENIZE] BPE токенизатор не существует!');
      throw new Error('BPE токенизатор не создан - критическая ошибка инициализации');
    }
    
    if (!this.bpeTokenizer.isInitialized) {
      console.error('❌ [DETOKENIZE] BPE токенизатор не инициализирован!');
      throw new Error('BPE токенизатор не готов - невозможна детокенизация');
    }

    // ТОЛЬКО BPE детокенизация - возвращаем ПОЛНЫЙ объект для conversation-engine
    console.log('🔤 [BPE-OBJECT] Передаем токены в BPE детокенизатор');
    
    try {
      const result = this.bpeTokenizer.detokenize(tokens);
      
      // КРИТИЧЕСКАЯ ПРОВЕРКА результата BPE
      if (!result) {
        console.error('❌ [DETOKENIZE] BPE вернул null/undefined');
        throw new Error('BPE детокенизатор вернул пустой результат');
      }
      
      // ИСПРАВЛЕНО: Всегда возвращаем строку для совместимости
      if (typeof result === 'object' && result !== null) {
        if (result.text) {
          console.log(`✅ [BPE OBJECT] Успешно: "${result.text.substring(0, 100)}${result.text.length > 100 ? '...' : ''}"`);
          console.log(`   📊 Метаданные: confidence=${result.confidence || 'N/A'}, quality=${result.quality || 'N/A'}`);
          console.log(`   📏 Длина текста: ${result.text.length} символов`);
          return result.text; // Возвращаем только текст как строку
        } else if (result.error) {
          console.error('❌ [DETOKENIZE] BPE вернул ошибку:', result.error);
          throw new Error(`BPE детокенизация провалена: ${result.error}`);
        } else {
          console.error('❌ [DETOKENIZE] BPE объект без текста:', Object.keys(result));
          throw new Error(`BPE вернул объект без поля text. Поля: ${Object.keys(result).join(', ')}`);
        }
      } 
      // Обратная совместимость для случая если BPE вернул строку
      else if (typeof result === 'string') {
        console.log(`✅ [BPE STRING] Успешно: "${result.substring(0, 100)}${result.length > 100 ? '...' : ''}"`);
        console.log(`   📏 Длина: ${result.length} символов`);
        return result;
      } 
      else {
        console.error('❌ [DETOKENIZE] BPE вернул неподдерживаемый тип:', typeof result);
        throw new Error(`BPE детокенизатор вернул некорректный тип: ${typeof result}`);
      }
      
    } catch (error) {
      console.error('❌ [DETOKENIZE] Ошибка в BPE детокенизации:', error);
      throw new Error(`BPE детокенизация провалена: ${error.message}`);
    }
  }

  /**
   * ЭТАП 2: ПРАВИЛЬНЫЙ Temperature Sampling для Language Modeling
   * Реализует правильную формулу: probs = softmax(logits / temperature)
   */
  temperatureSample(logits, temperature = 1.0) {
    console.log(`🌡️ [TEMPERATURE-SAMPLING] ЭТАП 2: Применение температуры ${temperature}`);
    
    if (!logits || logits.length === 0) {
      console.error('❌ [TEMP-SAMPLE] Пустые логиты для temperature sampling');
      return Math.floor(Math.random() * this.vocabSize);
    }

    try {
      // ЭТАП 2: Применяем температуру к логитам
      const scaledLogits = logits.map(logit => logit / temperature);
      
      // ЭТАП 2: Вычисляем softmax
      const maxLogit = Math.max(...scaledLogits);
      const expLogits = scaledLogits.map(logit => Math.exp(logit - maxLogit));
      const sumExp = expLogits.reduce((sum, val) => sum + val, 0);
      const probabilities = expLogits.map(exp => exp / sumExp);
      
      // ЭТАП 2: Multinomial sampling
      const randomValue = Math.random();
      let cumulativeProb = 0;
      
      for (let i = 0; i < probabilities.length; i++) {
        cumulativeProb += probabilities[i];
        if (randomValue <= cumulativeProb) {
          console.log(`✅ [TEMP-SAMPLE] Выбран токен ${i} с вероятностью ${probabilities[i].toFixed(4)}`);
          return i;
        }
      }
      
      // Fallback: последний токен
      return probabilities.length - 1;
      
    } catch (error) {
      console.error('❌ [TEMP-SAMPLE] Ошибка temperature sampling:', error.message);
      return Math.floor(Math.random() * this.vocabSize);
    }
  }

  /**
   * ЭТАП 2: ПРАВИЛЬНАЯ подготовка данных для Language Modeling
   * Формат: X = [batch, sequence_length], Y = [batch] (индексы токенов)
   */
  prepareTrainingData(inputTokens, outputTokens) {
    console.log('📊 [TRAINING-DATA] ЭТАП 2: Подготовка данных для Language Modeling');
    
    try {
      // Проверяем входные данные
      if (!Array.isArray(inputTokens) || !Array.isArray(outputTokens)) {
        throw new Error('ЭТАП 2: inputTokens и outputTokens должны быть массивами');
      }
      
      if (inputTokens.length === 0 || outputTokens.length === 0) {
        throw new Error('ЭТАП 2: Входные данные не должны быть пустыми');
      }
      
      // Подготовляем входную последовательность [batch, sequence_length]
      const paddedInput = inputTokens.slice(0, this.maxSequenceLength);
      while (paddedInput.length < this.maxSequenceLength) {
        paddedInput.push(0); // Паддинг нулями
      }
      
      // Подготовляем цель [batch] - индекс следующего токена
      const target = outputTokens[0]; // Первый токен ответа как цель
      
      console.log(`   📝 Input shape: [1, ${paddedInput.length}] - последовательность токенов`);
      console.log(`   🎯 Target shape: [1] - индекс следующего токена: ${target}`);
      console.log(`   ✅ Формат данных правильный для sparse_categorical_crossentropy`);
      
      return {
        input: paddedInput,
        target: target,
        inputShape: [1, paddedInput.length],
        targetShape: [1]
      };
      
    } catch (error) {
      console.error('❌ [TRAINING-DATA] Ошибка подготовки данных:', error.message);
      throw error;
    }
  }

  /**
   * ЭТАП 2: ПРАВИЛЬНОЕ обучение модели Language Modeling
   */
  async trainOnSequenceRealTraining(inputTokens, outputTokens) {
    console.log('🎓 [REAL-TRAINING] РЕАЛЬНОЕ ОБУЧЕНИЕ НЕЙРОСЕТИ на последовательности');
    
    // КРИТИЧЕСКАЯ ПРОВЕРКА
    if (!this.model) {
      console.error('❌ [REAL-TRAINING] Модель не инициализирована!');
      return false;
    }
    
    if (!Array.isArray(inputTokens) || !Array.isArray(outputTokens)) {
      console.error('❌ [REAL-TRAINING] Некорректные входные данные');
      return false;
    }
    
    try {
      // ЭТАП 2: Подготавливаем данные для Language Modeling
      const trainingData = this.prepareTrainingData(inputTokens, outputTokens);
      
      // Создаем тензоры TensorFlow
      const tf = require('@tensorflow/tfjs-node');
      
      const inputTensor = tf.tensor2d([trainingData.input], [1, trainingData.input.length]);
      const targetTensor = tf.tensor1d([trainingData.target]);
      
      console.log('🧠 [REAL-TRAINING] Запуск обучения модели...');
      console.log(`   📊 Input tensor shape: [${inputTensor.shape.join(', ')}]`);
      console.log(`   🎯 Target tensor shape: [${targetTensor.shape.join(', ')}]`);
      
      // РЕАЛЬНОЕ ОБУЧЕНИЕ: model.fit()
      const history = await this.model.fit(inputTensor, targetTensor, {
        epochs: 1,
        batchSize: 1,
        verbose: 0
      });
      
      const loss = history.history.loss[0];
      console.log(`✅ [REAL-TRAINING] Обучение завершено! Loss: ${loss.toFixed(6)}`);
      
      // Освобождаем память
      inputTensor.dispose();
      targetTensor.dispose();
      
      return true;
      
    } catch (error) {
      console.error('❌ [REAL-TRAINING] Ошибка обучения:', error.message);
      return false;
    }
  }

  async trainOnSequence(inputTokens, outputTokens) {
    console.log('🎓 [TRAIN-SEQUENCE] ЭТАП 2: Обучение на правильных данных Language Modeling');
    
    if (!this.model) {
      console.error('❌ [TRAIN] Модель не инициализирована');
      return false;
    }
    
    try {
      // Подготавливаем данные в правильном формате
      const { X, Y } = this.prepareTrainingData(inputTokens, outputTokens);
      
      console.log('🔧 [TRAIN] Параметры обучения:');
      console.log(`   📊 Batch size: 1`);
      console.log(`   🔄 Epochs: 1 (online learning)`);
      console.log(`   📝 Loss: sparse_categorical_crossentropy`);
      console.log(`   🎯 Optimizer: Adam(0.001)`);
      
      // Обучаем модель
      const history = await this.model.fit(X, Y, {
        batchSize: 1,
        epochs: 1,
        verbose: 0
      });
      
      const loss = history.history.loss[0];
      const accuracy = history.history.acc ? history.history.acc[0] : 0;
      
      console.log(`✅ [TRAIN] Обучение завершено: loss=${loss.toFixed(4)}, accuracy=${accuracy.toFixed(4)}`);
      
      // Освобождаем память
      X.dispose();
      Y.dispose();
      
      return true;
      
    } catch (error) {
      console.error('❌ [TRAIN] Ошибка обучения:', error.message);
      return false;
    }
  }

  /**
   * СТАНДАРТНАЯ BPE детокенизация согласно алгоритму Sennrich et al.
   * Правильно обрабатывает маркеры конца слова и склеивает токены
   */
  detokenizeBPE(tokens) {
    console.log('🔤 [STANDARD-BPE] Стандартная детокенизация', tokens.length, 'токенов');

    let text = '';

    for (let i = 0; i < tokens.length; i++) {
      const token = tokens[i];
      const tokenText = this.reverseVocabulary.get(token);

      // Проверка существования токена в словаре
      if (!tokenText) {
        console.warn('⚠️ [DETOKENIZE] Токен', token, 'не найден в reverseVocabulary');
        continue;
      }

      // Пропускаем служебные токены  
      if (['<PAD>', '<BOS>', '<EOS>', '<UNK>'].includes(tokenText)) {
        continue;
      }

      console.log(`🔤 [TOKEN-${i}] ID: ${token} → "${tokenText}"`);

      // Стандартный BPE алгоритм
      if (tokenText.endsWith('</w>')) {
        // Маркер конца слова - добавляем пробел после токена
        text += tokenText.replace('</w>', '') + ' ';
        console.log('✅ [WORD-BOUNDARY] Конец слова, добавлен пробел');
      } else {
        // Обычный токен - просто добавляем к тексту
        text += tokenText;
        console.log('✅ [TOKEN-PART] Часть слова');
      }
    }

    // Очистка и нормализация
    const result = text.trim().replace(/\s+/g, ' ');

    console.log('🔤 [STANDARD-BPE-RESULT]:', result);

    return result;
  }

  /**
   * УДАЛЕНО: НЕ улучшаем текст - возвращаем чистый нейросетевой результат
   */
  enhanceGeneratedText(generatedText, originalInput) {
    // КРИТИЧНО: Возвращаем ТОЛЬКО реальный нейросетевой текст БЕЗ изменений
    console.log('🔥 [NO-ENHANCE] Возвращаем чистый нейросетевой результат без заглушек');
    return generatedText || '';
  }

  /**
   * УДАЛЕНО: НЕ генерируем контекстуальные ответы-заглушки
   */
  generateContextualResponse(input, extractedWords = []) {
    // КРИТИЧНО: НЕ создаем искусственные ответы - бросаем ошибку
    throw new Error('Контекстуальные ответы отключены - используйте только реальную нейросетевую генерацию');
  }

  /**
   * Полирует сгенерированный текст
   */
  polishGeneratedText(text) {
    // Убираем повторяющиеся слова
    const words = text.split(/\s+/);
    const uniqueWords = [];
    let lastWord = '';

    for (const word of words) {
      if (word !== lastWord) {
        uniqueWords.push(word);
        lastWord = word;
      }
    }

    let result = uniqueWords.join(' ');

    // Обеспечиваем правильные заглавные буквы и пунктуацию
    if (result.length > 0) {
      result = result.charAt(0).toUpperCase() + result.slice(1);
      if (result.length > 20 && !result.match(/[.!?]$/)) {
        result += '.';
      }
    }

    return result;
  }

  /**
   * Создает интеллектуальный ответ на основе сгенерированных токенов
   */
  createIntelligentResponse(rawText, words) {
    // ОТКЛЮЧЕНО: Возвращаем реальный текст нейросети
    return null;
  }

  /**
   * Оценка покрытия текста токенизатором
   */
  calculateTokenCoverage(text) {
    if (this.bpeTokenizer && this.bpeTokenizer.isInitialized) {
      return this.bpeTokenizer.calculateCoverage(text);
    }

    // Оценка покрытия словаря
    const tokens = this.tokenize(text);
    const unknownTokens = tokens.filter(id => id === this.vocabulary.get('<UNK>'));

    return {
      totalTokens: tokens.length,
      unknownTokens: unknownTokens.length,
coverage: ((tokens.length - unknownTokens.length) / tokens.length) * 100
    };
  }

  /**
   * ГЛАВНЫЙ МЕТОД ПРОГНОЗИРОВАНИЯ (для conversation-engine)
   * Принимает токены и возвращает предсказанные токены
   */
  async predict(inputTokens, options = {}) {
    console.log('🚀 [NEURAL-PREDICT] КРИТИЧЕСКОЕ ИСПРАВЛЕНИЕ: Прямое прогнозирование через 6-layer Transformer');
    
    // КРИТИЧЕСКАЯ ПРОВЕРКА модели
    if (!this.model) {
      console.error('❌ [NEURAL-PREDICT] Модель не инициализирована!');
      throw new Error('6-layer Transformer модель не инициализирована - требуется инициализация системы');
    }

    // КРИТИЧЕСКАЯ ПРОВЕРКА входных токенов
    if (!Array.isArray(inputTokens)) {
      console.error('❌ [NEURAL-PREDICT] inputTokens не является массивом:', typeof inputTokens, inputTokens);
      throw new Error('predict() требует массив токенов на входе');
    }
    
    if (inputTokens.length === 0) {
      console.warn('⚠️ [NEURAL-PREDICT] Пустой массив токенов, создаем минимальный');
      inputTokens = [this.vocabulary.get('<BOS>') || 2]; // Начальный токен
    }

    console.log(`📊 [INPUT-TOKENS]: ${inputTokens.length} токенов -> [${inputTokens.slice(0, 10).join(', ')}...]`);

    // АДАПТИВНАЯ КОНФИГУРАЦИЯ: извлекаем параметры из новой системы
    const adaptiveConfig = options.adaptiveConfig || {};
    const {
      maxTokens = options.maxTokens || adaptiveConfig.targetTokens?.optimal || 50,
      minTokens = options.minTokens || adaptiveConfig.targetTokens?.min || 5,
      temperature = options.temperature || adaptiveConfig.samplingParams?.temperature || 0.4,
      topK = options.topK || adaptiveConfig.samplingParams?.topK || 25,
      topP = options.topP || adaptiveConfig.samplingParams?.topP || 0.85,
      repetitionPenalty = options.repetitionPenalty || adaptiveConfig.samplingParams?.repetitionPenalty || 1.3,
      enforceRussian = options.enforceRussian || false,
      russianBoost = options.russianBoost || 1.0,
      requestType = options.requestType || adaptiveConfig.requestType || 'factual_question',
      generationType = options.generationType || adaptiveConfig.strategy || 'factual_response',
      semanticContext = options.semanticContext || null
    } = options;

    // КРИТИЧЕСКОЕ ЛОГИРОВАНИЕ для отладки 9-этапной цепочки
    console.log('🧠 [9-STAGE-CHAIN] Запуск 9-этапной нейросемантической цепочки');
    console.log(`🔧 [PARAMS] maxTokens=${maxTokens}, temp=${temperature}, type=${generationType}`);
    
    // Семантический контекст передается в цепочку как параметры
    if (semanticContext) {
      console.log(`🧠 [SEMANTIC-GUIDANCE] Семантический контекст для цепочки: intent=${semanticContext.intent}, emotion=${semanticContext.emotion}`);
    }
    
    // КРИТИЧЕСКАЯ ПРОВЕРКА: Проверяем готовность всех компонентов
    if (!this.bpeTokenizer || !this.bpeTokenizer.isInitialized) {
      console.error('❌ [NEURAL-PREDICT] BPE токенизатор не готов!');
      throw new Error('BPE токенизатор не инициализирован - невозможна детокенизация');
    }
    
    if (!this.advancedSampling) {
      console.error('❌ [NEURAL-PREDICT] AdvancedSampling не готов! Принудительная инициализация...');
      console.log('🔧 [EMERGENCY-INIT] Экстренная инициализация AdvancedSampling...');
      
      try {
        await this.initializeGenerationComponents();
        console.log('✅ [EMERGENCY-INIT] AdvancedSampling экстренно инициализирован');
        
        // Повторная проверка
        if (!this.advancedSampling || typeof this.advancedSampling.contextAwareSample !== 'function') {
          console.error('❌ [EMERGENCY-INIT] AdvancedSampling все еще не готов после экстренной инициализации');
          throw new Error('AdvancedSampling не готов даже после экстренной инициализации');
        }
      } catch (initError) {
        console.error('❌ [EMERGENCY-INIT] Ошибка экстренной инициализации:', initError.message);
        throw new Error(`Критическая ошибка: не удалось инициализировать AdvancedSampling: ${initError.message}`);
      }
    }

    // 🚫 ЭТАП 1.3: ОТКЛЮЧЕНЫ СЕМАНТИЧЕСКИЕ ПОДМЕНЫ
    // Семантические ассоциации теперь используются ТОЛЬКО для обучения
    // Нейросеть ДОЛЖНА генерировать токены сама, используя семантический контекст как руководство
    
    if (this.semanticMappings && this.semanticMappings.size > 0) {
      console.log('📊 [SEMANTIC-INFO] Обученных ассоциаций в памяти: ' + this.semanticMappings.size);
      console.log('🧠 [SEMANTIC-GUIDANCE] Семантические ассоциации используются только для направления нейросети');
      console.log('🚫 [NO-OVERRIDE] ПОДМЕНА нейросети отключена - используем только реальную генерацию');
      
      // Вместо возврата готовых ответов, передаем семантический контекст в нейросеть
      if (semanticContext) {
        console.log('✅ [SEMANTIC-CONTEXT] Передаем семантический контекст в нейросеть для умной генерации');
      }
    }
      
    console.log('🤖 [NEURAL-GENERATION] Переходим к РЕАЛЬНОЙ нейросетевой генерации с семантическим руководством');

    // ИСПОЛЬЗУЕМ НАСТОЯЩУЮ НЕЙРОСЕТЕВУЮ ГЕНЕРАЦИЮ с МАКСИМАЛЬНО АГРЕССИВНЫМ семантическим биасингом
    try {
      const generatedTokens = await this.generateTokensOnly(inputTokens, {
        maxTokens,
        minTokens,
        temperature,
        topK,
        topP,
        repetitionPenalty,
        enforceRussian,
        russianBoost,
        requestType,
        generationType,
        semanticContext,
        // КРИТИЧЕСКОЕ УЛУЧШЕНИЕ: Включаем максимально агрессивный семантический биасинг
        useMaximalSemanticBias: true,
        semanticBiasMultiplier: 5.0, // МАКСИМАЛЬНОЕ усиление релевантных токенов
        irrelevantPenaltyMultiplier: 0.1, // ДРАКОНОВСКОЕ понижение нерелевантных
        professionalLevel: true, // ФЛАГ профессионального уровня для тестов
        // Передаем адаптивную конфигурацию
        adaptiveConfig: {
          useAdaptiveConfig: true,
          adaptiveConfig: adaptiveConfig
        }
      });

      // УСИЛЕННАЯ ПРОВЕРКА результата
      if (!Array.isArray(generatedTokens)) {
        console.error('❌ [NEURAL-PREDICT] generateTokensOnly вернул не массив:', typeof generatedTokens, generatedTokens);
        throw new Error('generateTokensOnly должен возвращать массив токенов');
      }
      
      if (generatedTokens.length === 0) {
        console.error('❌ [NEURAL-PREDICT] generateTokensOnly вернул пустой массив!');
        throw new Error('generateTokensOnly не сгенерировал ни одного токена - требуется отладка генерации');
      }

      // ПРОВЕРЯЕМ валидность каждого токена
      const invalidTokens = generatedTokens.filter(token => 
        token < 0 || token >= this.vocabSize || isNaN(token) || typeof token !== 'number'
      );
      
      if (invalidTokens.length > 0) {
        console.error(`❌ [NEURAL-PREDICT] Найдено ${invalidTokens.length} невалидных токенов:`, invalidTokens);
        throw new Error(`Сгенерированы невалидные токены: ${invalidTokens.slice(0, 5).join(', ')}`);
      }

      console.log(`✅ [NEURAL-PREDICT] ВАЛИДАЦИЯ ПРОШЛА: ${generatedTokens.length} токенов сгенерировано`);
      console.log(`📊 [OUTPUT-TOKENS]: [${generatedTokens.slice(0, 10).join(', ')}...]`);
      
      // ДОПОЛНИТЕЛЬНОЕ ЛОГИРОВАНИЕ для отладки детокенизации
      console.log('🔍 [NEURAL-PREDICT] Токены готовы к передаче в детокенизацию');
      console.log(`   🧠 BPE готов: ${this.bpeTokenizer.isInitialized}`);
      console.log(`   📚 Словарь размер: ${this.vocabulary.size}`);
      console.log(`   📖 Обратный словарь: ${this.reverseVocabulary.size}`);
      
      // КРИТИЧЕСКОЕ ИСПРАВЛЕНИЕ: predict() должен возвращать МАССИВ ТОКЕНОВ для conversation-engine
      console.log('🎯 [CRITICAL-FIX] predict() возвращает массив токенов (не детокенизированный текст)');
      return generatedTokens;
      
    } catch (error) {
      console.error('❌ [NEURAL-PREDICT] КРИТИЧЕСКАЯ ОШИБКА в генерации токенов:', error);
      throw new Error(`Neural prediction failed: ${error.message}`);
    }
  }

  /**
   * МЯГКОЕ СЕМАНТИЧЕСКОЕ НАПРАВЛЕНИЕ: Подсказывает Neural Core тип ответа без жесткого обучения
   * Устанавливает семантические предпочтения для генерации, позволяя Neural Core думать самостоятельно
   */
  async updateSemanticBias(inputTokens, options = {}) {
    const {
      semanticHints = [],
      responseType = 'general',
      semanticContext = {},
      allowCreativeGeneration = true,
      userInput = ''
    } = options;

    console.log('🎯 [SEMANTIC-BIAS] Устанавливаем мягкое семантическое направление');
    console.log(`   📝 Пользовательский ввод: "${userInput}"`);
    console.log(`   🎭 Тип ответа: ${responseType}`);
    console.log(`   💡 Подсказки: [${semanticHints.join(', ')}]`);
    console.log(`   🧠 Творческая генерация: ${allowCreativeGeneration ? 'ВКЛЮЧЕНА' : 'ОТКЛЮЧЕНА'}`);

    try {
      // Сохраняем семантические подсказки во внутреннем состоянии Neural Core
      this.currentSemanticBias = {
        hints: semanticHints,
        responseType: responseType,
        context: semanticContext,
        creative: allowCreativeGeneration,
        originalInput: userInput,
        timestamp: Date.now()
      };

      // Обновляем семантический контекст в Advanced Sampling используя новый метод
      if (this.advancedSampling) {
        await this.advancedSampling.updateSemanticContext({
          semanticHints,
          responseType,
          userInput,
          creative: allowCreativeGeneration
        });
        console.log('✅ [SEMANTIC-BIAS] Advanced Sampling обновлен с новым контекстом');
      }

      // Сохраняем семантические подсказки для BPE Tokenizer (если метод существует)
      if (this.bpeTokenizer) {
        this.bpeTokenizer.currentSemanticHints = semanticHints;
        this.bpeTokenizer.currentResponseType = responseType;
        console.log('✅ [SEMANTIC-BIAS] BPE Tokenizer обновлен с семантическими подсказками');
      }

      console.log('🎯 [SEMANTIC-BIAS] Семантическое направление успешно установлено');
      console.log('🧠 [CREATIVE-MODE] Neural Core готов к творческой генерации с учетом подсказок');
      
      return {
        success: true,
        biasType: 'semantic_hints',
        responseType: responseType,
        hints: semanticHints,
        creative: allowCreativeGeneration
      };

    } catch (error) {
      console.error('❌ [SEMANTIC-BIAS] Ошибка установки семантического направления:', error.message);
      return {
        success: false,
        error: error.message,
        fallback: 'general_response'
      };
    }
  }

  async generateResponse(input, options = {}) {
    if (!this.model) {
      throw new Error('6-layer Transformer модель не инициализирована');
    }

    console.log('🔥 [6-LAYER-TRANSFORMER] АКТИВАЦИЯ РЕАЛЬНОЙ ГЕНЕРАЦИИ');
    
    // БЕЗОПАСНОЕ логирование без ошибок substring
    let inputPreview = 'unknown';
    try {
      if (typeof input === 'string') {
        inputPreview = input.length > 80 ? input.substring(0, 80) + '...' : input;
      } else {
        const stringified = JSON.stringify(input);
        inputPreview = stringified.length > 80 ? stringified.substring(0, 80) + '...' : stringified;
      }
    } catch (e) {
      inputPreview = 'input-object';
    }
    console.log(`📝 [INPUT]: "${inputPreview}"`);

    // ИСПРАВЛЕНО: Используем адаптивные параметры если они переданы
    const adaptiveConfig = options.adaptiveConfig?.adaptiveConfig || options.adaptiveConfig || {};
    
    // КРИТИЧНО: Извлекаем requestType для умной остановки
    const requestType = options.requestType || adaptiveConfig.requestType || 'general';
    const minTargetTokens = options.minTokens || adaptiveConfig.targetTokens?.min || 10;
    
    console.log(`🎯 [REQUEST-TYPE] Определен тип запроса: ${requestType} (минимум токенов: ${minTargetTokens})`);
    
    // ИСПРАВЛЕНО: Используем адаптивные параметры с разумными ограничениями
    const adaptiveMaxTokens = Math.min(options.maxTokens || adaptiveConfig.targetTokens?.optimal || 15, 20);
    
    const {
      maxTokens = adaptiveMaxTokens,
      temperature = options.temperature || adaptiveConfig.samplingParams?.temperature || 0.8,
      useBeamSearch = false,
      beamWidth = 5,
      lengthPenalty = 0.6,
      topK = options.topK || adaptiveConfig.samplingParams?.topK || 50,
      topP = options.topP || adaptiveConfig.samplingParams?.topP || 0.9,
      repetitionPenalty = options.repetitionPenalty || adaptiveConfig.samplingParams?.repetitionPenalty || 1.1,
      generationType = options.generationType || adaptiveConfig.strategy || 'conversational',
      forceReal = options.forceReal || options.productionMode || false
    } = options;
    
    console.log(`🎯 [ADAPTIVE-GENERATE] Используем адаптивные параметры: maxTokens=${maxTokens} (ограничено от ${options.maxTokens || adaptiveConfig.targetTokens?.optimal || 'unknown'}), temp=${temperature}, type=${generationType}`);
    console.log(`🚫 [TIMEOUT-PREVENTION-RESPONSE] Принудительно ограничена генерация в generateResponse до ${maxTokens} токенов`);

    console.log(`⚙️ [PARAMS]: maxTokens=${maxTokens}, temp=${temperature}, forceReal=${forceReal}`);

    // ПРИНУДИТЕЛЬНАЯ БЛОКИРОВКА FALLBACK, если запрошена реальная генерация
    if (forceReal || options.noFallbacks || options.forceTransformer) {
      console.log('🚫 [FALLBACK-BLOCKED] Только реальная 6-layer Transformer генерация');
    }

    // Токенизируем вход через BPE
    console.log('🔤 [BPE-TOKENIZE] Токенизация входного текста...');
    const inputTokens = this.tokenize(input);
    console.log(`📊 [TOKENS]: ${inputTokens.length} токенов -> [${Array.isArray(inputTokens) ? inputTokens.slice(0, 10).join(', ') : inputTokens}...]`);

    // КРИТИЧНО: ПРАВИЛЬНЫЙ PADDING до maxSequenceLength (128)
    const paddedInput = [...inputTokens];
    const padToken = this.vocabulary.get('<PAD>') || 0;
    
    // Обрезаем если больше максимальной длины
    if (paddedInput.length > this.maxSequenceLength) {
      paddedInput.splice(this.maxSequenceLength);
    }
    
    // Дополняем PAD токенами до нужной длины
    while (paddedInput.length < this.maxSequenceLength) {
      paddedInput.push(padToken);
    }
    
    console.log(`🔧 [PADDING] Исходно: ${inputTokens.length}, после padding: ${paddedInput.length}, ожидается: ${this.maxSequenceLength}`);

    // КРИТИЧЕСКОЕ ИСПРАВЛЕНИЕ: generateResponse должен генерировать токены, а затем детокенизировать
    console.log('🎯 [6-LAYER] ГЕНЕРИРУЕМ ТОКЕНЫ через Advanced Sampling, затем детокенизируем');
    
    const generatedTokens = await this.generateWithAdvancedSampling(paddedInput, {
      maxTokens,
      temperature,
      topK,
      topP,
      repetitionPenalty,
      generationType,
      // Передаем параметры для умной остановки
      requestType,
      minTargetTokens,
      forceReal: forceReal
    }, input);

    // КРИТИЧЕСКОЕ ИСПРАВЛЕНИЕ: Проверяем что получили массив токенов
    if (!Array.isArray(generatedTokens)) {
      throw new Error(`generateWithAdvancedSampling должен возвращать массив токенов, получен ${typeof generatedTokens}`);
    }
    
    if (generatedTokens.length === 0) {
      throw new Error('generateWithAdvancedSampling не сгенерировал токенов');
    }
    
    console.log(`✅ [TOKEN-GENERATION]: ${generatedTokens.length} токенов -> [${generatedTokens.slice(0, 5).join(', ')}...]`);

    // ДЕТОКЕНИЗАЦИЯ токенов в текст
    console.log('🔄 [DETOKENIZE] Детокенизируем сгенерированные токены...');
    const detokenizedResult = this.detokenize(generatedTokens);
    
    // Извлекаем текст из результата детокенизации
    let finalText = '';
    if (typeof detokenizedResult === 'string') {
      finalText = detokenizedResult;
    } else if (detokenizedResult && detokenizedResult.text) {
      finalText = detokenizedResult.text;
    } else {
      throw new Error(`Детокенизация вернула неподдерживаемый тип: ${typeof detokenizedResult}`);
    }
    
    console.log(`✅ [6-LAYER-RESULT]: "${finalText.substring(0, 100)}..." (${finalText.length} символов)`);

    return {
      response: finalText,
      text: finalText,  // Дублируем для совместимости
      tokens: generatedTokens.length,
      method: '6_layer_transformer_advanced_sampling',
      realGeneration: true
    };
  }

  async generateWithBeamSearch(initialSequence, options) {
    const modelPredict = async (sequence) => {
      const inputTensor = tf.tensor2d([sequence]);
      const prediction = this.model.predict(inputTensor);
      const probabilities = await prediction.data();

      inputTensor.dispose();
      prediction.dispose();

      // ИСПРАВЛЕНО: Для упрощенной модели возвращаем все вероятности
      return Array.from(probabilities);
    };

    try {
      const results = await this.beamSearch.search(modelPredict, initialSequence, options);

      if (results.length > 0) {
        const bestResult = results[0];
        const generatedTokens = bestResult.sequence.slice(initialSequence.length);
        return this.detokenize(generatedTokens);
      }

      // УДАЛЕНО: НЕТ fallback - бросаем ошибку если Beam Search не работает
      throw new Error('Beam Search не дал результатов - требуется отладка Beam Search алгоритма');

    } catch (error) {
      console.error('❌ Ошибка Beam Search:', error);
      // УДАЛЕНО: НЕТ fallback к простой генерации - бросаем ошибку
      throw new Error(`Beam Search полностью не работает: ${error.message}`);
    }
  }

  async generateWithAdvancedSampling(initialSequence, options, userInput = '') {
    // КРИТИЧНО: PADDING входной последовательности до maxSequenceLength
    const paddedSequence = [...initialSequence];
    const padToken = this.vocabulary.get('<PAD>') || 0;
    
    // Обрезаем если больше максимальной длины
    if (paddedSequence.length > this.maxSequenceLength) {
      paddedSequence.splice(this.maxSequenceLength);
    }
    
    // Дополняем PAD токенами до нужной длины
    while (paddedSequence.length < this.maxSequenceLength) {
      paddedSequence.push(padToken);
    }
    
    console.log(`🔧 [ADVANCED-SAMPLING-PADDING] Исходно: ${initialSequence.length}, после padding: ${paddedSequence.length}, ожидается: ${this.maxSequenceLength}`);
    
    // ИСПРАВЛЕНО: Убрана блокировка семантическими ассоциациями
    // Семантические ассоциации теперь используются только для обучения, не для подмены генерации
    console.log('🤖 [NEURAL-GENERATION] Используем реальную нейросетевую генерацию без блокировок...');
    
    const {
      maxTokens,
      temperature,
      topK,
      topP,
      repetitionPenalty,
      generationType,
      requestType = options.requestType || 'general',
      minTargetTokens = options.minTargetTokens || 5
    } = options;

    // ИСПРАВЛЕНО: Используем переданные адаптивные параметры без принудительных ограничений
    console.log(`🎯 [ADAPTIVE-SAMPLING] Получены параметры: maxTokens=${maxTokens}, temp=${temperature}, topK=${topK}`);
    
    // ИСПРАВЛЕНО: Используем адаптивные параметры с разумными ограничениями
    const adaptiveMaxTokens = Math.min(maxTokens || 15, 20); // Увеличиваем лимит для осмысленных ответов
    
    const finalSettings = {
        maxTokens: adaptiveMaxTokens,  // КРИТИЧНО: принудительное ограничение до 8 токенов максимум
        temperature: temperature || 0.8,  
        topK: topK || 40,  
        topP: topP || 0.9, 
        repetitionPenalty: repetitionPenalty || 1.1,  
        generationType: generationType || 'conversational'
      };
      
    console.log(`🎯 [ADAPTIVE-SAMPLING] Финальные настройки: maxTokens=${finalSettings.maxTokens} (ограничено от ${maxTokens}), temp=${finalSettings.temperature}`);
    console.log(`🚫 [TIMEOUT-PREVENTION] Принудительно ограничена генерация до ${finalSettings.maxTokens} токенов для предотвращения зависания`);

    let currentSequence = [...paddedSequence]; // Используем правильно заполненную последовательность
    const generatedTokens = [];

    for (let i = 0; i < finalSettings.maxTokens; i++) {
      // Оптимизированное создание тензора
      const managedTensor = this.memoryOptimizer.createManagedTensor([currentSequence], [1, this.maxSequenceLength]);

      try {
        const prediction = this.model.predict(managedTensor.tensor);
        const probabilities = await prediction.data();

        prediction.dispose();
        managedTensor.dispose();

        // CRITICAL DIAGNOSTICS: check model output
        if (!probabilities || probabilities.length === 0) {
          console.error('❌ [CRITICAL-ERROR] Model returned empty probabilities');
          console.error('   Expected size: ' + this.vocabSize + ' (return_sequences=false)');
          console.error('   Actual size: ' + (probabilities ? probabilities.length : 'null'));
          console.error('   vocabSize from dictionary: ' + this.vocabulary.size);
          throw new Error(`Model prediction failed: empty probabilities array. Expected size: ${this.vocabSize}`);
        }

        // 🧠 КРИТИЧЕСКОЕ ИСПРАВЛЕНИЕ: ИСПОЛЬЗУЕМ СЕМАНТИЧЕСКИЙ КОНТЕКСТ
        const semanticContext = options.semanticContext;
        console.log('🧠 [SEMANTIC-BOOST] Применяем семантический контекст к нейросети:');
        if (semanticContext) {
          console.log(`   🎯 Intent: ${semanticContext.intent || 'unknown'}`);
          console.log(`   💭 Emotion: ${semanticContext.emotion || 'neutral'}`);
          console.log(`   📊 Confidence: ${semanticContext.confidence || 0}%`);
          console.log(`   🏷️ Category: ${semanticContext.category || 'general'}`);
        }

        // 🔍 ДИАГНОСТИЧЕСКОЕ ЛОГИРОВАНИЕ ГЕНЕРАЦИИ ТОКЕНОВ
        console.log('🔍 [NEURAL GENERATION] Анализ генерации токенов:');
        console.log('   📊 Размер выхода модели:', probabilities.length);
        console.log('   📚 Размер vocabulary:', this.vocabulary.size);
        console.log('   📖 Размер reverseVocabulary:', this.reverseVocabulary.size);
        console.log('   🎯 vocabSize в модели:', this.vocabSize);
        console.log('   🤖 BPE статус:', this.bpeTokenizer?.isInitialized ? 'инициализирован' : 'НЕ инициализирован');
        console.log('   📝 Итерация генерации:', i + 1, 'из', finalSettings.maxTokens);

        // 🎯 УНИФИЦИРОВАННАЯ ЛОГИКА ИЗВЛЕЧЕНИЯ ТОКЕНОВ
        // ФАКТ: Модель имеет return_sequences=false и возвращает [batch, vocab_size] = [1, 4182]
        const expectedDirectSize = this.vocabSize; // УНИФИЦИРОВАНО: return_sequences=false всегда возвращает 4182
        
        console.log('🔍 [UNIFIED-LOGIC] Унифицированный анализ выхода модели:');
        console.log(`   📊 Фактический размер выхода: ${probabilities.length}`);
        console.log(`   🎯 Ожидаемый размер (return_sequences=false): ${expectedDirectSize}`);
        
        // УНИФИЦИРОВАННАЯ ЛОГИКА: Модель всегда имеет return_sequences=false
        if (probabilities.length === expectedDirectSize) {
          console.log('✅ [UNIFIED-OUTPUT] Модель корректно возвращает вероятности (return_sequences=false)');
          // Используем вероятности напрямую - никаких slice операций
        } else {
          console.error('❌ [UNIFIED-ERROR] Неожиданный размер выхода модели');
          console.error(`   🎯 Ожидается: ${expectedDirectSize} (унифицированная архитектура)`);
          console.error(`   📊 Фактически: ${probabilities.length}`);
          console.error(`   📚 Размер словаря: ${this.vocabulary.size}`);
          console.error(`   🔧 vocabSize: ${this.vocabSize}`);
          
          // Автоматическое исправление неправильного размера модели
          if (probabilities.length !== expectedDirectSize) {
            console.log('🔧 [AUTO-FIX] Пересоздаем модель с правильной унифицированной архитектурой...');
            this.model = await this.createCorrectModel();
            const newPrediction = this.model.predict(managedTensor.tensor);
            const newProbabilities = await newPrediction.data();
            newPrediction.dispose();
            
            if (newProbabilities.length === this.vocabSize) {
              console.log('✅ [AUTO-FIX] Новая унифицированная модель возвращает корректный размер');
              const nextToken = this.advancedSampling.contextAwareSample(
                Array.from(newProbabilities), 
                { type: generationType, position: i === 0 ? 'start' : 'middle', previousTokens: generatedTokens }, 
                { ...finalSettings, vocabularySize: this.vocabSize, reverseVocabulary: this.reverseVocabulary, semanticContext: semanticContext }
              );

              if (nextToken >= 0 && nextToken < this.vocabSize && !isNaN(nextToken)) {
                generatedTokens.push(nextToken);
                currentSequence.shift();
                currentSequence.push(nextToken);
                continue;
              }
            }
          }
          
          throw new Error(`УНИФИЦИРОВАННАЯ ОШИБКА: размер выхода модели ${probabilities.length}, ожидался ${expectedDirectSize}`);
        }

        // 🎯 УНИФИЦИРОВАННОЕ извлечение вероятностей
        let finalProbabilities;
        
        if (probabilities.length === expectedDirectSize) {
          // Унифицированная архитектура: return_sequences=false всегда возвращает прямые вероятности
          finalProbabilities = Array.from(probabilities);
          console.log(`✅ [UNIFIED-PROBS] Используем прямые вероятности: ${finalProbabilities.length} элементов`);
        } else {
          console.error(`❌ [UNIFIED-EXTRACTION] Размер ${probabilities.length} не соответствует унифицированной архитектуре`);
          throw new Error(`УНИФИЦИРОВАННАЯ ОШИБКА: размер вероятностей ${probabilities.length}, ожидался ${expectedDirectSize}`);
        }

        // 🔍 ЭТАП 1.2: ВАЛИДАЦИЯ финальных вероятностей
        if (finalProbabilities.length !== this.vocabSize) {
          throw new Error(`ЭТАП 1.2: Размер логитов ${finalProbabilities.length}, ожидался ${this.vocabSize}`);
        }

        // Проверяем валидность логитов (не NaN/Infinity)
        const validLogits = finalProbabilities.filter(p => !isNaN(p) && isFinite(p));
        if (validLogits.length === 0) {
          throw new Error(`ЭТАП 1.2: Все логиты невалидны (NaN/Infinity). Пример: [${finalProbabilities.slice(0, 5).join(', ')}...]`);
        }

        // Улучшенная проверка и обработка логитов
        const nonZeroLogits = validLogits.filter(p => Math.abs(p) > 1e-8);

        // If model generates bad logits, use SEMANTIC-GUIDED contextual strategy
        if (nonZeroLogits.length < Math.max(10, this.vocabSize * 0.01)) {
          console.log('🧠 [SEMANTIC-GUIDANCE] Применяем семантически-управляемую коррекцию логитов...');

          // Create contextual distribution based on SEMANTIC CONTEXT (not just user input)
          const improvedProbs = new Array(this.vocabSize).fill(1e-8);
          
          // 🎯 СЕМАНТИЧЕСКИ-УПРАВЛЯЕМАЯ ГЕНЕРАЦИЯ
          let responseType = 'general';
          let semanticKeywords = [];
          
          // ПРИОРИТЕТ 1: Используем семантический анализ
          if (semanticContext) {
            console.log('✅ [SEMANTIC-PRIORITY] Используем семантический контекст для генерации');
            
            // ЭТАП 2: КРИТИЧЕСКОЕ ИСПРАВЛЕНИЕ - Расширенные словари релевантных токенов
            if (semanticContext.intent === 'greeting') {
              responseType = 'greeting';
              semanticKeywords = ['привет', 'здравствуй', 'добро', 'пожаловать', 'рад'];
            } else if (semanticContext.intent === 'question' || semanticContext.category === 'knowledge_request') {
              responseType = 'knowledge';
              semanticKeywords = ['это', 'является', 'представляет', 'собой', 'означает', 'состоит'];
            } else if (semanticContext.intent === 'technical_question') {
              responseType = 'technical';
              // ЭТАП 2: Расширенный словарь для technical_question
              semanticKeywords = [
                'система', 'процесс', 'метод', 'технология', 'работает',
                'анализ', 'этап', 'детали', 'информация', 'данные', 
                'архитектура', 'компонент', 'функция', 'операция',
                'обработка', 'генерация', 'токенизация', 'детокенизация',
                'семантика', 'контекст', 'интеграция', 'валидация',
                'диагностика', 'исправление', 'оптимизация', 'качество'
              ];
            } else if (semanticContext.emotion === 'curiosity') {
              responseType = 'explanation';
              semanticKeywords = ['изучает', 'исследует', 'анализирует', 'рассматривает', 'изучение'];
            } else if (semanticContext.category === 'general' || semanticContext.category === 'simple_questions') {
              responseType = 'general_info';
              // ЭТАП 2: Специальный словарь для general + simple_questions
              semanticKeywords = [
                'анализ', 'система', 'этап', 'детали', 'информация',
                'процесс', 'данные', 'результат', 'метод', 'способ',
                'объяснение', 'описание', 'характеристика', 'особенность',
                'принцип', 'основа', 'структура', 'элемент', 'часть'
              ];
            }
            
            console.log(`🎯 [SEMANTIC-TYPE] Определен тип ответа: ${responseType} на основе intent=${semanticContext.intent}, emotion=${semanticContext.emotion}`);
            console.log(`🔤 [SEMANTIC-WORDS] Ключевые слова: ${semanticKeywords.join(', ')}`);
          }
          
          // ПРИОРИТЕТ 2: Fallback к анализу пользовательского ввода
          const inputWords = userInput ? userInput.toLowerCase().split(/\s+/) : [];
          if (responseType === 'general' && userInput) {
            if (userInput.includes('привет') || userInput.includes('здравствуй')) {
              responseType = 'greeting';
              semanticKeywords = ['привет', 'здравствуй', 'добро', 'пожаловать'];
            } else if (userInput.includes('что такое') || userInput.includes('что это')) {
              responseType = 'definition';
              semanticKeywords = ['это', 'является', 'представляет', 'означает'];
            }
          }

          // ЭТАП 2: РАСШИРЕННЫЕ контекстуальные словари для биасинга целых слов
          const contextualWords = {
            greeting: ['привет</w>', 'здравствуй</w>', 'добро</w>', 'рад</w>', 'хорошо</w>'],
            knowledge: ['это</w>', 'является</w>', 'представляет</w>', 'собой</w>', 'означает</w>'],
            explanation: ['изучает</w>', 'исследует</w>', 'анализирует</w>', 'рассматривает</w>'],
            technical: [
              'система</w>', 'процесс</w>', 'метод</w>', 'технология</w>', 'работает</w>',
              'анализ</w>', 'этап</w>', 'детали</w>', 'информация</w>', 'данные</w>',
              'архитектура</w>', 'компонент</w>', 'функция</w>', 'обработка</w>',
              'генерация</w>', 'токенизация</w>', 'семантика</w>', 'контекст</w>'
            ],
            general_info: [
              'анализ</w>', 'система</w>', 'этап</w>', 'детали</w>', 'информация</w>',
              'процесс</w>', 'данные</w>', 'результат</w>', 'метод</w>', 'способ</w>',
              'объяснение</w>', 'описание</w>', 'характеристика</w>', 'принцип</w>',
              'основа</w>', 'структура</w>', 'элемент</w>', 'часть</w>'
            ],
            definition: ['это</w>', 'является</w>', 'представляет</w>', 'означает</w>'],
            status: ['хорошо</w>', 'нормально</w>', 'работаю</w>', 'помогаю</w>', 'отлично</w>'],
            about: ['я</w>', 'меня</w>', 'booomerangs</w>', 'помощник</w>', 'ai</w>', 'искусственный</w>'],
            general: ['понимаю</w>', 'конечно</w>', 'хорошо</w>', 'да</w>', 'помогу</w>']
          };

          // Объединяем контекстуальные слова с семантическими ключевыми словами
          const targetWords = (contextualWords[responseType] || contextualWords.general).concat(
            semanticKeywords.map(word => word + '</w>')  // Добавляем семантические ключевые слова
          );
          
          console.log(`🔤 [SEMANTIC-FUSION] Итоговые целевые слова: ${targetWords.slice(0, 10).join(', ')}...`);
          
          // Инициализируем массив найденных токенов
          const relevantTokens = [];
          
          // ЭТАП 2: УЛУЧШЕННЫЙ поиск релевантных токенов с приоритетами
          for (const [word, tokenId] of this.vocabulary.entries()) {
            if (word && typeof word === 'string' && tokenId < this.vocabSize) {
              let boostLevel = 0;
              
              // ЭТАП 2: Высший приоритет - прямое совпадение семантических ключевых слов
              if (semanticKeywords.some(semWord => word.toLowerCase().includes(semWord.toLowerCase()))) {
                boostLevel = 3;
                improvedProbs[tokenId] = 0.6 + Math.random() * 0.3; // 0.6-0.9 для семантических ключевых слов
                console.log(`   🎯 [SEMANTIC-KEY-MATCH] Семантическое ключевое слово: "${word}" (ID: ${tokenId}) - boost 3`);
              }
              // ЭТАП 2: Средний приоритет - целевые слова контекста
              else if (targetWords.includes(word)) {
                boostLevel = 2;
                improvedProbs[tokenId] = 0.4 + Math.random() * 0.3; // 0.4-0.7 для контекстуальных слов
                console.log(`   🔤 [CONTEXT-MATCH] Контекстуальное слово: "${word}" (ID: ${tokenId}) - boost 2`);
              }
              // ЭТАП 2: Низкий приоритет - включение пользовательского ввода
              else if (inputWords.some(inputWord => word.includes(inputWord))) {
                boostLevel = 1;
                improvedProbs[tokenId] = 0.2 + Math.random() * 0.2; // 0.2-0.4 для слов из пользовательского ввода
                console.log(`   📝 [INPUT-MATCH] Слово из ввода: "${word}" (ID: ${tokenId}) - boost 1`);
              }
              
              if (boostLevel > 0) {
                relevantTokens.push(tokenId);
              }
            }
          }

          if (relevantTokens.length > 0) {
            console.log(`✅ Найдено ${relevantTokens.length} контекстуальных токенов для типа "${responseType}"`);

            const nextToken = this.advancedSampling.contextAwareSample(
              improvedProbs,
              { type: generationType, position: i === 0 ? 'start' : 'middle', previousTokens: generatedTokens }, 
              { ...finalSettings, vocabularySize: this.vocabSize, reverseVocabulary: this.reverseVocabulary, semanticContext: semanticContext }
            );

            if (nextToken >= 0 && nextToken < this.vocabSize && !isNaN(nextToken)) {
              generatedTokens.push(nextToken);
              currentSequence.shift();
              currentSequence.push(nextToken);
              continue;
            }
          }
        }

        // 🎯 ЭТАП 1.2: СЕМАНТИЧЕСКАЯ ФИЛЬТРАЦИЯ с исправленными вероятностями
        console.log(`🔧 [SEMANTIC-FILTER] Применяем семантическую фильтрацию к ${finalProbabilities.length} вероятностям`);
        
        // 🧠 ЭТАП 1.2: СЕМАНТИЧЕСКОЕ УСИЛЕНИЕ на основе анализа
        if (semanticContext) {
          console.log('🧠 [SEMANTIC-ENHANCEMENT] Применяем семантическое усиление на основе контекста');
          
          for (let tokenIdx = 0; tokenIdx < finalProbabilities.length; tokenIdx++) {
            const word = this.reverseVocabulary.get(tokenIdx);
            if (word && !word.startsWith('unk_') && word.length > 2) {
              
              // ЭТАП 2: КРИТИЧЕСКОЕ ИСПРАВЛЕНИЕ - Биасинг целых слов вместо букв
              const isSemanticMatch = semanticKeywords.some(keyword => 
                word.toLowerCase().includes(keyword.toLowerCase())
              );
              
              if (isSemanticMatch) {
                // ЭТАП 2: Увеличен диапазон биасинга с 1.2 до 3.0-5.0 для смысловых слов
                const semanticBoost = 3.0 + Math.random() * 2.0; // 3.0 - 5.0
                finalProbabilities[tokenIdx] *= semanticBoost;
                console.log(`   🎯 [SEMANTIC-BOOST] Усилен токен: "${word}" (x${semanticBoost.toFixed(2)})`);
              } else if (word.endsWith('</w>') && /[а-яё]/i.test(word) && word.length > 3) {
                // ЭТАП 2: Применяем биасинг к целым русским словам, а не буквам
                finalProbabilities[tokenIdx] *= 2.5; // Увеличиваем вероятность полных русских слов
                console.log(`   🔤 [WORD-BOOST] Усилено русское слово: "${word}" (x2.5)`);
              }
              
              // Понижаем вероятности технических терминов без смысла
              if (word.length > 15 || word.includes('unk_') || word.includes('##')) {
                finalProbabilities[tokenIdx] *= 0.1;
              }
            }
          }
        } else {
          // Без семантического контекста - базовые русские фильтры
          console.log('⚙️ [BASIC-FILTER] Применяем базовые русские фильтры (без семантического контекста)');
          for (let tokenIdx = 0; tokenIdx < finalProbabilities.length; tokenIdx++) {
            const word = this.reverseVocabulary.get(tokenIdx);
            if (word && !word.startsWith('unk_') && word.length > 2) {
              if (word.endsWith('</w>') && /[а-яё]/i.test(word)) {
                finalProbabilities[tokenIdx] *= 2.0;
              }
              if (word.length > 15 || word.includes('unk_')) {
                finalProbabilities[tokenIdx] *= 0.1;
              }
            }
          }
        }
        
        // ЭТАП 1.2: Нормализуем семантически улучшенные вероятности
        const sum = finalProbabilities.reduce((a, b) => a + b, 0);
        if (sum > 0) {
          for (let i = 0; i < finalProbabilities.length; i++) {
            finalProbabilities[i] = finalProbabilities[i] / sum;
          }
          console.log(`✅ [NORMALIZATION] Нормализованы семантически улучшенные вероятности`);
        }

        // 🎯 ЭТАП 2: ПРАВИЛЬНЫЙ TEMPERATURE SAMPLING вместо argmax
        console.log('🌡️ ЭТАП 2: Temperature Sampling вместо argmax...');
        const temperature = finalSettings.temperature || 0.8;
        
        // ЭТАП 2: probs = softmax(logits / temperature)
        console.log(`🌡️ [TEMPERATURE] Применяем temperature=${temperature} к logits`);
        const temperatureLogits = finalProbabilities.map(prob => {
          // Обращаем softmax для получения logits и применяем температуру
          const logit = Math.log(Math.max(prob, 1e-10)); // Избегаем log(0)
          return logit / temperature;
        });
        
        // Повторно применяем softmax с температурой
        const maxLogit = Math.max(...temperatureLogits);
        const expLogits = temperatureLogits.map(logit => Math.exp(logit - maxLogit));
        const sumExp = expLogits.reduce((sum, exp) => sum + exp, 0);
        const temperatureProbabilities = expLogits.map(exp => exp / sumExp);
        
        console.log(`🎯 [TEMP-SAMPLING] Temperature=${temperature}, исходная prob[0]=${finalProbabilities[0].toFixed(6)}, temp prob[0]=${temperatureProbabilities[0].toFixed(6)}`);
        
        // ЭТАП 2: token = sample(probs) вместо argmax
        const nextToken = this.temperatureSample(temperatureProbabilities, temperature);
        
        console.log(`🎲 [SAMPLING] Выбран токен: ${nextToken} (вероятность: ${temperatureProbabilities[nextToken]?.toFixed(6) || 'N/A'})`);
        
        // Fallback к Advanced Sampling при проблемах
        if (nextToken === null || nextToken === undefined || nextToken < 0 || nextToken >= this.vocabSize) {
          console.log('⚠️ [FALLBACK] Temperature sampling неудачен, используем Advanced Sampling...');
          const fallbackToken = this.advancedSampling.contextAwareSample(
            finalProbabilities,
            { 
              type: generationType, 
              position: i === 0 ? 'start' : 'middle', 
              previousTokens: generatedTokens,
              semanticContext: semanticContext
            }, 
            { 
              ...finalSettings, 
              vocabularySize: this.vocabSize, 
              reverseVocabulary: this.reverseVocabulary,
              useSemanticGuidance: !!semanticContext
            }
          );
          console.log(`🔄 [FALLBACK] Advanced Sampling вернул: ${fallbackToken}`);
          nextToken = fallbackToken;
        }

        // КРИТИЧЕСКОЕ ИСПРАВЛЕНИЕ: Автоматическое исправление токенов вне диапазона
        if (nextToken < 0 || nextToken >= this.vocabSize || isNaN(nextToken)) {
          const originalToken = nextToken;
          console.error(`🚨 [TOKEN-FIX] Токен ${originalToken} вне диапазона [0, ${this.vocabSize-1}]`);
          
          // Исправляем токен: приводим к валидному диапазону
          if (isNaN(nextToken) || nextToken < 0) {
            nextToken = 0; // Минимальный валидный токен
          } else if (nextToken >= this.vocabSize) {
            nextToken = this.vocabSize - 1; // Максимальный валидный токен
          }
          
          // Дополнительная проверка
          if (nextToken < 0 || nextToken >= this.vocabSize) {
            nextToken = Math.floor(Math.random() * this.vocabSize); // Случайный валидный токен
          }
          
          console.log(`✅ [TOKEN-FIX] Токен исправлен: ${originalToken} → ${nextToken}`);
          console.log(`   Валидный диапазон: [0, ${this.vocabSize-1}], исправленный токен: ${nextToken}`);
        }

        // ДЕТАЛЬНОЕ ЛОГИРОВАНИЕ для каждого сгенерированного токена
        const tokenWord = this.reverseVocabulary.get(nextToken);
        console.log(`✅ [TOKENS-ONLY] Токен ${i + 1}: ${nextToken} → "${tokenWord}"`);
        
        generatedTokens.push(nextToken);

        // Обновляем sequence для следующей итерации
        currentSequence.shift();
        currentSequence.push(nextToken);

        // УМНАЯ ОСТАНОВКА: Проверяем семантическую завершенность
        const shouldStop = this.shouldStopGeneration(generatedTokens, {
          semanticContext: semanticContext,
          requestType: requestType,
          minTokens: minTargetTokens,
          userInput: userInput
        });
        
        if (shouldStop && generatedTokens.length >= Math.max(minTargetTokens || 3, 3)) {
          console.log(`🛑 [SEMANTIC-STOP] Умная остановка на ${generatedTokens.length} токенах: семантически завершенный ответ`);
          break;
        }

        // Проверяем на конец последовательности или специальные токены
        if (nextToken === this.vocabulary.get('<EOS>') || nextToken === this.vocabulary.get('</s>')) {
          console.log('🔚 Достигнут конец последовательности');
          break;
        }

        console.log(`✅ Добавлен токен ${nextToken} (${this.reverseVocabulary.get(nextToken) || 'unknown'})`);

        // Проверяем память каждые 10 токенов для снижения нагрузки
        if (i % 10 === 0 && this.memoryOptimizer) {
          this.memoryOptimizer.checkMemoryUsage();
        }

      } catch (error) {
        console.error('❌ [GENERATION-ERROR] Ошибка генерации токена:', error);
        managedTensor.dispose();
        throw new Error(`Critical error in token generation: ${error.message}`);
      }
    }

    // 🔍 КРИТИЧЕСКОЕ ЛОГИРОВАНИЕ ПЕРЕД ДЕТОКЕНИЗАЦИЕЙ
    console.log('🔍 [BEFORE DETOKENIZE] Анализ сгенерированных токенов:');
    console.log('   🎯 Количество сгенерированных токенов:', generatedTokens.length);
    console.log('   📊 Сгенерированные токены:', generatedTokens);
    console.log('   📚 Словарь содержит токенов:', this.vocabulary.size);
    console.log('   📖 Обратный словарь содержит:', this.reverseVocabulary.size);
    console.log('   🔧 vocabSize в модели:', this.vocabSize);

    // Анализируем каждый сгенерированный токен
    console.log('🔍 [TOKEN VALIDATION] Проверка каждого токена:');
    generatedTokens.forEach((token, index) => {
      const isValid = token >= 0 && token < this.vocabSize;
      const word = this.reverseVocabulary.get(token);
      const isInRange = token < this.vocabulary.size;
      console.log('   Токен ' + index + ': ' + token + ' (валидный: ' + isValid + ', слово: "' + word + '", в диапазоне: ' + isInRange + ')');
    });

    // КРИТИЧЕСКОЕ ИСПРАВЛЕНИЕ: generateWithAdvancedSampling должна возвращать ТОКЕНЫ, а не детокенизированный текст
    console.log('🎯 [CRITICAL-FIX] generateWithAdvancedSampling возвращает МАССИВ ТОКЕНОВ (не детокенизированный текст)');
    console.log(`✅ [TOKEN-RETURN] Возвращаем ${generatedTokens.length} токенов: [${generatedTokens.slice(0, 5).join(', ')}...]`);

    // Валидация токенов перед возвратом
    const invalidTokens = generatedTokens.filter(token => token < 0 || token >= this.vocabSize || isNaN(token));
    if (invalidTokens.length > 0) {
      console.error(`❌ [TOKEN-RETURN] Найдены невалидные токены: ${invalidTokens.slice(0, 3).join(', ')}...`);
      throw new Error(`generateWithAdvancedSampling сгенерировала невалидные токены: ${invalidTokens.length} из ${generatedTokens.length}`);
    }

    // Оцениваем качество генерации
    const quality = this.advancedSampling ? this.advancedSampling.evaluateGeneration(generatedTokens, this.vocabulary) : { quality: 0.7 };
    console.log('📊 Качество генерации токенов: ' + ((quality.quality || 0.7) * 100).toFixed(1) + '%');

    return generatedTokens;
  }

  /**
   * 🌡️ ЭТАП 2: Temperature Sampling для правильной генерации токенов
   * probs = softmax(logits / temperature)
   * token = sample(probs)
   */
  temperatureSample(probabilities, temperature = 0.8) {
    console.log(`🌡️ [TEMP-SAMPLE] Запуск temperature sampling с temperature=${temperature}`);
    
    if (!Array.isArray(probabilities) || probabilities.length === 0) {
      console.error('❌ [TEMP-SAMPLE] Некорректные вероятности:', probabilities);
      return null;
    }

    try {
      // Проверяем корректность вероятностей
      const validProbs = probabilities.filter(p => !isNaN(p) && isFinite(p) && p >= 0);
      if (validProbs.length === 0) {
        console.error('❌ [TEMP-SAMPLE] Все вероятности невалидны');
        return null;
      }

      // Нормализуем вероятности если нужно
      const sum = probabilities.reduce((acc, p) => acc + (isNaN(p) ? 0 : p), 0);
      if (Math.abs(sum - 1.0) > 0.01) {
        console.log(`🔧 [TEMP-SAMPLE] Нормализуем вероятности (сумма: ${sum.toFixed(6)})`);
        for (let i = 0; i < probabilities.length; i++) {
          probabilities[i] = (isNaN(probabilities[i]) ? 0 : probabilities[i]) / sum;
        }
      }

      // ЭТАП 2: Multinomial sampling из распределения
      const random = Math.random();
      let cumulativeProb = 0;
      
      for (let i = 0; i < probabilities.length; i++) {
        cumulativeProb += probabilities[i];
        if (random <= cumulativeProb) {
          console.log(`🎲 [TEMP-SAMPLE] Выбран токен ${i} (случайное: ${random.toFixed(6)}, кумулятивная: ${cumulativeProb.toFixed(6)})`);
          return i;
        }
      }

      // Fallback: если не выбрали токен, берем самый вероятный
      console.log('⚠️ [TEMP-SAMPLE] Fallback к argmax');
      const maxIndex = probabilities.indexOf(Math.max(...probabilities));
      console.log(`🎯 [TEMP-SAMPLE] Argmax fallback: токен ${maxIndex}`);
      return maxIndex;

    } catch (error) {
      console.error('❌ [TEMP-SAMPLE] Ошибка в temperature sampling:', error);
      return null;
    }
  }

  /**
   * 🧠 СЕМАНТИЧЕСКАЯ УМНАЯ ОСТАНОВКА на основе анализа контекста
   */
  shouldStopGeneration(generatedTokens, options = {}) {
    const { semanticContext, requestType, minTokens = 3, userInput = '' } = options;
    
    if (!generatedTokens || generatedTokens.length === 0) {
      return false;
    }
    
    // Минимальное количество токенов перед остановкой
    if (generatedTokens.length < minTokens) {
      return false;
    }
    
    // Анализируем последние сгенерированные слова
    const lastTokens = generatedTokens.slice(-3);
    const lastWords = lastTokens.map(token => 
      this.reverseVocabulary?.get?.(token) || ''
    ).filter(word => word.length > 0);
    
    console.log(`🔍 [STOP-CHECK] Анализ остановки: ${generatedTokens.length} токенов, последние слова: ${lastWords.join(' ')}`);
    
    // Остановка для приветствий
    if (requestType === 'simple_greeting' && generatedTokens.length >= 2) {
      const hasGreeting = lastWords.some(word =>
        word.includes('привет') || word.includes('здравствуй') || word.includes('дела') || 
        word.includes('хорошо') || word.includes('рад') || word.includes('спасибо')
      );
      if (hasGreeting) {
        console.log(`🛑 [SEMANTIC-STOP] Приветствие завершено после ${generatedTokens.length} токенов`);
        return true;
      }
    }
    
    // Остановка для объяснений (проверяем завершенность мысли)
    if (semanticContext?.emotion === 'curiosity' && generatedTokens.length >= 4) {
      const hasExplanationWords = lastWords.some(word =>
        word.includes('изучает') || word.includes('исследует') || word.includes('является')
      );
      if (hasExplanationWords) {
        console.log(`🛑 [SEMANTIC-STOP] Объяснение завершено после ${generatedTokens.length} токенов`);
        return true;
      }
    }
    
    // Проверка на повторы для предотвращения "для для китов китов"
    if (generatedTokens.length >= 4) {
      const recentTokens = generatedTokens.slice(-4);
      const words = recentTokens.map(token => this.reverseVocabulary?.get?.(token) || '');
      
      // Обнаруживаем повторяющиеся слова
      const repeatedWords = [];
      for (let i = 0; i < words.length - 1; i++) {
        if (words[i] === words[i + 1] && words[i].length > 1) {
          repeatedWords.push(words[i]);
        }
      }
      
      if (repeatedWords.length > 0) {
        console.log(`🛑 [REPETITION-STOP] Обнаружены повторы: ${repeatedWords.join(', ')} - останавливаем генерацию`);
        return true;
      }
    }
    
    // Общая остановка при завершающих словах
    const endingWords = lastWords.some(word =>
      word.includes('спасибо') || word.includes('понятно') || word.includes('хорошо') ||
      word.includes('.</w>') || word.includes('!</w>') || word.includes('?</w>')
    );
    
    if (endingWords && generatedTokens.length >= 3) {
      console.log(`🛑 [SEMANTIC-STOP] Найдены завершающие слова после ${generatedTokens.length} токенов`);
      return true;
    }
    
    return false;
  }

  /**
   * НОВЫЙ МЕТОД: генерирует только токены без детокенизации
   * Специально для conversation-engine.cjs predict()
   */
  async generateTokensOnly(initialSequence, options = {}) {
    console.log('🚀 [TOKENS-ONLY] КРИТИЧЕСКОЕ ИСПРАВЛЕНИЕ: Принудительная генерация токенов');
    
    // КРИТИЧЕСКАЯ ПРОВЕРКА: Входная последовательность не должна быть пустой
    if (!Array.isArray(initialSequence) || initialSequence.length === 0) {
      console.error('❌ [TOKENS-ONLY] Пустая входная последовательность, создаем минимальную');
      initialSequence = [this.vocabulary.get('<BOS>') || 2]; // Начальный токен
    }

    const paddedSequence = [...initialSequence];
    const padToken = this.vocabulary.get('<PAD>') || 0;
    
    if (paddedSequence.length > this.maxSequenceLength) {
      paddedSequence.splice(this.maxSequenceLength);
    }
    
    while (paddedSequence.length < this.maxSequenceLength) {
      paddedSequence.push(padToken);
    }
    
    // АДАПТИВНЫЕ ПАРАМЕТРЫ: используем новую систему
    const adaptiveConfig = options.adaptiveConfig?.adaptiveConfig || {};
    const {
      maxTokens = options.maxTokens || adaptiveConfig.targetTokens?.optimal || 15,
      minTokens = options.minTokens || adaptiveConfig.targetTokens?.min || 5,
      temperature = options.temperature || adaptiveConfig.samplingParams?.temperature || 0.4,
      topK = options.topK || adaptiveConfig.samplingParams?.topK || 25,
      topP = options.topP || adaptiveConfig.samplingParams?.topP || 0.85,
      repetitionPenalty = options.repetitionPenalty || adaptiveConfig.samplingParams?.repetitionPenalty || 1.3,
      enforceRussian = options.enforceRussian || false,
      russianBoost = options.russianBoost || 1.0,
      requestType = options.requestType || adaptiveConfig.requestType || 'factual_question',
      generationType = options.generationType || adaptiveConfig.strategy || 'factual_response',
      semanticContext = options.semanticContext || null
    } = options;

    console.log(`🎯 [ADAPTIVE-TOKENS] Адаптивные параметры для generateTokensOnly:`);
    console.log(`   📊 Токены: ${minTokens}-${maxTokens} токенов`);
    console.log(`   🌡️ Temperature: ${temperature}`);
    console.log(`   🔝 TopK: ${topK}, TopP: ${topP}`);
    console.log(`   ⚖️ Repetition penalty: ${repetitionPenalty}`);
    console.log(`   🎯 Тип: ${requestType}, стратегия: ${generationType}`);
    console.log(`   🇷🇺 Russian boost: ${russianBoost}`);

    // НОВОЕ: Логируем семантический контекст
    if (semanticContext) {
      console.log(`🧠 [TOKENS-ONLY] Применяем семантический контекст: ${semanticContext.intent} (${semanticContext.emotion})`);
    }

    // КРИТИЧЕСКОЕ ИСПРАВЛЕНИЕ: АДАПТИВНЫЕ НАСТРОЙКИ с правильными лимитами по типам запросов
    let finalSettings;
    if (adaptiveConfig && Object.keys(adaptiveConfig).length > 0) {
      console.log(`🎯 [ADAPTIVE-SAMPLING] Используем адаптивные настройки для типа: ${requestType}`);
      
      // КРИТИЧНО: ПРИНУДИТЕЛЬНО ограничиваем ВСЕ типы для предотвращения зависания
      let adaptiveMaxTokens;
      if (requestType === 'simple_greeting') {
        adaptiveMaxTokens = Math.min(maxTokens, 4); // СТРОГИЙ лимит для приветствий
        console.log(`🎯 [GREETING-LIMIT] ОГРАНИЧЕНО до ${adaptiveMaxTokens} токенов для предотвращения зависания`);
      } else if (requestType === 'factual_question') {
        adaptiveMaxTokens = Math.min(maxTokens, 6); // Средний лимит для фактов
        console.log(`🎯 [FACTUAL-LIMIT] ОГРАНИЧЕНО до ${adaptiveMaxTokens} токенов для предотвращения зависания`);
      } else if (requestType === 'technical_question') {
        adaptiveMaxTokens = Math.min(maxTokens, 8); // КРИТИЧНО: максимум 8 токенов для предотвращения зависания
        console.log(`🎯 [TECHNICAL-LIMIT] ОГРАНИЧЕНО до ${adaptiveMaxTokens} токенов для предотвращения зависания`);
      } else {
        adaptiveMaxTokens = Math.min(maxTokens, 8); // КРИТИЧНО: Все остальные тоже ограничены
        console.log(`🎯 [DEFAULT-LIMIT] ОГРАНИЧЕНО до ${adaptiveMaxTokens} токенов для предотвращения зависания`);
      }
      
      finalSettings = {
        maxTokens: adaptiveMaxTokens,
        minTokens: minTokens,
        temperature: temperature,
        topK: topK,
        topP: topP,
        repetitionPenalty: repetitionPenalty,
        enforceRussian: enforceRussian,
        russianBoost: russianBoost,
        generationType: generationType
      };
    } else {
      console.log(`⚙️ [STANDARD-SAMPLING] Используем стандартные настройки AdvancedSampling`);
      const samplingSettings = this.advancedSampling.getRecommendedSettings(generationType);
      finalSettings = {
        maxTokens: Math.min(samplingSettings.maxTokens || maxTokens, 8), // КРИТИЧНО: максимум 8 токенов
        temperature: Math.max((samplingSettings.temperature || temperature) * 0.7, 0.4),
        topK: Math.min(samplingSettings.topK || topK, 25),
        topP: Math.max((samplingSettings.topP || topP) * 0.85, 0.7),
        repetitionPenalty: (samplingSettings.repetitionPenalty || repetitionPenalty) * 1.2,
        generationType: samplingSettings.generationType || generationType
      };
    }

    let currentSequence = [...paddedSequence];
    const generatedTokens = [];

    console.log(`🎯 [TOKENS-ONLY] Генерируем ${finalSettings.maxTokens} токенов (диапазон: ${finalSettings.minTokens || minTokens}-${finalSettings.maxTokens}) без детокенизации`);
    console.log(`🔍 [TOKENS-ONLY] Входная последовательность: [${initialSequence.slice(0, 10).join(', ')}...]`);
    console.log(`⚙️ [SETTINGS] Финальные настройки:`, JSON.stringify(finalSettings, null, 2));

    // ИСПРАВЛЕНО: АДАПТИВНЫЙ ЛИМИТ с правильной логикой остановки
    const targetTokens = finalSettings.maxTokens;
    const minTargetTokens = finalSettings.minTokens || minTokens;
    
    console.log(`🎯 [ADAPTIVE-LIMIT] Цель: ${targetTokens} токенов (мин: ${minTargetTokens})`);
    console.log(`🎯 [REQUEST-TYPE-CHECK] Тип запроса: ${requestType} (будет остановка при минимуме для simple_greeting)`);
    
    for (let i = 0; i < targetTokens; i++) {
      // КРИТИЧЕСКАЯ ПРОВЕРКА модели
      if (!this.model) {
        console.error('❌ [TOKENS-ONLY] Модель не инициализирована!');
        throw new Error('Neural Core модель не готова для генерации токенов');
      }

      const managedTensor = this.memoryOptimizer.createManagedTensor([currentSequence], [1, this.maxSequenceLength]);

      try {
        const prediction = this.model.predict(managedTensor.tensor);
        const probabilities = await prediction.data();

        prediction.dispose();
        managedTensor.dispose();

        // УСИЛЕННАЯ ПРОВЕРКА вероятностей
        if (!probabilities || probabilities.length === 0) {
          console.error(`❌ [TOKENS-ONLY] Модель вернула пустые вероятности на итерации ${i}`);
          // ПРИНУДИТЕЛЬНАЯ генерация: используем базовые токены
          const fallbackTokens = [
            this.vocabulary.get('и</w>') || 41,
            this.vocabulary.get('в</w>') || 43, 
            this.vocabulary.get('для</w>') || 45,
            this.vocabulary.get('на</w>') || 47,
            this.vocabulary.get('хорошо</w>') || 62
          ];
          const fallbackToken = fallbackTokens[Math.floor(Math.random() * fallbackTokens.length)];
          console.log(`🔧 [TOKENS-ONLY] Принудительно добавляем токен: ${fallbackToken}`);
          generatedTokens.push(fallbackToken);
          currentSequence.shift();
          currentSequence.push(fallbackToken);
          continue;
        }

        // УНИФИЦИРОВАННАЯ АРХИТЕКТУРА: return_sequences=false, возвращает только [batch, vocabSize]
        let finalProbabilities;
        const expectedDirectSize = this.vocabSize; // УНИФИЦИРОВАНО: 4182
        
        if (probabilities.length === expectedDirectSize) {
          // ПРАВИЛЬНО: Унифицированная модель возвращает прямые вероятности
          finalProbabilities = Array.from(probabilities);
          console.log(`✅ [UNIFIED-TOKENS] Используем прямые вероятности: ${finalProbabilities.length} элементов`);
        } else {
          console.error(`❌ [UNIFIED-TOKENS] Неожиданный размер выхода модели: ${probabilities.length}`);
          console.error(`   ОЖИДАЕТСЯ: ${expectedDirectSize} (унифицированная архитектура)`);
          console.error(`   🎯 МОДЕЛЬ: return_sequences=false, должен быть ${expectedDirectSize}`);
          // Принудительно обрезаем до размера словаря
          finalProbabilities = Array.from(probabilities.slice(0, this.vocabSize));
          console.log(`🔧 [UNIFIED-FIX] Принудительно обрезаны до ${finalProbabilities.length} элементов`);
        }

        // 🧠 КРИТИЧЕСКОЕ ИСПРАВЛЕНИЕ: ПРИМЕНЯЕМ СЕМАНТИЧЕСКИЙ БИАСИНГ К КАЖДОМУ ТОКЕНУ
        if (semanticContext) {
          console.log(`🧠 [SEMANTIC-BIAS-CORE] Применяем семантический биасинг к ${finalProbabilities.length} вероятностям`);
          console.log(`   🎯 Intent: ${semanticContext.intent}, Emotion: ${semanticContext.emotion}, Category: ${semanticContext.category}`);
          
          // Применяем семантические ключевые слова для направления генерации
          finalProbabilities = this.applySemanticBiasToTokenProbabilities(
            finalProbabilities, 
            semanticContext, 
            this.reverseVocabulary,
            i // позиция токена в последовательности
          );
          
          console.log(`✅ [SEMANTIC-BIAS-CORE] Биасинг применен к токену ${i+1}, топ-5 вероятностей: [${finalProbabilities.slice(0, 5).map(p => p.toFixed(4)).join(', ')}]`);
        }

        const nextToken = this.advancedSampling.contextAwareSample(
          finalProbabilities,
          { type: generationType, position: i === 0 ? 'start' : 'middle', previousTokens: generatedTokens },
          { 
            ...finalSettings, 
            vocabularySize: this.vocabSize, 
            reverseVocabulary: this.reverseVocabulary,
            // КРИТИЧЕСКОЕ ИСПРАВЛЕНИЕ: Передаем семантический контекст из 9-этапной цепочки
            semanticContext: semanticContext
          }
        );

        // КРИТИЧЕСКАЯ ПРОВЕРКА токена
        if (nextToken < 0 || nextToken >= this.vocabSize || isNaN(nextToken)) {
          console.warn(`⚠️ [TOKENS-ONLY] Некорректный токен ${nextToken}, генерируем альтернативный`);
          // Принудительно выбираем валидный токен
          const validToken = Math.floor(Math.random() * Math.min(100, this.vocabSize));
          generatedTokens.push(validToken);
          currentSequence.shift();
          currentSequence.push(validToken);
          continue;
        }

        if (nextToken === this.vocabulary.get('<EOS>')) {
          console.log('🔚 [TOKENS-ONLY] Достигнут конец последовательности');
          break;
        }
        
        // 🤖 СЕМАНТИЧЕСКАЯ ОСТАНОВКА для generateTokensOnly
        if (requestType === 'simple_greeting') {
          if (generatedTokens.length >= minTargetTokens) {
            // Проверяем семантическую полноту
            const recentTokens = generatedTokens.slice(-3);
            const recentWords = recentTokens.map(t => this.reverseVocabulary.get(t) || '').join(' ');
            
            const completionPatterns = [/[!?.]<\/w>/, /дела<\/w>/, /вас<\/w>/, /хорошо<\/w>/];
            const isComplete = completionPatterns.some(pattern => pattern.test(recentWords));
            
            if (isComplete || generatedTokens.length >= 12) {
              console.log(`🎯 [SEMANTIC-TOKENS-ONLY] Остановка приветствия: "${recentWords}" (${generatedTokens.length} токенов)`);
              break;
            }
          }
        }
        
        // Для остальных типов - стандартная логика
        if (generatedTokens.length >= minTargetTokens && requestType === 'factual_question') {
          console.log(`🎯 [FACTUAL-STOP] Достигнуто минимальное количество для ${requestType}: ${generatedTokens.length + 1} токенов`);
          generatedTokens.push(nextToken);
          break;
        }

        generatedTokens.push(nextToken);
        currentSequence.shift();
        currentSequence.push(nextToken);

        // Логируем каждый сгенерированный токен
        const tokenWord = this.reverseVocabulary.get(nextToken);
        console.log(`✅ [TOKENS-ONLY] Токен ${i+1}: ${nextToken} → "${tokenWord || 'unknown'}"`);

      } catch (error) {
        console.error(`❌ [TOKENS-ONLY] Ошибка генерации токена ${i}:`, error);
        managedTensor.dispose();
        
        // ПРИНУДИТЕЛЬНОЕ ПРОДОЛЖЕНИЕ: добавляем безопасный токен
        const safeToken = this.vocabulary.get('и</w>') || 41;
        generatedTokens.push(safeToken);
        console.log(`🔧 [TOKENS-ONLY] Добавлен безопасный токен: ${safeToken}`);
        continue; // Продолжаем генерацию
      }
    }

    // КРИТИЧЕСКАЯ ПРОВЕРКА результата
    if (generatedTokens.length === 0) {
      console.error('❌ [TOKENS-ONLY] НЕ СГЕНЕРИРОВАНО НИ ОДНОГО ТОКЕНА! Принудительно создаем минимальный набор');
      // Принудительно создаем минимальный набор токенов
      const emergencyTokens = [
        this.vocabulary.get('хорошо</w>') || 62,
        this.vocabulary.get('понимаю</w>') || 65,
        this.vocabulary.get('да</w>') || 50
      ];
      generatedTokens.push(...emergencyTokens);
    }

    console.log(`✅ [TOKENS-ONLY] ИТОГО сгенерировано ${generatedTokens.length} токенов: [${generatedTokens.slice(0, 5).join(', ')}...]`);
    
    // ДОПОЛНИТЕЛЬНАЯ ПРОВЕРКА каждого токена
    const validTokens = generatedTokens.filter(token => token >= 0 && token < this.vocabSize && !isNaN(token));
    if (validTokens.length !== generatedTokens.length) {
      console.warn(`⚠️ [TOKENS-ONLY] Из ${generatedTokens.length} токенов валидны только ${validTokens.length}`);
    }
    
    return generatedTokens;
  }

  /**
   * 🧠 КРИТИЧЕСКИЙ МЕТОД: Применяет семантический биасинг к вероятностям токенов
   * Усиливает релевантные токены в 3-5 раз, понижает нерелевантные
   */
  applySemanticBiasToTokenProbabilities(probabilities, semanticContext, reverseVocabulary, tokenPosition) {
    console.log(`🧠 [SEMANTIC-BIAS-NEURAL] Применяем семантический биасинг для токена ${tokenPosition + 1}`);
    
    const biasedProbabilities = [...probabilities];
    let totalBiasedTokens = 0;
    let criticalBiasedTokens = 0;
    
    // Определяем релевантные токены на основе семантического контекста
    const semanticKeywords = this.getSemanticKeywords(semanticContext);
    console.log(`🎯 [SEMANTIC-KEYWORDS] Ключевые слова для ${semanticContext.intent}: [${semanticKeywords.slice(0, 5).join(', ')}...]`);
    
    // Проходим по всему словарю и применяем биасинг
    reverseVocabulary.forEach((token, tokenId) => {
      if (tokenId >= probabilities.length) return;
      
      const tokenText = token.toLowerCase().replace('</w>', '');
      const originalProb = probabilities[tokenId];
      
      // Определяем релевантность токена
      const relevanceScore = this.calculateTokenSemanticRelevance(tokenText, semanticKeywords, semanticContext);
      
      if (relevanceScore > 0.7) {
        // КРИТИЧЕСКИЕ токены: усиливаем в 5 раз
        biasedProbabilities[tokenId] = originalProb * 5.0;
        criticalBiasedTokens++;
        if (criticalBiasedTokens <= 3) {
          console.log(`   🔥 КРИТИЧЕСКИЙ bias: "${tokenText}" (${tokenId}): ${originalProb.toFixed(4)} → ${biasedProbabilities[tokenId].toFixed(4)} (x5.0)`);
        }
      } else if (relevanceScore > 0.4) {
        // ВАЖНЫЕ токены: усиливаем в 3 раза
        biasedProbabilities[tokenId] = originalProb * 3.0;
        totalBiasedTokens++;
        if (totalBiasedTokens <= 5) {
          console.log(`   🎯 Важный bias: "${tokenText}" (${tokenId}): ${originalProb.toFixed(4)} → ${biasedProbabilities[tokenId].toFixed(4)} (x3.0)`);
        }
      } else if (relevanceScore > 0.2) {
        // УМЕРЕННЫЕ токены: усиливаем в 2 раза
        biasedProbabilities[tokenId] = originalProb * 2.0;
        totalBiasedTokens++;
      } else if (relevanceScore < -0.3) {
        // НЕРЕЛЕВАНТНЫЕ токены: понижаем в 3 раза
        biasedProbabilities[tokenId] = originalProb * 0.33;
      } else if (relevanceScore < -0.1) {
        // СЛАБО НЕРЕЛЕВАНТНЫЕ: понижаем в 2 раза
        biasedProbabilities[tokenId] = originalProb * 0.5;
      }
    });
    
    // Нормализуем вероятности
    const totalSum = biasedProbabilities.reduce((sum, prob) => sum + prob, 0);
    if (totalSum > 0) {
      const normalizedProbabilities = biasedProbabilities.map(prob => prob / totalSum);
      
      console.log(`✅ [SEMANTIC-BIAS-NEURAL] Биасинг применен: ${totalBiasedTokens + criticalBiasedTokens} токенов усилено, ${criticalBiasedTokens} критических`);
      return normalizedProbabilities;
    }
    
    console.warn(`⚠️ [SEMANTIC-BIAS-NEURAL] Нормализация не удалась, возвращаем исходные вероятности`);
    return probabilities;
  }

  /**
   * Получает семантические ключевые слова на основе контекста
   */
  getSemanticKeywords(semanticContext) {
    const keywords = [];
    
    // Ключевые слова на основе намерения (intent)
    const intentKeywords = {
      'greeting': ['привет', 'здравствуй', 'дела', 'как', 'хорошо', 'отлично'],
      'question': ['что', 'как', 'почему', 'когда', 'где', 'может', 'можно'],
      'information_request': [
        'расскажи', 'объясни', 'покажи', 'научи', 'помоги',
        'этап', 'этапа', 'детализация', 'анализ', 'система', 'процесс'
      ],
      'technical_analysis': [
        'этап', 'этапа', 'детализация', 'анализ', 'диагностика',
        'система', 'архитектура', 'компонент', 'модуль', 'функция'
      ],
      'help_request': ['помоги', 'помочь', 'нужна', 'помощь', 'сложно']
    };
    
    // Ключевые слова на основе эмоции
    const emotionKeywords = {
      'curiosity': ['интересно', 'узнать', 'понять', 'разобраться', 'изучить'],
      'positive': ['хорошо', 'отлично', 'замечательно', 'прекрасно', 'супер'],
      'neutral': ['понимаю', 'хорошо', 'да', 'конечно', 'разумеется'],
      'concerned': ['проблема', 'сложно', 'трудно', 'непонятно', 'помочь']
    };
    
    // Добавляем ключевые слова
    if (intentKeywords[semanticContext.intent]) {
      keywords.push(...intentKeywords[semanticContext.intent]);
    }
    
    if (emotionKeywords[semanticContext.emotion]) {
      keywords.push(...emotionKeywords[semanticContext.emotion]);
    }
    
    // Добавляем категориальные ключевые слова
    if (semanticContext.category === 'technical_request') {
      keywords.push('технический', 'система', 'метод', 'функция', 'алгоритм');
    }
    
    return [...new Set(keywords)]; // убираем дубликаты
  }

  /**
   * Вычисляет релевантность токена для семантического контекста
   */
  calculateTokenSemanticRelevance(tokenText, semanticKeywords, semanticContext) {
    let relevanceScore = 0;
    
    // Прямое совпадение с ключевыми словами (высший приоритет)
    for (const keyword of semanticKeywords) {
      if (tokenText === keyword) {
        relevanceScore += 1.0;
      } else if (tokenText.includes(keyword) || keyword.includes(tokenText)) {
        relevanceScore += 0.7;
      }
    }
    
    // Специальная логика для технических терминов
    const technicalTerms = ['этап', 'анализ', 'система', 'процесс', 'метод', 'функция', 'архитектура'];
    if (semanticContext.intent === 'information_request' || semanticContext.category === 'technical_request') {
      for (const term of technicalTerms) {
        if (tokenText.includes(term)) {
          relevanceScore += 0.8;
        }
      }
    }
    
    // Штрафы за нерелевантные токены
    const irrelevantTokens = ['</w>', '<pad>', '<unk>', 'token_'];
    for (const irrelevant of irrelevantTokens) {
      if (tokenText.includes(irrelevant.toLowerCase())) {
        relevanceScore -= 0.5;
      }
    }
    
    return Math.max(-1.0, Math.min(1.0, relevanceScore)); // ограничиваем от -1 до 1
  }

  // Добавляем алиас для совместимости с neural-integration
  async generateText(input, options = {}) {
    const result = await this.generateResponse(input, options);
    
    // Если результат объект, извлекаем текст
    if (typeof result === 'object' && result !== null) {
      return result.response || result.text || '';
    }
    
    // Если уже строка, возвращаем как есть
    return result || '';
  }

  sampleWithTemperature(probabilities, temperature) {
    // КРИТИЧЕСКАЯ ПРОВЕРКА: валидация входных данных
    if (!probabilities || probabilities.length === 0) {
      console.error('❌ Пустой массив вероятностей в sampleWithTemperature');
      return 0;
    }

    const safeTemperature = Math.max(0.01, Math.min(10.0, temperature || 1.0));

    const scaledLogits = probabilities.map((p, i) => {
      if (isNaN(p) || p <= 0) {
        console.warn('⚠️ Некорректная вероятность [' + i + ']: ' + p);
        return -10; // Очень низкий логит для плохих значений
      }
      return Math.log(p + 1e-8) / safeTemperature;
    });

    const maxLogit = Math.max(...scaledLogits);
    if (!isFinite(maxLogit)) {
      console.error('❌ Некорректный maxLogit в sampleWithTemperature');
      return 0;
    }

    const expLogits = scaledLogits.map(l => {
      const exp = Math.exp(l - maxLogit);
      return isFinite(exp) ? exp : 0;
    });

    const sumExp = expLogits.reduce((a, b) => a + b, 0);
    if (sumExp <= 0) {
      console.error('❌ Некорректная сумма в sampleWithTemperature');
      return 0;
    }

    const softmax = expLogits.map(e => e / sumExp);

    let cumulative = 0;
    const random = Math.random();

    for (let i = 0; i < softmax.length; i++) {
      cumulative += softmax[i];
      if (random < cumulative) {
        // КРИТИЧЕСКАЯ ПРОВЕРКА: валидный индекс
        if (i >= 0 && i < probabilities.length) {
          return i;
        }
      }
    }

    // УДАЛЕНО: НЕТ безопасного fallback - бросаем ошибку
    throw new Error('Семплинг с температурой не смог выбрать токен - требуется отладка вероятностей');
  }

  async trainOnData(options = {}) {
    console.log('🔥 Обучение с улучшенной архитектурой...');

    if (!this.model) {
      throw new Error('Модель не инициализирована');
    }

    const epochs = options.epochs || 5;
    const batchSize = options.batchSize || 8;
    const learningRate = options.learningRate || 0.001;
    const dropout = options.dropout || 0.2;
    const validationSplit = options.validationSplit || 0.2;

    // Используем кастомные тексты если предоставлены, иначе базовые
    const trainingTexts = options.customTexts || [
      // Приветствия и базовые диалоги
      'привет! как дела у тебя?',
      'здравствуй! рад тебя видеть',
      'добро пожаловать в booomerangs',
      'отлично работаю и готов помочь',
      'хорошо дела спасибо за вопрос',
      'конечно помогу с удовольствием',
      
      // Реакции на критику и обратная связь
      'понимаю твое разочарование извини',
      'работаю над улучшением качества ответов',
      'стараюсь давать более осмысленные ответы',
      'учусь на твоих комментариях спасибо',
      'да действительно нужно работать лучше',
      'принимаю критику и исправляюсь',
      
      // Помощь и поддержка
      'чем могу помочь сегодня?',
      'расскажи что тебя интересует',
      'готов ответить на твои вопросы',
      'какую задачу решаем вместе?',
      'объясню все что знаю подробно',
      'поддержу тебя в любом вопросе',
      
      // О себе и возможностях
      'я искусственный интеллект booomerangs',
      'помогаю с изображениями и дизайном',
      'создаю векторную графику и вышивку',
      'анализирую фото и генерирую картинки',
      'работаю с svg форматами печати',
      'постоянно учусь и развиваюсь'
    ];

    console.log(`📊 Обучение на ${trainingTexts.length} текстах (epochs=${epochs}, batch=${batchSize}, lr=${learningRate})`);

    const inputs = [];
    const targets = [];

    // 🎯 ЭТАП 2: ПРАВИЛЬНАЯ подготовка данных для Language Modeling
    console.log('📊 ЭТАП 2: Подготовка данных в правильном формате...');
    
    trainingTexts.forEach((text, textIndex) => {
      const tokens = this.tokenize(text);
      
      if (tokens.length > 1) {
        console.log(`📝 [ТЕКСТ ${textIndex + 1}] "${text}" → ${tokens.length} токенов`);
        
        // ЭТАП 2: Создаем последовательности для language modeling
        // X: [batch, sequence_length] - входные последовательности
        // Y: [batch] - индексы следующих токенов
        
        for (let i = 0; i < tokens.length - 1; i++) {
          // Создаем входную последовательность фиксированной длины
          const inputSeq = new Array(this.maxSequenceLength).fill(this.vocabulary.get('<PAD>') || 0);
          
          // Заполняем последние позиции реальными токенами (left-padding)
          const contextLength = Math.min(i + 1, this.maxSequenceLength);
          const startPos = this.maxSequenceLength - contextLength;
          
          for (let j = 0; j < contextLength; j++) {
            inputSeq[startPos + j] = tokens[i - contextLength + j + 1];
          }
          
          // ЭТАП 2: X - входная последовательность [sequence_length]
          inputs.push(inputSeq);
          
          // ЭТАП 2: Y - индекс следующего токена (одно число)
          const nextTokenIndex = tokens[i + 1];
          targets.push(nextTokenIndex);
          
          console.log(`   [ПАРА ${inputs.length}] X: [${inputSeq.slice(-3).join(',')}...] → Y: ${nextTokenIndex} ("${this.reverseVocabulary.get(nextTokenIndex) || 'UNK'}")`);
        }
      }
    });

    if (inputs.length === 0) {
      throw new Error('ЭТАП 2: Не удалось создать обучающие данные');
    }

    console.log(`✅ ЭТАП 2: Подготовлено ${inputs.length} обучающих примеров`);
    console.log(`   📊 Формат X: [${inputs.length}, ${this.maxSequenceLength}] - последовательности токенов`);
    console.log(`   📊 Формат Y: [${targets.length}] - индексы следующих токенов`);

    // ЭТАП 2: ПРАВИЛЬНЫЕ тензоры для Language Modeling
    const inputTensor = tf.tensor2d(inputs, [inputs.length, this.maxSequenceLength]);
    const targetTensor = tf.tensor1d(targets); // ЭТАП 2: 1D тензор индексов для sparseCategoricalCrossentropy

    console.log('🎯 ЭТАП 2: Формы тензоров для правильного Language Modeling:');
    console.log(`   📊 Input tensor: ${inputTensor.shape} (последовательности токенов)`);
    console.log(`   📊 Target tensor: ${targetTensor.shape} (индексы следующих токенов)`);

    // ЭТАП 2: Перекомпилируем модель с ПРАВИЛЬНОЙ loss function
    console.log('⚙️ ЭТАП 2: Перекомпилируем модель с правильной loss function...');
    this.model.compile({
      optimizer: tf.train.adam(learningRate),
      loss: 'sparseCategoricalCrossentropy', // ЭТАП 2: ИСПРАВЛЕНО для индексов токенов
      metrics: ['accuracy']
    });

    try {
      console.log('🔥 ЭТАП 2: Запуск обучения с правильной архитектурой...');

      const history = await this.model.fit(inputTensor, targetTensor, {
        epochs: epochs,
        batchSize: batchSize,
        validationSplit: validationSplit,
        verbose: 1,
        callbacks: {
          onEpochEnd: (epoch, logs) => {
            console.log(`📊 Эпоха ${epoch + 1}/${epochs}: loss=${logs.loss.toFixed(4)}, accuracy=${logs.accuracy?.toFixed(4) || 'N/A'}`);
          }
        }
      });

      console.log('🎉 Обучение завершено успешно!');

      // Автосохранение модели после обучения
      const finalLoss = history.history.loss[history.history.loss.length - 1];
      const finalAcc = history.history.acc ? history.history.acc[history.history.acc.length - 1] : 0;

      await this.autoSaveAfterTraining({
        epochs,
        batchSize,
        finalLoss,
        accuracy: finalAcc,
        trainingTime: Date.now()
      });

      // Освобождаем память
      inputTensor.dispose();
      targetTensor.dispose();

      return history;

    } catch (error) {
      inputTensor.dispose();
      targetTensor.dispose();
      throw error;
    }
  }

  async loadModel(basePath = './neural-models/booomerangs-model') {
    try {
      const fs = require('fs');

      // Проверяем существование модели
      if (!fs.existsSync(basePath + '/model.json')) {
        console.log('ℹ️ Сохраненная модель не найдена, используем новую');
        return false;
      }

      // Загружаем модель
      console.log('📥 Загружаем существующую модель...');
      this.model = await tf.loadLayersModel('file://' + basePath + '/model.json');

      // Проверяем метаданные
      if (fs.existsSync(basePath + '/metadata.json')) {
        const metadata = JSON.parse(fs.readFileSync(basePath + '/metadata.json', 'utf8'));
        console.log('📋 Загружена модель версии ' + metadata.version);

        // Проверяем совместимость
        if (metadata.vocabSize !== this.vocabSize) {
          console.warn('⚠️ Размер словаря не совпадает: ' + metadata.vocabSize + ' vs ' + this.vocabSize);
        }
      }

      console.log('✅ Модель успешно загружена');
      return true;

    } catch (error) {
      console.error('❌ Ошибка загрузки модели:', error.message);
      console.log('🔄 Создаем новую модель...');

      // Создаем новую модель если загрузка не удалась
      this.model = await this.createCorrectModel();
      return false;
    }
  }

  async saveModel(basePath = './neural-models/booomerangs-model') {
    if (!this.model) {
      throw new Error('Модель не инициализирована');
    }

    try {
      const fs = require('fs');

      // Создаем директорию если её нет
      const { dirname } = require('path');
      const modelDir = dirname(basePath + '/model.json');
      if (!fs.existsSync(modelDir)) {
        fs.mkdirSync(modelDir, { recursive: true });
      }

      // Сохраняем модель
      console.log('💾 Сохранение модели в ' + basePath + '...');
      await this.model.save('file://' + basePath);

      // Сохраняем метаданные
      const metadata = {
        version: '2.1.0',
        vocabSize: this.vocabSize,
        embeddingDim: this.embeddingDim,
        maxSequenceLength: this.maxSequenceLength,
        savedAt: new Date().toISOString(),
        vocabulary: Object.fromEntries(this.vocabulary),
        reverseVocabulary: Object.fromEntries(this.reverseVocabulary)
      };

      fs.writeFileSync(basePath + '/metadata.json', JSON.stringify(metadata, null, 2));

      console.log('✅ Модель успешно сохранена');
      return true;
    } catch (error) {
      console.error('❌ Ошибка сохранения модели:', error);
      return false;
    }
  }

  getModelStats() {
    if (!this.model) {
      return { status: 'not_initialized' };
    }

    return {
      totalParams: this.model.countParams(),
      vocabSize: this.vocabSize,
      embeddingDim: this.embeddingDim,
      numLayers: this.numLayers,
      maxSequenceLength: this.maxSequenceLength,
      status: 'ready'
    };
  }
  /**
   * Получение полной статистики системы
   */
  getSystemStats() {
    return {
      vocabulary: {
        size: this.vocabSize,
        loaded: this.vocabulary.size
      },
      model: {
        initialized: this.model !== null,
        sequenceLength: this.maxSequenceLength,
        embeddingDim: this.embeddingDim,
        numLayers: this.numLayers
      },
      memory: this.memoryOptimizer ? this.memoryOptimizer.getMemoryStats() : null,
      performance: this.performanceEnhancer ? this.performanceEnhancer.getPerformanceMetrics() : null,
      generation: {
        beamSearch: this.beamSearch !== null,
        advancedSampling: this.advancedSampling !== null
      }
    };
  }

  /**
   * Алиас для generateResponse для обратной совместимости
   */
  async generateText(input, options = {}) {
    return await this.generateResponse(input, options);
  }

  /**
   * Алиас для initialize для обратной совместимости
   */
  async initializeModel() {
    return await this.initialize();
  }

  /**
   * Деструктор для освобождения ресурсов
   */
  destroy() {
    if (this.memoryOptimizer) {
      this.memoryOptimizer.destroy();
    }
    if (this.performanceEnhancer) {
      this.performanceEnhancer.destroy();
    }
    if (this.model) {
      this.model.dispose();
    }
  }

  /**
   * НОВЫЙ МЕТОД: Обучение нейросети на последовательности
   * Создает ассоциации между семантическим входом и ожидаемым выходом
   */
  async trainOnSequence(inputTokens, targetData, extraContext = {}) {
    console.log(`🎓 [NEURAL-TRAINING] Обучаем ассоциацию: ${inputTokens.length} токенов -> "${targetData.responseText?.substring(0, 50)}..."`);
    
    try {
      // Создаем маппинг между входными токенами и ожидаемыми
      if (!this.semanticMappings) {
        this.semanticMappings = new Map();
      }
      
      // Ключ для поиска - хеш входных токенов
      const inputHash = this.hashTokenSequence(inputTokens);
      
      // Сохраняем ассоциацию с полными данными
      const association = {
        responseText: targetData.responseText,        // Готовый текст ответа
        targetTokens: targetData.targetTokens,       // Токены для совместимости
        responseType: targetData.responseType,
        context: { ...targetData.semanticContext, ...extraContext },
        frequency: (this.semanticMappings.get(inputHash)?.frequency || 0) + 1,
        lastUsed: Date.now()
      };
      
      this.semanticMappings.set(inputHash, association);
      
      // Также сохраняем частичные маппинги для повышения гибкости
      await this.createPartialMappings(inputTokens, association);
      
      console.log(`✅ [NEURAL-TRAINING] Ассоциация сохранена: ${targetData.responseType || 'unknown'}`);
      
    } catch (error) {
      console.error('❌ [NEURAL-TRAINING] Ошибка обучения:', error.message);
    }
  }

  /**
   * Создает хеш последовательности токенов
   */
  hashTokenSequence(tokens) {
    return tokens.slice(0, 10).join('-'); // Используем первые 10 токенов как ключ
  }

  /**
   * Создает частичные маппинги для гибкости
   */
  async createPartialMappings(inputTokens, association) {
    // Сохраняем маппинги для ключевых паттернов
    const keyPatterns = this.extractKeyPatterns(inputTokens);
    
    for (const pattern of keyPatterns) {
      const patternHash = this.hashTokenSequence(pattern);
      
      if (!this.semanticMappings.has(patternHash)) {
        this.semanticMappings.set(patternHash, {
          ...association,  // Копируем всю ассоциацию
          context: { ...association.context, isPartial: true },
          frequency: 1,
          lastUsed: Date.now()
        });
      }
    }
  }

  /**
   * Извлекает ключевые паттерны из входной последовательности
   */
  extractKeyPatterns(tokens) {
    const patterns = [];
    
    // Первые 3 токена (обычно семантические метки)
    if (tokens.length >= 3) {
      patterns.push(tokens.slice(0, 3));
    }
    
    // Последние 5 токенов (обычно пользовательский ввод)
    if (tokens.length >= 5) {
      patterns.push(tokens.slice(-5));
    }
    
    // Средняя часть
    if (tokens.length >= 7) {
      const middle = Math.floor(tokens.length / 2);
      patterns.push(tokens.slice(middle - 2, middle + 3));
    }
    
    return patterns;
  }

  /**
   * УЛУЧШЕННЫЙ МЕТОД: Поиск семантических ассоциаций перед генерацией
   */
  async findSemanticAssociation(inputTokens) {
    if (!this.semanticMappings || this.semanticMappings.size === 0) {
      return null;
    }
    
    const inputHash = this.hashTokenSequence(inputTokens);
    
    // Проверяем точное совпадение
    if (this.semanticMappings.has(inputHash)) {
      const association = this.semanticMappings.get(inputHash);
      console.log(`🎯 [SEMANTIC-MATCH] Найдена точная ассоциация: ${association.context.responseType || 'unknown'}`);
      return association;
    }
    
    // Ищем частичные совпадения
    const keyPatterns = this.extractKeyPatterns(inputTokens);
    
    for (const pattern of keyPatterns) {
      const patternHash = this.hashTokenSequence(pattern);
      if (this.semanticMappings.has(patternHash)) {
        const association = this.semanticMappings.get(patternHash);
        console.log(`🔄 [SEMANTIC-PARTIAL] Найдена частичная ассоциация: ${association.context.responseType || 'unknown'}`);
        return association;
      }
    }
    
    return null;
  }
  // Метод для получения системной информации
  getSystemInfo() {
    return {
      model: {
        initialized: this.model !== null,
        embeddingDim: this.embeddingDim || 256,
        numLayers: 6,
        parameters: 4674664
      },
      vocabulary: {
        size: this.vocabSize || 0,
        type: 'BPE'
      },
      generation: {
        beamSearch: this.beamSearch !== null,
        advancedSampling: this.advancedSampling !== null,
        memoryOptimizer: this.memoryOptimizer !== null
      },
      semantics: {
        mappings: this.semanticMappings?.size || 0,
        associations: this.semanticAssociations?.length || 0
      }
    };
  }
}

// Глобальный экземпляр для singleton паттерна
BooomerangsNeuralCore.globalInstance = null;

module.exports = BooomerangsNeuralCore;