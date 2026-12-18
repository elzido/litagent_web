# Развёртывание litagent как сайта

Как поднять litagent web на своём адресе (домене): от быстрого запуска до Docker и nginx с HTTPS.
Функции и структура — в [README.md](README.md).

## Сводка: пустой сервер Ubuntu → рабочий сайт (10 минут)

Один раз, по порядку, **всё от root** (`sudo -i`). Домен должен указывать на сервер
(A-запись → IP) до шага 6. Docker-клиент тоже от root — группа docker и `sudo` не нужны.

```bash
# 0. Docker + compose plugin (Ubuntu, от root — весь цикл идёт от root, sudo не нужен)
apt update && apt install -y ca-certificates curl gnupg
install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | gpg --dearmor -o /etc/apt/keyrings/docker.gpg
echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu $(. /etc/os-release && echo "$VERSION_CODENAME") stable" > /etc/apt/sources.list.d/docker.list
apt update && apt install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin

# 1. код — в /root (деплой всегда от root: /root 700, туда больше никто не ходит)
mkdir -p /root/litagent && cd /root/litagent
git clone <repo> . && git checkout <ветка>

# 2. секреты (в .gitignore — не коммитится; docker compose подхватывает .env сам;
#    make up создаст .env из шаблона, если его нет — потом впишите ключи)
printf 'DOMAIN=litagent.example.org\nLITAGENT_EMAIL=you@example.org\n# OPENALEX_API_KEY=...\n# NCBI_API_KEY=...\n' > .env

# 3. порты наружу
ufw allow OpenSSH && ufw allow 80 && ufw allow 443 && ufw --force enable

# 4. запуск: nginx на 80/443, litagent внутри; домен подставляется в nginx.conf
make up DOMAIN=litagent.example.org
curl http://127.0.0.1/health   # {"status":"ok"} — HTTP работает

# 5. DNS: A-запись litagent.example.org → IP сервера (если ещё не сделано)

# 6. сертификат Let's Encrypt (одна строка, без почты; nginx reload — сам)
make certbot DOMAIN=litagent.example.org
curl -sk https://litagent.example.org/health   # 200

# 7. автопродление — cron от root (crontab -e от root, не от юзера!)
(crontab -l 2>/dev/null; echo "0 3 * * * cd /root/litagent && make renew DOMAIN=litagent.example.org") | crontab -

# 8. обновления потом:  cd /root/litagent && make update    # git pull + пересборка + рестарт
```

Пояснения: данные (`library/`, конфиг) живут в volume `litagent-data` — клонирование/обновления
их не трогают. Хранить код в /root нормально при деплое строго от root (под обычным юзером /root
недоступен — весь цикл clone/make/certbot/cron держи от root). `make certbot` работает только когда
80-й порт снаружи доступен и DNS ведёт на сервер. Если сайт публичный — закрывайте доступ
(см. «Закрыть доступ паролем»): в конфиге лежат ключи API.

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
- **Публичные модули.** Каталог из 79 инструментов доступен без входа; поиск/библиотека/запуски/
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

## Docker (с nginx и HTTPS)

`docker-compose.yml` поднимает два сервиса: `litagent` (приложение) и `nginx`
(reverse proxy, порты 80/443). Сертификаты Let's Encrypt лежат на volume
`letsencrypt-ssl`, webroot для ACME-challenge — на `letsencrypt-webroot` (общий
с nginx). Деплой — целиком от root: код в /root/litagent, cron от root.

```bash
docker compose up -d --build          # HTTP
```

### Makefile (быстрые команды)

```bash
make up DOMAIN=litagent.example.org   # запуск; подставляет домен в nginx.conf
make certbot DOMAIN=litagent.example.org   # сертификат — одна строка (без почты)
make reload-nginx                     # nginx перечитает конфиг и сертификаты
make down
make update                           # git pull + пересборка + перезапуск (данные не трогает)
make refresh                          # git pull + restart litagent без пересборки (код из папки)
```

### Обновление докеровского сайта (домен)

