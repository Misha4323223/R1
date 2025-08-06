/**
 * API для управления нейронными моделями
 * Предоставляет REST API для сохранения, загрузки и управления моделями
 */

const express = require('express');
const { getModelPersistence } = require('./neural-model-persistence.cjs');

class NeuralModelAPI {
  constructor() {
    this.router = express.Router();
    this.modelPersistence = getModelPersistence();
    this.setupRoutes();
  }

  setupRoutes() {
    // Получить список всех моделей
    this.router.get('/models', async (req, res) => {
      try {
        const models = await this.modelPersistence.getModelsList();
        res.json({
          success: true,
          models,
          count: models.length
        });
      } catch (error) {
        console.error('❌ Ошибка получения списка моделей:', error);
        res.status(500).json({
          success: false,
          error: 'Ошибка получения списка моделей'
        });
      }
    });

    // Получить информацию о конкретной модели
    this.router.get('/models/:name', async (req, res) => {
      try {
        const { name } = req.params;
        const modelData = await this.modelPersistence.loadModel(name);
        
        if (!modelData) {
          return res.status(404).json({
            success: false,
            error: 'Модель не найдена'
          });
        }

        res.json({
          success: true,
          model: modelData.record,
          metadata: modelData.modelData.metadata
        });
      } catch (error) {
        console.error('❌ Ошибка получения модели:', error);
        res.status(500).json({
          success: false,
          error: 'Ошибка получения модели'
        });
      }
    });

    // Сохранить модель
    this.router.post('/models/:name/save', async (req, res) => {
      try {
        const { name } = req.params;
        const { metadata = {} } = req.body;

        // Получаем активную нейросеть
        const { getComponent } = require('./initialization-manager.cjs');
        const neuralCore = getComponent('neural-network-core');
        
        if (!neuralCore || !neuralCore.model) {
          return res.status(400).json({
            success: false,
            error: 'Нейросеть не инициализирована или модель отсутствует'
          });
        }

        // Сохраняем модель в базу данных
        const savedModel = await this.modelPersistence.saveModel(
          neuralCore.model,
          name,
          {
            ...metadata,
            vocabSize: neuralCore.vocabSize,
            embeddingDim: neuralCore.embeddingDim,
            maxSequenceLength: neuralCore.maxSequenceLength,
            vocabulary: neuralCore.vocabulary
          }
        );

        res.json({
          success: true,
          message: `Модель ${name} успешно сохранена`,
          model: savedModel
        });
      } catch (error) {
        console.error('❌ Ошибка сохранения модели:', error);
        res.status(500).json({
          success: false,
          error: 'Ошибка сохранения модели'
        });
      }
    });

    // Загрузить модель
    this.router.post('/models/:name/load', async (req, res) => {
      try {
        const { name } = req.params;
        
        const modelData = await this.modelPersistence.loadModel(name);
        
        if (!modelData) {
          return res.status(404).json({
            success: false,
            error: 'Модель не найдена'
          });
        }

        res.json({
          success: true,
          message: `Модель ${name} успешно загружена`,
          metadata: modelData.modelData.metadata,
          loadedAt: modelData.loadedAt
        });
      } catch (error) {
        console.error('❌ Ошибка загрузки модели:', error);
        res.status(500).json({
          success: false,
          error: 'Ошибка загрузки модели'
        });
      }
    });

    // Удалить модель
    this.router.delete('/models/:name', async (req, res) => {
      try {
        const { name } = req.params;
        
        const deleted = await this.modelPersistence.deleteModel(name);
        
        if (!deleted) {
          return res.status(404).json({
            success: false,
            error: 'Модель не найдена или не удалена'
          });
        }

        res.json({
          success: true,
          message: `Модель ${name} успешно удалена`
        });
      } catch (error) {
        console.error('❌ Ошибка удаления модели:', error);
        res.status(500).json({
          success: false,
          error: 'Ошибка удаления модели'
        });
      }
    });

    // Получить статистику моделей
    this.router.get('/models/stats', async (req, res) => {
      try {
        const stats = await this.modelPersistence.getModelsStats();
        
        res.json({
          success: true,
          stats
        });
      } catch (error) {
        console.error('❌ Ошибка получения статистики:', error);
        res.status(500).json({
          success: false,
          error: 'Ошибка получения статистики'
        });
      }
    });

    // Обучить и сохранить модель
    this.router.post('/models/:name/train', async (req, res) => {
      try {
        const { name } = req.params;
        const { epochs = 5, batchSize = 8 } = req.body;

        // Получаем активную нейросеть
        const { getComponent } = require('./initialization-manager.cjs');
        const neuralCore = getComponent('neural-network-core');
        
        if (!neuralCore) {
          return res.status(400).json({
            success: false,
            error: 'Нейросеть не инициализирована'
          });
        }

        // Запускаем обучение
        res.json({
          success: true,
          message: 'Обучение запущено',
          modelName: name,
          epochs,
          batchSize
        });

        // Обучение в фоне
        neuralCore.trainOnData({ epochs, batchSize })
          .then(async (history) => {
            // Автоматически сохраняем обученную модель
            const finalLoss = history.history.loss[history.history.loss.length - 1];
            const finalAcc = history.history.acc ? history.history.acc[history.history.acc.length - 1] : 0;
            
            await this.modelPersistence.saveModel(
              neuralCore.model,
              name,
              {
                epochs,
                batchSize,
                finalLoss,
                accuracy: finalAcc,
                trainingTime: Date.now(),
                version: '2.1.0'
              }
            );
            
            console.log(`✅ Модель ${name} обучена и сохранена`);
          })
          .catch(error => {
            console.error(`❌ Ошибка обучения модели ${name}:`, error);
          });

      } catch (error) {
        console.error('❌ Ошибка запуска обучения:', error);
        res.status(500).json({
          success: false,
          error: 'Ошибка запуска обучения'
        });
      }
    });
  }

  getRouter() {
    return this.router;
  }
}

module.exports = { NeuralModelAPI };