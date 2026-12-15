# Развёртывание litagent как сайта

Как поднять litagent web на своём адресе (домене): от быстрого запуска до Docker и nginx с HTTPS.
Функции и структура — в [README.md](README.md).

## Что нужно знать перед стартом

- **Один процесс.** Фоновые задачи (поиск, скачивание) живут в памяти процесса, а библиотека
  (`index.json`) не рассчитана на параллельные записи. Запускайте **один воркер** и **одну реплику**
  на один каталог данных. Горизонтальное масштабирование не поддерживается.
- **Каталог данных.** Всё состояние — в одном каталоге: `library/` (статьи, отчёты, кэш),
  `litagent.toml` (конфиг), `custom_sites.json`, `presets.json`. По умолчанию это текущий каталог;
  задаётся переменной `LITAGENT_DATA_DIR`. Сохраняйте его на постоянном диске/томе.
- **Безопасность.** В конфиге лежат ключи API, а раздел «Конфиг» показывает их в браузере.
  По умолчанию сервер слушает `127.0.0.1`. Если выставляете сайт в сеть — закройте доступ
  (VPN, firewall, basic-auth на прокси, см. ниже). Сервер печатает предупреждение при не-localhost адресе.
- **Python ≥ 3.11**, зависимости только для веб-части: `pip install -r requirements.txt` (FastAPI + uvicorn).

## Переменные окружения

| Переменная | По умолчанию | Что задаёт |
| --- | --- | --- |
| `LITAGENT_HOST` | `127.0.0.1` | адрес сервера (`0.0.0.0` — доступ из сети/контейнера) |
| `LITAGENT_PORT` | `8765` | порт |
| `LITAGENT_DATA_DIR` | текущий каталог | каталог данных (library/, конфиг, сайты, пресеты) |
| `LITAGENT_CONFIG` | `<DATA_DIR>/litagent.toml` | путь к конфигу |
| `LITAGENT_EMAIL` | — | почта для User-Agent/Crossref/Unpaywall/NCBI (обязательна для реальных запросов) |
| `NCBI_API_KEY`, `OPENALEX_API_KEY`, `S2_API_KEY`, `CORE_API_KEY` | — | ключи источников (OpenAlex и CORE обязательны для этих баз) |
| `GIGACHAT_CLIENT_ID`, `GIGACHAT_CLIENT_SECRET` | — | ключи GigaChat для авто-режима |
| `LITAGENT_ACCOUNTS` | `off` | `on` — аккаунты: приватные библиотеки, квоты, админ-панель |
| `LITAGENT_DEFAULT_QUOTA_MB` | `1024` | квота хранилища нового пользователя, МБ (`0` — без лимита) |
| `LITAGENT_MAX_JOBS` | `2` | одновременных фоновых задач на сервер (по одной на пользователя) |
| `LITAGENT_ADMIN_EMAIL` | — | e-mail первого администратора (создаётся при старте, режим аккаунтов) |
| `LITAGENT_ADMIN_PASSWORD` | — | пароль первого администратора (не короче 8 символов) |

Ключи также можно положить в `litagent.toml` (секция `[keys]`) — но переменные окружения приоритетнее
и не попадают в файл, который редактируется через веб-интерфейс.

## Аккаунты и квоты (LITAGENT_ACCOUNTS=on)

По умолчанию сайт работает как раньше: один общий каталог, без входа. Режим аккаунтов
включается одной переменной и добавляет:

- **Регистрация и вход** по e-mail+паролю (пароль хранится как scrypt-хеш, сессия — подписанный
  HttpOnly-cookie на 30 суток). Открытая регистрация; админ может блокировать/удалять аккаунты.
- **Приватные библиотеки.** У каждого пользователя свой каталог `users/<id>/` (library/, личный
  конфиг, сайты, пресеты). Статьи и запуски одного пользователя не видны другим.