Код контейнера `litagent` примонтирован из этой папки (`.` → `/app:ro` в docker-compose.yml):
домен обслуживает код прямо из основной папки сервера, пересборка образа для обновления
кода не нужна. Данные (библиотеки, аккаунты, конфиг) лежат на volume `litagent-data`
(`/data`) и обновления не затрагивают.

```bash
make refresh                # быстрый цикл: git pull --ff-only + docker compose restart litagent
make update                 # полный цикл: git pull + пересборка образа + пересоздание контейнеров
```

Вручную то же самое:

```bash
cd /root/litagent_web
git pull --ff-only
docker compose restart litagent          # код уже в контейнере через mount; рестарт перечитывает Python-модули
docker compose logs --tail 30 litagent   # убедиться, что старт прошёл
curl -sk https://litagent.cloud-ip.cc/health
```

Пересборка (`make update` или `docker compose up -d --build`) нужна только при изменениях
Dockerfile, requirements.txt или docker-compose.yml. Если в рабочем дереве есть
незакоммиченные правки, `git pull --ff-only` откажется — сначала закоммитьте или спрячьте их.

Админ домена: `LITAGENT_ADMIN_EMAIL` / `LITAGENT_ADMIN_PASSWORD` в `.env` — при старте
создаётся админ с этими данными, если аккаунта с такой почтой ещё нет (существующие
аккаунты не перетираются). Смена пароля потом — в разделе «Аккаунт» на сайте.

### Получение сертификата (certbot, webroot, без почты)

Email не нужен: Let's Encrypt позволяет зарегистрировать ACME-аккаунт без почты
(`--register-unsafely-without-email`).

Как устроено: nginx стартует из коробки с самоподписанной заглушкой на 443
(`/etc/ssl/litagent-dummy/`, генерит entrypoint при старте — чтобы nginx поднялся
и отдавал ACME-challenge по 80). Заглушка НЕ пишется в `/etc/letsencrypt/live/`,
иначе certbot решает «сертификат уже есть» и не получает настоящий. После успеха
Makefile сам заменяет пути в nginx.conf на `/etc/letsencrypt/live/<домен>/` и делает
reload — браузер перестаёт ругаться.

1. Поднимите стек: `make up DOMAIN=litagent.example.org` (nginx отдаёт `/.well-known/acme-challenge/`).
2. Получите сертификат: `make certbot DOMAIN=litagent.example.org`.
   Команда сначала вычищает мусор/мнимые сертификаты из letsencrypt-volume для домена
   (в т.ч. самоподписанные, оставленные старой версией entrypoint), затем получает
   настоящий и переключает nginx.conf на LE-пути + reload.
3. `curl -sk https://litagent.example.org/health` → 200, Firefox зелёный.

Автопродление (cron на хосте, раз в сутки, от root). Строка ниже — это запись в crontab,
а не команда, которая выполняется сама: её надо один раз добавить (`crontab -e` от root),
и дальше cron запускает её каждый день в 3:00. Можно и просто набрать руками —
это обычный `cd && make`, отработает так же (certbot сам решает, пора ли продлевать;
свежий сертификат не трогает, а reload при свежем сертификате безвреден):

```bash
0 3 * * * cd /root/litagent && make renew DOMAIN=litagent.example.org
```

> В конфиге лежат ключи API — не выставляйте сайт открытым. Закройте доступ
> (VPN, firewall или basic-auth на nginx, см. ниже).

### nginx: basic-auth (закрыть доступ паролем)

```bash
docker compose exec nginx htpasswd -c /etc/nginx/litagent.htpasswd admin
```

Добавьте в `nginx.conf` внутрь `location /` (в обоих server-блоках):

```nginx
    auth_basic "litagent";
    auth_basic_user_file /etc/nginx/litagent.htpasswd;
```

и примонтируйте файл в compose: `- ./litagent.htpasswd:/etc/nginx/litagent.htpasswd:ro`.

## Привязка к адресу (домену): nginx + HTTPS (без Docker)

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
