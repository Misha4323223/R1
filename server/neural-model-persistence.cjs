/**
 * Система сохранения и загрузки нейронных моделей
 * Обеспечивает персистентность обученных моделей в базе данных
 */

const tf = require('@tensorflow/tfjs-node');

class NeuralModelPersistence {
  constructor() {
    this.db = null;
    this.initialized = false;
  }

  async initialize() {
    try {
      // Получаем базу данных
      const { db } = await import('./db.ts');
      this.db = db;
      this.initialized = true;
      console.log('✅ Neural Model Persistence инициализирован');
    } catch (error) {
      console.error('❌ Ошибка инициализации Neural Model Persistence:', error);
    }
  }

  /**
   * Сохраняет модель в базу данных
   */
  async saveModel(model, modelName, metadata = {}) {
    if (!this.initialized) {
      await this.initialize();
    }

    try {
      console.log(`💾 Сохранение модели: ${modelName}`);
      
      // Сериализуем модель в JSON
      const modelJson = await this.serializeModel(model);
      
      // Подготавливаем данные для сохранения
      const modelData = {
        name: modelName,
        version: metadata.version || '1.0.0',
        modelType: metadata.modelType || 'transformer',
        architecture: JSON.stringify({
          vocabSize: metadata.vocabSize || 1500,
          embeddingDim: metadata.embeddingDim || 64,
          numHeads: metadata.numHeads || 4,
          numLayers: metadata.numLayers || 2,
          maxSequenceLength: metadata.maxSequenceLength || 32
        }),
        weights: JSON.stringify(modelJson.weights),
        vocabulary: JSON.stringify(metadata.vocabulary || {}),
        metadata: JSON.stringify({
          trainingEpochs: metadata.epochs || 0,
          finalLoss: metadata.finalLoss || 0,
          accuracy: metadata.accuracy || 0,
          trainingTime: metadata.trainingTime || 0,
          createdBy: 'neural-network-core',
          parameters: modelJson.modelTopology?.config || {}
        }),
        trainingStatus: 'trained',
        fileSize: JSON.stringify(modelJson).length,
        isActive: true
      };

      // Проверяем, существует ли модель
      const { neuralModels } = await import('../shared/schema.ts');
      const { eq } = await import('drizzle-orm');
      
      const existingModel = await this.db.select()
        .from(neuralModels)
        .where(eq(neuralModels.name, modelName))
        .limit(1);

      let savedModel;
      if (existingModel.length > 0) {
        // Обновляем существующую модель
        savedModel = await this.db.update(neuralModels)
          .set({
            ...modelData,
            updatedAt: new Date()
          })
          .where(eq(neuralModels.name, modelName))
          .returning();
        console.log(`✅ Модель ${modelName} обновлена в базе данных`);
      } else {
        // Создаем новую модель
        savedModel = await this.db.insert(neuralModels)
          .values(modelData)
          .returning();
        console.log(`✅ Модель ${modelName} сохранена в базе данных`);
      }

      return savedModel[0];
    } catch (error) {
      console.error('❌ Ошибка сохранения модели:', error);
      throw error;
    }
  }

  /**
   * Загружает модель из базы данных
   */
  async loadModel(modelName) {
    if (!this.initialized) {
      await this.initialize();
    }

    try {
      console.log(`📥 Загрузка модели: ${modelName}`);
      
      const { neuralModels } = await import('../shared/schema.ts');
      const { eq } = await import('drizzle-orm');
      
      // Получаем модель из базы данных
      const modelRecord = await this.db.select()
        .from(neuralModels)
        .where(eq(neuralModels.name, modelName))
        .limit(1);

      if (modelRecord.length === 0) {
        console.log(`⚠️ Модель ${modelName} не найдена в базе данных`);
        return null;
      }

      const record = modelRecord[0];
      
      // Десериализуем модель
      const modelData = {
        weights: JSON.parse(record.weights),
        architecture: JSON.parse(record.architecture),
        vocabulary: JSON.parse(record.vocabulary),
        metadata: JSON.parse(record.metadata)
      };

      console.log(`✅ Модель ${modelName} загружена из базы данных`);
      return {
        modelData,
        record,
        loadedAt: new Date()
      };
    } catch (error) {
      console.error('❌ Ошибка загрузки модели:', error);
      return null;
    }
  }