- **Квота хранилища.** Считается по статьям и доп. материалам (pdf+xml+supp); кэш и отчёты —
  служебные, не считаются. При исчерпании скачивание останавливается со статусом `quota`,
  в интерфейсе — полоса «занято X из Y». Дефолт — `LITAGENT_DEFAULT_QUOTA_MB`, админ меняет
  индивидуально (0 — без лимита).
- **Свой конфиг у пользователя** (почта, лимиты, годы, заметки LLM, сайты, пресеты). Ключи API,
  LLM и веб-настройки — глобальные, их правит только админ (раздел «Конфиг» → админ-панель);
  личный файл пользователя их не содержит и не может переопределить.
- **Параллельные задачи.** До `LITAGENT_MAX_JOBS` одновременно, по одной на пользователя.
  Вежливость к хостам соблюдается и между процессами-runner'ами (общие слоты в `.coord/`).
- **Публичные модули.** Каталог из 76 инструментов доступен без входа; поиск/библиотека/запуски/
  сайты/конфиг/пресеты требуют авторизации.
- **Первый админ** задаётся переменными `LITAGENT_ADMIN_EMAIL`/`LITAGENT_ADMIN_PASSWORD` при старте.
  Существующая общая `library/` при первом включении аккаунтов переезжает в каталог админа.

```bash
LITAGENT_ACCOUNTS=on \
LITAGENT_ADMIN_EMAIL=admin@example.org LITAGENT_ADMIN_PASSWORD='сильный-пароль' \
LITAGENT_DEFAULT_QUOTA_MB=1024 LITAGENT_MAX_JOBS=2 \
LITAGENT_HOST=0.0.0.0 python app.py
```

В режиме аккаунтов по-прежнему **один процесс/воркер** (задачи в памяти процесса), но у каждого
пользователя свой индекс, поэтому один процесс безопасен для многих пользователей. Несколько
реплик на один каталог данных запрещены. Для публичного деплоя обязателен HTTPS (reverse proxy):
cookie сессии помечается `Secure` за прокси с `X-Forwarded-Proto: https`.

## Быстрый запуск (без Docker)

```bash
git clone git@github.com:elzido/litagent_web.git litagent-web && cd litagent-web
python3 -m venv venv && . venv/bin/activate        # или: pip install --user -r requirements.txt
pip install -r requirements.txt

export LITAGENT_EMAIL=you@example.org
export OPENALEX_API_KEY=...                        # остальные ключи — по необходимости
python app.py                                      # http://127.0.0.1:8765
```

Доступ из сети (осознанно, см. «Безопасность»):

```bash
LITAGENT_HOST=0.0.0.0 LITAGENT_PORT=8765 python app.py
```

Проверка живости: `GET /health` → `{"status": "ok"}` (для балансировщиков и мониторинга).
Интерактивная документация API: `/docs`.

## Продакшен-сервер

Любой из вариантов — **ровно один воркер**:

```bash
# uvicorn напрямую
uvicorn app:app --host 127.0.0.1 --port 8765 --ws none

# gunicorn с uvicorn-воркером (удобно для systemd/супервизоров; ставится отдельно: pip install gunicorn)
gunicorn app:app -k uvicorn.workers.UvicornWorker -w 1 -b 127.0.0.1:8765 --timeout 120
```

`--timeout 120` у gunicorn: запросы к API быстрые, но скачивание статей идёт в фоновом процессе CLI
и не зависит от таймаута воркера; запас нужен на медленные сети.

### systemd (постоянный сервис на сервере)

`/etc/systemd/system/litagent.service`:

```ini
[Unit]
Description=litagent web
After=network.target

[Service]
User=litagent
WorkingDirectory=/opt/litagent
Environment=LITAGENT_DATA_DIR=/var/lib/litagent
Environment=LITAGENT_HOST=127.0.0.1
Environment=LITAGENT_PORT=8765
Environment=LITAGENT_EMAIL=you@example.org
# ключи — в отдельном файле с правами 600:
EnvironmentFile=/etc/litagent/keys.env
ExecStart=/opt/litagent/venv/bin/uvicorn app:app --host 127.0.0.1 --port 8765 --ws none
Restart=on-failure

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl daemon-reload && sudo systemctl enable --now litagent
```

