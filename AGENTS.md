# litagent web — заметки для агентов

## Что это
Веб-версия litagent (github.com/elzido/Litagent): только сайт, без пользовательских CLI-команд.
Поиск и легальное скачивание научных статей + 79 браузерных инструментов для систематических обзоров.
Русский язык во всех текстах. Ядро (`core/`) — только stdlib Python ≥ 3.11; веб-бэкенд (`server/`) —
FastAPI + uvicorn (`requirements.txt`). Фронтенд — один файл `static/index.html`. Сервер по умолчанию
слушает 127.0.0.1; ключи/конфиг только локально (`litagent.toml` в каталоге данных, в .gitignore).

## Команды
- Тесты: `python3 -m unittest discover -s tests` (офлайн, ~227 тестов, ~9 с; нужен `pip install -r requirements.txt`).
- Запуск: `python app.py` или `uvicorn app:app` → http://127.0.0.1:8765. Развёртывание — DEPLOY.md.
- Docker: `docker compose up -d --build` (том /data, PYTHONPATH=/app в образе).

## Архитектура (ключевое)
- `server/app.py` — FastAPI-роуты, формат ошибок `{"error": ...}`; `server/state.py` — ядро WebApp
  (конфиг, задачи, квоты) + доменные миксины: `chat.py` (диалог поиска), `library.py`, `runs.py`,
  `graph.py`, `presets_sites.py`, `config_web.py`, `usermodules.py` (конструктор/магазин);
  `server/argv.py` — CLI-аргументы из формы; `server/module_template.py` — шаблон генерируемого модуля;
  `server/jobs.py` — фоновые задачи по одной (подпроцесс `python -m server.runner`, лог, отмена SIGINT);
  `server/runner.py` — внутренний драйвер движка (manual/auto/check/download), НЕ пользовательская команда;
  `server/config.py` — TOML-редактор с валидацией.
- Фронтенд без сборщиков: `static/index.html` — разметка, `static/app.css` — стили,
  `static/js/*.js` — логика по секциям (порядок подключения в index.html, глобальные функции общие).
- Поиск — диалог: лента сообщений, история в `chat.json` у аккаунта; параметры запроса: LLM из текста
  (авто) + эвристика + панель умолчаний; отчёты — сообщения ленты (таблица кандидатов, скачивание).
- Пользовательские модули: `my_modules/<id>/` у аккаунта (manifest+index.html+meta с версиями),
  магазин `shop.json` в общем каталоге данных, премодерация админом; чужой код — sandbox-iframe
  без same-origin, данные через мост postMessage (library/topics/state, только чтение).
- `core/agent.py` — оркестрация; каждый запуск пишет `runs/<ID>/run.json`, `results.csv`, `candidates.json`.
- `core/store.py` — библиотека: index.json, pdf/<источник>/, xml/, supp/, runs/.
- `modules/` — реестр `api.py` сканирует папки; модуль = `<id>/manifest.json` + `index.html`
  (самодостаточный HTML+CSS+JS). Рубрики: prisma|search|quality|meta|tests|epi|assoc|desc|power|pval|plots|protocol|bio|other.
  `modules/areas.py` — области обзоров (упорядоченный поднабор + эксклюзивы `exclusive:true` вне каталога);
  персональные добавления аккаунта — `areas.json` (server/areas.py).
- Один воркер/реплика на каталог данных: задачи в памяти процесса, индекс не для параллельных записей.

## Правила работы
- Правки минимальные, стиль существующего кода; комментарии редкие, по-русски.
- Тесты офлайн: моки и loopback-серверы; сеть наружу из среды закрыта (живые API не проверять).
- Не коммитить: litagent.toml, custom_sites.json, presets.json, library/, .idea/, __pycache__ (все в .gitignore).
- Математика модулей проверяется quickjs-смоуками (dev-only, не в репо).
