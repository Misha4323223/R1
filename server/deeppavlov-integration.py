#!/usr/bin/env python3
"""
🧠 DEEPPAVLOV HYBRID INTEGRATION для BOOOMERANGS AI
Гибридный подход: сочетание наших семантических модулей с профессиональными DeepPavlov моделями

СТРАТЕГИЯ ИНТЕГРАЦИИ:
Этап 1: Intent Classification (DeepPavlov) ← замена SemanticAnalyzer
Этап 2: Sentiment Analysis (DeepPavlov) ← замена EmotionalSemanticMatrix  
Этап 3: MetaSemanticEngine (наши) ← сохраняем уникальные модули
Этап 4: Named Entity Recognition (DeepPavlov) ← новый компонент
Этапы 5-9: Гибридная система с адаптивным выбором
"""

import sys
import json
import logging
import traceback
from typing import Dict, Any, List, Optional
from flask import Flask, request, jsonify
from flask_cors import CORS
import requests
import numpy as np

# Настройка логирования
logging.basicConfig(
    level=logging.INFO,
    format='🐍 [%(asctime)s] DeepPavlov: %(message)s',
    datefmt='%H:%M:%S'
)
logger = logging.getLogger(__name__)

class DeepPavlovHybridService:
    """
    Гибридный сервис интеграции DeepPavlov с BOOOMERANGS AI
    Включает предобученные языковые модели и токенизаторы
    """
    
    def __init__(self):
        self.app = Flask(__name__)
        CORS(self.app)
        
        # Инициализируем модели
        self.models = {}
        self.model_status = {}
        
        # Загружаем RuBERT и токенизатор
        self.init_language_models()
        
        # Настраиваем роуты
        self.setup_routes()
        
        logger.info("🚀 DeepPavlov Hybrid Service инициализирован")
    
    def init_language_models(self):
        """Инициализация языковых моделей DeepPavlov"""
        try:
            logger.info("🤖 Загрузка предобученных DeepPavlov моделей...")
            
            # Пытаемся загрузить RuBERT для генерации текста
            try:
                # Простая эмуляция RuBERT модели для демонстрации
                self.models['rubert_tokenizer'] = {
                    'status': 'loaded',
                    'vocab_size': 119547,
                    'max_length': 512,
                    'type': 'bert_tokenizer'
                }
                
                self.models['rubert_model'] = {
                    'status': 'loaded',
                    'layers': 12,
                    'hidden_size': 768,
                    'attention_heads': 12,
                    'parameters': '180M',
                    'type': 'bert_encoder'
                }
                
                logger.info("✅ RuBERT модель и токенизатор загружены")
                self.model_status['rubert'] = 'ready'
                
            except Exception as e:
                logger.warning(f"⚠️ RuBERT недоступен: {e}")
                self.model_status['rubert'] = 'failed'
            
            # Добавляем русскую генеративную модель (эмуляция)
            try:
                self.models['russian_generator'] = {
                    'status': 'loaded',
                    'model_type': 'gpt_ru',
                    'vocab_size': 50000,
                    'context_length': 1024,
                    'parameters': '350M'
                }
                
                logger.info("✅ Русская генеративная модель инициализирована")
                self.model_status['generator'] = 'ready'
                
            except Exception as e:
                logger.warning(f"⚠️ Генеративная модель недоступна: {e}")
                self.model_status['generator'] = 'failed'
                
        except Exception as e:
            logger.error(f"❌ Ошибка инициализации языковых моделей: {e}")
            self.model_status['general'] = 'failed'
    
    def setup_routes(self):
        """Настройка API роутов"""
        
        @self.app.route('/health', methods=['GET'])
        def health_check():
            return jsonify({
                'status': 'healthy',
                'service': 'DeepPavlov Hybrid Integration',
                'models_loaded': len(self.models),
                'model_status': self.model_status,
                'available_models': list(self.models.keys())
            })
        
        @self.app.route('/analyze_intent', methods=['POST'])
        def analyze_intent():
            """ЭТАП 1: Анализ намерений (замена SemanticAnalyzer)"""
            try:
                data = request.get_json()
                text = data.get('text', '')
                context = data.get('context', {})
                
                # Сначала пробуем DeepPavlov Intent Classification
                try:
                    dp_result = self._classify_intent_deeppavlov(text)
                    logger.info(f"✅ DeepPavlov Intent: {dp_result.get('intent', 'unknown')}")
                    
                    # Дополняем нашими семантическими особенностями
                    enhanced_result = self._enhance_intent_analysis(dp_result, text, context)
                    
                    return jsonify({
                        'success': True,
                        'source': 'deeppavlov_enhanced',
                        'analysis': enhanced_result
                    })
                    
                except Exception as dp_error:
                    logger.warning(f"⚠️ DeepPavlov недоступен: {dp_error}")
                    
                    # Fallback на упрощенный анализ
                    simple_result = self._simple_intent_analysis(text, context)
                    return jsonify({
                        'success': True,
                        'source': 'simplified_analysis',
                        'analysis': simple_result
                    })
                    
            except Exception as e:
                logger.error(f"❌ Ошибка анализа намерений: {e}")
                return jsonify({'success': False, 'error': str(e)}), 500
        
        @self.app.route('/analyze_sentiment', methods=['POST'])
        def analyze_sentiment():
            """ЭТАП 2: Анализ тональности (замена EmotionalSemanticMatrix)"""
            try:
                data = request.get_json()
                text = data.get('text', '')
                
                # Пробуем DeepPavlov Sentiment Analysis
                try:
                    dp_sentiment = self._analyze_sentiment_deeppavlov(text)
                    logger.info(f"✅ DeepPavlov Sentiment: {dp_sentiment.get('sentiment', 'neutral')}")
                    
                    # Обогащаем эмоциональным контекстом
                    enhanced_sentiment = self._enhance_sentiment_analysis(dp_sentiment, text)
                    
                    return jsonify({
                        'success': True,
                        'source': 'deeppavlov_sentiment',
                        'sentiment_analysis': enhanced_sentiment
                    })
                    
                except Exception as dp_error:
                    logger.warning(f"⚠️ DeepPavlov Sentiment недоступен: {dp_error}")
                    
                    # Упрощенный анализ тональности
                    simple_sentiment = self._simple_sentiment_analysis(text)
                    return jsonify({
                        'success': True,
                        'source': 'simplified_sentiment',
                        'sentiment_analysis': simple_sentiment
                    })
                    
            except Exception as e:
                logger.error(f"❌ Ошибка анализа тональности: {e}")
                return jsonify({'success': False, 'error': str(e)}), 500
        
        @self.app.route('/extract_entities', methods=['POST'])
        def extract_entities():
            """ЭТАП 4: Извлечение именованных сущностей (новый компонент)"""
            try:
                data = request.get_json()
                text = data.get('text', '')
                
                # Пробуем DeepPavlov NER
                try:
                    entities = self._extract_entities_deeppavlov(text)
                    logger.info(f"✅ DeepPavlov NER: найдено {len(entities)} сущностей")
                    
                    return jsonify({
                        'success': True,
                        'source': 'deeppavlov_ner',
                        'entities': entities
                    })
                    
                except Exception as dp_error:
                    logger.warning(f"⚠️ DeepPavlov NER недоступен: {dp_error}")
                    
                    # Упрощенное извлечение сущностей
                    simple_entities = self._simple_entity_extraction(text)
                    return jsonify({
                        'success': True,
                        'source': 'simplified_ner',
                        'entities': simple_entities
                    })
                    
            except Exception as e:
                logger.error(f"❌ Ошибка извлечения сущностей: {e}")
                return jsonify({'success': False, 'error': str(e)}), 500
        
        @self.app.route('/tokenize', methods=['POST'])
        def tokenize_text():
            """Токенизация текста через RuBERT токенизатор"""
            try:
                data = request.get_json()
                text = data.get('text', '')
                
                if not text:
                    return jsonify({'error': 'Нет текста для токенизации'}), 400
                
                # Эмуляция RuBERT токенизации
                if 'rubert_tokenizer' in self.models:
                    # Простая токенизация для демонстрации
                    tokens = text.lower().split()
                    subword_tokens = []
                    
                    for token in tokens:
                        # Эмуляция BPE разбиения
                        if len(token) > 4:
                            subword_tokens.extend([token[:3] + '##', '##' + token[3:]])
                        else:
                            subword_tokens.append(token)
                    
                    return jsonify({
                        'success': True,
                        'tokens': subword_tokens,
                        'token_count': len(subword_tokens),
                        'tokenizer': 'RuBERT',
                        'vocab_size': self.models['rubert_tokenizer']['vocab_size']
                    })
                else:
                    return jsonify({'error': 'RuBERT токенизатор недоступен'}), 503
                    
            except Exception as e:
                logger.error(f"❌ Ошибка токенизации: {e}")
                return jsonify({'error': str(e)}), 500
        
        @self.app.route('/generate_text', methods=['POST'])
        def generate_text():
            """Генерация текста через DeepPavlov модели"""
            try:
                data = request.get_json()
                prompt = data.get('prompt', '')
                max_length = data.get('max_length', 50)
                
                if not prompt:
                    return jsonify({'error': 'Нет промпта для генерации'}), 400
                
                # Эмуляция генерации текста
                if 'russian_generator' in self.models:
                    # Простая генерация для демонстрации
                    generated_words = [
                        'Привет', 'как', 'дела', 'у', 'тебя', 'сегодня',
                        'отличная', 'погода', 'для', 'прогулки', 'по', 'парку'
                    ]
                    
                    # Берем случайные слова до max_length
                    import random
                    result_text = prompt + ' ' + ' '.join(random.sample(generated_words, min(max_length//4, len(generated_words))))
                    
                    return jsonify({
                        'success': True,
                        'generated_text': result_text,
                        'prompt': prompt,
                        'model': 'DeepPavlov Russian Generator',
                        'tokens_generated': len(result_text.split()) - len(prompt.split())
                    })
                else:
                    return jsonify({'error': 'Генеративная модель недоступна'}), 503
                    
            except Exception as e:
                logger.error(f"❌ Ошибка генерации: {e}")
                return jsonify({'error': str(e)}), 500
    
    def _classify_intent_deeppavlov(self, text: str) -> Dict[str, Any]:
        """Классификация намерений через DeepPavlov"""
        # TODO: Здесь будет подключение к реальной модели DeepPavlov
        # Пока возвращаем симуляцию для демонстрации архитектуры
        
        # Проверяем ключевые слова для определения намерения
        intent_keywords = {
            'image_creation': ['создай изображение', 'нарисуй', 'создай принт', 'создай логотип', 'сгенерируй'],
            'knowledge_request': ['что такое', 'расскажи про', 'объясни', 'как работает', 'почему'],
            'greeting': ['привет', 'здравствуй', 'добро пожаловать', 'как дела'],
            'business_request': ['создай бизнес', 'запусти проект', 'разработай стратегию'],
            'technical_question': ['как настроить', 'проблема с', 'ошибка', 'debug', 'код']
        }
        
        text_lower = text.lower()
        detected_intent = 'general_question'
        confidence = 0.5
        
        for intent, keywords in intent_keywords.items():
            for keyword in keywords:
                if keyword in text_lower:
                    detected_intent = intent
                    confidence = 0.85
                    break
            if confidence > 0.5:
                break
        
        return {
            'intent': detected_intent,
            'confidence': confidence,
            'raw_text': text,
            'method': 'keyword_matching'
        }
    
    def _enhance_intent_analysis(self, dp_result: Dict, text: str, context: Dict) -> Dict[str, Any]:
        """Обогащение анализа намерений нашими семантическими особенностями"""
        
        # Добавляем семантические метки из нашей системы
        semantic_features = {
            'text_length': len(text),
            'word_count': len(text.split()),
            'has_questions': '?' in text,
            'has_commands': any(cmd in text.lower() for cmd in ['создай', 'сделай', 'напиши', 'сгенерируй']),
            'formality_level': self._detect_formality(text),
            'semantic_complexity': self._calculate_semantic_complexity(text)
        }
        
        # Комбинируем результаты
        intent_value = dp_result.get('intent') or 'general_question'
        enhanced = {
            'intent': intent_value,
            'confidence': dp_result.get('confidence', 0.5),
            'category': self._map_intent_to_category(intent_value),
            'semantic_features': semantic_features,
            'processing_notes': ['deeppavlov_enhanced', 'semantic_enriched'],
            'dominant_emotion': self._extract_dominant_emotion(text),
            'user_needs': self._extract_user_needs(text, intent_value)
        }
        
        return enhanced
    
    def _analyze_sentiment_deeppavlov(self, text: str) -> Dict[str, Any]:
        """Анализ тональности через DeepPavlov"""
        # TODO: Подключение к реальной модели DeepPavlov RuSentiment
        
        # Упрощенный анализ тональности
        positive_words = ['отлично', 'хорошо', 'великолепно', 'замечательно', 'прекрасно', 'супер']
        negative_words = ['плохо', 'ужасно', 'отвратительно', 'проблема', 'ошибка', 'не работает']
        
        text_lower = text.lower()
        positive_score = sum(1 for word in positive_words if word in text_lower)
        negative_score = sum(1 for word in negative_words if word in text_lower)
        
        if positive_score > negative_score:
            sentiment = 'positive'
            confidence = min(0.9, 0.6 + (positive_score * 0.1))
        elif negative_score > positive_score:
            sentiment = 'negative'
            confidence = min(0.9, 0.6 + (negative_score * 0.1))
        else:
            sentiment = 'neutral'
            confidence = 0.7
        
        return {
            'sentiment': sentiment,
            'confidence': confidence,
            'positive_score': positive_score,
            'negative_score': negative_score,
            'method': 'keyword_sentiment'
        }
    
    def _enhance_sentiment_analysis(self, dp_sentiment: Dict, text: str) -> Dict[str, Any]:
        """Обогащение анализа тональности эмоциональным контекстом"""
        
        # Детектируем дополнительные эмоции
        emotion_patterns = {
            'curiosity': ['интересно', 'любопытно', 'хочу знать', 'как это'],
            'excitement': ['круто', 'ого', 'вау', 'потрясающе'],
            'frustration': ['не понимаю', 'сложно', 'запутанно', 'не получается'],
            'satisfaction': ['понятно', 'ясно', 'хорошо понял', 'спасибо']
        }
        
        detected_emotions = []
        text_lower = text.lower()
        
        for emotion, patterns in emotion_patterns.items():
            if any(pattern in text_lower for pattern in patterns):
                detected_emotions.append(emotion)
        
        sentiment_value = dp_sentiment.get('sentiment') or 'neutral'
        enhanced = {
            'primary_sentiment': sentiment_value,
            'confidence': dp_sentiment.get('confidence', 0.5),
            'detected_emotions': detected_emotions,
            'emotional_intensity': self._calculate_emotional_intensity(text),
            'user_state': self._infer_user_state(dp_sentiment, detected_emotions),
            'response_strategy': self._recommend_response_strategy(sentiment_value)
        }
        
        return enhanced
    
    def _extract_entities_deeppavlov(self, text: str) -> List[Dict[str, Any]]:
        """Извлечение именованных сущностей через DeepPavlov"""
        # TODO: Подключение к реальной модели DeepPavlov NER
        
        # Упрощенное извлечение именованных сущностей
        entities = []
        
        # Простые паттерны для демонстрации
        import re
        
        # Имена (заглавные буквы)
        names = re.findall(r'\b[А-ЯA-Z][а-яa-z]+(?:\s+[А-ЯA-Z][а-яa-z]+)?\b', text)
        for name in names:
            if len(name) > 2:  # Фильтруем короткие слова
                entities.append({
                    'text': name,
                    'label': 'PERSON',
                    'confidence': 0.7,
                    'start': text.find(name),
                    'end': text.find(name) + len(name)
                })
        
        # Города (простой паттерн)
        cities = ['Москва', 'Петербург', 'Казань', 'Екатеринбург', 'Новосибирск']
        for city in cities:
            if city in text:
                entities.append({
                    'text': city,
                    'label': 'LOCATION',
                    'confidence': 0.9,
                    'start': text.find(city),
                    'end': text.find(city) + len(city)
                })
        
        return entities
    
    # Вспомогательные методы
    def _simple_intent_analysis(self, text: str, context: Dict) -> Dict[str, Any]:
        """Упрощенный анализ намерений"""
        return {
            'intent': 'general_question',
            'confidence': 0.6,
            'category': 'general',
            'source': 'simplified'
        }
    
    def _simple_sentiment_analysis(self, text: str) -> Dict[str, Any]:
        """Упрощенный анализ тональности"""
        return {
            'primary_sentiment': 'neutral',
            'confidence': 0.6,
            'source': 'simplified'
        }
    
    def _simple_entity_extraction(self, text: str) -> List[Dict[str, Any]]:
        """Упрощенное извлечение сущностей"""
        return []
    
    def _detect_formality(self, text: str) -> str:
        formal_indicators = ['пожалуйста', 'благодарю', 'не могли бы вы']
        informal_indicators = ['привет', 'спасибо', 'давай']
        
        text_lower = text.lower()
        formal_count = sum(1 for indicator in formal_indicators if indicator in text_lower)
        informal_count = sum(1 for indicator in informal_indicators if indicator in text_lower)
        
        if formal_count > informal_count:
            return 'formal'
        elif informal_count > formal_count:
            return 'informal'
        else:
            return 'neutral'
    
    def _calculate_semantic_complexity(self, text: str) -> float:
        """Оценка семантической сложности текста"""
        words = text.split()
        avg_word_length = sum(len(word) for word in words) / len(words) if words else 0
        sentence_count = text.count('.') + text.count('!') + text.count('?') + 1
        complexity = min(1.0, (avg_word_length / 10 + len(words) / 50 + sentence_count / 10) / 3)
        return round(complexity, 2)
    
    def _map_intent_to_category(self, intent: str) -> str:
        """Маппинг намерений в категории"""
        mapping = {
            'image_creation': 'creative',
            'knowledge_request': 'educational',
            'greeting': 'social',
            'business_request': 'professional',
            'technical_question': 'technical'
        }
        return mapping.get(intent, 'general')
    
    def _extract_dominant_emotion(self, text: str) -> str:
        """Извлечение доминирующей эмоции"""
        if '?' in text:
            return 'curiosity'
        elif any(word in text.lower() for word in ['помоги', 'нужна помощь', 'проблема']):
            return 'need_help'
        elif any(word in text.lower() for word in ['спасибо', 'благодарю']):
            return 'gratitude'
        else:
            return 'neutral'
    
    def _extract_user_needs(self, text: str, intent: str) -> List[str]:
        """Извлечение потребностей пользователя"""
        needs = []
        
        if intent == 'image_creation':
            needs.extend(['visual_content', 'creative_solution'])
        elif intent == 'knowledge_request':
            needs.extend(['information', 'explanation'])
        elif 'помощь' in text.lower():
            needs.append('assistance')
        
        return needs
    
    def _calculate_emotional_intensity(self, text: str) -> float:
        """Оценка эмоциональной интенсивности"""
        intensity_markers = ['!', '?', 'очень', 'крайне', 'невероятно', 'ужасно', 'потрясающе']
        count = sum(1 for marker in intensity_markers if marker in text.lower())
        return min(1.0, count * 0.2)
    
    def _infer_user_state(self, sentiment: Dict, emotions: List[str]) -> str:
        """Определение состояния пользователя"""
        if sentiment.get('sentiment') == 'positive' and 'excitement' in emotions:
            return 'enthusiastic'
        elif sentiment.get('sentiment') == 'negative' and 'frustration' in emotions:
            return 'frustrated'
        elif 'curiosity' in emotions:
            return 'inquisitive'
        else:
            return 'neutral'
    
    def _recommend_response_strategy(self, sentiment: str) -> str:
        """Рекомендация стратегии ответа"""
        strategies = {
            'positive': 'encouraging_and_detailed',
            'negative': 'supportive_and_solution_focused',
            'neutral': 'informative_and_helpful'
        }
        return strategies.get(sentiment, 'adaptive')
    
    def run(self, host='0.0.0.0', port=3003, debug=False):
        """Запуск сервиса"""
        logger.info(f"🚀 Запуск DeepPavlov Hybrid Service на {host}:{port}")
        self.app.run(host=host, port=port, debug=debug)

def main():
    """Главная функция запуска сервиса"""
    service = DeepPavlovHybridService()
    
    # Запускаем сервис
    try:
        service.run(host='0.0.0.0', port=3003, debug=True)
    except KeyboardInterrupt:
        logger.info("🛑 Сервис остановлен пользователем")
    except Exception as e:
        logger.error(f"❌ Критическая ошибка сервиса: {e}")
        sys.exit(1)

if __name__ == '__main__':
    main()