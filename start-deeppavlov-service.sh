#!/bin/bash
# Скрипт запуска DeepPavlov сервиса

echo "🚀 Запуск DeepPavlov сервиса..."
cd server

# Проверка зависимостей
python3 -c "import deeppavlov; print('✅ DeepPavlov доступен')" || {
    echo "❌ DeepPavlov не установлен"
    exit 1
}

# Запуск сервиса в фоне
nohup python3 deeppavlov-integration.py > deeppavlov.log 2>&1 &
DEEPPAVLOV_PID=$!

echo "DeepPavlov запущен с PID: $DEEPPAVLOV_PID"

# Ожидание готовности сервиса
for i in {1..10}; do
    sleep 2
    if curl -s http://localhost:3003/health > /dev/null 2>&1; then
        echo "✅ DeepPavlov сервис готов на порту 3003"
        exit 0
    else
        echo "⏳ Ожидание готовности сервиса... ($i/10)"
    fi
done

echo "❌ DeepPavlov сервис не запустился за 20 секунд"
exit 1