  /**
   * Получает список всех сохраненных моделей
   */
  async getModelsList() {
    if (!this.initialized) {
      await this.initialize();
    }

    try {
      const { neuralModels } = await import('../shared/schema.ts');
      const { desc } = await import('drizzle-orm');
      
      const models = await this.db.select({
        id: neuralModels.id,
        name: neuralModels.name,
        version: neuralModels.version,
        modelType: neuralModels.modelType,
        trainingStatus: neuralModels.trainingStatus,
        fileSize: neuralModels.fileSize,
        isActive: neuralModels.isActive,
        createdAt: neuralModels.createdAt,
        updatedAt: neuralModels.updatedAt
      }).from(neuralModels)
        .where(neuralModels.isActive)
        .orderBy(desc(neuralModels.updatedAt));

      return models;
    } catch (error) {
      console.error('❌ Ошибка получения списка моделей:', error);
      return [];
    }
  }

  /**
   * Удаляет модель из базы данных
   */
  async deleteModel(modelName) {
    if (!this.initialized) {
      await this.initialize();
    }

    try {
      const { neuralModels } = await import('../shared/schema.ts');
      const { eq } = await import('drizzle-orm');
      
      await this.db.update(neuralModels)
        .set({ isActive: false })
        .where(eq(neuralModels.name, modelName));

      console.log(`🗑️ Модель ${modelName} помечена как удаленная`);
      return true;
    } catch (error) {
      console.error('❌ Ошибка удаления модели:', error);
      return false;
    }
  }

  /**
   * Сериализует TensorFlow модель в JSON
   */
  async serializeModel(model) {
    try {
      // Получаем веса модели
      const weights = {};
      for (let i = 0; i < model.layers.length; i++) {
        const layer = model.layers[i];
        if (layer.getWeights().length > 0) {
          weights[layer.name] = [];
          for (const weight of layer.getWeights()) {
            weights[layer.name].push(Array.from(await weight.data()));
          }
        }
      }

      return {
        modelTopology: model.toJSON(),
        weights: weights,
        format: 'layers-model',
        generatedBy: 'TensorFlow.js',
        convertedBy: 'neural-model-persistence'
      };
    } catch (error) {
      console.error('❌ Ошибка сериализации модели:', error);
      throw error;
    }
  }

  /**
   * Восстанавливает TensorFlow модель из сериализованных данных
   */
  async deserializeModel(modelData, architecture) {
    try {
      // TODO: Реализовать десериализацию модели из весов
      // Это сложная операция, требующая точного восстановления архитектуры
      console.log('⚠️ Десериализация модели пока не реализована');
      return null;
    } catch (error) {
      console.error('❌ Ошибка десериализации модели:', error);
      return null;
    }
  }

  /**
   * Получает статистику использования моделей
   */
  async getModelsStats() {
    if (!this.initialized) {
      await this.initialize();
    }

    try {
      const { neuralModels } = await import('../shared/schema.ts');
      const { sql } = await import('drizzle-orm');
      
      const stats = await this.db.select({
        totalModels: sql`count(*)`,
        activeModels: sql`count(*) filter (where is_active = true)`,
        totalSize: sql`sum(file_size)`,
        avgSize: sql`avg(file_size)`
      }).from(neuralModels);

      return stats[0];
    } catch (error) {
      console.error('❌ Ошибка получения статистики моделей:', error);
      return {};
    }
  }
}

// Экспортируем singleton
let modelPersistence = null;

function getModelPersistence() {
  if (!modelPersistence) {
    modelPersistence = new NeuralModelPersistence();
  }
  return modelPersistence;
}

module.exports = {
  NeuralModelPersistence,
  getModelPersistence
};