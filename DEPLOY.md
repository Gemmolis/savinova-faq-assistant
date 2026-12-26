# Запуск и публикация

Сайт размещён на REG.RU. Python API работает как служба systemd на Ubuntu в Timeweb. Nginx Proxy Manager запущен отдельно в Docker и принимает HTTPS-запросы. Контейнеризация самого Python API для этого запуска не использовалась.

## Локальная проверка OpenAI

После установки зависимостей через start.cmd остановите тестовый сервер и откройте новый PowerShell. Создайте .env из .env.example, если файла ещё нет. Укажите FAQ_OPENAI=1 и собственный OPENAI_API_KEY. Нужен доступ к Chat Completions и Embeddings. API тарифицируется. Ключ хранится только на стороне сервера.

```powershell
.\.venv\Scripts\python.exe -m uvicorn backend.app:app --host 127.0.0.1 --port 8111
```

GET /health показывает, удалось ли построить индекс. Проверяйте и поле mode у POST /chat. При рабочем индексе отдельный запрос всё равно может перейти на резервный поиск.

## Схема развёртывания на VPS

1. Создайте служебного пользователя savinova-faq без интерактивного входа. Установите Python с поддержкой venv. На рабочем сервере использован Python 3.14.
2. В /opt/savinova-faq перенесите backend, data, requirements.txt и test_faq.py. Создайте пустую папку public для StaticFiles. Создайте .venv и установите зависимости через .venv/bin/python -m pip install -r requirements.txt.
3. Передайте .env отдельно. Владелец — служебный пользователь, права 600. Дайте ему доступ к чтению проекта и запуску Python. Запустите тесты с FAQ_OPENAI=0.
4. Создайте /etc/systemd/system/savinova-faq.service по образцу ниже. Вместо BRIDGE_IP укажите адрес хоста, достижимый из контейнера прокси. Уточните адрес своей сети Docker. Ограничьте доступ к порту API на уровне сети.

```ini
[Unit]
Description=Savinova FAQ
After=network-online.target docker.service
Wants=network-online.target

[Service]
User=savinova-faq
Group=savinova-faq
WorkingDirectory=/opt/savinova-faq
ExecStart=/opt/savinova-faq/.venv/bin/python -m uvicorn backend.app:app --host BRIDGE_IP --port 8111 --workers 1 --limit-concurrency 8
Restart=on-failure
RestartSec=15
Environment=OMP_NUM_THREADS=1
Environment=OPENBLAS_NUM_THREADS=1
Environment=PYTHONDONTWRITEBYTECODE=1
MemoryMax=256M
CPUQuota=60%
NoNewPrivileges=true
PrivateTmp=true
ProtectHome=true
UMask=0077

[Install]
WantedBy=multi-user.target
```

5. Выполните systemctl daemon-reload и systemctl enable --now savinova-faq. Проверьте systemctl status savinova-faq и доступность /health со стороны прокси.
6. Направьте A-запись поддомена API на VPS. В Nginx Proxy Manager настройте Proxy Host на HTTP, адрес моста и порт 8111. Подключите сертификат и Force SSL. Проверьте ограничения нагрузки, бюджет провайдера и журналирование. Лимит приложения общий для процесса и сбрасывается при перезапуске.
7. Для собственного сайта обновите allow_origins в backend/app.py. В копии public для хостинга задайте window.FAQ_ENDPOINT в faq-config.js равным полному адресу HTTPS с путём /chat. В репозитории используется относительный /chat для локального запуска.
8. Сохраните прежний сайт. Разместите только содержимое публичного каталога со своими документами и фотографиями. В браузере проверьте ответ на вопрос о документах, переход к кейсу, вопрос о стоимости и режим ответа.

## Обновление FAQ

Сохраняйте резервные копии. Меняйте data/faqs.json и синхронизируйте public/faq-data.js. Последней должна оставаться карточка unknown. Новые темы для встроенного поиска добавляйте также в список public/faq.js. Перезапустите службу после изменения базы. При ошибке восстановите предыдущие файлы на обеих площадках и перезапустите службу.