## Docker

```bash
docker build -t litagent .
docker run -d --name litagent -p 8765:8765 \
  -v litagent-data:/data \
  -e LITAGENT_EMAIL=you@example.org \
  -e OPENALEX_API_KEY=... \
  litagent
```

Или compose (том создаётся автоматически):

```bash
docker compose up -d --build
```

Образ слушает `0.0.0.0:8765` внутри контейнера, данные — в томе `/data`,
проверка живости встроена (`HEALTHCHECK` → `/health`). Ключи передавайте через `-e`/`.env`,
не запекайте в образ.

## Привязка к адресу (домену): nginx + HTTPS

Сайт слушает localhost, наружу его выставляет nginx. Пример конфига
(`/etc/nginx/sites-available/litagent`):

```nginx
server {
    listen 80;
    server_name litagent.example.org;

    client_max_body_size 4m;          # тела запросов API до 2 МБ + запас

    location / {
        proxy_pass http://127.0.0.1:8765;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 120s;      # поллинг задач и долгие ответы API
    }
}
```

HTTPS — через certbot: `sudo certbot --nginx -d litagent.example.org`.

### Закрыть доступ паролем (рекомендуется для публичного адреса)

В конфиге лежат ключи — не выставляйте сайт открытым. Basic-auth на nginx:

```bash
sudo apt install apache2-utils
sudo htpasswd -c /etc/nginx/litagent.htpasswd admin
```

```nginx
    location / {
        auth_basic "litagent";
        auth_basic_user_file /etc/nginx/litagent.htpasswd;
        proxy_pass http://127.0.0.1:8765;
        # ... остальные proxy_set_header как выше
    }
```

Альтернативы: доступ только через VPN/Tailscale, firewall по IP, oauth2-proxy перед приложением.

### Подпапка на существующем сайте (example.org/litagent/)

Фронтенд использует абсолютные пути (`/api/…`, `/modules/…`), поэтому монтаж в подпапку
требует правки путей в `webui.html` — из коробки поддерживается только отдельный адрес/поддомен.
Проще всего выделить поддомен.

## PaaS (Heroku-совместимые)

В корне есть `Procfile`: `web: uvicorn app:app --host 0.0.0.0 --port $PORT --ws none`.
Задайте переменные окружения из таблицы выше; постоянный диск для `LITAGENT_DATA_DIR` обязателен
(на ephemeral-filesystem библиотека и конфиг будут теряться при каждом рестарте).

## Данные, бэкапы, обновления

- Бэкап = копия каталога данных (`library/`, `litagent.toml`, `custom_sites.json`, `presets.json`).
  HTTP-кэш (`library/.http_cache/`) можно не бэкапить.
- Обновление: `git pull && pip install -r requirements.txt` и рестарт сервиса; данные не трогаются.
- Очистка HTTP-кэша — кнопка в разделе «Библиотека»; удаление статей и отчётов — там же и в «Запусках».

## Диагностика

| Симптом | Причина / решение |
| --- | --- |
| `/health` не отвечает | сервис не запущен: `systemctl status litagent`, логи uvicorn |
| Поиск не находит статьи | не задан `LITAGENT_EMAIL` или ключи обязательных баз; выполните «Проверку» на странице поиска |
| 409 «Уже идёт задача» | одна задача за раз — дождитесь окончания или отмените кнопку в UI |
| `CERTIFICATE_VERIFY_FAILED` (GigaChat) | нужен сертификат Минцифры: `[llm] ca_bundle` или `SSL_CERT_FILE` (см. README) |
| Статьи/конфиг пропали после рестарта (Docker/PaaS) | данные не на томе: проверьте `LITAGENT_DATA_DIR` и volume |
