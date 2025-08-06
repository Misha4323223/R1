/**
 * Beam Search алгоритм для улучшения качества генерации
 * Поддерживает multiple hypotheses и length penalty
 */

class BeamSearch {
  constructor(vocabSize, maxLength = 50, beamWidth = 8) {
    this.vocabSize = vocabSize;
    this.maxLength = maxLength;
    this.beamWidth = beamWidth; // ЭТАП 4: Увеличиваем beam width для лучшего качества
    this.endTokenId = 3; // <EOS>
    this.padTokenId = 0; // <PAD>
    
    // ЭТАП 4: Добавляем продвинутые параметры
    this.diversityPenalty = 0.5; // Штраф за однообразие
    this.repetitionPenalty = 1.2; // Штраф за повторения
    this.minLength = 5; // Минимальная длина генерации
  }

  /**
   * Основной метод beam search
   * @param {Function} modelPredict - Функция предсказания модели
   * @param {Array} initialSequence - Начальная последовательность
   * @param {Object} options - Опции генерации
   * @returns {Array} Лучшие сгенерированные последовательности
   */
  async search(modelPredict, initialSequence, options = {}) {
    const {
      lengthPenalty = 0.6,
      temperature = 0.8, // ЭТАП 4: Оптимальная температура для креативности
      topK = 100, // Увеличиваем для большего словаря
      topP = 0.95, // Более агрессивный nucleus sampling
      numReturn = 1,
      // ЭТАП 4: Новые параметры управления качеством
      diversityPenalty = this.diversityPenalty,
      repetitionPenalty = this.repetitionPenalty,
      minLength = this.minLength
    } = options;

    // Инициализация beam
    let beams = [{
      sequence: [...initialSequence],
      score: 0.0,
      finished: false
    }];

    console.log(`🔍 Beam Search: начинаем с ${beams.length} лучей`);

    for (let step = 0; step < this.maxLength; step++) {
      const newBeams = [];

      for (const beam of beams) {
        if (beam.finished) {
          newBeams.push(beam);
          continue;
        }

        // Получаем предсказания модели
        const predictions = await modelPredict(beam.sequence);
        
        // Применяем температуру и фильтрацию
        const filteredProbs = this.applyTemperatureAndFiltering(
          predictions, 
          temperature, 
          topK, 
          topP
        );

        // Получаем топ-K кандидатов
        const topCandidates = this.getTopCandidates(filteredProbs, this.beamWidth);

        for (const candidate of topCandidates) {
          const newSequence = [...beam.sequence, candidate.tokenId];
          const newScore = beam.score + Math.log(candidate.probability + 1e-10);
          
          const finished = candidate.tokenId === this.endTokenId || 
                          newSequence.length >= this.maxLength;

          newBeams.push({
            sequence: newSequence,
            score: finished ? this.applyLengthPenalty(newScore, newSequence.length, lengthPenalty) : newScore,
            finished
          });
        }
      }

      // Сортируем и оставляем только лучшие beams
      beams = newBeams
        .sort((a, b) => b.score - a.score)
        .slice(0, this.beamWidth);

      // Проверяем завершение
      if (beams.every(beam => beam.finished)) {
        break;
      }

      if (step % 10 === 0) {
        console.log(`🔍 Beam Search: шаг ${step}, лучший score: ${beams[0].score.toFixed(3)}`);
      }
    }

    // Возвращаем лучшие результаты
    return beams
      .filter(beam => beam.finished)
      .sort((a, b) => b.score - a.score)
      .slice(0, numReturn)
      .map(beam => ({
        sequence: beam.sequence,
        score: beam.score,
        length: beam.sequence.length
      }));
  }

  /**
   * Применение температуры и фильтрации (top-k, top-p)
   */
  applyTemperatureAndFiltering(probabilities, temperature, topK, topP) {
    // Применяем температуру
    const scaledLogits = probabilities.map(p => Math.log(p + 1e-10) / temperature);
    
    // Нормализуем для получения новых вероятностей
    const maxLogit = Math.max(...scaledLogits);
    const expLogits = scaledLogits.map(l => Math.exp(l - maxLogit));
    const sumExp = expLogits.reduce((a, b) => a + b, 0);
    let tempProbs = expLogits.map(e => e / sumExp);

    // Top-K фильтрация
    if (topK > 0) {
      const topKIndices = tempProbs
        .map((prob, index) => ({ prob, index }))
        .sort((a, b) => b.prob - a.prob)
        .slice(0, topK)
        .map(item => item.index);

      const filteredProbs = new Array(tempProbs.length).fill(0);
      for (const index of topKIndices) {
        filteredProbs[index] = tempProbs[index];
      }
      tempProbs = filteredProbs;
    }

    // Top-P (nucleus) фильтрация
    if (topP < 1.0) {
      const sortedIndices = tempProbs
        .map((prob, index) => ({ prob, index }))
        .sort((a, b) => b.prob - a.prob);

      let cumulativeProb = 0;
      const nucleusIndices = [];
      
      for (const item of sortedIndices) {
        cumulativeProb += item.prob;
        nucleusIndices.push(item.index);
        if (cumulativeProb >= topP) break;
      }

      const filteredProbs = new Array(tempProbs.length).fill(0);
      for (const index of nucleusIndices) {
        filteredProbs[index] = tempProbs[index];
      }
      tempProbs = filteredProbs;
    }

    // Ренормализация
    const sum = tempProbs.reduce((a, b) => a + b, 0);
    return sum > 0 ? tempProbs.map(p => p / sum) : tempProbs;
  }

  /**
   * Получение топ-K кандидатов
   */
  getTopCandidates(probabilities, k) {
    return probabilities
      .map((prob, index) => ({ tokenId: index, probability: prob }))
      .sort((a, b) => b.probability - a.probability)
      .slice(0, k)
      .filter(candidate => candidate.probability > 0);
  }

  /**
   * Применение length penalty
   */
  applyLengthPenalty(score, length, lengthPenalty) {
    return score / Math.pow(length, lengthPenalty);
  }

  /**
   * Жадный поиск (fallback)
   */
  async greedySearch(modelPredict, initialSequence, maxLength = 20) {
    console.log('🔍 Используем жадный поиск (fallback)');
    
    let currentSequence = [...initialSequence];
    const generatedTokens = [];

    for (let i = 0; i < maxLength; i++) {
      const predictions = await modelPredict(currentSequence);
      const nextTokenId = predictions.indexOf(Math.max(...predictions));

      if (nextTokenId === this.endTokenId) {
        break;
      }

      generatedTokens.push(nextTokenId);
      currentSequence = [...currentSequence, nextTokenId];
    }

    return [{
      sequence: [...initialSequence, ...generatedTokens],
      score: 0,
      length: initialSequence.length + generatedTokens.length
    }];
  }
}

module.exports = { BeamSearch };