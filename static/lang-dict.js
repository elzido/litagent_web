window.LITAGENT_DICT = `
litagent — веб-интерфейс ↔ litagent — web interface
Поиск ↔ Search
Библиотека ↔ Library
Запуски ↔ Runs
Модули ↔ Modules
Пресеты ↔ Presets
Сайты ↔ Sites
Конфиг ↔ Config
Сайт · локально ↔ site · local
Поиск и скачивание ↔ Search & download
Три шага: задайте запрос → агент найдёт статьи в научных базах → отметьте нужные и скачайте только их. Ручной режим — запросы задаёте вы. Авто — цель на естественном языке, план строит LLM. ↔ Three steps: submit a query → the agent finds papers in scholarly databases → tick the ones you need and download only those. Manual mode: you write the queries. Auto mode: describe the goal in plain language and the LLM builds the plan.
Режим ↔ Mode
Ручной ↔ Manual
Авто (LLM) ↔ Auto (LLM)
Авто-режим ↔ Auto mode
Темы ↔ Topics
Темы — по одной на строку ↔ Topics — one per line
Мини-язык: «;» или «,» — И, «|» — ИЛИ внутри группы, «-слово» — исключить. Многословные термины становятся фразами. ↔ Mini language: «;» or «,» — AND, «|» — OR within a group, «-word» — exclude. Multi-word terms become phrases.
Пресет ↔ Preset
— без пресета — ↔ — no preset —
Параметры пресета дополняются полями формы. ↔ Preset parameters are merged with the form fields.
Источники ↔ Sources
Все источники ↔ all sources
Источники по умолчанию ↔ Default sources
Встроенные источники и свои сайты из custom_sites.json. ↔ Built-in sources and your own sites from custom_sites.json.
Встроенные ↔ Built-in
Свои сайты ↔ Custom sites
Свои сайты не добавлены. ↔ No custom sites added yet.
Годы ↔ Years
Год от ↔ Year from
Год до ↔ Year to
напр. 2020 ↔ e.g. 2020
напр. 2026 ↔ e.g. 2026
Лимит на источник ↔ Limit per source
Лимит / источник ↔ Limit / source
Макс. скачиваний ↔ Max downloads
Скачать ровно N PDF ↔ Download exactly N PDFs
Скачать всё (без лимита) ↔ Download everything (no limit)
Скачать все найденные статьи без потолка (как --max-downloads 0) ↔ Download all found papers with no cap (like --max-downloads 0)
только найти (выбор вручную) ↔ find only (pick manually)
Только с PDF ↔ PDFs only
Только статьи с PDF ↔ Only papers with a PDF
Брать только статьи, у которых реально скачался PDF ↔ Keep only papers whose PDF was actually downloaded
Начать поиск ↔ Start search
Искать ↔ Search
Проверить источники и LLM ↔ Check sources and LLM
dry-run (без сети) ↔ dry-run (no network)
dry-run (план без поиска) ↔ dry-run (plan without search)
Дополнительно: категории arXiv, группы, исключения, сырые запросы ↔ More: arXiv categories, groups, exclusions, raw queries
Категории arXiv ↔ arXiv categories
Доп. OR-группы (по одной на строку) ↔ Extra OR-groups (one per line)
Исключить (по одному термину на строку) ↔ Exclude (one term per line)
Сырые запросы: ИСТОЧНИК=ЗАПРОС (по одному на строку) ↔ Raw queries: SOURCE=QUERY (one per line)
Сохранить как пресет (необязательно) ↔ Save as preset (optional)
Пометки и режим ↔ Notes and mode
Цель обычным языком ↔ Goal in plain language
Найти свежие статьи про CRISPR при серповидноклеточной анемии, только открытый доступ ↔ Find recent papers about CRISPR for sickle cell anemia, open access only
Файлы заметок — по одному на строку ↔ Notes files — one per line
.tex с аналитикой источников или .md/.txt со своими пометками — уходят в промпт модели. ↔ A .tex with source analytics or .md/.txt files with your notes — they go into the model prompt.
без LLM (эвристика) ↔ no LLM (heuristic)
Раундов уточнения ↔ Refinement rounds
Фильтр LLM ↔ LLM filter
Порог релевантности LLM (0–10) ↔ LLM relevance threshold (0–10)
Порог релевантности ↔ Relevance threshold
Раундов углубления (--count) ↔ Deepening rounds (--count)
Мин. результатов (не уточнять дальше) ↔ Min results (stop refining)
Мин. результатов ↔ Min results
Цель ↔ Goal
Запустить ↔ Run
бесплатные браузерные инструменты ↔ free browser tools
Задача ↔ Task
Лог ↔ Log
Готово ↔ done
идёт ↔ running
ошибка ↔ error
отменено ↔ cancelled
прерван ↔ interrupted
Отменить ↔ Cancel
Отменяю… скачанное сохранится на диске. ↔ Cancelling… already downloaded files will be kept on disk.
Результат ↔ Result
Открыть полный отчёт ↔ Open the full report
Найденные статьи — выборочное скачивание ↔ Found papers — selective download
Найдено {} статей — агент ничего не скачал сам. Отметьте галочками нужные и нажмите «Скачать выбранное»: файлы попадут в библиотеку. «PDF возможен» — у статьи есть открытая копия или ссылка на PDF; у остальных скачивание может не удаться. ↔ {} papers found — the agent downloaded nothing. Tick the ones you need and press "Download selected": the files go to the library. "PDF likely" means an open copy or a PDF link is known; others may fail to download.
Скачать выбранное ↔ Download selected
Скачивание запущено: {} статей ↔ Download started: {} papers
выбрать все ↔ select all
Снять отметки ↔ Clear ticks
Отметить все ↔ Select all
выбрать для удаления ↔ select for deletion
Пресеты поиска ↔ Search presets
Запуск фоновой задачи ↔ Background job started
Сводка запуска (CSV) ↔ Run summary (CSV)
Папка библиотеки ↔ Library folder
Уникальных записей ↔ unique records
уникальных записей ↔ unique records
Скачано ↔ Downloaded
уже есть ↔ already there
уже было ↔ already existed
нет PDF ↔ no PDF
PDF скачано ↔ PDFs downloaded
Доп. материалы ↔ Supplementary materials
доп. материалы ↔ supp. materials
доп. материалы: все ↔ supp. materials: all
доп. файлов ({} Б) ↔ {} supp. files ({} B)
доп. файлов ({} МБ) ↔ {} supp. files ({} MB)
доп. файлов ({}) ↔ {} supp. files
Сортировка списка статей ↔ Article list sorting
по названию (А→Я) ↔ by title (A→Z)
по цитированиям ↔ by citations
по оценке релевантности ↔ by relevance score
сначала новые ↔ newest first
сначала старые ↔ oldest first
Фильтр: название, автор, DOI, тег… ↔ Filter: title, author, DOI, tag…
Фильтр: название, автор, DOI… ↔ Filter: title, author, DOI…
Источник ↔ Source
Все ↔ All
Тег ↔ Tag
Показать все теги ↔ Show all tags
Показать все теги статьи ↔ Show all tags of the article
Показать ещё ↔ Show more
тег… ↔ tag…
добавить ↔ add
убрать тег ↔ remove tag
Авторы ↔ Authors
Год / дата ↔ Year / date
Журнал ↔ Journal
DOI ↔ DOI
Ссылка на PDF ↔ PDF link
Страница статьи ↔ Article page
Цитирования ↔ Citations
цитирования ↔ citations
Цитирований: {} ↔ Citations: {}
· цитирования неизвестны — нажмите «цитирования» ↔ · citations unknown — press "citations"
Загрузить число цитирований из OpenAlex для статей, где оно неизвестно (по DOI) ↔ Fetch citation counts from OpenAlex for articles where unknown (by DOI)
читаю… ↔ loading…
Очистить HTTP-кэш ↔ Clear HTTP cache
HTTP-кэш ↔ HTTP cache
Удалить выбранные ↔ Delete selected
Удалить статью ↔ delete article
Удаление необратимо ↔ Deletion is permanent
Открыть ↔ Open
↓ докачать доп. материалы ↔ ↓ download supp. materials
проверить наличие ↔ check availability
Проверить через Europe PMC, есть ли у статьи доп. материалы ↔ Check via Europe PMC whether the article has supplementary materials
Скачать доп. материалы автоматически (источник, PMC, Europe PMC) ↔ Download supplementary materials automatically (source, PMC, Europe PMC)
У статьи есть доп. материалы (не скачаны) ↔ The article has supplementary materials (not downloaded)
Наличие доп. материалов не проверялось ↔ Supplementary materials were not checked
Доп. материалы скачаны: {} ↔ Supp. materials downloaded: {}
Скачать файл доп. материалов по указанному URL ↔ Download a supp.-materials file from the given URL
URL файла доп. материалов (вручную) ↔ URL of a supp.-materials file (manual)
удалить файл ↔ delete file
авто ↔ auto
Авто-теги немеченым ↔ Auto-tag untagged
Проставить теги по ключевым словам статьи ↔ Assign tags from keywords for the article
Проставить теги по ключевым словам всем статьям без тегов ↔ Assign keyword tags to all articles without tags
Проставить скачанным статьям теги из keywords/заголовка (ручные не перетираются) ↔ Tag downloaded articles from their keywords/title (manual tags are not overwritten)
Авто-теги по ключевым словам ↔ Auto tags from keywords
Ключевые слова (для авто-тегов) ↔ Keywords (for auto tags)
Файлы на диске без записей в индексе — библиотека вернёт их при следующем обновлении (или кнопкой ниже) ↔ Files on disk without index entries — the library will return them on the next refresh (or via the button below)
вернуть в библиотеку ↔ return to library
Пока пусто. Запустите поиск — скачанные статьи появятся здесь. ↔ Empty for now. Start a search — downloaded articles will appear here.
Записей нет. ↔ No records.
Выбрано: {} ↔ Selected: {}
Удалено: {} ↔ Deleted: {}
Уникальные записи запуска ↔ Run's unique records
Запуски ещё не были… ↔ no runs yet…
Запусков ещё не было. ↔ There have been no runs yet.
Отчёты из runs/: запросы, ошибки, статистика и все найденные записи. ↔ Reports from runs/: queries, errors, statistics and all found records.
Найденные статьи ↔ Found papers
Удалить все запуски ↔ Delete all runs
Удалить этот запуск ↔ Delete this run
удалить запуск ↔ delete run
удаляются только отчёты — статьи и индекс не затрагиваются ↔ only reports are deleted — articles and the index are untouched
Отчёт запуска ↔ Run report
Параметры ↔ Parameters
Параметры поиска ↔ Search parameters
Повторить этот поиск ↔ Repeat this search
Запросы к источникам ↔ Source queries
Запрос ↔ Query
Найдено / взято / после фильтра ↔ found / fetched / after filter
раундов ↔ rounds
Раунды плана ↔ Plan rounds
Раунд {} · эвристика ↔ Round {} · heuristic
Раунд {} · LLM ↔ Round {} · LLM
Ошибка ↔ Error
Ошибки ↔ Errors
Статистика HTTP ↔ HTTP statistics
HTTP-запросов ↔ HTTP requests
(повторов {}) ↔ ({} retries)
Потоков ↔ Threads
Потоков скачивания ↔ Download threads
Уникальных записей: {} ↔ Unique records: {}
Всего ↔ Total
Статус ↔ Status
Запись ↔ Record
Статья ↔ Article
№ ↔ #
Название ↔ Title
без названия ↔ untitled
Год ↔ Year
Тип ↔ Type
Файл ↔ File
Открытая копия или ссылка на PDF известна ↔ Open copy or PDF link is known
Открытая копия не найдена — скачивание может не удаться ↔ Open copy not found — download may fail
PDF возможен ↔ PDF likely
Запуск был прерван (Ctrl+C / отмена) — сохранены параметры и то, что успело скачаться ↔ The run was interrupted (Ctrl+C / cancel) — parameters and whatever was downloaded are saved
Запуск завершился с ошибкой — подробности в консоли выше. ↔ The run finished with an error — details in the console above.
Каталог бесплатных браузерных инструментов для систематических обзоров. Работают прямо в браузере, ничего не отправляют на сервер — данные остаются на вашем компьютере. ↔ A catalog of free browser tools for systematic reviews. They run right in the browser and send nothing to a server — your data stays on your computer.
Инструменты исследователя: PRISMA-диаграммы, критерии PICOS, поисковые запросы, чеклисты. Работают прямо в браузере, ничего не отправляют на сервер — данные остаются на вашем компьютере. ↔ Researcher tools: PRISMA diagrams, PICOS criteria, search queries, checklists. They run right in the browser, send nothing to a server — data stays on your computer.
Найти модуль: prisma, picos, запрос… ↔ Find a module: prisma, picos, query…
модулей: {} ↔ modules: {}
Ничего не нашлось — измените запрос или категорию. ↔ Nothing found — change the query or category.
Открыть в новой вкладке ↗ ↔ Open in a new tab ↗
версия модуля ↔ module version
бесплатно ↔ free
Каталог модулей ↔ Module catalog
Как добавить свой модуль ↔ How to add your own module
Модуль — это папка внутри ↔ A module is a folder inside
с двумя файлами: ↔ with two files:
(сам инструмент: HTML+CSS+JS без внешних зависимостей). Положите папку рядом с существующими — каталог подхватит её сам, перезапуск сервера не нужен. ↔ (the tool itself: HTML+CSS+JS, no external dependencies). Put the folder next to the existing ones — the catalog picks it up automatically, no server restart needed.
Запрос из модуля ↔ Request from a module
Файл пресетов ↔ Presets file
Сохраните запрос из формы поиска (поле «Сохранить как пресет») ↔ Save a query from the search form (the "Save as preset" field)
Пресет удалён. ↔ Preset deleted.
Удалить пресет? ↔ Delete preset?
будет удалён из файла. ↔ will be deleted from the file.
Темы из файла ↔ Topics from file
источников ↔ sources
своих ↔ custom
запрещённые политикой ↔ forbidden by policy
Новый сайт для поиска ↔ New site for search
+ Добавить сайт ↔ + Add site
Название статьи * ↔ Article title *
Короткое имя (для --sources) * ↔ Short name (for --sources) *
Название для людей ↔ Name for people
Что это за база и для каких тем (прочитает нейросеть) * ↔ What this database is and for which topics (the neural network will read it) *
Адрес поискового API * ↔ Search API URL *
Адрес API ↔ API URL
Параметр с поисковой строкой * ↔ Query string parameter *
Постоянные параметры ↔ Fixed parameters
Обёртка запроса (шаблон с {query}) ↔ Query wrapper (template with {query})
Синтаксис запроса ↔ Query syntax
булевы операторы ↔ boolean operators
простые слова ↔ plain words
Оператор «И» ↔ AND operator
Оператор «ИЛИ» ↔ OR operator
Оператор «НЕ» ↔ NOT operator
Кавычки для фраз ↔ Quotes for phrases
многословные термины в "…" ↔ multi-word terms in "…"
Фильтры и страницы ↔ Filters and pages
Параметр «год от» ↔ «Year from» parameter
Формат «год от» ↔ «Year from» format
Параметр «год до» ↔ «Year to» parameter
Формат «год до» ↔ «Year to» format
Значение OA ↔ OA value
Параметр «только OA» ↔ «OA only» parameter
Параметр лимита ↔ Limit parameter
Макс. записей за запрос ↔ Max records per request
Параметр страницы ↔ Page parameter
Старт страниц ↔ Page start
Префикс значения ↔ Value prefix
Ключи API ↔ API keys
Переменная окружения с ключом ↔ Environment variable with the key
Параметр для ключа ↔ Parameter for the key
API-ключ (если нужен) ↔ API key (if needed)
без ключа часто 429 ↔ without a key it often returns 429
Пауза между запросами, с ↔ Delay between requests, s
Разбор ответа ↔ Response parsing
Путь к списку статей ↔ Path to the article list
Путь к общему числу найденных ↔ Path to the total found count
Пример записи из ответа ↔ Sample record from the response
Через точку; [] — у каждого элемента списка (authors[].name) ↔ Dot-separated; [] — for each list item (authors[].name)
через точку; [] — у каждого элемента списка (authors[].name) ↔ dot-separated; [] — for each list item (authors[].name)
Доп. материалы (необязательно) ↔ Supplementary materials (optional)
Поле-признак «есть доп. материалы» ↔ «Has supp. materials» flag field
Поле со ссылками на файлы ↔ Field with file links
Шаблон ссылки на пакет ↔ Package link template
Поле с id для шаблона ↔ Field with id for the template
{id} — поле ниже, {doi} — DOI статьи ↔ {id} — the field below, {doi} — the article DOI
список или строка с URL (zip/tgz распаковываются) ↔ a list or a string with URLs (zip/tgz are unpacked)
Особенности для нейросети: синтаксис, лимиты, подводные камни ↔ Notes for the neural net: syntax, limits, pitfalls
Использовать автоматически ↔ Use automatically
включать автоматически во все запуски ↔ include automatically in all runs
во всех запусках; иначе — только через --sources ↔ in all runs; otherwise — only via --sources
Пробный запрос и подсказки путей ↔ Test request and path suggestions
Делаю пробный запрос «machine learning»… ↔ Running a test query "machine learning"…
Проверить разбор записей ↔ Check record parsing
Проверяю запрос и разбор полей… ↔ Checking the query and field parsing…
Применить подсказки ↔ Apply suggestions
Подсказки применены — проверьте поля и сохраните. ↔ Suggestions applied — check the fields and save.
Список записей в ответе не найден — укажите пути вручную. ↔ The record list was not found in the response — set the paths manually.
Записей нет — проверьте путь к списку и поле названия. ↔ No records — check the list path and the title field.
Сохранить сайт ↔ Save site
Сайт добавлен. ↔ Site added.
Описание некорректно: ↔ The description is invalid:
исправьте ошибки: ↔ fix the errors:
Исправьте ошибки: ↔ Fix the errors:
данные не отправляются на сервер ↔ data is never sent to a server
Доступные базы: {} ↔ Available databases: {}
Пауза {} с · правка: ↔ delay {} s · edit:
пауза {} с · правка: ↔ delay {} s · edit:
без ключа ↔ no key
ключ: $ ↔ key: $
Недоступные агенту (политика) ↔ Unavailable to the agent (policy)
Открытая база препринтов по биомедицине; поиск по названиям и аннотациям ↔ Open biomedical preprint database; search by titles and abstracts
Контактный e-mail ↔ Contact e-mail
Обязателен для реальных запросов: User-Agent, Crossref mailto, Unpaywall, NCBI. ↔ Required for real requests: User-Agent, Crossref mailto, Unpaywall, NCBI.
Не задан контактный e-mail — реальные запросы не отправятся. Укажите его в ↔ No contact e-mail set — real requests won't be sent. Set it in
конфиге ↔ the config
Все бесплатные. OpenAlex и CORE без ключа пропускаются. Переменные окружения перекрывают файл. ↔ All free. OpenAlex and CORE are skipped without a key. Environment variables override the file.
обязателен для OpenAlex ↔ required for OpenAlex
обязателен для CORE ↔ required for CORE
GigaChat: готовый ключ (запасной) ↔ GigaChat: ready-made key (fallback)
Base64-ключ агент соберёт сам ↔ The agent assembles the Base64 key itself
из кабинета Sber Studio ↔ from the Sber Studio account
или переменная GIGACHAT_CREDENTIALS ↔ or the GIGACHAT_CREDENTIALS variable
LLM для авто-режима ↔ LLM for auto mode
Провайдер ↔ Provider
ollama (локально) ↔ ollama (local)
openai-совместимый ↔ OpenAI-compatible
gigachat (облако Сбера) ↔ gigachat (Sber cloud)
Адрес ↔ Address
Модель ↔ Model
Температура ↔ Temperature
Контекст (Ollama) ↔ Context (Ollama)
API-ключ (openai-совместимый) ↔ API key (OpenAI-compatible)
Сертификат Минцифры (PEM) ↔ Ministry of Digital Development certificate (PEM)
Скачивание ↔ Downloading
Попыток на файл ↔ Attempts per file
Таймаут файла, с ↔ File timeout, s
Записей на источник ↔ Records per source
Папки источников ↔ Source folders
Логика ↔ Logic
Режимы ↔ Modes
Веб-сервер ↔ Web server
Адрес сервера ↔ Server address
Порт ↔ Port
Открывать браузер ↔ Open browser
при запуске litagent web ↔ on starting litagent web
Сохранить конфиг ↔ Save config
Конфиг сохранён. ↔ Config saved.
Изменения адреса и порта применяются после перезапуска сервера. ↔ Address and port changes apply after a server restart.
Сохраняет litagent.toml целиком: ↔ Saves litagent.toml in full:
Сейчас действует значение из переменной окружения ↔ The environment variable value is currently in effect
перекрывается {} ↔ overridden by {}
переменная окружения ↔ environment variable
Сервер не отвечает: ↔ Server is not responding:
Скачивание запущено ↔ Download started
Готово: {} записей ↔ Done: {} records
PDF: {} ↔ PDFs: {}
Удалено запусков: {} ↔ Runs deleted: {}
Удалено статей: {} ↔ Articles deleted: {}
Файлов: {} ↔ Files: {}
Кэш очищен: {} файлов, {} МБ ↔ Cache cleared: {} files, {} MB
Скачивание из запуска {} ↔ Downloading from run {}
Все найденные статьи ↔ All found papers
Найдено {} статей ↔ {} papers found
Проверка запущена ↔ Check started
Пресет запущен ↔ Preset started
Параметры запуска подставлены в настройки и сообщение поиска ↔ Run parameters filled into the search settings and message
Кэш и логи ↔ Cache and logs
Только файлы ↔ Files only
Удаление необратимо. Удалить {} статей вместе с файлами? ↔ Deletion is permanent. Delete {} articles together with files?
Удалить все запуски? Удалятся только отчёты, статьи и индекс останутся. ↔ Delete all runs? Only reports are deleted; articles and the index remain.
Понятно ↔ Got it
Отмена ↔ Cancel
Автопроверка доп. материалов ↔ Auto-check of supplementary materials
auto_supp_check — при скачивании определять наличие приложений (Europe PMC hasSuppl, пакетно) ↔ auto_supp_check — detect supplementary materials during download (Europe PMC hasSuppl, batched)
auto_tags — скачанным статьям проставлять теги из keywords/заголовка (ручные не перетираются) ↔ auto_tags — tag downloaded articles from keywords/title (manual tags are not overwritten)
supplements — качать приложения/данные в supp/ (PMC, Europe PMC) ↔ supplements — download attachments/data into supp/ (PMC, Europe PMC)
pdf_only — как --pdf-only, проверка скачиванием ↔ pdf_only — like --pdf-only, verified by downloading
pubmed_pmc — OA-PDF через официальный OA Web Service ↔ pubmed_pmc — OA-PDF via the official OA Web Service
folders_by_source — pdf/<источник>/ ↔ folders_by_source — pdf/<source>/
PubMed ищет и в PMC ↔ PubMed also searches PMC
10 запросов/с вместо 3 ↔ 10 req/s instead of 3
127.0.0.1 — только этот компьютер ↔ 127.0.0.1 — this computer only
HTTP-кэш, с ↔ HTTP cache, s
Найдено записей ↔ Records found
Удалено дубликатов ↔ Duplicates removed
Найдено / дубли / отфильтровано ↔ found / duplicates / filtered
Найдено {} · дубликаты {} · отфильтровано {} ↔ found {} · duplicates {} · filtered {}
Пропускать статьи без открытой копии ↔ Skip papers without an open copy
Скачать также доп. материалы (приложения, данные, медиа) в supp/ ↔ Also download supplementary materials (attachments, data, media) into supp/
Вместе со статьёй скачать доп. материалы (приложения, данные) ↔ With the article, download supplementary materials (attachments, data)
Аннотация ↔ Abstract
Доп. материалы статей ↔ Article supplementary materials
Полный отчёт ↔ Full report
Скачивание заняло {} с ↔ Download took {} s
Страница: {} ↔ Page: {}
Проверка источников и LLM ↔ Checking sources and the LLM
Скачивание из запуска {}: все статьи ↔ Download from run {}: all papers
Скачивание из запуска {}: {} выбрано ↔ Download from run {}: {} selected
Свой сайт удалён. ↔ Custom site deleted.
Сайт обновлён. ↔ Site updated.
Файл не найден ↔ File not found
Сертификат не найден: {} ↔ Certificate not found: {}
Путь к списку в ответе (через точку) ↔ Path to the list in the response (dot-separated)
Число записей в ответе ↔ Number of records in the response
Позиция ↔ Position
Элемент ↔ Element
Значение ↔ Value
Свойства ↔ Properties
Найдено: {} ↔ Found: {}
Взято: {} ↔ Fetched: {}
После фильтра: {} ↔ After filter: {}
Оставлено {} из {} ↔ Kept {} of {}
Набрано {} из {} PDF ↔ Reached {} of {} PDFs
Список сохранён ↔ The list has been saved
Минимум 3 символа ↔ At least 3 characters
Лог пуст ↔ The log is empty
Статей: {} ↔ Articles: {}
Запусков: {} ↔ Runs: {}
Размер: {} ↔ Size: {}
Тегов: {} ↔ Tags: {}
Обновлено: {} ↔ Updated: {}
Проверено: {} ↔ Checked: {}
Ожидайте… ↔ Please wait…
Выполняется {} ↔ {} in progress
Файл {} ↔ File {}
Готово: {} ↔ Done: {}
Нет данных ↔ No data
Данные загружаются… ↔ Loading data…
{} из {} ↔ {} of {}
— он записан в поле «Темы» ниже. Проверьте его и запустите поиск. ↔ — it is saved in the "Topics" field below. Check it and start the search.
…или URL файла вручную ↔ …or enter the file URL manually
в индексе ↔ indexed
без индекса ↔ not indexed
число записей в индексе ↔ number of indexed records
только OA ↔ OA only
только названия ↔ titles only
строго PDF ↔ strict PDF
строго все группы ↔ strictly all groups
без PMC ↔ no PMC
без папок источников ↔ no source folders
оценка {} ↔ score {}
смещение ↔ bias
пропуск ↔ skipped
один запрос ↔ one request
из конфига ↔ from config
выкл ↔ off
включён ↔ enabled
выключен ↔ disabled
имя ↔ name
описание ↔ description
страница ↔ page
номер страницы ↔ page number
вид имя=значение, через &amp; или запятую ↔ format name=value, separated by &amp; or commas
латиница в нижнем регистре, цифры и _, начинается с буквы ↔ lowercase latin, digits and _, starting with a letter
пусто = по умолчанию ↔ empty = default
пусто — фильтр локально ↔ empty — filter locally
сам ключ в файл не пишется ↔ the key itself is never written to the file
https (http — только localhost); адрес проверяется политикой ↔ https (http — localhost only); the URL is checked by policy
python -m litagent manual -q "тема" --save-preset имя --dry-run ↔ python -m litagent manual -q "topic" --save-preset name --dry-run
results / data.items / пусто — весь ответ ↔ results / data.items / empty — the whole response
Номер ↔ Number
Путь ↔ Path
Поле ↔ Field
Значение поля ↔ Field value
'; ↔ ';

Пример ↔ Example
Очистить ↔ Clear
Скачать CSV ↔ Download CSV
Экспорт CSV ↔ Export CSV
Экспорт CSV и SVG ↔ CSV & SVG export
Экспорт результатов в CSV ↔ Export results to CSV
Скачать SVG ↔ Download SVG
Скачать PNG ↔ Download PNG
Копировать ↔ Copy
Всё локально в браузере ↔ All local in the browser
Всё локально ↔ All local
Ничего не отправляется на сервер — все вычисления в браузере. ↔ Nothing is sent to a server — all computation happens in the browser.
Автосохранение ↔ Autosave
Сводная таблица ↔ Summary table
Сводная таблица и экспорт CSV ↔ Summary table and CSV export
Пример в один клик ↔ One-click example
Несколько исследований сразу ↔ Multiple studies at once
Исследование ↔ Study
Исследования ↔ Studies
Исследований: {} ↔ studies: {}
названия, год ↔ names, year
+ Добавить исследование ↔ + Add study
Удалить ↔ Delete
Название исследования (автор, год) ↔ Study name (author, year)
(без названия) ↔ (untitled)
Исследований пока нет. Нажмите «Добавить исследование» или «Пример». ↔ No studies yet. Press "Add study" or "Example".
Удалить все исследования? ↔ Delete all studies?
Итог ↔ Overall / result
Итог: {} ↔ Overall: {}
— не оценено — ↔ — not assessed —
Величина ↔ Magnitude
Группа ↔ Group
Среднее ↔ Mean
SD ↔ SD
Медиана ↔ Median
Доля ↔ Proportion
p-значение ↔ p-value
p двустороннее ↔ two-sided p
p одностороннее ↔ one-sided p
Уровень доверия ↔ Confidence level
Двусторонний ↔ Two-sided
Правый хвост ↔ Right tail
Левый хвост ↔ Left tail
Сырые данные ↔ Raw data
Импорт CSV ↔ Import CSV
Строки: название; эффект; SE ↔ Rows: name; effect; SE
Одна строка — одно исследование: ↔ One line per study:
Исследования: одна строка — одно ↔ Studies: one row per study
Вставьте исследования слева. ↔ Paste studies on the left.
Вставьте выборки слева. ↔ Paste samples on the left.
Вставьте группы слева — F-критерий появится здесь. ↔ Paste groups on the left — the F-test result appears here.
Вставьте данные слева — график появится здесь. ↔ Enter data on the left — the chart appears here.
Вставьте матрицу слева. ↔ Paste the matrix on the left.
Вставьте пары слева (минимум 3). ↔ Enter pairs on the left (at least 3).
Пропущено строк: {} ↔ Skipped lines: {}
Нужно минимум два исследования. ↔ At least two studies are required.
Нужно минимум две группы. ↔ At least two groups are required.
Нет данных для экспорта. ↔ No data to export.
Низкий ↔ Low
Умеренный ↔ Moderate
Серьёзный ↔ Serious
Критический ↔ Critical
Нет информации ↔ No information
Высокий ↔ High
Неясно ↔ Unclear
Неприменимо ↔ Not applicable
Да ↔ Yes
Нет ↔ No
Частично да ↔ Partially yes
Суждение по домену: ↔ Domain judgment:
Домен ↔ Domain
Риск смещения ↔ Risk of bias
применимость ↔ applicability
Пункт ↔ Item
Ответы ↔ Answers
Обоснование ↔ Justification
КРИТ ↔ CRITICAL
Результат появляется после заполнения всех пунктов. ↔ The result appears once all items are answered.
Итог появится после заполнения всех {} пунктов. ↔ The overall rating appears after all {} items are filled in.
Ссылка: ↔ Reference:
Инструменты не ставят диагноз и не заменяют статистика. ↔ These tools do not diagnose and do not replace a statistician.
Статистика для исследования ↔ Statistics for the study
Эффект ↔ Effect
Размер эффекта ↔ Effect size
Доверительный интервал ↔ Confidence interval
Отношение шансов ↔ Odds ratio
Относительный риск ↔ Relative risk
Чувствительность (Se) ↔ Sensitivity (Se)
Специфичность (Sp) ↔ Specificity (Sp)
Чувствительность ↔ Sensitivity
Специфичность ↔ Specificity
Число пациентов ↔ Number of patients
Мощность ↔ Power
Размер выборки ↔ Sample size
Дисперсия ↔ Variance
Стандартное отклонение ↔ Standard deviation
Стандартная ошибка ↔ Standard error
Корреляция ↔ Correlation
Ранги ↔ Ranks
Средний ранг ↔ Mean rank
Свобода ↔ Freedom
Статистика ↔ Statistic
Границы ↔ Bounds
Оценка ↔ Estimate
объяснённой дисперсии ↔ of explained variance
Таблица групп ↔ Group table
Формула ↔ Formula
Пояснение ↔ Explanation
Предупреждение ↔ Warning
Совет ↔ Tip
Примечание ↔ Note
Состояние ↔ Status
Всего строк ↔ Total rows
Строк: {} ↔ Rows: {}
Объектов: {} ↔ Objects: {}
Экспертов: {} ↔ Raters: {}
Наблюдений: {} ↔ Observations: {}
Переменные ↔ Variables
Выборки ↔ Samples
Значения ↔ Values
Метки ↔ Labels
Порог ↔ Threshold
Единицы ↔ Units
Гистограмма ↔ Histogram
Легенда ↔ Legend
Оси ↔ Axes
Подписи ↔ Labels

AMSTAR 2 (качество систематических обзоров) ↔ AMSTAR 2 (systematic review quality)
Критическая оценка систематических обзоров по AMSTAR 2: 16 пунктов (Да/Частично да/Нет, для 11, 12, 15 — «Нет мета-анализа»), 7 критических пунктов, авто-итог Высокое/Умеренное/Низкое/Критически низкое по критическим недостаткам и некритическим слабостям, несколько обзоров, сводная таблица и CSV. ↔ Critical appraisal of systematic reviews per AMSTAR 2: 16 items (Yes/Partially yes/No; for 11, 12, 15 also "No meta-analysis"), 7 critical items, automatic overall rating High/Moderate/Low/Critically low based on critical flaws and non-critical weaknesses, multiple reviews, summary table and CSV.
16 пунктов AMSTAR 2 ↔ 16 AMSTAR 2 items
7 критических пунктов отмечены ↔ 7 critical items marked
Да / Частично да / Нет / Нет мета-анализа ↔ Yes / Partially yes / No / No meta-analysis
Авто-итог по правилам AMSTAR 2 ↔ Automatic overall per AMSTAR 2 rules
Подсчёт недостатков и слабостей ↔ Flaw and weakness counting
Несколько обзоров сразу ↔ Multiple reviews at once
Однофакторный ANOVA ↔ One-way ANOVA
Сравнение средних трёх и более независимых групп по сводным данным (n, среднее, SD): F-критерий, p, размеры эффекта η² и ω², таблица групп и источник variation. ↔ Comparing means of three or more independent groups from summary data (n, mean, SD): F-statistic, p, effect sizes η² and ω², group and ANOVA-source table.
Ввод: название; n; среднее; SD ↔ Input: name; n; mean; SD
Таблица групп и SS ↔ Group and SS table
Байес-фактор из p-значения ↔ Bayes factor from a p-value
Нижняя граница байес-фактора Sellke–Bayarri–Berger по p-значению: BF01 и BF10, интерпретация по шкале Джеффриса, кривая BF01(p) и честная оговорка о границе. ↔ Sellke–Bayarri–Berger lower bound of the Bayes factor from a p-value: BF01 and BF10, Jeffreys-scale interpretation, BF01(p) curve and an honest caveat about the bound.
BF10 и интерпретация ↔ BF10 and interpretation
Шкала Джеффриса ↔ Jeffreys scale
SVG кривая BF01(p) ↔ BF01(p) SVG curve
Оговорка о нижней границе ↔ Lower-bound caveat
Биномиальное распределение ↔ Binomial distribution
Точные биномиальные вероятности P(X=k), P(X≤k), P(X≥k) для n испытаний и вероятности успеха p; среднее и SD; доверительный интервал Wilson для наблюдаемой доли. ↔ Exact binomial probabilities P(X=k), P(X≤k), P(X≥k) for n trials and success probability p; mean and SD; Wilson confidence interval for the observed proportion.
Среднее и SD ↔ Mean and SD
CI доли (Wilson) ↔ Proportion CI (Wilson)
Режим наблюдения x из n ↔ Observation mode: x of n
Пузырьковая диаграмма ↔ Bubble chart
Строит пузырьковую диаграмму по строкам «x; y; размер; метка»: радиус пропорционален корню из размера (масштаб настраивается), оси с делениями и сеткой, подписи точек, цвет по знаку y или единый, hover-подсказки. Экспорт CSV и SVG. Всё локально. ↔ Builds a bubble chart from "x; y; size; label" rows: radius proportional to sqrt(size) (scale adjustable), axes with ticks and grid, point labels, color by sign of y or uniform, hover tooltips. CSV and SVG export. All local.
Ввод: x; y; размер; метка ↔ Input: x; y; size; label
Радиус ∝ √размер, масштаб настраивается ↔ Radius ∝ √size, adjustable scale
Оси с делениями и сеткой ↔ Axes with ticks and grid
Цвет по знаку y или единый ↔ Color by sign of y or uniform
Подписи и hover-подсказки ↔ Labels and hover tooltips
Хи-квадрат Пирсона ↔ Pearson chi-square
Критерий χ² Пирсона для таблицы сопряжённости r×c и для согласия с ожидаемым распределением. Поправка Йейтса для 2×2, V Крамера, таблица ожидаемых частот, предупреждения при малых ожидаемых (<5 и <1). Экспорт CSV. ↔ Pearson χ² test for r×c contingency tables and goodness-of-fit against expected proportions. Yates correction for 2×2, Cramér's V, expected-count table, warnings for small expected counts (<5 and <1). CSV export.
Таблица сопряжённости r×c ↔ r×c contingency table
Режим согласия с ожидаемым ↔ Goodness-of-fit mode
Поправка Йейтса для 2×2 ↔ Yates correction for 2×2
V Крамера ↔ Cramér's V
Таблица ожидаемых частот ↔ Expected frequency table
Предупреждения о малых ожидаемых ↔ Small-expected warnings
Генератор библиографических ссылок ↔ Bibliography formatter
Оформление ссылки на статью по полям (авторы, название, журнал, год, том, выпуск, страницы, DOI) в форматах ГОСТ Р 7.0.5-2008, APA 7, Vancouver и BibTeX с копированием. ↔ Formats a journal-article reference from fields (authors, title, journal, year, volume, issue, pages, DOI) as GOST R 7.0.5-2008, APA 7, Vancouver and BibTeX, with copy buttons.
ГОСТ Р 7.0.5-2008 ↔ GOST R 7.0.5-2008
Vancouver (сокращение страниц) ↔ Vancouver (page truncation)
Копирование каждого формата ↔ Copy each format
Каппа Коэна (согласие экспертов) ↔ Cohen's kappa (rater agreement)
Согласие двух экспертов по матрице k×k: κ Коэна с ДИ и p, взвешенная κ (квадратичные веса) для порядковых шкал, интерпретация Landis–Koch. ↔ Agreement of two raters from a k×k matrix: Cohen's κ with CI and p, weighted κ (quadratic weights) for ordinal scales, Landis–Koch interpretation.
Матрица согласия k×k ↔ k×k agreement matrix
κ, ДИ, z, p ↔ κ, CI, z, p
Взвешенная κ (порядковые) ↔ Weighted κ (ordinal)
po и pe ↔ po and pe
Доверительные интервалы ↔ Confidence intervals
Доверительные интервалы для среднего (n, среднее, SD или SE; t-распределение) и для доли (x успехов из n): Wald, Wilson и точный Clopper–Pearson через обратную неполную бета-функцию. Уровни 90/95/99%. Формулы, предупреждения о малых выборках и крайних долях. Всё считается локально. ↔ Confidence intervals for a mean (n, mean, SD or SE; t-distribution) and for a proportion (x successes of n): Wald, Wilson and exact Clopper–Pearson via the inverse incomplete beta function. Levels 90/95/99%. Formulas, warnings for small samples and extreme proportions. All computed locally.
ДИ среднего на t-распределении (SD или SE) ↔ Mean CI on the t-distribution (SD or SE)
Доля: Wald, Wilson, Clopper–Pearson ↔ Proportion: Wald, Wilson, Clopper–Pearson
Уровни 90% / 95% / 99% ↔ Levels 90% / 95% / 99%
Точные границы CP через обратную ibeta ↔ Exact CP bounds via inverse ibeta
Корректная обработка x=0 и x=n ↔ Correct handling of x=0 and x=n
Предупреждения о малых n и крайних долях ↔ Warnings for small n and extreme proportions
Матрица корреляций ↔ Correlation matrix
Попарные корреляции Пирсона между переменными по матрице наблюдений: тепловая карта r (−1..1), опционально p-значения, экспорт матрицы в CSV. ↔ Pairwise Pearson correlations between variables from an observations matrix: r heatmap (−1..1), optional p-values, matrix export to CSV.
Матрица наблюдений × переменные ↔ Observations × variables matrix
Попарные r Пирсона ↔ Pairwise Pearson r
Тепловая карта SVG ↔ SVG heatmap
p-значения (опция) ↔ p-values (option)
Имена переменных ↔ Variable names
Альфа Кронбаха ↔ Cronbach's alpha
Внутренняя согласованность шкалы по матрице респондент×пункты: α Кронбаха, стандартизованная α, item-total корреляции и α без пункта, предупреждения о проблемных пунктах. ↔ Internal consistency of a scale from a respondent×item matrix: Cronbach's α, standardized α, item-total correlations and α-if-item-deleted, warnings for problematic items.
Матрица: строки=респонденты ↔ Matrix: rows = respondents
α и стандартизованная α ↔ α and standardized α
Item-total корреляции ↔ Item-total correlations
α без пункта ↔ α without item
Описательная статистика ↔ Descriptive statistics
Полная описательная статистика по сырым данным: n, сумма, среднее, медиана, min/max, квартили Q1/Q3 (тип 7), IQR, выборочные SD и дисперсия, SE, 95% ДИ среднего (t), асимметрия (adjusted Fisher–Pearson), эксцесс с поправкой, выбросы по 1.5·IQR, таблица частот. Экспорт в CSV. Всё считается локально. ↔ Full descriptive statistics of raw data: n, sum, mean, median, min/max, quartiles Q1/Q3 (type 7), IQR, sample SD and variance, SE, 95% CI of the mean (t), skewness (adjusted Fisher–Pearson), corrected kurtosis, 1.5·IQR outliers, frequency table. CSV export. Computed locally.
n, сумма, среднее, медиана, min/max ↔ n, sum, mean, median, min/max
Q1/Q3 (линейная интерполяция, тип 7), IQR ↔ Q1/Q3 (linear interpolation, type 7), IQR
Выборочные SD, дисперсия, SE ↔ Sample SD, variance, SE
95% ДИ среднего на t-распределении ↔ 95% mean CI on the t-distribution
Асимметрия и эксцесс с поправками ↔ Corrected skewness and kurtosis
Выбросы по правилу 1.5·IQR ↔ Outliers via the 1.5·IQR rule
Таблица частот (опционально), экспорт CSV ↔ Frequency table (optional), CSV export
Диагностическая точность теста ↔ Diagnostic test accuracy
По таблице TP/FP/FN/TN: чувствительность, специфичность, PPV, NPV, LR+, LR−, DOR, accuracy, F1 с 95% ДИ (Wilson для долей, Вульф для отношений правдоподобия). ↔ From a TP/FP/FN/TN table: sensitivity, specificity, PPV, NPV, LR+, LR−, DOR, accuracy, F1 with 95% CIs (Wilson for proportions, Woolf for likelihood ratios).
Se, Sp, PPV, NPV ↔ Se, Sp, PPV, NPV
Accuracy и F1 ↔ Accuracy and F1
95% ДИ (Wilson/Вульф) ↔ 95% CIs (Wilson/Woolf)
Распределение эффектов исследований ↔ Distribution of study effects
Распределение эффектов в мета-анализе: гистограмма, сводка (среднее, SD, медиана, IQR), объединённая оценка DL и 95% предсказательный интервал для нового исследования. ↔ Effect distribution across a meta-analysis: histogram, summary (mean, SD, median, IQR), DL pooled estimate and 95% prediction interval for a new study.
Гистограмма эффектов ↔ Effects histogram
Сводка распределения ↔ Distribution summary
DL pooled + τ² ↔ DL pooled + τ²
Предсказательный интервал ↔ Prediction interval
Трансляция ДНК → белок ↔ DNA → protein translation
Трансляция последовательности ДНК в белок по стандартной генетической таблице (все 64 кодона, стоп-кодоны '*'). Шесть рамок считывания: 3 прямых и 3 обратного комплемента, опция старта от первого ATG, подсветка стоп-кодонов, копирование. ↔ Translates a DNA sequence into protein using the standard genetic table (all 64 codons, stops as '*'). Six reading frames: 3 forward and 3 reverse-complement, optional start-at-first-ATG, stop-codon highlighting, copy buttons.
6 рамок: +1,+2,+3 и −1,−2,−3 (обратный комплемент) ↔ 6 frames: +1,+2,+3 and −1,−2,−3 (reverse complement)
Стандартная генетическая таблица: все 64 кодона ↔ Standard genetic table: all 64 codons
Стоп-кодоны '*' с подсветкой ↔ '*' stop codons highlighted
Опция «от первого ATG» в каждой рамке ↔ "First ATG" option per frame
Очистка FASTA, пробелов и регистра; РНК U→T ↔ Strips FASTA headers, spaces, case; RNA U→T
Копирование белка по каждой рамке ↔ Copy protein per frame
Точечный график эффектов (dot plot) ↔ Dot plot of study effects
Строит dot plot эффектов исследований с доверительными интервалами: горизонтальные точки с усами ДИ, линия нуля (или 1 для отношений), опциональный ромб суммарного эффекта, подписи исследований и шкала снизу. Экспорт CSV и SVG. Всё локально. ↔ Builds a dot plot of study effects with confidence intervals: horizontal points with CI whiskers, zero line (or 1 for ratios), optional pooled-effect diamond, study labels and a bottom axis. CSV and SVG export. All local.
Ввод: исследование; эффект; CI_lo; CI_hi ↔ Input: study; effect; CI_lo; CI_hi
Усы ДИ и линия нуля/единицы ↔ CI whiskers and zero/unit line
Ромб суммарного эффекта (опционально) ↔ Pooled-effect diamond (optional)
Подписи исследований и шкала снизу ↔ Study labels and bottom scale

Медиана/IQR → среднее/SD ↔ Median/IQR → mean/SD
Оценка среднего и стандартного отклонения из медианы, межквартильного размаха и/или диапазона по методам Wan et al. (2014), Luo et al. (2018) и Hozo et al. (2005). Проверка асимметрии подсказывает, когда пересчёт по нормальному распределению ненадёжен. Пакетный режим для нескольких групп, экспорт CSV. ↔ Estimates of the mean and SD from the median, IQR and/or range using Wan et al. (2014), Luo et al. (2018) and Hozo et al. (2005). A skewness check flags when the normal-based conversion is unreliable. Batch mode for several groups, CSV export.
Wan 2014, Luo 2018, Hozo 2005 ↔ Wan 2014, Luo 2018, Hozo 2005
Три сценария данных ↔ Three data scenarios
Проверка асимметрии ↔ Skewness check
Пакетный режим ↔ Batch mode
Вставка «как в статье» ↔ Paste "as printed in the paper"
Размер эффекта: Cohen's d / Hedges' g ↔ Effect size: Cohen's d / Hedges' g
Стандартизованная разность средних двух групп: Cohen's d с объединённым SD, Hedges' g с поправкой на малую выборку, SE(d) и 95% ДИ, Glass's Δ по SD контрольной группы. Ввод сводных данных (n/среднее/SD) или сырых данных. Интерпретация величины эффекта (0.2/0.5/0.8). Всё считается локально. ↔ Standardized mean difference between two groups: Cohen's d with pooled SD, Hedges' g with small-sample correction, SE(d) and 95% CI, Glass's Δ using control-group SD. Enter summary data (n/mean/SD) or raw values. Effect-size interpretation (0.2/0.5/0.8). Computed locally.
Cohen's d с pooled SD ↔ Cohen's d with pooled SD
Hedges' g: поправка J = 1 − 3/(4df − 1) ↔ Hedges' g: correction J = 1 − 3/(4df − 1)
SE(d) и 95% ДИ для d ↔ SE(d) and 95% CI for d
Glass's Δ по SD контрольной группы ↔ Glass's Δ from control SD
Ввод сводных статистик или сырых данных ↔ Summary statistics or raw data input
Интерпретация: 0.2 малый / 0.5 средний / 0.8 большой ↔ Interpretation: 0.2 small / 0.5 medium / 0.8 large
Конвертер размеров эффекта ↔ Effect-size converter
Перевод между Cohen's d, корреляцией r, отношением шансов OR, logOR и f² Коэна. Формулы для равных групп по умолчанию; поля n1/n2 включают поправку a=(n1+n2)²/(n1·n2) для неравных групп. Таблица всех эквивалентов с формулами. Всё считается локально. ↔ Converts between Cohen's d, correlation r, odds ratio OR, logOR and Cohen's f². Equal-group formulas by default; n1/n2 fields enable the a=(n1+n2)²/(n1·n2) correction for unequal groups. Table of all equivalents with formulas. Computed locally.
Переводы d ⟷ r ⟷ OR ⟷ logOR ⟷ f² ⟷ Conversions d ⟷ r ⟷ OR ⟷ logOR ↔ f²
Поправка на неравные n1/n2: a = (n1+n2)²/(n1·n2) ↔ Unequal n1/n2 correction: a = (n1+n2)²/(n1·n2)
Таблица всех эквивалентов и формулы ↔ Table of all equivalents and formulas
Конструктор формы извлечения данных ↔ Data-extraction form builder
Создание шаблона data extraction для систематического обзора: поля с типами (текст, число, дата, селект, да/нет), порядок, предпросмотр формы, экспорт CSV-шаблона и JSON-схемы, импорт JSON. ↔ Builds a data-extraction template for a systematic review: fields with types (text, number, date, select, yes/no), ordering, form preview, CSV-template and JSON-schema export, JSON import.
Поля: название, тип, опции ↔ Fields: name, type, options
Порядок стрелками ↔ Reorder with arrows
Предпросмотр формы ↔ Form preview
Экспорт CSV-шаблона ↔ CSV template export
Экспорт/импорт JSON ↔ JSON export/import
Номограмма Фагана ↔ Fagan nomogram
Пересчёт предтестовой вероятности в посттестовую через отношение правдоподобия (LR+ / LR− или Se/Sp): числовой результат по теореме Байеса и SVG-номограмма с линией через три шкалы. ↔ Converts pre-test probability to post-test via a likelihood ratio (LR+/LR− or Se/Sp): numeric result from Bayes' theorem and an SVG nomogram with a line across three scales.
Предтестовая вероятность + LR ↔ Pre-test probability + LR
LR из Se/Sp ↔ LR from Se/Sp
Посттестовая вероятность ↔ Post-test probability
SVG-номограмма Фагана ↔ Fagan SVG nomogram
Интерпретация сдвига ↔ Shift interpretation
FDR: Benjamini–Hochberg ↔ FDR: Benjamini–Hochberg
Поправка на множественные сравнения: q-значения Benjamini–Hochberg (и опция Benjamini–Yekutieli), число значимых при заданном α, таблица и график p против ранга с линией BH. ↔ Multiple-comparison correction: Benjamini–Hochberg q-values (with optional Benjamini–Yekutieli), count of significant results at a given α, table and p-vs-rank plot with the BH line.
Список p-значений ↔ List of p-values
q BH и BY ↔ BH and BY q-values
Значимые при α ↔ Significant at α
График p vs ранг ↔ p vs rank plot
Точный критерий Фишера ↔ Fisher's exact test
Точный критерий Фишера для таблицы 2×2: двустороннее p (сумма гипергеометрических вероятностей таблиц с P≤P наблюдаемой), односторонние левый/правый хвосты. Отношение шансов и CI95 по Вульффу; при нулях — поправка +0.5 с пометкой. Экспорт CSV. ↔ Fisher's exact test for 2×2 tables: two-sided p (sum of hypergeometric probabilities of tables with P ≤ observed), one-sided left/right tails. Odds ratio and Woolf CI95; zero cells get a +0.5 correction, flagged. CSV export.
Точное двустороннее p ↔ Exact two-sided p
Левый и правый односторонние p ↔ Left and right one-sided p
OR и CI95 (Вульф) ↔ OR and CI95 (Woolf)
Поправка +0.5 при нулях ↔ +0.5 correction for zero cells
Гипергеометрическое распределение ↔ Hypergeometric distribution
Генератор forest plot ↔ Forest plot generator
Публикационный forest plot из эффектов и доверительных интервалов исследований: фиксированная и случайная модели (DerSimonian–Laird и REML), уровни доверия 80–99%, подгруппы, гетерогенность Q, I², τ², предсказательный интервал, анализ чувствительности leave-one-out. Экспорт SVG/PNG и CSV, автоабзац «Методы». ↔ Publication-ready forest plot from study effects and confidence intervals: fixed and random models (DerSimonian–Laird and REML), confidence levels 80–99%, subgroups, heterogeneity Q, I², τ², prediction interval, leave-one-out sensitivity. SVG/PNG and CSV export, auto-generated Methods paragraph.
Фиксированная и случайная модели ↔ Fixed and random models
DL и REML для τ² ↔ DL and REML for τ²
Подгруппы и общий итог ↔ Subgroups and pooled result
Q, I², τ², предсказательный интервал ↔ Q, I², τ², prediction interval
Leave-one-out чувствительность ↔ Leave-one-out sensitivity
Экспорт SVG, PNG, CSV ↔ SVG, PNG, CSV export
Абзац «Методы» автоматически ↔ Automatic Methods paragraph
Воронкообразный график + тест Эггера ↔ Funnel plot + Egger's test
Диагностика публикационного смещения: funnel plot (эффект против SE, псевдо-95% область) и регрессионный тест Эггера (intercept, t, p) по стандартам мета-анализа. ↔ Publication-bias diagnostics: funnel plot (effect vs SE, pseudo-95% region) and Egger's regression test (intercept, t, p) per meta-analysis standards.
SVG funnel plot ↔ SVG funnel plot
Псевдо-95% область ↔ Pseudo-95% region
Тест Эггера (intercept, p) ↔ Egger's test (intercept, p)
Оговорка о мощности ↔ Power caveat
GC-состав последовательности ↔ Sequence GC content
GC% и AT%, длина и counts по основаниям для одной или нескольких последовательностей (FASTA). Скользящее окно GC% с настройкой окна и шага, SVG-график по позиции, таблица по последовательностям, CSV-экспорт. ↔ GC% and AT%, length and base counts for one or several sequences (FASTA). Sliding-window GC% with adjustable window/step, position-wise SVG plot, per-sequence table, CSV export.
FASTA: несколько последовательностей за раз ↔ FASTA: several sequences at once
GC%, AT%, длина и counts по основаниям ↔ GC%, AT%, length and base counts
Скользящее окно GC% (окно/шаг, по умолчанию 100/10) ↔ Sliding GC% window (window/step, default 100/10)
SVG-график GC% по позиции ↔ Position-wise GC% SVG plot
Таблица по всем последовательностям ↔ Table across all sequences
CSV-экспорт сводки и оконных значений ↔ CSV export of summary and window values
GRADE: уверенность в доказательствах ↔ GRADE: certainty of evidence
Оценка уверенности в доказательствах по GRADE для нескольких исходов: старт по дизайну (РКИ — 4, обсервационные — 2), 5 доменов понижения (−1/−2) и 3 домена повышения для обсервационных, критерии-подсказки, авто-итог с ограничением 1–4, таблица SoF и экспорт CSV. ↔ GRADE certainty assessment for several outcomes: starting point by design (RCT — 4, observational — 2), 5 downgrade domains (−1/−2) and 3 upgrade domains for observational studies, hint criteria, automatic 1–4 capped rating, SoF table and CSV export.
Несколько исходов сразу ↔ Multiple outcomes at once
Старт: РКИ 4, обсервационные 2 ↔ Start: RCT 4, observational 2
5 доменов понижения (−1/−2) ↔ 5 downgrade domains (−1/−2)
3 домена повышения для обсервационных ↔ 3 upgrade domains for observational
Критерии-подсказки по доменам ↔ Per-domain hint criteria
Итог 1–4: от Очень низкой до Высокой ↔ Rating 1–4: Very low to High
Таблица SoF и экспорт CSV ↔ SoF table and CSV export
Пример и сохранение в браузере ↔ Example and in-browser saving
Тепловая карта ↔ Heatmap
Строит тепловую карту матрицы значений (эффекты, экспрессия, корреляции): подписи строк и столбцов, дивергентная шкала синий–белый–красный, автоматический или ручной диапазон, значения в ячейках, легенда-градиент. Экспорт CSV и SVG. Всё локально. ↔ Renders a heatmap of a value matrix (effects, expression, correlations): row/column labels, blue–white–red diverging scale, automatic or manual range, in-cell values, gradient legend. CSV and SVG export. All local.
Матрица из textarea, разделители ; или таб ↔ Matrix from textarea, ; or tab separated
Подписи строк и столбцов (опционально) ↔ Row and column labels (optional)
Дивергентная шкала синий–белый–красный ↔ Diverging blue–white–red scale
Авто или ручной min/max шкалы ↔ Auto or manual min/max
Значения в ячейках (чекбокс) ↔ Values in cells (checkbox)
Легенда-градиент, экспорт CSV и SVG ↔ Gradient legend, CSV and SVG export
Внутриклассовая корреляция (ICC) ↔ Intraclass correlation (ICC)
Надёжность измерений/экспертов по матрице объекты×эксперты: ICC(1,1), ICC(2,1) (согласие, случайные эксперты), ICC(3,1) (консистентность, фиксированные эксперты), F-тесты и интерпретация. ↔ Measurement/rater reliability from an objects×raters matrix: ICC(1,1), ICC(2,1) (agreement, random raters), ICC(3,1) (consistency, fixed raters), F-tests and interpretation.
Матрица объекты × эксперты ↔ Objects × raters matrix
F-тесты и p ↔ F-tests and p
Интерпретация Koo–Li ↔ Koo–Li interpretation
Двухфакторный ANOVA ↔ Two-way ANOVA
Критерии включения/исключения ↔ Inclusion/exclusion criteria
Конструктор таблицы критериев отбора исследований по PICOS+: популяция, вмешательство, компаратор, исходы, дизайн и свои строки. Для каждой строки — критерий включения, критерий исключения и обоснование. Шаблоны-примеры, предпросмотр таблицы, экспорт текста для протокола и CSV. Всё считается локально. ↔ Builder of a PICOS+ eligibility table: population, intervention, comparator, outcomes, study design plus custom rows. Each row has an inclusion criterion, exclusion criterion and justification. Example templates, table preview, protocol-text and CSV export. All local.
Строки PICOS+ и произвольные критерии ↔ PICOS+ and custom rows
Включение, исключение и обоснование для каждой строки ↔ Inclusion, exclusion and justification per row
Шаблоны: терапевтический и диагностический обзоры ↔ Templates: therapeutic and diagnostic reviews
Предпросмотр таблицы критериев ↔ Criteria table preview
Экспорт текста для протокола и CSV ↔ Protocol text and CSV export
Автосохранение в localStorage ↔ Autosaves in localStorage
JBI: критическая оценка ↔ JBI: critical appraisal
Критическая оценка исследований по чеклистам JBI: РКИ (13 пунктов), когортные и случай-контроль (11), поперечные (8), серии случаев (10), качественные (10). Ответы Да/Нет/Неясно/Неприменимо, доля «Да» среди применимых, условная рекомендация (включить/обсудить/исключить), сводная таблица и CSV. ↔ Critical appraisal via JBI checklists: RCT (13 items), cohort and case-control (11), cross-sectional (8), case series (10), qualitative (10). Answers Yes/No/Unclear/Not applicable, share of Yes among applicable items, conditional recommendation (include/discuss/exclude), summary table and CSV.
6 типов исследований, официальные чеклисты JBI ↔ 6 study types, official JBI checklists
Ответы: Да / Нет / Неясно / Неприменимо ↔ Answers: Yes / No / Unclear / Not applicable
Доля «Да» от применимых пунктов ↔ Share of Yes among applicable items
Рекомендация с оговоркой о порогах JBI ↔ Recommendation with a note on JBI thresholds
Кривые Каплана–Майера ↔ Kaplan–Meier curves
Анализ выживаемости по данным время/статус/группа: KM-оценки с таблицей риска, ступенчатые кривые с засечками цензирования, медиана выживания, log-rank тест для двух групп. ↔ Survival analysis from time/status/group data: KM estimates with a risk table, step curves with censoring ticks, median survival, log-rank test for two groups.
Строки: время; статус; группа ↔ Rows: time; status; group
KM-таблица и кривые ↔ KM table and curves
Засечки цензирования ↔ Censoring ticks
Медиана выживания ↔ Median survival
Log-rank (2 группы) ↔ Log-rank (2 groups)
Критерий Краскела–Уоллиса ↔ Kruskal–Wallis test
Непараметрическое сравнение трёх и более независимых групп (аналог ANOVA без нормальности): H-статистика с поправкой на связи, df, p, ε², средние ранги групп. ↔ Nonparametric comparison of three or more independent groups (ANOVA alternative without normality): H statistic with tie correction, df, p, ε², mean ranks per group.
Сырые данные: строка = группа ↔ Raw data: one line per group
Поправка на связи (ties) ↔ Tie correction
H, df, p, ε² ↔ H, df, p, ε²
Средние ранги групп ↔ Mean ranks of groups
График L'Abbé ↔ L'Abbé plot
Строит график L'Abbé для бинарных исходов: риск в контроле против риска при вмешательстве, диагональ y=x, точки выше/ниже окрашены, размер пузыря пропорционален точности (1/SE², опция), подписи осей и hover-подсказки. Экспорт CSV и SVG. Всё локально. ↔ Builds an L'Abbé plot for binary outcomes: control risk vs treatment risk, y=x diagonal, above/below coloring, bubble size ∝ precision (1/SE², option), axis labels and tooltips. CSV and SVG export. All local.
Ввод: исследование; события_Т; n_Т; события_К; n_К ↔ Input: study; events_T; n_T; events_C; n_C
Диагональ y = x, цвет по положению точки ↔ y = x diagonal, color by point position
Размер пузыря ∝ 1/SE² (опция) ↔ Bubble size ∝ 1/SE² (option)
Оси «Риск в контроле» / «Риск при вмешательстве» ↔ "Control risk" / "Treatment risk" axes
Hover-подсказки с рисками и разностью ↔ Tooltips with risks and difference
Линейная регрессия (OLS) ↔ Linear regression (OLS)
Простая линейная регрессия по парным данным: наклон и отрезок с ДИ и p, R², остаточная SD, прогноз в точке x с ДИ среднего; диаграмма рассеяния с линией регрессии. ↔ Simple linear regression on paired data: slope and intercept with CI and p, R², residual SD, prediction at a given x with mean CI; scatter with the fitted line.
Парные данные x; y ↔ Paired data x; y
Наклон, отрезок, ДИ, p ↔ Slope, intercept, CI, p
R² и остаточная SD ↔ R² and residual SD
Прогноз в точке x ↔ Prediction at x
SVG scatter + линия ↔ SVG scatter + line
Log2 Fold Change ↔ Log2 Fold Change
Логарифмическое изменение экспрессии log2FC между двумя группами: по средним (с псевдосчётом), направление up/down, SE и 95% ДИ дельта-методом при наличии SD и n. ↔ Logarithmic expression change log2FC between two groups: from means (with pseudocount), up/down direction, SE and 95% CI via the delta method when SD and n are given.
log2FC и FC ↔ log2FC and FC
Псевдосчёт ↔ Pseudocount
up/down/regulation ↔ up/down regulation
SE и ДИ (дельта-метод) ↔ SE and CI (delta method)

Тест Манна–Уитни (U) ↔ Mann–Whitney U test
Непараметрическое сравнение двух независимых выборок по сырым данным. U1, U2, U, z с поправкой на связи, двустороннее и одностороннее p нормального приближения, опциональная поправка на непрерывность. Предупреждение при малых выборках (n<20). Экспорт CSV. ↔ Nonparametric comparison of two independent samples from raw data. U1, U2, U, z with tie correction, two-sided and one-sided normal-approximation p, optional continuity correction. Warning for small samples (n<20). CSV export.
Мантеля–Хензеля (стратифицированный OR) ↔ Mantel–Haenszel (stratified OR)
Объединённое отношение шансов и относительный риск по стратам (таблицы 2×2): OR_MH и RR_MH, ДИ Робинса–Бреслоу–Гринланд, χ² Мантеля–Хензеля с p, таблица страт. ↔ Pooled odds ratio and relative risk across strata (2×2 tables): OR_MH and RR_MH, Robins–Breslow–Greenland CI, Mantel–Haenszel χ² with p, stratified table.
Критерий МакНемара ↔ McNemar's test
Сравнение двух связанных (парных) выборок по бинарному исходу: точный биномиальный критерий МакНемара и χ² с поправкой Эдвардса по диссонантным парам b и c, отношение шансов b/c. ↔ Comparison of two related (paired) samples with a binary outcome: exact McNemar test and χ² with Edwards correction from discordant pairs b and c, odds ratio b/c.
NNT / NNH ↔ NNT / NNH
Число пациентов, которых нужно вылечить (NNT) или навредить (NNH): по рискам CER/EER или таблице 2×2, с 95% ДИ через ДИ разности рисков; знак и интерпретация. ↔ Number needed to treat (NNT) or to harm (NNH): from CER/EER risks or a 2×2 table, with 95% CI via the risk-difference CI; sign and interpretation.
Шкала Newcastle–Ottawa ↔ Newcastle–Ottawa Scale
Оценка методологического качества когортных и случай-контроль исследований по шкале Newcastle–Ottawa: звёзды по доменам «Отбор», «Сопоставимость», «Исход/Экспозиция», подсказки по официальным формулировкам, пороги Low/Moderate/High, сводная таблица и экспорт CSV. ↔ Methodological quality of cohort and case-control studies via the Newcastle–Ottawa Scale: stars across Selection, Comparability and Outcome/Exposure domains, hints with official wording, Low/Moderate/High thresholds, summary table and CSV export.
Отношение шансов (OR) ↔ Odds ratio (OR)
Расчёт отношения шансов по таблице 2×2: OR, lnOR, стандартная ошибка SE=√(1/a+1/b+1/c+1/d), 95% ДИ, z-статистика и двустороннее p. При нулевых ячейках — поправка Холдейна (+0.5) с пометкой. ↔ Odds ratio from a 2×2 table: OR, lnOR, standard error SE=√(1/a+1/b+1/c+1/d), 95% CI, z-statistic and two-sided p. Zero cells get Haldane's +0.5 correction, flagged.
P-curve анализ ↔ P-curve analysis
Проверка evidential value набора значимых p-значений: правый перекос (доля p<0.025 против 0.5, точный биномиальный тест), гистограмма p и интерпретация (свидетельство / плоская кривая). ↔ Evidential-value check of a set of significant p-values: right skew (share of p<0.025 vs 0.5, exact binomial test), p histogram and interpretation (evidential value / flat curve).
Список значимых p (0–0.05] ↔ List of significant p (0–0.05]
Биномиальный тест перекоса ↔ Binomial skew test
Интерпретация evidential value ↔ Evidential-value interpretation
Оговорка о селекции p ↔ p-hacking caveat
P-значение из статистики ↔ P-value from a statistic
Вычисляет p-значение по статистике z, t, χ² или F с заданными степенями свободы и хвостом (двусторонний/правый/левый). Для χ² и F всегда правый хвост. Показывает p, интерпретацию против нулевой гипотезы, формулу и таблицу p для всех хвостов (z/t). Всё считается локально. ↔ Computes the p-value from a z, t, χ² or F statistic with given degrees of freedom and tail (two-sided/right/left). χ² and F are always right-tailed. Shows p, interpretation against the null hypothesis, the formula and a table of tails (z/t). Computed locally.
P-значение → CI (Altman–Bland) ↔ P-value → CI (Altman–Bland)
Восстанавливает приблизительный доверительный интервал из оценки эффекта и двустороннего p-значения методом Altman–Bland: z_p=Φ⁻¹(1−p/2), SE=|оценка|/z_p, CI=оценка±z_CI·SE. Для отношений (OR/RR/HR) расчёт на лог-шкале с экспоненцированием границ. Уровни 95/99%. Всё считается локально. ↔ Recovers an approximate confidence interval from an effect estimate and a two-sided p-value using the Altman–Bland method: z_p=Φ⁻¹(1−p/2), SE=|estimate|/z_p, CI=estimate±z_CI·SE. For ratios (OR/RR/HR) the calculation runs on the log scale with exponentiated bounds. Levels 95/99%. Computed locally.
Метод Altman–Bland (BMJ 2011) ↔ Altman–Bland method (BMJ 2011)
Корреляция Пирсона и Спирмена ↔ Pearson & Spearman correlation
Коэффициент корреляции по парным данным: r Пирсона с t-тестом, p и ДИ через z-преобразование Фишера; переключатель на ранговую корреляцию Спирмена; диаграмма рассеяния с линией тренда. ↔ Correlation coefficient from paired data: Pearson r with t-test, p and CI via Fisher's z-transform; switch to Spearman's rank correlation; scatter with a trend line.
ДИ Фишера ↔ Fisher CI
Спирмен (ранги, ties) ↔ Spearman (ranks, ties)
Конструктор критериев PICOS ↔ PICOS criteria builder
Сформулируйте вопрос обзора по схеме PICOS (Population, Intervention, Comparison, Outcome, Study design): критерии включения и исключения собираются в готовую таблицу для протокола и превращаются в черновик поискового запроса. ↔ Formulate the review question in PICOS (Population, Intervention, Comparison, Outcome, Study design): inclusion and exclusion criteria assemble into a protocol-ready table and turn into a draft search query.
Таблица включения/исключения ↔ Inclusion/exclusion table
Черновик булева запроса ↔ Draft boolean query
Мощность теста (power analysis) ↔ Power analysis
Мощность двухвыборочного t-теста и корреляции при заданном n (нормальное приближение), подбор n под целевую мощность бисекцией, кривая мощность-vs-n. ↔ Power of the two-sample t-test and correlation for a given n (normal approximation), solving n for a target power by bisection, power-vs-n curve.
SVG кривая мощности ↔ Power curve (SVG)
Честная оговорка о приближении ↔ Honest approximation caveat
Температура отжига праймеров (Tm) ↔ Primer melting temperature (Tm)
Расчёт Tm праймеров двумя методами: правило Уоллеса (для ≤13 нт) и nearest-neighbor SantaLucia 1998 с инициацией по концам, солевой поправкой по Na+ и учётом концентрации праймера. Выдаёт ΔH, ΔS, GC%, длину; определяет самокомплементарность. ↔ Primer Tm by two methods: Wallace rule (≤13 nt) and SantaLucia 1998 nearest-neighbor with end initiation, Na+ salt correction and primer concentration. Outputs ΔH, ΔS, GC%, length; detects self-complementarity.
Генератор PRISMA-диаграммы ↔ PRISMA flow diagram generator
Диаграмма потока отбора исследований по PRISMA 2020: детализация по базам и регистрам, причины исключений, живой предпросмотр и экспорт PNG/SVG для рукописи. ↔ PRISMA 2020 study-flow diagram: per-database detail, exclusion reasons, live preview and PNG/SVG export for the manuscript.
Детализация по базам ↔ Per-database detail
Причины исключений ↔ Exclusion reasons
Живой предпросмотр ↔ Live preview
Импорт и шаблон CSV ↔ CSV import and template
Ссылка для соавторов ↔ Link for co-authors
Чеклист PRISMA-ScR ↔ PRISMA-ScR checklist
Интерактивный чеклист PRISMA-ScR для обзорных (scoping) обзоров: 20 обязательных пунктов и 2 дополнительных. Отмечайте выполнение, добавляйте заметки и номер раздела — прогресс считается сам, итог выгружается в CSV для приложения к рукописи. ↔ Interactive PRISMA-ScR checklist for scoping reviews: 20 required and 2 optional items. Mark completion, add notes and section numbers — progress is computed and the result exports to CSV for the manuscript appendix.
22 пункта PRISMA-ScR ↔ 22 PRISMA-ScR items
Прогресс выполнения ↔ Completion progress
Заметки к каждому пункту ↔ Notes per item
Мета-анализ долей (пулинг частот) ↔ Meta-analysis of proportions
Объединение частот/долей по исследованиям (x из n): логит-преобразование, фиксированные и случайные эффекты (DL), 95% ДИ, Q и I², таблица и forest-подобный график. ↔ Pooling proportions across studies (x of n): logit transform, fixed and random effects (DL), 95% CI, Q and I², table and forest-like plot.
Логит-преобразование ↔ Logit transform
FE и DL (RE) ↔ FE and DL (RE)
Forest-график долей ↔ Forest plot of proportions
Форматтер регистрации PROSPERO ↔ PROSPERO registration formatter
Подготовка текста регистрации систематического обзора в PROSPERO: все основные поля с подсказками, чеклист заполненности, структурированный текст для копирования и экспорт .txt. ↔ Prepares a PROSPERO registration text for a systematic review: all key fields with hints, completeness checklist, structured text for copying and .txt export.
Поля регистрации PROSPERO ↔ PROSPERO registration fields
Чеклист заполненности ↔ Completeness checklist
QUADAS-2 (диагностическая точность) ↔ QUADAS-2 (diagnostic accuracy)
Оценка риска смещений и применимости исследований диагностической точности по QUADAS-2: 4 домена, сигнальные вопросы Да/Нет/Неясно, авто-суждение по домену с возможностью переопределения, отдельная оценка применимости для первых трёх доменов, профиль вместо общего балла, сводная таблица и CSV. ↔ Risk-of-bias and applicability assessment of diagnostic-accuracy studies via QUADAS-2: 4 domains, Yes/No/Unclear signaling questions, automatic per-domain judgment with override, separate applicability for the first three domains, profile instead of a total score, summary table and CSV.
QUIPS: риск смещений в прогностических исследованиях ↔ QUIPS: bias in prognostic studies
Оценка риска смещений прогностических исследований по инструменту QUIPS: 6 доменов (участие, выбытие, измерение фактора и исхода, конфаундинг, анализ и отчётность), сигнальные вопросы в русском переводе, суждение по домену, итог = худший домен, сводная таблица и CSV. ↔ Risk-of-bias assessment of prognostic studies via QUIPS: 6 domains (participation, attrition, factor and outcome measurement, confounding, analysis & reporting), signaling questions, per-domain judgment, overall = worst domain, summary table and CSV.
Сигнальные вопросы — официальные формулировки ↔ Signaling questions — official wording
Итог = худший домен (как ROBINS) ↔ Overall = worst domain (as ROBINS)
Дедупликация ссылок ↔ Reference deduplication
Найдите и удалите дубликаты в списке литературы: вставьте CSV, RIS, BibTeX или строки «год; название; DOI». Совпадения по DOI и нормализованному названию, выбор какой экземпляр оставить, экспорт очищенного списка и отчёта. ↔ Find and remove duplicates in a reference list: paste CSV, RIS, BibTeX or "year; title; DOI" lines. Matches by DOI and normalized title, choose which copy to keep, export the cleaned list and a report.
Совпадения по DOI и названию ↔ DOI and title matching
Выбор экземпляра вручную ↔ Manual duplicate choice
Числа для PRISMA-диаграммы ↔ Numbers for the PRISMA diagram
Обратная комплементарность ДНК/РНК ↔ Reverse complement (DNA/RNA)
Комплемент, реверс и обратный комплемент последовательности ДНК/РНК. Авто-определение типа по U/T, очистка FASTA-заголовков и пробелов, поддержка IUPAC-кодов вырожденности, состав оснований, копирование результатов. ↔ Complement, reverse and reverse complement of a DNA/RNA sequence. Auto type detection via U/T, FASTA headers and whitespace stripped, IUPAC degeneracy codes, base composition, copy buttons.
Нормализация RNA-seq (CPM/TPM/FPKM) ↔ RNA-seq normalization (CPM/TPM/FPKM)
Нормализация матрицы counts RNA-seq (строки — гены, столбцы — образцы) методами CPM, TPM и FPKM. Колонка длины гена в kb (или общая длина), размеры библиотек, переключатель метода, таблица результатов и CSV-экспорт. ↔ Normalizes an RNA-seq count matrix (rows = genes, columns = samples) by CPM, TPM and FPKM. Gene-length column in kb (or a shared length), library sizes, method switch, results table and CSV export.
RoB 2: риск смещений в рандомизированных исследованиях ↔ RoB 2: bias in randomized trials
Оценка риска смещений РКИ по RoB 2: 5 доменов, сигнальные вопросы (Да/Вероятно да/Вероятно нет/Нет/Нет информации), авто-суждение домена по упрощённому официальному алгоритму с ручным переопределением, итог = худший домен, сводная таблица и CSV. ↔ Risk-of-bias assessment of RCTs via RoB 2: 5 domains, signaling questions (Yes/Probably yes/Probably no/No/No information), automatic domain judgment by a simplified official algorithm with manual override, overall = worst domain, summary table and CSV.
Авто-суждение по алгоритму инструмента ↔ Automatic judgment per the tool's algorithm
Ручное переопределение суждения домена ↔ Manual override of a domain judgment
Категория «Нет информации» ↔ "No information" category

ROBINS-E (нерандомизированные экспозиции) ↔ ROBINS-E (non-randomized exposures)
Оценка риска смещений нерандомизированных исследований экспозиций по ROBINS-E: 7 доменов с сигнальными вопросами-подсказками про экспозицию, суждение по домену (Низкий/Умеренный/Серьёзный/Критический/Нет информации), итог = худший домен, несколько исследований, сводная таблица и экспорт CSV. ↔ Risk-of-bias assessment of non-randomized exposure studies via ROBINS-E: 7 domains with exposure-focused signaling-question hints, per-domain judgment (Low/Moderate/Serious/Critical/No information), overall = worst domain, multiple studies, summary table and CSV export.
7 доменов ROBINS-E ↔ 7 ROBINS-E domains
Сигнальные вопросы про экспозицию ↔ Exposure-focused signaling questions
Суждение по домену селектором ↔ Per-domain judgment selector
Учёт «Нет информации» в итоге ↔ "No information" accounted in the overall
ROBINS-I (нерандомизированные вмешательства) ↔ ROBINS-I (non-randomized interventions)
Оценка риска смещений нерандомизированных исследований вмешательств по ROBINS-I: 7 доменов с сигнальными вопросами-подсказками, суждение по домену (Низкий/Умеренный/Серьёзный/Критический/Нет информации), итог = худший домен, несколько исследований, сводная таблица и экспорт CSV. ↔ Risk-of-bias assessment of non-randomized intervention studies via ROBINS-I: 7 domains with signaling-question hints, per-domain judgment (Low/Moderate/Serious/Critical/No information), overall = worst domain, multiple studies, summary table and CSV export.
7 доменов ROBINS-I ↔ 7 ROBINS-I domains
Сигнальные вопросы с подсказками ↔ Signaling questions with hints
Расчёт размера выборки ↔ Sample size calculator
Расчёт необходимого размера выборки для оценки среднего и доли (с поправкой на конечную популяцию), а также для сравнения двух средних и двух долей. Уровни доверия 90/95/99%, мощность 80/90%. Округление вверх, формулы и предупреждения. ↔ Required sample size for estimating a mean and a proportion (with finite-population correction), and for comparing two means or two proportions. Confidence levels 90/95/99%, power 80/90%. Ceiling rounding, formulas and warnings.
Скрининг исследований (title/abstract) ↔ Study screening (title/abstract)
Отбор исследований для систематического обзора: импорт RIS, PubMed .nbib/MEDLINE, CSV/TSV с автодедупликацией, критерии включения и сигналы исключения, ранжирование по релевантности, подсветка терминов, скрининг с клавиатуры (i/m/e), причины исключения, счётчики PRISMA 2020 и экспорт решений. Аналог Rayyan — всё локально в браузере. ↔ Screening studies for a systematic review: RIS, PubMed .nbib/MEDLINE, CSV/TSV import with auto-deduplication, inclusion criteria and exclusion signals, relevance ranking, term highlighting, keyboard screening (i/m/e), exclusion reasons, PRISMA 2020 counters and decisions export. A Rayyan alternative — all local in the browser.
Импорт RIS / .nbib / CSV / TSV ↔ Import RIS / .nbib / CSV / TSV
Автодедупликация по DOI и названию ↔ Auto-deduplication by DOI and title
Ранжирование по релевантности ↔ Relevance ranking
Подсветка терминов включения/исключения ↔ Inclusion/exclusion term highlighting
Скрининг с клавиатуры: i / m / e / u ↔ Keyboard screening: i / m / e / u
Причины исключения ↔ Exclusion reasons
Счётчики PRISMA 2020 ↔ PRISMA 2020 counters
Экспорт решений CSV и проекта JSON ↔ CSV decisions and JSON project export
SE ⟷ SD ⟷ CI ⟷ дисперсия ⟷ SE ⟷ SD ⟷ CI ↔ variance
Пересчёт мер разброса по n и одной известной величине: SD, SE, дисперсия или полуширина 95% ДИ (t-распределение). SE=SD/√n, var=SD², полуширина ДИ = t_crit(n−1)·SE; обратный пересчёт из ДИ. Показывает все величины, t-критическое и формулы. Всё считается локально. ↔ Converts spread measures given n and one known quantity: SD, SE, variance or 95% CI half-width (t-distribution). SE=SD/√n, var=SD², CI half-width = t_crit(n−1)·SE; inverse conversion from a CI. Shows all quantities, t-critical and formulas. Computed locally.
Конструктор поисковых запросов ↔ Search query builder
Соберите булев запрос из блоков синонимов: OR внутри блока, AND между блоками, NOT для исключений. Готовые строки для PubMed (с тегами полей и MeSH), Scopus, Web of Science, Cochrane и мини-языка litagent — с копированием в один клик. ↔ Build a boolean query from synonym blocks: OR inside a block, AND between blocks, NOT for exclusions. Ready strings for PubMed (field tags and MeSH), Scopus, Web of Science, Cochrane and the litagent mini-language — one-click copy.
5 синтаксисов баз ↔ 5 database syntaxes
Блоки синонимов (OR) ↔ Synonym blocks (OR)
Теги полей и MeSH для PubMed ↔ PubMed field tags and MeSH
Копирование и отправка в поиск litagent ↔ Copy and send to litagent search
Транслятор поисковых запросов между базами ↔ Query translator between databases
Перевод запроса из синтаксиса PubMed в Embase, Cochrane Library, Web of Science и Scopus: полевые теги ([tiab], [mh], [ti]…), фразы, скобки и операторы сохраняются; неподдерживаемые элементы помечаются. ↔ Translates a PubMed-syntax query into Embase, Cochrane Library, Web of Science and Scopus: field tags ([tiab], [mh], [ti]…), phrases, parentheses and operators are preserved; unsupported elements are flagged.
PubMed → Embase / Cochrane / WoS / Scopus ↔ PubMed → Embase / Cochrane / WoS / Scopus
Полевые теги и MeSH ↔ Field tags and MeSH
Фразы и скобки сохраняются ↔ Phrases and parentheses preserved
Предупреждения о потерях ↔ Loss warnings
Копирование результата ↔ Copy the result
Анализ чувствительности (leave-one-out) ↔ Sensitivity analysis (leave-one-out)
Устойчивость объединённого эффекта мета-анализа: пересчёт FE и DL при поочерёдном исключении каждого исследования, максимальное влияние, точечный график LOO-оценок. ↔ Robustness of a pooled meta-analysis effect: FE and DL recomputed while excluding each study in turn, maximum influence, dot plot of LOO estimates.
FE и DL на полном наборе ↔ FE and DL on the full set
Leave-one-out таблица ↔ Leave-one-out table
Максимально влияющее исследование ↔ Most influential study
SVG LOO-график ↔ LOO dot plot (SVG)
SROC-кривая (диагностические исследования) ↔ SROC curve (diagnostic studies)
Summary ROC для мета-анализа диагностической точности: Se/Sp по TP/FP/FN/TN, метод Moses–Littenberg (логит-регрессия D на S), SROC-кривая в ROC-пространстве, AUC, точки исследований. ↔ Summary ROC for diagnostic-accuracy meta-analysis: Se/Sp from TP/FP/FN/TN, Moses–Littenberg method (logit regression of D on S), SROC curve in ROC space, AUC, study points.
Se/Sp с поправкой 0.5 ↔ Se/Sp with 0.5 correction
Moses–Littenberg SROC ↔ Moses–Littenberg SROC
AUC трапециями ↔ AUC by trapezoids
SVG ROC-график ↔ ROC plot (SVG)
Подбор статистического теста ↔ Statistical test selector
Визард: тип данных, задача (сравнение/связь/предсказание), число групп, парность и нормальность → рекомендация теста с обоснованием, предпосылками и ссылкой на нужный модуль-калькулятор. ↔ Wizard: data type, task (comparison/association/prediction), number of groups, pairing and normality → a test recommendation with rationale, assumptions and a link to the matching calculator module.
5 вопросов о данных и задаче ↔ 5 questions about data and task
Рекомендация с обоснованием ↔ Recommendation with rationale
Ссылки на модули-калькуляторы ↔ Links to calculator modules
Предпосылки и оговорки ↔ Assumptions and caveats
Матрица синтеза доказательств ↔ Evidence synthesis matrix
Редактируемая сетка «исследования × характеристики» для нарративного синтеза: добавление строк и столбцов, импорт CSV, экспорт CSV/TSV, автосохранение в браузере. ↔ Editable "studies × characteristics" grid for narrative synthesis: add rows and columns, CSV import, CSV/TSV export, autosaves in the browser.
Сетка исследования × характеристики ↔ Studies × characteristics grid
Добавление строк/столбцов ↔ Add rows/columns
Экспорт CSV и TSV ↔ CSV and TSV export
t-тест для двух независимых выборок ↔ Two-sample t-test (independent)
Сравнение средних двух независимых групп: режимы Стьюдента (pooled) и Уэлча, оба результата сразу. Ввод сводных данных (n, среднее, SD) или сырых значений. Двустороннее и одностороннее p, разность средних с CI95, Cohen's d. Экспорт CSV. ↔ Comparison of means of two independent groups: Student (pooled) and Welch modes, both results at once. Enter summary data (n, mean, SD) or raw values. Two-sided and one-sided p, mean difference with CI95, Cohen's d. CSV export.
Режимы Стьюдента и Уэлча ↔ Student and Welch modes
Сводные данные или сырые выборки ↔ Summary data or raw samples
Двустороннее и одностороннее p ↔ Two-sided and one-sided p
Разность средних и CI95 ↔ Mean difference and CI95
Дисперсия, SD, SE ↔ Variance, SD, SE
Дисперсия и стандартное отклонение по сырым данным или сводке (n, среднее, SD): выборочная и генеральная, SE, ДИ среднего (t) и ДИ дисперсии (χ²). ↔ Variance and standard deviation from raw data or a summary (n, mean, SD): sample and population, SE, mean CI (t) and variance CI (χ²).
Выборочная/генеральная дисперсия ↔ Sample/population variance
ДИ среднего (t) ↔ Mean CI (t)
ДИ дисперсии (χ²) ↔ Variance CI (χ²)
Диаграмма Венна ↔ Venn diagram
Сравнивает 2 или 3 множества (списки исследований, генов, исходов): круги Венна с мощностями всех областей пересечения, раскрывающиеся списки элементов каждой области, экспорт CSV областей и SVG. Всё считается локально в браузере. ↔ Compares 2 or 3 sets (lists of studies, genes, outcomes): Venn circles with cardinalities of all intersection regions, expandable element lists per region, region CSV and SVG export. Computed locally in the browser.
2 или 3 множества, элементы по строкам/запятым ↔ 2 or 3 sets, elements per line/comma
Мощности всех областей пересечения ↔ Cardinalities of all regions
Списки элементов каждой области ↔ Element lists per region
Названия множеств настраиваются ↔ Set names are editable
Экспорт CSV областей и SVG ↔ Region CSV and SVG export
Вулканный график ↔ Volcano plot
Строит вулканный график по log2FC и p-значениям: настраиваемые пороги значимости (|log2FC| и p), раскраска вверх/вниз/незначимо, подписи топ-точек, hover-подсказки, оси, сетка и легенда. Экспорт CSV и SVG. Всё считается локально в браузере. ↔ Builds a volcano plot from log2FC and p-values: adjustable significance thresholds (|log2FC| and p), up/down/non-significant coloring, top-point labels, tooltips, axes, grid and legend. CSV and SVG export. Computed locally.
Ввод: метка; log2FC; p ↔ Input: label; log2FC; p
Настраиваемые пороги |log2FC| и p ↔ Adjustable |log2FC| and p thresholds
Цвета: up, down, незначимо ↔ Colors: up, down, not significant
Подписи топ-точек и hover-подсказки ↔ Top-point labels and tooltips
Оси, сетка, легенда ↔ Axes, grid, legend
Z-оценка и перцентили ↔ Z-score and percentiles
Стандартизация значений нормального распределения: z=(x−μ)/σ и перцентиль Φ(z)·100; обратный пересчёт перцентиля в x=μ+Φ⁻¹(p)·σ; таблица z-оценок для сырых данных (выборочные среднее и SD). Формулы и экспорт в CSV. Всё считается локально. ↔ Standardization on the normal distribution: z=(x−μ)/σ and percentile Φ(z)·100; inverse conversion of a percentile to x=μ+Φ⁻¹(p)·σ; z-score table for raw data (sample mean and SD). Formulas and CSV export. Computed locally.
x → z-оценка и перцентиль ↔ x → z-score and percentile
Перцентиль → x (обратная нормальная) ↔ Percentile → x (inverse normal)
Сырые данные → таблица z-оценок ↔ Raw data → z-score table

Очистить всё ↔ Clear all
Добавить обзор ↔ Add review
Добавить исход ↔ Add outcome
Добавить домен ↔ Add domain
Сигнальные вопросы ↔ Signaling questions
Обоснование (необязательно) ↔ Justification (optional)
Итоговая уверенность ↔ Overall certainty
Уверенность ↔ Certainty
Снизить ↔ Downgrade
Повысить ↔ Upgrade
Не снижать ↔ No downgrade
Сдвиг ↔ Shift
Разность ↔ Difference
Отношение ↔ Ratio
Риск ↔ Risk
Вероятность ↔ Probability
Испытуемые ↔ Subjects
Пациенты ↔ Patients
Выборка ↔ Sample
Совокупность ↔ Population
Генеральная ↔ Population
Выборочная ↔ Sample
Оценка среднего ↔ Mean estimate
Оценка доли ↔ Proportion estimate
Наблюдаемая доля ↔ Observed proportion
Успехов x ↔ Successes x
Из n ↔ of n
Значимость ↔ Significance
Незначимо ↔ Not significant
Значимый ↔ Significant
Кандидат ↔ Candidate
Рекомендация ↔ Recommendation
Открыть калькулятор → ↔ Open calculator →
Вопрос ↔ Question
Предпосылки ↔ Assumptions
Целевая мощность ↔ Target power
На группу ↔ per group
Пар ↔ pairs
Пары ↔ pairs
Объект ↔ object
Эксперт ↔ rater
Пункты ↔ Items
Респонденты ↔ respondents
Раздел ↔ Section
Дизайн ↔ Design
Экспозиция ↔ Exposure
Вмешательство ↔ Intervention
Компаратор ↔ Comparator
Исход ↔ Outcome
Популяция ↔ Population
Отбор ↔ Selection
Сопоставимость ↔ Comparability
Участие ↔ Participation
Выбытие ↔ Attrition
Конфаундинг ↔ Confounding
Отчётность ↔ Reporting
Анализ и отчётность ↔ Analysis and reporting
Поток и сроки ↔ Flow and timing
Индексный тест ↔ Index test
Референсный стандарт ↔ Reference standard
Отбор пациентов ↔ Patient selection
Приложимость ↔ Applicability
Применимость ↔ Applicability
Озабоченности ↔ Concerns
Профиль ↔ Profile
Ключевые слова ↔ Keywords
Ранг ↔ Rank
Точка ↔ Point
Метка ↔ label
Серия ↔ series
Шкала ↔ scale
Ось ↔ axis
Подпись ↔ caption
Раскрытие ↔ disclosure
Свернуть ↔ collapse
Развернуть ↔ expand
Ещё ↔ more
Границы 95% ↔ 95% bounds
Усы ↔ whiskers
Ромб ↔ diamond
Диагональ ↔ diagonal
Сетка ↔ grid
Зона ↔ zone
Кривая ↔ curve
Граница ↔ bound
Пересечение ↔ intersection
Область ↔ region
Множество ↔ set
Многословный ↔ multi-word
Однострочный ↔ single-line
Разделитель ↔ separator
Запятая ↔ comma
Точка с запятой ↔ semicolon
Табуляция ↔ tab
Перенос строки ↔ line break
Пропуск ↔ skip
Ошибка ввода ↔ input error
Не распознано ↔ not recognized
Проверьте формат ↔ check the format
Формат: ↔ Format:
Пример строки: ↔ Example line:
Подсказка ↔ Hint
Обозначения ↔ Notation
Единица: дни ↔ unit: days
Результат появится здесь ↔ the result will appear here
Заполните поля слева ↔ Fill in the fields on the left
Данные не отправляются на сервер ↔ No data is sent to a server

← Каталог модулей ↔ ← Module catalog
перцентиль ↔ percentile
Хвост ↔ Tail
Удалить строку ↔ Remove row
Удалено по другим причинам ↔ Removed for other reasons
Среднее m₁ ↔ Mean m₁
Средное m₂ ↔ Mean m₂
Размер выборки (n) ↔ Sample size (n)
— не отвечено — ↔ — unanswered —
длина, нт ↔ length, nt
исследований: ↔ studies:
Экспорт CSV включает суждения по всем доменам и примечания — приложите его к материалам обзора. ↔ The CSV export includes all domain judgments and notes — attach it to the review materials.
Экспорт CSV включает ответы по каждому пункту — приложите его к материалам обзора. ↔ The CSV export includes per-item answers — attach it to the review materials.
Группа 1 ↔ Group 1
Группа 2 ↔ Group 2
n группы ↔ group n
SD группы ↔ group SD
Статистика (z/t/χ²/F) ↔ Statistic (z/t/χ²/F)
Тип статистики ↔ Statistic type
Степени свободы ↔ Degrees of freedom
df1 ↔ df1
df между ↔ between df
df внутри ↔ within df
Ожидаемое ↔ Expected
Наблюдаемое ↔ Observed
Наблюдений ↔ observations
Проценты ↔ percents
Звёзды ↔ stars
Домены ↔ domains
Вопросы ↔ questions
Состояние домена ↔ domain status
Итоговый балл ↔ total score
Балл ↔ score
Вес ↔ weight
Основной исход ↔ Primary outcome
Понижение ↔ Downgrade
Повышение ↔ Upgrade
Уровень ↔ level
Класс ↔ class
Столбец ↔ column
Строка ↔ row
Заполнено ↔ filled
Пусто ↔ empty
Добавить ↔ add
Сохранить ↔ save
Импорт ↔ import
Экспорт ↔ export
Сбросить ↔ reset
Применить ↔ apply
Проверить ↔ check
Пересчитать ↔ recalculate
Обновить ↔ update
Всего записей ↔ total records
Оставлено: {} ↔ Kept: {}
Исключено: {} ↔ Excluded: {}
Включено: {} ↔ Included: {}
Без решения ↔ undecided
Включено ↔ included
Исключено ↔ excluded
Возможно ↔ maybe
Сигналы ↔ signals
Дубликаты ↔ duplicates
Дубликаты: {} ↔ duplicates: {}
Проект сохранён ↔ Project saved
Том ↔ volume
Выпуск ↔ issue
Страницы ↔ pages
Авторы (по строке) ↔ authors (one per line)
Методы ↔ Methods
Выводы ↔ Conclusions
Гетерогенность ↔ Heterogeneity
Публикационное смещение ↔ Publication bias
Косвенность ↔ Indirectness
Несообщение ↔ Inconsistency
Неточность ↔ Imprecision
Риск смещений (RoB) ↔ Risk of bias (RoB)
large effect ↔ large effect

0–3: низкое ↔ 0–3: low
4–6: среднее ↔ 4–6: moderate
7–9: высокое ↔ 7–9: high
· заполнено ↔ · answered
Адекватное определение случая ↔ Adequate case definition
В некоторой степени репрезентативна для средней популяции ↔ Somewhat representative of the average population
Важнейший фактор не контролируется ↔ Important factor not controlled
Важнейший фактор: возраст; наблюдение 5 лет. ↔ Important factor: age; follow-up 5 years.
Возможны смещения отбора или описание отсутствует ↔ Possible selection bias or description missing
Выбор контролей ↔ Selection of controls
Выбор неэкспонированной когорты ↔ Selection of the non-exposed cohort
Госпитальные контроли ↔ Hospital controls
Да (укажите период в примечании) ↔ Yes (state the period in the notes)
Да, с независимой валидацией (например, несколько врачей, регистр) ↔ Yes, with independent validation (e.g. several physicians, a registry)
Добавьте исследования и для каждого пункта выберите формулировку, которая лучше всего описывает работу. Варианты, дающие звезду, отмечены ★. Домен «Сопоставимость» даёт до 2 звёзд, остальные — по одной. ↔ Add studies and, for each item, choose the wording that best describes the paper. Star-earning options are marked ★. The Comparability domain gives up to 2 stars, the others one each.
Добавьте хотя бы одно исследование. ↔ Add at least one study.
Доля наблюдения ниже порога или описание потерь отсутствует ↔ Follow-up rate below threshold or description of losses missing
Доля отказов (non-response) ↔ Non-response rate
Доля различается и не описана ↔ Rates differ and are not described
Дополнительные факторы не контролируются ↔ Additional factors not controlled
Достаточная длительность наблюдения для наступления исходов ↔ Sufficient follow-up duration for outcomes to occur
Из другого источника ↔ From a different source
Из того же сообщества, что и экспонированная когорта ↔ From the same community as the exposed cohort
Исследование контролирует важнейший фактор (укажите его в примечании) ↔ The study controls for the important factor (state it in the notes)
Исследование контролирует любой дополнительный фактор ↔ The study controls for any additional factor
Истинно репрезентативна для средней популяции сообщества ↔ Truly representative of the average community population
Качество ↔ Quality
Когортные ↔ Cohort
Контроль дополнительных факторов ↔ Control of confounding
Надёжные записи (например, хирургические карты) ↔ Reliable records (e.g. surgical records)
Независимая слепая оценка ↔ Independent blind assessment
Нет истории исхода (заболевания) в анамнезе ↔ No history of the outcome (disease)
Одинаковая в обеих группах ↔ Same in both groups
Одинаковый метод установления экспозиции для случаев и контролей ↔ Same method of exposure ascertainment for cases and controls
Описание отсутствует ↔ Description missing
Описание формирования когорты отсутствует ↔ Description of cohort formation missing
Описание формирования отсутствует ↔ Description of formation missing
Определение контролей ↔ Definition of controls
Оригинальная шкала не задаёт валидированных порогов по сумме звёзд — эти полосы лишь распространённая условность. Зафиксируйте порог качества в протоколе заранее; для формального подхода используйте стандарты AHRQ (Good/Fair/Poor) по доменам. ↔ The original scale defines no validated cut-offs on the star sum — these bands are a common convention. Fix your quality threshold in the protocol beforehand; for a formal approach use the AHRQ (Good/Fair/Poor) standards by domain.
Особая группа пользователей (например, добровольцы, медперсонал) ↔ Special group (e.g. volunteers, nurses)
Отказавшиеся описаны ↔ Non-responders described
Оценка исхода ↔ Assessment of the outcome
Письменный самоотчёт ↔ Written self-report
Письменный самоотчёт или неслепое интервью ↔ Written self-report or non-blinded interview
Подтверждение, что исхода не было на старте исследования ↔ Confirmation that the outcome was absent at baseline
Полное наблюдение — все участники учтены ↔ Complete follow-up — all participants accounted for
Полнота наблюдения когорт ↔ Follow-up of cohorts
Последовательная или очевидно репрезентативная серия случаев ↔ Consecutive or obviously representative series of cases
Потери вряд ли сместят результат: малое число потерь или описан анализ потерь ↔ Losses unlikely to bias results: few losses or an analysis of losses described
Примечания и обоснование (необязательно): ключевые факторы, период наблюдения… ↔ Notes and justification (optional): key factors, follow-up period…
Репрезентативность случаев ↔ Representativeness of the cases
Репрезентативность экспонированной когорты ↔ Representativeness of the exposed cohort
Самоотчёт ↔ Self-report
Связывание записей (регистры) ↔ Record linkage (registries)
Связывание записей или самоотчёт ↔ Record linkage or self-report
Случай-контроль ↔ Case-control
Сопоставимость когорт по дизайну или анализу: контроль важнейшего фактора ↔ Comparability of cohorts on design or analysis: control of the important factor
Сопоставимость случаев и контролей: контроль важнейшего фактора ↔ Comparability of cases and controls: control of the important factor
Структурированное интервью ↔ Structured interview
Структурированное интервью, слепое к статусу случая/контроля ↔ Structured interview, blind to case/control status
Удалить все исследования текущей вкладки? ↔ Delete all studies on the current tab?
Установление экспозиции ↔ Ascertainment of exposure
Утверждение о полноте отсутствует ↔ No statement of completeness
высокое ↔ high
качество нерандомизированных исследований · до 9 ★ ↔ quality of non-randomized studies · up to 9 ★
низкое ↔ low
среднее ↔ mean
Когортные и случай-контроль ↔ Cohort & case-control
До 9 звёзд, 3 домена ↔ Up to 9 stars, 3 domains
Официальные формулировки пунктов ↔ Official item wording
Пороги качества с оговоркой ↔ Quality thresholds with a caveat
2. Отбор участников в исследование ↔ 2. Bias in selection of participants into the study
3. Классификация вмешательств ↔ 3. Bias in classification of interventions
4. Отклонения от намеченных вмешательств ↔ 4. Bias due to deviations from intended interventions
5. Недостающие данные ↔ 5. Bias due to missing data
6. Измерение исходов ↔ 6. Bias in measurement of outcomes
7. Выбор отчитываемого результата ↔ 7. Bias in selection of the reported result
Ivanov 2021 (ретроспективная база) ↔ Ivanov 2021 (retrospective database)
Smith 2019 (когорта, хирургия vs консервативно) ↔ Smith 2019 (cohort, surgery vs conservative)
· НИ в ↔ · No info in
Был ли метод измерения исхода одинаковым и сопоставимым во всех группах? ↔ Was the method of outcome measurement the same and comparable across all groups?
Была ли ошибка классификации вмешательства недифференциальной (не связанной с исходом)? ↔ Was the misclassification of intervention non-differential (unrelated to the outcome)?
Были ли все важные конфаундеры учтены при дизайне или анализе (например, рандомизация невозможна — использованы стратификация, регрессия, propensity score)? ↔ Were all important confounders accounted for in design or analysis (e.g. when randomization is impossible — stratification, regression, propensity score)?
Были ли группы вмешательств чётко определены и классифицированы одинаково для всех участников? ↔ Were the intervention groups clearly defined and classified the same way for all participants?
Были ли конфаундеры измерены надёжно (валидированные методы, минимальная ошибка измерения)? ↔ Were confounders measured reliably (validated methods, minimal measurement error)?
Были ли методы коррекции конфаундинга адекватными и корректно применёнными? ↔ Were the methods to control confounding adequate and correctly applied?
Были ли отклонения от намеченных вмешательств сбалансированы между группами? ↔ Were deviations from intended interventions balanced between groups?
Были ли отклонения от намеченных вмешательств учтены в анализе (например, анализ по намеченному лечению, инструментальные переменные)? ↔ Were deviations from intended interventions accounted for in analysis (e.g. intention-to-treat, instrumental variables)?
Были ли оценщики исхода ослеплены к полученному вмешательству? ↔ Were outcome assessors blinded to the intervention received?
Было ли доступно несколько измерений исхода или нескольких анализов, и выбран ли «наиболее удачный» результат? ↔ Were multiple outcome measurements or analyses available and the "best" result selected?
Было ли доступно несколько измерений исхода или несколько анализов, и выбран ли «наиболее удачный» результат? ↔ Were multiple outcome measurements or analyses available and the "best" result selected?
Есть ли данные по исходу для почти всех участников (или доля пропусков мала и сбалансирована)? ↔ Are outcome data available for almost all participants (or is the missing fraction small and balanced)?
Использовались ли адекватные методы работы с пропущенными данными (множественная импутация, анализ чувствительности)? ↔ Were adequate methods for missing data used (multiple imputation, sensitivity analysis)?
Исход: 5-летняя выживаемость. Коррекция по propensity score; важные конфаундеры учтены, но возможна остаточная конфаундация по тяжести состояния. ↔ Outcome: 5-year survival. Propensity-score adjustment; important confounders accounted for, but residual confounding by severity possible.
Исход: повторная госпитализация. Классификация вмешательства по кодам счетов могла зависеть от исхода; данные об отклонениях от лечения отсутствуют. ↔ Outcome: rehospitalization. Intervention classification from billing codes could depend on the outcome; data on deviations missing.
Мог ли отбор участников в исследование привести к смещению оценки эффекта? ↔ Could the selection of participants have led to bias in the effect estimate?
Могла ли классификация вмешательства зависеть от знания исхода (например, при ретроспективном сборе данных)? ↔ Could intervention classification have depended on knowledge of the outcome (e.g. retrospective data collection)?
Могла ли оценка исхода зависеть от знания вмешательства (например, субъективный исход без ослепления)? ↔ Could outcome assessment have depended on knowledge of the intervention (e.g. subjective outcome without blinding)?
Могли ли отклонения от намеченных вмешательств повлиять на оценку эффекта? ↔ Could deviations from intended interventions have affected the effect estimate?
Началось ли наблюдение (отсчёт времени) в момент, соответствующий началу вмешательства, без «бессмертного времени»? ↔ Did follow-up (time at zero) start at a time corresponding to the start of intervention, without "immortal time"?
Отчитан ли результат по заранее заявленному плану анализа (протокол, регистрация)? ↔ Is the reported result consistent with a pre-specified analysis plan (protocol, registration)?
Отчитаны ли все заявленные исходы и анализы, или есть признаки избирательной отчётности? ↔ Were all stated outcomes and analyses reported, or are there signs of selective reporting?
Примечания и обоснование суждений (необязательно): исход, сравнение, ключевые конфаундеры… ↔ Notes and justification of judgments (optional): outcome, comparison, key confounders…
Связан ли отбор участников с исходом и вмешательством (мог ли отбор зависеть от того, какой исход ожидался)? ↔ Was selection related to both the outcome and the intervention (could selection depend on the expected outcome)?
Связаны ли пропуски с истинным значением исхода (например, выбыли пациенты с ухудшением)? ↔ Were missing data related to the true value of the outcome (e.g. deteriorating patients dropped out)?
Ссылка: Sterne JAC et al. ROBINS-I: a tool for assessing risk of bias in non-randomised studies of interventions. BMJ 2016;355:i4919. Оценивайте риск смещений для конкретного исхода и сравнения, а не исследования в целом. ↔ Reference: Sterne JAC et al. ROBINS-I: a tool for assessing risk of bias in non-randomised studies of interventions. BMJ 2016;355:i4919. Assess risk of bias for a specific outcome and comparison, not the study overall.
домен ↔ domain
риск смещений в нерандомизированных исследованиях вмешательств ↔ bias in non-randomized intervention studies
домены: {} ↔ domains: {}
ИТОГ = max(суждения доменов), порядок: Низкий < Умеренный < Серьёзный < Критический. «Нет информации»: если все домены НИ — итог НИ; иначе худший среди оценённых доменов с пометкой о числе НИ. ↔ OVERALL = max(domain judgments), order: Low < Moderate < Serious < Critical. "No information": if all domains are NI — the overall is NI; otherwise the worst among judged domains, annotated with the number of NI.
2. Отбор участников ↔ 2. Bias in selection of participants
3. Классификация экспозиции ↔ 3. Bias in classification of exposures
4. Отклонения от намеченной экспозиции ↔ 4. Bias due to deviations from intended exposures
Был ли метод измерения исхода одинаковым и сопоставимым для всех участников независимо от экспозиции? ↔ Was the outcome measurement method the same and comparable for all participants regardless of exposure?
Была ли ошибка классификации экспозиции недифференциальной (не связанной с исходом)? ↔ Was exposure misclassification non-differential (unrelated to the outcome)?
Была ли экспозиция измерена надёжными методами (биомаркеры, записи, валидированные опросники)? ↔ Was exposure measured by reliable methods (biomarkers, records, validated questionnaires)?
Была ли экспозиция классифицирована одинаково для всех участников? ↔ Was exposure classified the same way for all participants?
Были ли все важные конфаундеры связи экспозиции и исхода учтены при дизайне или анализе? ↔ Were all important confounders of the exposure–outcome association accounted for in design or analysis?
Были ли изменения экспозиции во времени (отклонения от намеченной) учтены в анализе? ↔ Were time-varying changes in exposure (deviations) accounted for in the analysis?
Были ли отклонения от намеченной экспозиции сбалансированы между сравниваемыми группами? ↔ Were deviations from the intended exposure balanced between the compared groups?
Были ли оценщики исхода ослеплены к статусу экспозиции? ↔ Were outcome assessors blinded to exposure status?
Было ли доступно несколько определений экспозиции, исхода или анализов, и выбран ли «наиболее удачный» результат? ↔ Were multiple exposure/outcome definitions or analyses available and the "best" result selected?
Ivanov 2021 (случай-контроль, пестициды) ↔ Ivanov 2021 (case-control, pesticides)
Smith 2019 (когорта, загрязнение воздуха и астма) ↔ Smith 2019 (cohort, air pollution and asthma)
Мог ли отбор (например, по выживаемости или доступности данных) исказить связь экспозиции с исходом? ↔ Could selection (e.g. survivorship or data availability) distort the exposure–outcome association?
Могла ли классификация экспозиции зависеть от исхода (например, самоотчёт после постановки диагноза)? ↔ Could exposure classification have depended on the outcome (e.g. self-report after diagnosis)?
Могла ли оценка исхода зависеть от знания экспозиции (например, усиленный скрининг у экспонированных)? ↔ Could outcome assessment have depended on knowledge of exposure (e.g. intensified screening in the exposed)?
Могли ли отклонения от намеченной экспозиции повлиять на оценку связи с исходом? ↔ Could deviations from the intended exposure have affected the exposure–outcome estimate?
Началось ли наблюдение в корректный момент относительно экспозиции, без «бессмертного времени»? ↔ Did follow-up start at the correct time relative to exposure, without "immortal time"?
Примечания и обоснование суждений (необязательно): экспозиция, исход, ключевые конфаундеры… ↔ Notes and justification of judgments (optional): exposure, outcome, key confounders…
Связан ли отбор участников в исследование с экспозицией и исходом? ↔ Was selection of participants related to both exposure and outcome?
Связаны ли пропуски с истинным значением исхода или уровнем экспозиции? ↔ Were missing data related to the true outcome value or exposure level?
Ссылка: Morgan RL et al. ROBINS-E: a tool for assessing risk of bias in non-randomized studies of exposures. Environment International 2024. Оценивайте риск смещений для конкретной экспозиции и исхода. ↔ Reference: Morgan RL et al. ROBINS-E: a tool for assessing risk of bias in non-randomized studies of exposures. Environment International 2024. Assess risk of bias for a specific exposure and outcome.
Экспозиция по самоотчёту после диагноза — возможна дифференциальная ошибка классификации (recall bias). Данные об изменениях экспозиции во времени отсутствуют. ↔ Exposure by self-report after diagnosis — differential misclassification possible (recall bias). No data on time-varying exposure changes.
Экспозиция: PM2.5 по станциям мониторинга (надёжные записи). Коррекция по курению и социально-экономическому статусу; возможна остаточная конфаундация. ↔ Exposure: PM2.5 from monitoring stations (reliable records). Adjusted for smoking and socioeconomic status; residual confounding possible.
риск смещений в нерандомизированных исследованиях экспозиций ↔ bias in non-randomized exposure studies

. Итоговая уверенность в результатах обзора вычисляется автоматически. ↔ . The overall confidence in the review results is computed automatically.
1. Описаны ли компоненты PICO (популяция, вмешательство, сравнение, исход) в вопросах обзора и критериях включения? ↔ 1. Did the research questions and inclusion criteria for the review include the components of PICO?
2. Было ли явное заявление о заранее установленных методах обзора до его начала (протокол, регистрация)? ↔ 2. Did it meet explicit a priori methods and transparency in conduct (protocol, registration)?
3. Объяснили ли авторы выбор дизайнов исследований для включения в обзор? ↔ 3. Was an explanation given for the study designs included in the review?
4. Использовали ли авторы всестороннюю стратегию поиска литературы? ↔ 4. Did the authors use a comprehensive literature search strategy?
5. Выполнялся ли отбор исследований в дубликате (двумя независимыми рецензентами)? ↔ 5. Did study selection being performed at least in duplicate?
6. Выполнялось ли извлечение данных в дубликате? ↔ 6. Did data extraction being performed in duplicate?
7. Представили ли авторы список исключённых исследований с обоснованием исключения? ↔ 7. Was a list of studies (included and excluded) provided?
8. Описали ли авторы включённые исследования адекватно (популяция, вмешательство, сравнение, исходы, дизайн)? ↔ 8. Were the characteristics of included studies reported adequately?
9. Использовали ли авторы адекватные методы оценки риска смещений отдельных исследований? ↔ 9. Did the authors use a satisfactory technique for assessing risk of bias in individual studies?
10. Сообщили ли авторы об источниках финансирования включённых исследований? ↔ 10. Did the review authors report on the sources of funding of the studies reviewed?
11. Использовали ли авторы адекватные методы статистического объединения результатов (если проводился мета-анализ)? ↔ 11. If meta-analysis was performed, did the review authors use appropriate methods for statistical combination of results?
12. Оценили ли авторы влияние риска смещений отдельных исследований на объединённый результат (если проводился мета-анализ)? ↔ 12. If meta-analysis was performed, did the review authors assess the potential impact of RoB in individual studies on the results of the meta-analysis or other evidence synthesis?
13. Учитывали ли авторы риск смещений отдельных исследований при интерпретации результатов обзора? ↔ 13. Did the review authors account for RoB in individual studies when interpreting/discussing the results of the review?
14. Обсудили ли авторы адекватно гетерогенность результатов? ↔ 14. Did the review authors provide a satisfactory explanation for, and discussion of, any heterogeneity observed in the results of the review?
15. Провели ли авторы адекватную оценку публикационного смещения (если проводился мета-анализ)? ↔ 15. If they performed quantitative synthesis did the review authors carry out an adequate investigation of publication bias and discuss its potential impact on the results?
16. Сообщили ли авторы об конфликтах интересов, включая финансирование самого обзора? ↔ 16. Did the review authors report any potential sources of conflict of interest, including funding relevant to the accuracy of the review?
Ivanov 2022 (обзор без регистрации протокола) ↔ Ivanov 2022 (review without a registered protocol)
Smith 2020 (обзор РКИ, зарегистрирован в PROSPERO) ↔ Smith 2020 (RCT review, registered in PROSPERO)
Все пункты выполнены, кроме сообщения о финансировании включённых исследований (1 некритическая слабость). ↔ All items met except reporting of funding of included studies (1 non-critical weakness).
Высокое ↔ High
Добавьте обзоры и ответьте на 16 пунктов AMSTAR 2: Да / Частично да / Нет (для пунктов 11, 12, 15 также «Нет мета-анализа»). Критические пункты отмечены ↔ Add reviews and answer the 16 AMSTAR 2 items: Yes / Partially yes / No (items 11, 12, 15 also allow "No meta-analysis"). Critical items are marked
Добавьте хотя бы один обзор. ↔ Add at least one review.
Крит. недостатки ↔ Critical flaws
Критически низкое ↔ Critically low
Критический недостаток = критический пункт с «Нет». Некритическая слабость = «Нет» или «Частично да» (кроме критических «Нет»). Высокое: 0 критических недостатков и ≤1 слабости · Умеренное: 0 критических, >1 слабости · Низкое: ровно 1 критический недостаток · Критически низкое: >1 критического недостатка. ↔ Critical flaw = a critical item answered "No". Non-critical weakness = "No" or "Partially yes" (except critical "No"). High: 0 critical flaws and ≤1 weakness · Moderate: 0 critical, >1 weakness · Low: exactly 1 critical flaw · Critically low: >1 critical flaw.
Название обзора (автор, год) ↔ Review name (author, year)
Некрит. слабости ↔ Non-critical weaknesses
Нет мета-анализа ↔ No meta-analysis
Низкое ↔ Low
Обзор ↔ Review
Обзоров пока нет. Нажмите «Добавить обзор» или «Пример». ↔ No reviews yet. Press "Add review" or "Example".
Примечания и обоснование (необязательно): протокол, регистрация, детали поиска… ↔ Notes and justification (optional): protocol, registration, search details…
Протокол не зарегистрирован (критический пункт 2 — «Нет»): 1 критический недостаток → Низкое. Дополнительно 5 некритических слабостей. ↔ Protocol not registered (critical item 2 — "No"): 1 critical flaw → Low. Plus 5 non-critical weaknesses.
Ссылка: Shea BJ et al. AMSTAR 2: a critical appraisal tool for systematic reviews that include randomised or non-randomised studies of healthcare interventions. BMJ 2017;358:j4008. AMSTAR 2 не предназначен для подсчёта общего балла — итог отражает уверенность в результатах обзора. ↔ Reference: Shea BJ et al. AMSTAR 2: a critical appraisal tool for systematic reviews that include randomised or non-randomised studies of healthcare interventions. BMJ 2017;358:j4008. AMSTAR 2 is not meant to be scored — the overall rating reflects confidence in the review results.
Удалить все обзоры? ↔ Delete all reviews?
Умеренное ↔ Moderate
Экспорт CSV включает ответы по всем 16 пунктам и примечания — приложите его к материалам обзора. ↔ The CSV export includes all 16 item answers and notes — attach it to the review materials.
крит. недостатков: {} · слабостей: {} · заполнено {}/16 ↔ critical flaws: {} · weaknesses: {} · answered {}/16
критическая оценка систематических обзоров · 16 пунктов ↔ critical appraisal of systematic reviews · 16 items
+1: все правдоподобные конфаундеры сместили бы эффект к нулю (наблюдаемый эффект недооценён). ↔ +1: all plausible confounders would have reduced the demonstrated effect.
+1: наличие градиента «доза–ответ». ↔ +1: a clear dose–response gradient.
1 · Очень низкая ↔ 1 · Very low
2 · Низкая ↔ 2 · Low
3 · Умеренная ↔ 3 · Moderate
4 · Высокая ↔ 4 · High
5 РКИ, ослепление оценщиков, I² = 12%, ДИ узкие; оснований для понижения нет. ↔ 5 RCTs, blinded assessors, I² = 12%, narrow CIs; no grounds for downgrading.
Большой эффект ↔ Large effect
Высокая ↔ High
Добавьте исходы (каждый исход — отдельная оценка уверенности в теле доказательств). Выберите дизайн: РКИ стартует с «Высокой» (4), обсервационные исследования — с «Низкой» (2). По 5 доменам понижения выберите «не снижать / −1 / −2», для обсервационных доступны 3 домена повышения. ↔ Add outcomes (each outcome is a separate certainty assessment). Choose the design: RCTs start at High (4), observational studies at Low (2). For the 5 downgrade domains pick "no downgrade / −1 / −2"; observational outcomes get 3 upgrade domains.
Добавьте хотя бы один исход. ↔ Add at least one outcome.
Доза–эффект ↔ Dose–response
Исходов пока нет. Нажмите «Добавить исход» или «Пример». ↔ No outcomes yet. Press "Add outcome" or "Example".
Итог = старт (4 — РКИ, 2 — обсервационные) + Σ понижений + Σ повышений, ограничение 1…4. Повышения применяются только к обсервационным исследованиям. 4 → Высокая, 3 → Умеренная, 2 → Низкая, 1 → Очень низкая. ↔ Overall = start (4 — RCT, 2 — observational) + Σ downgrades + Σ upgrades, capped at 1…4. Upgrades apply to observational evidence only. 4 → High, 3 → Moderate, 2 → Low, 1 → Very low.
Когортные исследования: риск смещений −1 (ретроспективный набор); большой эффект +1 (RR ≈ 0.4). ↔ Cohort studies: risk of bias −1 (retrospective recruitment); large effect +1 (RR ≈ 0.4).
Косвенность доказательств ↔ Indirectness
Название исхода (например: общая смертность) ↔ Outcome name (e.g. all-cause mortality)
Не повышать (0) ↔ Do not upgrade (0)
Непоследовательность (неоднородность) ↔ Inconsistency
Низкая ↔ Low
Обоснование решений по доменам (необязательно): ссылки на результаты, ДИ, I²… ↔ Justification of domain decisions (optional): pointers to results, CIs, I²…
Обсервационное ↔ Observational
Обсервационное (старт 2) ↔ Observational (start 2)
Общая смертность ↔ All-cause mortality
Очень низкая ↔ Very low
Повышение уверенности (только обсервационные) ↔ Factors that may increase certainty (observational only)
Понижение уверенности (5 доменов) ↔ Factors that may decrease certainty (5 domains)
Правдоподобный конфаундинг ↔ Plausible confounding
РКИ ↔ RCTs
РКИ (старт 4) ↔ RCTs (start 4)
Риск смещений ↔ Risk of bias
Снизить на 1 (−1) ↔ Serious (−1)
Снизить на 2 (−2) ↔ Very serious (−2)
Ссылка: Guyatt GH et al. GRADE: an emerging consensus on rating quality of evidence and strength of recommendations. BMJ 2008;336:924–926. Оценивайте уверенность по каждому исходу отдельно. ↔ Reference: Guyatt GH et al. GRADE: an emerging consensus on rating quality of evidence and strength of recommendations. BMJ 2008;336:924–926. Rate certainty per outcome separately.
Старт ↔ Start
Таблица SoF (summary of findings) ↔ Summary of findings (SoF) table
Удалить все исходы? ↔ Delete all outcomes?
Умеренная ↔ Moderate
Частота госпитализаций ↔ Hospitalization rate
Экспорт CSV включает решения по всем доменам и примечания — приложите его к материалам обзора. ↔ The CSV export includes all domain decisions and notes — attach it to the review materials.
уровень доказательности по исходам · таблица SoF ↔ certainty of evidence per outcome · SoF table
−1: значительная необъяснённая неоднородность эффектов (высокий I², разнонаправленные результаты); −2: очень серьёзная, противоречивые результаты без объяснения. ↔ −1: important unexplained heterogeneity (high I², inconsistent direction); −2: very serious, contradictory results without explanation.
−1: подозрение на неопубликованные негативные результаты (только малые исследования, спонсорство); −2: сильное подозрение (например, асимметрия воронкообразного графика). ↔ −1: suspected reporting of negative results (only small studies, sponsorship); −2: very serious suspicion (e.g. funnel asymmetry).
−1: серьёзные ограничения дизайна/проведения (неослеплённые субъективные исходы, заметные потери); −2: очень серьёзные (множественные грубые нарушения). ↔ −1: serious limitations in design/conduct (unblinded subjective outcomes, notable losses); −2: very serious (multiple critical flaws).
−1: частичное несоответствие PICO (популяция, вмешательство, компаратор, исход) или косвенное сравнение; −2: два и более серьёзных расхождения. ↔ −1: partial PICO mismatch (population, intervention, comparator, outcome) or indirect comparison; −2: two or more serious differences.
−1: широкий ДИ вокруг порога клинической значимости или мало событий/участников; −2: очень широкие ДИ, крайне малая выборка. ↔ −1: CI crosses the threshold of clinical importance or few events/participants; −2: very imprecise, very small sample.
⚠ — сумма изменений ограничена диапазоном 1–4. ↔ ⚠ — the sum of changes was capped to the 1–4 range.
Сумма изменений вышла за пределы шкалы ( − изменения вышли за шкалу — см. ограничение 1–4) ↔ (handled below)

итог (вручную) ↔ overall (manual)
итог ↔ overall
(вручную) ↔ (manual)
· не оценено: ↔ · unassessed:
* — суждение переопределено вручную; П для домена «Поток и сроки» не оценивается. ↔ * — judgment overridden manually; Applicability is not assessed for the Flow and timing domain.
Ivanov 2021 (D-димер при ТЭЛА) ↔ Ivanov 2021 (D-dimer for PE)
Smith 2019 (МРТ при разрыве ПКС) ↔ Smith 2019 (MRI for ACL tear)
Был ли адекватный интервал между тестами? ↔ Was there an adequate time interval between the index test and reference standard?
Был ли включён последовательный или случайный образец пациентов? ↔ Was a consecutive or random sample of patients enrolled?
Был ли порог определен заранее? ↔ If a threshold was used, was it pre-specified?
Все ли пациенты включены в анализ? ↔ Did all patients receive an inclusion step or not?
Все ли пациенты получили один и тот же референсный стандарт? ↔ Did all patients receive the same reference standard?
Добавьте исследования и ответьте на сигнальные вопросы каждого домена (Да / Нет / Неясно). Риск смещения по домену вычисляется автоматически; при необходимости переопределите его селектором и обоснуйте в примечании. Для первых трёх доменов отдельно оцените применимость (озабоченность соответствием цели обзора). ↔ Add studies and answer the signaling questions of each domain (Yes / No / Unclear). Domain risk is computed automatically; override it with the selector if needed and justify in the note. For the first three domains also rate applicability (concerns about matching the review question).
Избегались ли неуместные исключения? ↔ Were inappropriate exclusions avoided?
Избегался ли дизайн случай-контроль? ↔ Was a case-control design avoided?
Интерпретировался ли индексный тест без знания результатов референсного стандарта? ↔ Were the index test results interpreted without knowledge of the reference standard?
Интерпретировался ли референсный стандарт без знания результатов индексного теста? ↔ Was the reference standard interpreted without knowledge of the index test?
Неясная ↔ Unclear
Последовательная серия пациентов с подозрением на разрыв ПКС; артроскопия как референсный стандарт; интервал ≤ 2 недель. ↔ Consecutive series of patients with suspected ACL tear; arthroscopy as reference standard; interval ≤ 2 weeks.
Правильно ли референсный стандарт классифицирует целевое состояние? ↔ Did the reference standard likely correctly classify the target condition?
Применимость (озабоченность) ↔ Applicability (concerns)
Примечания и обоснование переопределений (необязательно): целевое состояние, порог, референсный стандарт… ↔ Notes and justification of overrides (optional): target condition, threshold, reference standard…
Профиль риска ↔ Risk profile
Профиль риска: {} ↔ Risk profile: {}
Р — риск смещения, П — применимость (озабоченность). Экспорт CSV включает ответы на все сигнальные вопросы. ↔ R — risk of bias, A — applicability concerns. The CSV export includes all signaling-question answers.
РИСК по домену: все «Да» → Низкий · любое «Нет» → Высокий · иначе → Неясно. Общего балла QUADAS-2 не имеет — итог показывается как профиль по доменам. ↔ Domain RISK: all "Yes" → Low · any "No" → High · otherwise → Unclear. QUADAS-2 has no total score — the result is shown as a per-domain profile.
Соответствует ли популяция и условия отбора пациентов цели обзора? ↔ Did the patients and setting match the review question?
Соответствует ли референсный стандарт целевому состоянию цели обзора? ↔ Did the reference standard match the target condition of the review question?
Соответствуют ли проведение и интерпретация индексного теста цели обзора? ↔ Did the index test as applied and interpreted match the review question?
Ссылка: Whiting PF et al. QUADAS-2: a revised tool for the quality assessment of diagnostic accuracy studies. Ann Intern Med 2011;155:529–536. Сигнальные вопросы адаптируйте под цель обзора заранее, в протоколе. ↔ Reference: Whiting PF et al. QUADAS-2: a revised tool for the quality assessment of diagnostic accuracy studies. Ann Intern Med 2011;155:529–536. Adapt the signaling questions to the review question in advance, in the protocol.
авто: — (нет ответов) ↔ auto: — (no answers)
авто: ↔ auto:
вручную: ↔ manually:
переопределение: нет ↔ override: none
риск смещений и применимость исследований диагностической точности ↔ bias and applicability of diagnostic-accuracy studies
4 домена QUADAS-2 ↔ 4 QUADAS-2 domains
Авто-риск по домену + переопределение ↔ Auto domain risk + override
Применимость для 3 доменов ↔ Applicability for 3 domains
Профиль риска вместо общего балла ↔ Risk profile, no total score
* — суждение домена переопределено вручную. Экспорт CSV включает все ответы и суждения. ↔ * — domain judgment overridden manually. The CSV export includes all answers and judgments.
1. Процесс рандомизации ↔ 1. Randomization process
2. Отклонения от намеченных вмешательств ↔ 2. Deviations from intended interventions
3. Недостающие данные по исходу ↔ 3. Missing outcome data
4. Измерение исхода ↔ 4. Measurement of the outcome
5. Выбор отчитываемого результата ↔ 5. Selection of the reported result
RoB 2: рандомизированные исследования ↔ RoB 2: randomized trials
RoB 2: рандомизированные исследования — litagent ↔ RoB 2: randomized trials — litagent
Авто ↔ Auto
Авто-суждение: ↔ Auto judgment:
Адекватен ли метод измерения исхода? ↔ Was the outcome measurement method adequate?
Была ли последовательность рандомизации адекватной (компьютерная генерация, таблица случайных чисел)? ↔ Was the randomization sequence generation adequate (computer generation, random number table)?
Были ли отклонения от намеченных вмешательств после рандомизации? ↔ Were there deviations from intended interventions after randomization?
Были ли отклонения сбалансированы между группами? ↔ Were the deviations balanced between groups?
Были ли оценщики исхода ослеплены относительно вмешательства? ↔ Were outcome assessors blinded to the intervention?
Было ли распределение скрыто до включения участников (централизованное, непрозрачные запечатанные конверты)? ↔ Was allocation concealed before enrollment (centralized, opaque sealed envelopes)?
Вероятно да ↔ Probably yes
Вероятно ли отклонения повлияли на исход? ↔ Did the deviations likely affect the outcome?
Вероятно нет ↔ Probably no
Внимание: в вопросах о проблемах (дисбаланс групп, отклонения, связь пропусков с исходом, влияние знания вмешательства, отбор результатов) ответ «Да» означает наличие проблемы. ↔ Note: for problem-framed questions (group imbalance, deviations, missingness related to the outcome, influence of knowledge, result selection) the answer "Yes" means a problem is present.
Двойное слепое РКИ, централизованная рандомизация, данные по исходу у 98%, анализ по протоколу регистрации. ↔ Double-blind RCT, centralized randomization, outcome data for 98%, analysis per registered protocol.
Добавьте исследования и ответьте на сигнальные вопросы каждого домена. Суждение домена вычисляется автоматически по упрощённому официальному алгоритму RoB 2; при необходимости переопределите его вручную (с обоснованием в примечании). Общий итог — худший домен. ↔ Add studies and answer the signaling questions of each domain. Domain judgment is computed automatically by a simplified official RoB 2 algorithm; override it manually when needed (with a note). The overall is the worst domain.
Доступны ли данные по исходу почти для всех рандомизированных участников (≥95%)? ↔ Are outcome data available for almost all randomized participants (≥95%)?
ИТОГ = худший домен: Низкий < Некоторые опасения < Высокий. Если все ответы «Нет информации» — итог «Нет информации». Переопределения участвуют в итоге. ↔ OVERALL = worst domain: Low < Some concerns < High. If all answers are "No information" — the overall is "No information". Overrides are included in the overall.
Итог домена: {} ↔ Domain judgment: {}
Могло ли знание о вмешательстве повлиять на оценку исхода? ↔ Could knowledge of the intervention have influenced outcome assessment?
Могут ли пропущенные данные быть связаны с истинным значением исхода? ↔ Could the missing data be related to the true outcome value?
Некоторые опасения ↔ Some concerns
Низкий: адекватная последовательность + скрытие распределения + нет проблемного дисбаланса. Высокий: неадекватная последовательность/скрытие или дисбаланс указывает на проблему. Иначе — некоторые опасения. ↔ Low: adequate sequence + concealment + no problematic imbalance. High: inadequate sequence/concealment or imbalance suggests a problem. Otherwise — some concerns.
Низкий: данные почти по всем участникам (≥95%) или пропуски вряд ли связаны с истинным значением исхода. Высокий: пропуски вероятно связаны с истинным значением. Иначе — некоторые опасения. ↔ Low: data for nearly all participants (≥95%) or missingness unlikely related to the true value. High: missingness likely related to the true value. Otherwise — some concerns.
Низкий: измерение адекватно и оценщики ослеплены (или знание вряд ли влияло на оценку). Высокий: оценка вероятно зависела от знания вмешательства. Иначе — некоторые опасения. ↔ Low: measurement adequate and assessors blinded (or knowledge unlikely to influence). High: assessment likely influenced by knowledge of the intervention. Otherwise — some concerns.
Низкий: отклонений нет либо они сбалансированы и не влияли на исход. Высокий: отклонения несбалансированы и вероятно влияли на исход. Иначе — некоторые опасения. ↔ Low: no deviations, or balanced and unlikely to affect the outcome. High: unbalanced deviations likely affecting the outcome. Otherwise — some concerns.
Отвечено не на все сигнальные вопросы ( ↔ Not all signaling questions answered (
Переопределение: ↔ Override:
Потери 22%, выбыли преимущественно пациенты с ухудшением (D3 — высокий). D4 переопределён: исход частично объективный (лабораторный), влияние знания ограничено. ↔ 22% lost to follow-up, mostly deteriorating patients (D3 — high). D4 overridden: partly objective (laboratory) outcome, limited influence of knowledge.
Примечания и обоснование суждений/переопределений (необязательно): исход, сравнение, детали рандомизации… ↔ Notes and justification of judgments/overrides (optional): outcome, comparison, randomization details…
Проведён ли анализ в соответствии с заранее заявленным планом (протокол, регистрация)? ↔ Was the analysis conducted according to a pre-specified plan (protocol, registration)?
Указывает ли исходный дисбаланс групп на проблему рандомизации? ↔ Does baseline imbalance indicate a randomization problem?
вопросы: {}/{} ↔ questions: {}/{}
риск смещений по 5 доменам · авто-суждения ↔ 5-domain bias · automatic judgments
5 доменов RoB 2, сигнальные вопросы ↔ 5 RoB 2 domains, signaling questions

50–70%: обсудить ↔ 50–70%: discuss
<50%: исключить ↔ <50%: exclude
≥70%: включить ↔ ≥70%: include
Адекватен ли дизайн исследования; учтены ли отклонения от стандартного дизайна РКИ (например, кроссовер, кластеры)? ↔ Was the trial design appropriate, and were any deviations from the standard RCT design (crossover, clustering) taken into account?
Адекватен ли дизайн исследования? ↔ Was the study design appropriate for its purpose?
Адекватен ли использованный статистический анализ? ↔ Was the statistical analysis appropriate?
Адекватен ли статистический анализ? ↔ Was the statistical analysis appropriate?
Адекватны ли статистический анализ и дизайн исследования? ↔ Were the statistical analysis and study design appropriate?
Адекватно ли проведено сопоставление (matching) случаев и контролей? ↔ Was the method for identifying controls adequate to reduce selection bias?
Была ли использована истинная рандомизация для распределения участников по группам (например, список случайных чисел, компьютерная генерация)? ↔ Was true randomization used to assign participants to treatment groups?
Были ли выявлены потенциальные конфаундеры? ↔ Were potential confounders identified?
Были ли группы сходны исходно по ключевым прогностическим факторам? ↔ Were the groups similar at baseline on the key prognostic factors?
Были ли лица, проводящие вмешательство, ослеплены относительно того, какое вмешательство получают участники? ↔ Were those delivering the intervention blind to treatment assignment?
Были ли оценщики исходов ослеплены относительно получаемого вмешательства? ↔ Were outcome assessors blind to treatment assignment?
Были ли участники ослеплены относительно получаемого вмешательства? ↔ Were participants blind to treatment assignment?
Были ли участники проанализированы в тех группах, в которые они были рандомизированы (анализ ITT)? ↔ Were participants analysed in the groups to which they were randomized (ITT)?
Было ли включение полным (все подходящие случаи)? ↔ Was the inclusion of all eligible cases complete?
Было ли включение последовательным (подряд) или случайным? ↔ Was the inclusion of subjects consecutive or random?
Было ли наблюдение (follow-up) полным; если нет — описаны ли причины потерь и проведён ли их анализ? ↔ Was follow-up complete; if not, were the reasons for loss reported and analysed?
Было ли наблюдение полным; если нет — описаны ли причины потерь и их влияние? ↔ Was follow-up complete; if not, were the reasons for loss and their impact described?
Было ли распределение по группам скрыто (allocation concealment) до момента включения участников? ↔ Was allocation to treatment groups concealed?
Важно: JBI не предписывает суммарный балл и пороги — проценты и рекомендация здесь лишь условность для обзора. Зафиксируйте правило включения в протоколе заранее; при пограничных случаях принимайте решение командой. ↔ Note: JBI prescribes no total score or thresholds — the percentage and recommendation here are a review convention. Fix the inclusion rule in the protocol beforehand; decide borderline cases as a team.
Валидно ли идентифицировались случаи (надёжные методы диагностики)? ↔ Were cases identified using a valid method?
Валидно ли измерялась экспозиция? ↔ Was exposure measured in a valid and reliable way?
Валидно ли измерялись исходы? ↔ Were outcomes measured in a valid and reliable way?
Велись ли группы одинаково во всех отношениях, кроме изучаемого вмешательства? ↔ Were treated the same in all respects apart from the intervention?
Все отвеченные пункты «Неприменимо» — доля «Да» не вычисляется. ↔ All answered items are "Not applicable" — the share of Yes cannot be computed.
Доля = «Да» / («Да» + «Нет» + «Неясно»). Рекомендация: ≥70% — включить; 50–70% — обсудить; <50% — исключить. ↔ Share = Yes / (Yes + No + Unclear). Recommendation: ≥70% include; 50–70% discuss; <50% exclude.
Достаточно ли времени наблюдения для наступления исходов? ↔ Was the follow-up long enough for outcomes to occur?
Достаточно ли периода экспозиции для её влияния на исход? ↔ Was the time window between exposure and outcome long enough to observe an effect?
Измерялись ли исходы одинаково во всех группах? ↔ Were the methods for assessment of outcomes the same for all participants?
Исключить ↔ Exclude
Исследований этого типа пока нет. Нажмите «Добавить исследование» или «Пример». ↔ No studies of this type yet. Press "Add study" or "Example".
Качественные ↔ Qualitative
Конгруэнтны ли философская позиция исследования и его методология? ↔ Is there congruity between the stated philosophical perspective and the research methodology?
Надёжно ли измерялись исходы (валидные инструменты, согласованность оценщиков)? ↔ Were outcomes measured reliably (valid instruments, rater agreement)?
Объективны ли критерии оценки состояния (стандартизированные, валидные)? ↔ Were criteria for identifying the condition objective and standardized?
Одинаково ли набирались экспонированные и неэкспонированные участники (одинаковые критерии и источники)? ↔ Were exposed and non-exposed patients recruited from the same population and identified by similar criteria?
Одинаковые ли критерии использованы для идентификации случаев и контролей? ↔ Were the criteria for case identification (and control inclusion) the same for cases and controls?
Описана ли демография участников? ↔ Were demographic characteristics of participants described?
Описана ли клиническая информация? ↔ Was clinical information described?
Описано ли влияние исследователя на исследование (и наоборот)? ↔ Is there evidence that the researchers' cultural and/or personal ideologies have been taken into account?
Описано ли культурное и теоретическое позиционирование исследователя? ↔ Is there evidence that researchers located themselves culturally and/or theoretically?
Описаны ли исходы и период наблюдения (follow-up)? ↔ Were outcomes and follow-up described clearly and completely?
Описаны ли стратегии работы с неполным наблюдением (например, анализ чувствительности)? ↔ Were strategies to address incomplete follow-up described?
Описаны ли стратегии учёта конфаундеров в дизайне или анализе? ↔ Were strategies to deal with confounding factors stated?
Описаны ли участники и сеттинг (место, время) исследования? ↔ Were the participants and research setting described?
Отвечено не на все пункты: доля считается только по отвеченным. Заполните чеклист полностью перед решением. ↔ Not all items answered: the share is computed over answered items only. Complete the checklist before deciding.
Подтверждено ли, что изучаемого исхода не было у участников на старте исследования? ↔ Was it confirmed that study participants did not have the outcome at baseline?
Почти все критерии выполнены; последний пункт требует уточнения у авторов. ↔ Nearly all criteria met; the last item needs clarification from the authors.
Представлена ли информация о центре/месте проведения? ↔ Was information about sites where data were collected reported?
Представлены ли голоса участников (цитаты, достаточная репрезентация)? ↔ Are the voices of participants (statements from those contributing data) represented?
Примечания и обоснование (необязательно): ключевые ограничения, решение команды… ↔ Notes and justification (optional): key limitations, team decision…
Серии случаев ↔ Case series
Соблюдена ли этика (одобрение комитета, информированное согласие)? ↔ Were ethics approval and informed consent stated?
Соответствует ли методология интерпретации результатов? ↔ Is the interpretation of results consistent with the methodology?
Соответствует ли методология исследовательскому вопросу? ↔ Is there congruity between the research methodology and the research question?
Соответствует ли методология методам сбора данных? ↔ Is there congruity between the research methodology and the means of data collection?
Соответствует ли методология представлению и анализу данных? ↔ Is there congruity between the approach to data analysis and presentation of data?
Сопоставимы ли группы случаев и контролей по ключевым факторам? ↔ Were the cases and controls comparable?
Стандартно ли измерялась экспозиция (одинаковые инструменты для всех)? ↔ Were the methods used to determine exposure the same for cases and controls?
Стандартно ли измерялось состояние/заболевание? ↔ Were criteria used to identify the condition/phenomenon in a standard, valid and reliable way for all participants?
Стандартно ли оценивались исходы? ↔ Were outcomes assessed in a standard, valid and reliable way for all participants?
Существенные ограничения по ряду пунктов — решение обсудить командой. ↔ Substantial limitations on several items — decide as a team.
Чётко ли определены критерии включения в исследование? ↔ Were the inclusion criteria of the sample clearly defined?
Чётко ли определены критерии включения случаев? ↔ Were criteria for inclusion in the study clearly specified?
заполнено {}/{} ↔ answered {}/{}
чеклисты JBI по типам исследований ↔ JBI checklists by study type
Поперечные ↔ Cross-sectional
1. Участие в исследовании ↔ 1. Study participation
2. Выбытие участников ↔ 2. Study attrition
3. Измерение прогностического фактора ↔ 3. Prognostic factor measurement
6. Статистический анализ и отчётность ↔ 6. Statistical analysis and reporting
QUIPS: прогностические исследования ↔ QUIPS: prognostic studies
QUIPS: прогностические исследования — litagent ↔ QUIPS: prognostic studies — litagent
Адекватна ли статистическая модель? ↔ Is the statistical model adequate?
Адекватны ли методы учёта конфаундинга (стратификация, регрессия)? ↔ Were methods to address confounding adequate (stratification, regression)?
Были ли оценщики исхода ослеплены к прогностическому фактору? ↔ Were outcome assessors blinded to the prognostic factor?
Были ли оценщики фактора ослеплены к исходам? ↔ Were factor assessors blinded to outcomes?
Валидно и надёжно ли измерены конфаундеры? ↔ Were confounders measured validly and reliably?
Валидно и надёжно ли измеряется исход? ↔ Is the outcome measured validly and reliably?
Валидно и надёжно ли измеряется прогностический фактор? ↔ Is the prognostic factor measured validly and reliably?
Выявлены ли важные конфаундеры? ↔ Were important confounders identified?
Достаточен ли объём выборки (число событий на переменную)? ↔ Was the sample size sufficient (events per variable)?
Достаточна ли доля участия (response rate) и описаны ли отказавшиеся? ↔ Was the response rate sufficient and non-responders described?
Достаточно ли времени наблюдения для наступления исхода? ↔ Is follow-up long enough for outcomes to occur?
ИТОГ = max(суждения доменов), порядок: Низкий < Умеренный < Высокий (как в ROBINS). Неоценённые домены не участвуют в итоге — заполните все 6 доменов. ↔ OVERALL = max(domain judgments), order: Low < Moderate < High (as in ROBINS). Unassessed domains do not count — fill all 6 domains.
Измерялся ли исход одинаково у всех участников? ↔ Was the outcome measured the same way in all participants?
Измерялся ли фактор одинаково у всех участников? ↔ Was the factor measured the same way in all participants?
Использованы ли адекватные методы работы с пропущенными данными? ↔ Were adequate methods for missing data used?
Набирались ли участники последовательно или случайно (а не выборочно)? ↔ Were participants recruited consecutively or randomly (not opportunistically)?
Нет ли признаков избирательной отчётности (selective reporting)? ↔ Are there signs of selective reporting?
Описаны ли причины выбытия участников? ↔ Are reasons for attrition described?
Определена ли целевая популяция и источник набора участников? ↔ Is the source of the participants clearly indicated?
Оценены не все домены ( ↔ Not all domains assessed (
Потери наблюдения 38%, причины не описаны — высокий риск смещения по выбытию. ↔ 38% lost to follow-up, reasons undescribed — high attrition bias.
Представлены ли оценки эффекта с доверительными интервалами? ↔ Are effect estimates presented with confidence intervals?
Приемлема ли доля выбывших (потерь наблюдения)? ↔ Is attrition acceptable?
Репрезентативна ли выборка для целевой популяции? ↔ Is the sample representative of the targeted population?
Ссылка: Hayden JA et al. Evaluation of bias in studies of prognostic factors (QUIPS). Ann Intern Med 2013;158:280–286. Оценивайте риск смещений для конкретного прогностического фактора и исхода. ↔ Reference: Hayden JA et al. Evaluation of bias in prognostic factor studies (QUIPS). Ann Intern Med 2013;158:280–286. Assess bias for a specific factor and outcome.
Сходны ли выбывшие с оставшимися по ключевым характеристикам? ↔ Are those lost similar to those retained on key characteristics?
Учтены ли конфаундеры в дизайне или анализе? ↔ Have important confounding factors been taken into account in the study design or analysis?
Фактор: курение; исход: ХОБЛ. Конфаундинг умеренный: возраст учтён, стаж работы — нет. ↔ Factor: smoking; outcome: COPD. Moderate confounding: age adjusted, occupation not.
Чётко ли определён исход? ↔ Was the outcome well defined?
Чётко ли определён прогностический фактор? ↔ Was the prognostic factor well defined?
риск смещений в исследованиях прогностических факторов ↔ bias in prognostic-factor studies
Суждение: Низкий / Умеренный / Высокий ↔ Judgment: Low / Moderate / High
{} риск смещения ↔ {} risk of bias

Важно: JBI не предписывает суммарный балл и пороги — проценты и рекомендация здесь лишь условность для обзора. Зафиксируйте правило включения в протоколе заранее; при пограничных случаях принимайте решение командой. Ссылка: Aromataris E, Munn Z (ред.). JBI Manual for Evidence Synthesis, 2024; критические чеклисты JBI. ↔ Note: JBI prescribes no total score or thresholds — the percentage and recommendation here are a review convention. Fix the inclusion rule in the protocol beforehand; decide borderline cases as a team. Reference: Aromataris E, Munn Z (eds). JBI Manual for Evidence Synthesis, 2024; JBI critical appraisal checklists.
Внимание: в вопросах о проблемах (дисбаланс групп, отклонения, связь пропусков с исходом, влияние знания вмешательства, отбор результатов) ответ «Да» означает наличие проблемы. Ссылка: Sterne JAC et al. RoB 2: a revised tool for assessing risk of bias in randomised trials. BMJ 2019;366:l4898. Оценивайте риск смещений для конкретного исхода и сравнения. ↔ Note: for problem-framed questions (group imbalance, deviations, missingness related to the outcome, influence of knowledge, result selection) the answer "Yes" means a problem is present. Reference: Sterne JAC et al. RoB 2: a revised tool for assessing risk of bias in randomised trials. BMJ 2019;366:l4898. Assess bias for a specific outcome and comparison.
Сумма изменений вышла за пределы шкалы ( ↔ Change sum outside the scale (
) — итог ограничен диапазоном 1–4. ↔ ) — overall capped to the 1–4 range.
Итог = худший домен (авто) ↔ Overall = worst domain (auto)
Итог = худший домен ↔ Overall = worst domain
(Р/П) ↔ (R/A)
): авто-суждения и итог предварительные. ↔ ): auto judgments and overall are preliminary.
Примечания и обоснование суждений (необязательно): фактор, исход, ключевые конфаундеры… ↔ Notes and justification of judgments (optional): factor, outcome, key confounders…
6 доменов QUIPS ↔ 6 QUIPS domains
ах ↔ 

PRISMA 2020 · поток отбора исследований ↔ PRISMA 2020 · study selection flow
PRISMA 2020 — поток отбора исследований ↔ PRISMA 2020 — study selection flow
# Списки — отдельные секции с заголовком dbs / regs / reasons и строками name,n ↔ # Lists — separate sections headed dbs / regs / reasons with name,n lines
(n = {} исследований, ↔ (n = {} studies,
(n = {}, отчётов: {}) ↔ (n = {}, reports: {})
** Если использовались автофильтры, укажите, сколько записей исключено человеком и сколько — автоматически. ↔ ** If auto-filters were used, state how many records were excluded by a person and how many automatically.
+ База данных ↔ + Database
+ Причина ↔ + Reason
+ Регистр ↔ + Registry
Включение ↔ Included
Скрининг ↔ Screening
Идентификация ↔ Identification
Базы данных (n = {}) ↔ Databases (n = {})
Базы данных и регистры ↔ Databases and registers
В «других методах» удалено больше, чем найдено. ↔ In "other methods" more were removed than found.
В мета-анализе больше исследований, чем включено в обзор. ↔ The meta-analysis has more studies than included in the review.
Вид диаграммы ↔ Diagram style
Всего исключено ↔ Total excluded
Всего исследований в обзоре ↔ Total studies in the review
Всё считается локально в браузере; данные сохраняются между визитами. Кнопка «Ссылка» копирует адрес с вашими числами — удобно поделиться с соавторами. Шаблон: PRISMA 2020 (Page MJ et al., BMJ 2021;372:n71). ↔ Everything is computed locally in the browser; data persists between visits. The "Link" button copies a URL with your numbers — handy for co-authors. Template: PRISMA 2020 (Page MJ et al., BMJ 2021;372:n71).
Другие методы (сайты, организации, цитирование) ↔ Other methods (websites, organizations, citation chasing)
Заголовок ↔ Title
Записей прошло скрининг ↔ Records screened
Записи исключены** ↔ Records excluded**
Записи, прошедшие скрининг ↔ Records screened
Исключено на скрининге больше, чем прошло скрининг. ↔ Excluded at screening exceeds screened.
Исключено по заголовку/аннотации ↔ Excluded by title/abstract
Исключено по полному тексту больше, чем оценено. ↔ Full-text exclusions exceed assessed.
Исследований в мета-анализе ↔ Studies in meta-analysis
Исследований включено в обзор ↔ Studies included in review
Исследования в мета-анализе ↔ Studies in meta-analysis
Исследования включены в обзор ↔ Studies included in review
Итог — сумма причин. Свой итог нужен, только если часть исключений не расписана по причинам. ↔ The total is the sum of reasons. A custom total is needed only if some exclusions lack reasons.
Найдено в базах данных ↔ Identified from databases
Найдено в регистрах ↔ Identified from registers
Найдено другими методами ↔ Identified from other methods
Найдено минус удалённое до скрининга. ↔ Found minus removed before screening.
Не вошли в мета-анализ ↔ Not in meta-analysis
Не получено больше отчётов, чем запрошено. ↔ Not retrieved exceeds requested.
Не та популяция ↔ Wrong population
Не тот дизайн ↔ Wrong design
Не тот исход ↔ Wrong outcome
Не удалось отрисовать PNG — скачайте SVG. ↔ Could not render PNG — download SVG instead.
Не удалось разобрать CSV: ↔ Could not parse CSV:
Обновление обзора: ветка предыдущих версий ↔ Living review update: branch of previous versions
Оставьте отчёты пустыми — подставится число, оставшееся после исключений. ↔ Leave reports empty — the remainder after exclusions is filled in.
Оттенки серого ↔ Grayscale
Отчётов запрошено к получению ↔ Reports sought
Отчётов не получено ↔ Reports not retrieved
Отчётов оценено по полному тексту ↔ Reports assessed for eligibility
Отчётов по включённым исследованиям ↔ Reports of included studies
Отчётов по ним ↔ reports
Отчёты других методов оценены ↔ Other-method reports assessed
Отчёты запрошены к получению ↔ Reports sought for retrieval
Отчёты исключены (n = {}): ↔ Reports excluded (n = {}):
Отчёты не получены ↔ Reports not retrieved
Отчёты оценены по полному тексту ↔ Reports assessed for eligibility
Оформление ↔ Appearance
Перечислить базы данных по отдельности ↔ List databases individually
Перечислить регистры по отдельности ↔ List registers individually
Показывать отдельный блок мета-анализа ↔ Show separate meta-analysis block
Помечено непригодными (автофильтры) ↔ Marked ineligible (auto-filters)
Причины исключения (полный текст) ↔ Reasons for exclusion (full text)
Регистры (n = {}) ↔ Registers (n = {})
Свой итог (если отличается) ↔ Custom total (if different)
Скопировано ✓ ↔ Copied ✓
Скопируйте ссылку: ↔ Copy the link:
Составлено в litagent · генератор PRISMA-диаграмм. Шаблон: Page MJ et al. (2021) BMJ 372:n71. ↔ Made with litagent · PRISMA diagram generator. Template: Page MJ et al. (2021) BMJ 372:n71.
Ссылка ↔ Link
Удалено до скрининга ↔ Removed before screening
Удалено до скрининга больше, чем найдено. ↔ Removed before screening exceeds found.
Удалено до скрининга: ↔ Removed before screening:
Удалено дублей ↔ Duplicates removed
Удалённые записи ↔ Removed records
Цветные фазы ↔ Colored phases
Шаблон CSV ↔ CSV template
вместе с основным потоком ↔ alongside the main flow
другие причины (n = {}) ↔ other reasons (n = {})
дубликаты (n = {}) ↔ duplicates (n = {})
не вошли: n = {} ↔ not included: n = {}
отчётов: n = {}) ↔ reports: n = {})
помечено автофильтрами (n = {}) ↔ marked ineligible (n = {})
причины укажите в списке слева ↔ list reasons on the left
Экспорт PNG и SVG ↔ PNG & SVG export
dbs PubMed,0 Embase,0 regs ClinicalTrials.gov,0 reasons Не та популяция,0 ↔ dbs
PubMed,0
Embase,0
regs
ClinicalTrials.gov,0
reasons
Wrong population,0
screening_tool leftovers:
title/abstract · аналог Rayyan · всё локально ↔ title/abstract · a Rayyan alternative · all local
«Возможно» (нужен полный текст): ↔ "Maybe" (needs full text):
Включено после скрининга: ↔ Included after screening:
Включить ↔ Include
Включённые ↔ Included
Все записи ↔ All records
Всего {} (дубликатов убрано: {}) · включено {} · возможно {} · исключено {} · без решения {} ↔ Total {} (duplicates removed: {}) · included {} · maybe {} · excluded {} · undecided {}
Добавлено записей: {}. Убрано дубликатов: {}. Всего в проекте: {}. ↔ Records added: {}. Duplicates removed: {}. Total in project: {}.
Дубликаты (DOI или название+год) убираются автоматически. ↔ Duplicates (DOI or title+year) are removed automatically.
Записей пока нет. ↔ No records yet.
Записи никуда не отправляются: разбор, ранжирование и решения — в вашем браузере. Проект автосохраняется на этом устройстве (localStorage). ↔ Records never leave this machine: parsing, ranking and decisions happen in your browser. The project autosaves on this device (localStorage).
Или вставьте текст выгрузки ↔ Or paste the export text
Импортировать ↔ Import
Импортируйте выгрузку слева или нажмите «Пример». ↔ Import an export on the left or press "Example".
Исключено на скрининге: ↔ Excluded at screening:
Исключённые ↔ Excluded
Клавиши: ↔ Keys:
Копировать текст ↔ Copy text
Критерии ↔ Criteria
Не похоже на проект скрининга: ↔ Does not look like a screening project:
Не распознано ни одной записи. Поддерживаются RIS, PubMed .nbib/MEDLINE, CSV/TSV. ↔ No records recognized. RIS, PubMed .nbib/MEDLINE, CSV/TSV are supported.
Нет записей для экспорта. ↔ No records to export.
Области обзоров ↔ Review areas
Области ↔ Areas
Мои ↔ Mine
Области систематических обзоров ↔ Systematic review areas
Выберите область — внутри упорядоченный по частоте использования набор модулей и эксклюзивные инструменты области. ↔ Pick an area — inside is a frequency-ordered set of modules plus the area's exclusive tools.
← Все области ↔ ← All areas
＋ Добавить из каталога ↔ ＋ Add from catalog
Добавить модуль из общего каталога в область ↔ Add a module from the general catalog into the area
Найти модуль… ↔ Find a module…
＋ в область ↔ ＋ to area
Нечего добавлять — всё уже в области. ↔ Nothing to add — everything is already in the area.
Модуль добавлен в область. ↔ Module added to the area.
Модуль убран из области. ↔ Module removed from the area.
эксклюзив области ↔ area exclusive
добавлен вами ↔ added by you
Убрать ↔ Remove
Область не найдена. ↔ Area not found.
{} модулей · {} эксклюзивных ↔ {} modules · {} exclusive
Доказательная медицина ↔ Evidence-based medicine
Доказательная психология ↔ Evidence-based psychology
Социология и социальная политика ↔ Sociology and social policy
Доказательное образование ↔ Evidence-based education
Прикладные исследования в области ИИ ↔ Applied AI research
Метрики ИИ: CI accuracy/precision/recall/F1 + McNemar ↔ AI metrics: CI for accuracy/precision/recall/F1 + McNemar
Поиск Cochrane/PubMed: методологические фильтры ↔ Cochrane/PubMed search: methodological filters
Анализ шкал: реверс-пункты, α, ω, item-total ↔ Scale analysis: reverse items, α, ω, item-total
Дизайн-эффект опросов: веса, DEFF, effective n ↔ Survey design effect: weights, DEFF, effective n
Кластерные RCT: ICC, design effect, корректировка g ↔ Cluster RCTs: ICC, design effect, g adjustment
например: Индекс остятности ↔ e.g. Obesity index
Что считает модуль и для чего ↔ What the module computes and what for
v — объект входов; верните объект результатов. Данные сайта — через мост (только чтение): ↔ v — input object; return a results object. Site data — via bridge (read-only):
. Код исполняется в изолированном iframe. ↔ . Code runs in a sandboxed iframe.
История версий ↔ Version history
Инструменты исследователя: PRISMA-диаграммы, критерии PICOS, поисковые запросы, чеклисты. ↔ Researcher tools: PRISMA diagrams, PICOS criteria, search queries, checklists.
Работают прямо в браузере, ничего не отправляют на сервер — данные остаются на вашем компьютере. ↔ Run right in the browser, send nothing to the server — your data stays on your computer.
показать ↔ show
Активная нейросеть для авто-режима ↔ Active neural network for auto mode
Консольный опросник тоже на месте: ↔ Console wizard also available:
API-ключ ↔ API key
если нужен ↔ if needed
Нет записей. ↔ No records.
Перенесите числа в модуль «Генератор PRISMA-диаграммы» (каталог модулей). Записи «возможно» требуют скрининга полного текста. ↔ Transfer these numbers into the "PRISMA diagram generator" module (catalog). "Maybe" records need full-text screening.
Переранжировать ↔ Re-rank
Под фильтр ничего не подходит. ↔ Nothing matches the filter.
Поиск по названию/аннотации ↔ Search title/abstract
Понятия включения (по строке на понятие; запятая = синонимы) ↔ Include concepts (one per line; comma = synonyms)
Пример: {} записей, дубликатов убрано: {} ↔ Example: {} records, duplicates removed: {}
Прогресс ↔ Progress
Проект ↑ ↔ Project ↑
Проект ↓ ↔ Project ↓
Прошло скрининг title/abstract: ↔ Screened title/abstract:
Решения CSV ↔ Decisions CSV
С сигналами исключения ⚑ ↔ With exclusion signals ⚑
Сброс ↔ Reset
Сигналы исключения (по строке; запятая = синонимы) ↔ Exclude signals (one per line; comma = synonyms)
Скрининг исследований ↔ Study screening
Скрининг исследований — litagent ↔ Study screening — litagent
Совпадения подсвечиваются зелёным и повышают место записи в списке. Ранжирование — страховка с высокой полнотой: оно только сортирует, решения принимаете вы. ↔ Matches are highlighted green and raise a record in the list. Ranking is a high-recall safety net: it only sorts — you make the decisions.
Совпадения подсвечиваются красным и помечаются ⚑ — запись НЕ удаляется автоматически. ↔ Matches are highlighted red and flagged ⚑ — the record is never auto-removed.
Счётчики PRISMA ↔ PRISMA counters
Счётчики для PRISMA 2020 (вставьте в генератор PRISMA-диаграммы): ↔ Counters for PRISMA 2020 (paste into the PRISMA diagram generator):
Удалить все записи и решения? ↔ Delete all records and decisions?
Фильтр списка ↔ List filter
аннотации нет ↔ no abstract
аннотация ↔ abstract
без решения ↔ undecided
включено ↔ included
возможно ↔ maybe
исключено ↔ excluded
найден ↔ found

**Вопрос обзора:** ↔ **Review question:**
В поиск litagent → ↔ To litagent search →
Включаем ↔ Include
Вопрос обзора ↔ Review question
Заполняйте то, что применимо: для обзорного (scoping) обзора C и S могут быть пустыми. Синонимы перечисляйте через запятую — они попадут в черновик запроса через OR. ↔ Fill what applies: for a scoping review C and S may stay empty. List synonyms comma-separated — they enter the draft query via OR.
Исключаем ↔ Exclude
Конструктор PICOS ↔ PICOS builder
Конструктор PICOS — litagent ↔ PICOS builder — litagent
Копировать таблицу ↔ Copy table
Например: снижает ли препарат X смертность у пациентов с Y по сравнению с Z? ↔ E.g.: does drug X reduce mortality in patients with Y versus Z?
Не удалось скопировать ↔ Copy failed
Скачать Markdown ↔ Download Markdown
Снижает ли ингибитор SGLT2 смертность у взрослых с сердечной недостаточностью по сравнению со стандартной терапией? ↔ Does an SGLT2 inhibitor reduce mortality in adults with heart failure versus standard care?
Таблица критериев ↔ Criteria table
Таблица скопирована (Markdown) ↔ Table copied (Markdown)
Черновик поискового запроса (булев) ↔ Draft search query (boolean)
Черновик — отправная точка: доработайте синтаксис под базу (PubMed, Scopus…) в модуле «Конструктор поисковых запросов». ↔ Draft — a starting point: refine the syntax per database (PubMed, Scopus…) in the "Search query builder" module.
взрослые, сердечная недостаточность, heart failure ↔ adults, heart failure
вопрос обзора → критерии включения/исключения ↔ review question → inclusion/exclusion criteria
дети, беременность ↔ children, pregnancy
обзоры, case report, животные ↔ reviews, case report, animals
смертность, госпитализация, mortality ↔ mortality, hospitalization
стандартная терапия, placebo ↔ standard therapy, placebo
только суррогатные исходы ↔ surrogate outcomes only
Экспорт Markdown и текст ↔ Markdown & text export
Подсказки и примеры ↔ Hints and examples
CRISPR-терапия серповидноклеточной болезни: систематический обзор и мета-анализ ↔ CRISPR therapy for sickle cell disease: a systematic review and meta-analysis
CRISPR/Cas9-редактирование аутологичных CD34+ клеток ↔ CRISPR/Cas9 editing of autologous CD34+ cells
Email контактного лица ↔ Contact email
PROSPERO — черновик регистрации систематического обзора ↔ PROSPERO — systematic review registration draft
PubMed, Embase, Cochrane CENTRAL, ClinicalTrials.gov; без языковых ограничений; до 2026 года ↔ PubMed, Embase, Cochrane CENTRAL, ClinicalTrials.gov; no language limits; up to 2026
RoB 2 для РКИ, ROBINS-I для нерандомизированных ↔ RoB 2 for RCTs, ROBINS-I for non-randomized
[НЕ ЗАПОЛНЕНО] ↔ [NOT FILLED]
Анализ подгрупп / подмножеств ↔ Analysis of subgroups or subsets
Вмешательства / экспозиции ↔ Interventions / exposures
Вопрос(ы) обзора ↔ Review question(s)
Все поля заполнены — можно копировать в форму регистрации. ↔ All fields filled — ready to copy into the registration form.
Дополнительные исходы ↔ Additional outcomes
Извлечение данных: отбор и кодирование ↔ Data extraction: selection and coding
Компаратор / контроль ↔ Comparator / control
Контактное лицо ↔ Named contact
Конфликты интересов ↔ Conflicts of interest
Мета-анализ случайных эффектов (DL); при высокой гетерогенности — нарративный синтез ↔ Random-effects meta-analysis (DL); with high heterogeneity — narrative synthesis
Название обзора ↔ Review title
Ожидаемая дата завершения ↔ Anticipated completion date
Ожидаемая дата начала ↔ Anticipated start date
Организация ↔ Organisation
Оригинальное название (если не на английском) ↔ Original language title (if not English)
Оценка риска смещений ↔ Risk of bias (quality) assessment
Пациенты с подтверждённым диагнозом серповидноклеточной болезни ↔ Patients with confirmed sickle cell disease
Поиск: базы, даты, ограничения ↔ Searches: databases, dates, restrictions
Поля соответствуют форме PROSPERO. Заполняйте по мере готовности протокола; незаполненные помечаются в тексте. ↔ Fields match the PROSPERO form. Fill as the protocol matures; missing ones are marked in the text.
Прочая информация ↔ Other information
РКИ и проспективные когортные исследования ↔ RCTs and prospective cohort studies
Скачать .txt ↔ Download .txt
Стадия обзора на момент подачи ↔ Stage of review at submission
Стандартная терапия (гидроксимочевина, трансфузии) ↔ Standard care (hydroxyurea, transfusions)
Страна ↔ Country
Стратегия синтеза данных ↔ Strategy for data synthesis
Тип и метод обзора ↔ Type and method of review
Типы включаемых исследований ↔ Types of study to be included
Участники / популяция ↔ Participants / population
Финансирование / источники поддержки ↔ Funding / sources of support
Частота вазоокклюзионных кризов за 12 месяцев ↔ Frequency of vaso-occlusive crises over 12 months
Эффективность и безопасность CRISPR-редактирования генома при серповидноклеточной болезни у взрослых и детей ↔ Efficacy and safety of CRISPR genome editing for sickle cell disease in adults and children
Язык ↔ Language
текст для регистрации обзора ↔ registration text for the review
CSV-шаблон ↔ CSV template
SE или 95% ДИ ↔ SE or 95% CI
n (вмешательство) ↔ n (intervention)
n (контроль) ↔ n (control)
Автор/год ↔ Author/year
Вмешательство/экспозиция ↔ Intervention/exposure
Дата ↔ Date
Добавить поле ↔ Add field
Добавить стандартный набор ↔ Add standard set
Добавьте поля слева. ↔ Add fields on the left.
Название поля ↔ Field name
Не похоже на шаблон: ↔ Does not look like a template:
Нет полей. ↔ No fields.
Нет полей для экспорта. ↔ No fields to export.
Опции (для селекта, через запятую) ↔ Options (for select, comma-separated)
Подсказка (опционально) ↔ Hint (optional)
Полей пока нет. ↔ No fields yet.
Предпросмотр формы ( ↔ Form preview (
полей) ↔ fields)
Примечания ↔ Notes
РКИ, когортное, случай-контроль ↔ RCT, cohort, case-control
РКИ, когортное, случай-контроль, поперечное ↔ RCT, cohort, case-control, cross-sectional
Селект ↔ Select
Стандартный набор для старта: Автор/год, Страна, Дизайн, Популяция, Вмешательство, Компаратор, Исход, n, Эффект, SE/ДИ, Risk of bias, Примечания. ↔ A standard starting set: Author/year, Country, Design, Population, Intervention, Comparator, Outcome, n, Effect, SE/CI, Risk of bias, Notes.
Текст ↔ Text
Форма готова к экспорту: CSV-шаблон откроется в Excel, JSON можно импортировать обратно. ↔ The form is export-ready: the CSV template opens in Excel; JSON can be imported back.
Число ↔ Number
низкий, некоторые опасения, высокий ↔ low, some concerns, high
общее число участников на старте ↔ total participants at baseline
предпросмотр ↔ preview
+ столбец ↔ + column
+ строка ↔ + row
CRISPR-терапия ↔ CRISPR therapy
Вазоокклюзионные кризы ↔ Vaso-occlusive crises
Взрослые с SCD ↔ Adults with SCD
Вывод ↔ Conclusion
Гидроксимочевина ↔ Hydroxyurea
Госпитализации ↔ Hospitalizations
Добавить типовые столбцы ↔ Add typical columns
Добавьте исследования и характеристики. ↔ Add studies and characteristics.
Добавьте строки слева. ↔ Add rows on the left.
Матрица ( ↔ Matrix (
исследований × ↔ studies ×
характеристик) ↔ characteristics)
Новая характеристика (столбец) ↔ New characteristic (column)
Новое исследование (строка) ↔ New study (row)
Подростки с SCD ↔ Adolescents with SCD
Характеристика ↔ Characteristic
Ячейки редактируются прямо в таблице справа. Первый столбец — название исследования. Типовые столбцы: Дизайн, Популяция, Вмешательство, Компаратор, Исход, Эффект, Качество, Вывод. ↔ Cells are edited right in the table. The first column is the study name. Typical columns: Design, Population, Intervention, Comparator, Outcome, Effect, Quality, Conclusion.
когортное ↔ cohort
умеренное ↔ moderate
Дайте общую интерпретацию результатов в контексте целей; последствия для исследований, практики и политики. ↔ Give a general interpretation of the results in the context of the objectives; implications for research, practice and policy.
Для каждого источника представьте прокартированные элементы данных и релевантные для вопросов обзора. ↔ For each source of evidence, present the charted data items relevant to the review questions.
Если проводилась — опишите методы критической оценки отдельных источников доказательств. ↔ If conducted, describe the methods for critical appraisal of individual sources of evidence.
Если проводилась — представьте данные критической оценки каждого источника. ↔ If conducted, present the results of critical appraisal of each source.
Заметка (что сделано, что осталось) ↔ Note (done, remaining)
Заявите о конфликтах интересов авторов обзора. ↔ Declare conflicts of interest of the review authors.
Извлечение данных (charting) ↔ Data charting
Источники информации ↔ Information sources
Конкурирующие интересы ↔ Competing interests
Критерии допуска ↔ Eligibility criteria
Критическая оценка внутри источников ↔ Critical appraisal within sources
Критическая оценка отдельных источников ↔ Critical appraisal of individual sources
Название определяет работу как scoping review. ↔ The title identifies the report as a scoping review.
Обобщение доказательств ↔ Synthesis of evidence
Обобщите главные результаты в контексте целей обзора и предыдущих обзоров/исследований. ↔ Summarize the main results in the context of the review's aims and prior reviews/studies.
Обобщите результаты картирования в разрезе целей и вопросов обзора (таблицы, диаграммы, качественный синтез). ↔ Summarize charting results by the review's aims and questions (tables, charts, qualitative synthesis).
Обоснуйте критерии допуска источников доказательств и объясните, как они применялись. ↔ Justify eligibility criteria and explain how they were applied.
Обсудите ограничения процесса обзора и включённых доказательств. ↔ Discuss limitations of the review process and the body of included evidence.
Ограничения ↔ Limitations
Опишите все базы данных и другие источники (даты охвата, последний поиск, контакты экспертов и пр.). ↔ Describe all databases and other sources (coverage dates, last search, expert contacts, etc.).
Опишите источники финансирования обзора и включённых источников, роль спонсоров. ↔ Describe funding sources for the review and included sources, and the role of sponsors.
Опишите методы извлечения данных: формы, кто извлекал, самостоятельно или в паре, калибровка, подтверждение. ↔ Describe charting methods: forms, who extracted, singly or in pairs, calibration, verification.
Опишите обоснование обзора в контексте существующих знаний. ↔ Describe the rationale for the review in the context of existing knowledge.
Опишите процесс отбора (скрининг, критерии допуска, число рецензентов, согласие). ↔ Describe the selection process (screening, eligibility, number of reviewers, agreement).
Отбор источников доказательств ↔ Selection of sources of evidence
Отметьте пункт, когда он отражён в рукописи; в поле «Раздел/стр.» укажите, где именно. Пункты 12 и 22 — дополнительные (critical appraisal), для scoping-обзора необязательны и не входят в прогресс. Всё сохраняется локально в браузере. ↔ Tick an item when it is addressed in the manuscript; state where in the "Section/page" field. Items 12 and 22 are optional (critical appraisal) for a scoping review and are excluded from progress. Everything is saved locally in the browser.
Перечислите и определите все элементы, по которым строилось картирование данных. ↔ List and define all data charting elements.
Представьте полную стратегию поиска хотя бы для одной базы, включая ограничения, чтобы поиск можно было повторить. ↔ Present the full search strategy for at least one database, with limits, so it can be reproduced.
Приведите числа: проскринено, оценено по полному тексту, включено; причины исключений на каждом этапе (диаграмма). ↔ Give the numbers: screened, full-text assessed, included; exclusion reasons at each stage (diagram).
Прокартируйте характеристики каждого источника: цитата, авторы, год, страна, дизайн, элементы популяции/концепции/контекста. ↔ Chart each source: citation, authors, year, country, design, population/concept/context elements.
Протокол и регистрация ↔ Protocol and registration
Пункт отражён в рукописи ↔ Item is addressed in the manuscript
Раздел/стр. ↔ Section/page
Результаты по отдельным источникам ↔ Results by source of evidence
Сбросить все отметки и заметки? ↔ Reset all ticks and notes?
Синтез результатов ↔ Synthesis of results
Структурированное резюме ↔ Structured abstract
Фон; цель; критерии допуска; источники доказательств; методы картирования (charting); результаты; выводы. ↔ Background; objective; eligibility criteria; sources of evidence; charting methods; results; conclusions.
Сформулируйте цели и вопросы обзора со ссылкой на ключевые элементы (популяция, концепция, контекст). ↔ State the objectives and review questions referencing key elements (population, concept, context).
Укажите, существует ли протокол, зарегистрирован ли он и где его можно найти (или поясните отсутствие). ↔ State whether a protocol exists, is registered and where it can be found (or explain its absence).
Финансирование ↔ Funding
Характеристики источников ↔ Characteristics of sources
Цели ↔ Objectives
Элементы данных ↔ Data items
дополнительный ↔ optional
обязательные пункты ↔ required items
+ Добавить блок ↔ + Add block
, блоки между собой — через ↔ , blocks are combined via
. Для PubMed можно выбрать тег поля; слова с «MeSH» попадут в запрос как термины MeSH. ↔ . For PubMed you can pick a field tag; words prefixed with "mesh:" become MeSH terms in the query.
litagent (мини-язык темы) ↔ litagent (topic mini-language)
review, editorials, животные — через запятую ↔ review, editorials, animals — comma-separated
Блок ↔ Block
OR ↔ OR
Заполните хотя бы один блок ↔ Fill at least one block
Один блок = одно понятие. Синонимы внутри блока (через запятую или с новой строки) объединяются через ↔ One block = one concept. Synonyms inside a block (comma or newline separated) are joined via
Префикс «mesh:» перед термином в блоке даёт [MeSH Terms] в PubMed. Проверяйте строку в самой базе: синтаксис и покрытие тегов у баз различаются. ↔ The "mesh:" prefix produces [MeSH Terms] in PubMed. Verify the string in the database itself: syntax and tag coverage differ.
Скопировано: ↔ Copied:
Тег поля для PubMed ↔ PubMed field tag
Удалить блок ↔ Remove block
блоки синонимов → булев запрос для баз данных ↔ synonym blocks → boolean query for databases
заполните хотя бы один блок ↔ fill at least one block
синонимы через запятую: myocardial infarction, heart attack ↔ synonyms comma-separated: myocardial infarction, heart attack
Исключения (NOT) ↔ Exclusions (NOT)
MeSH → Emtree: проверьте термин « ↔ MeSH → Emtree: verify the term "
Web of Science не поддерживает MeSH: « ↔ Web of Science has no MeSH: "
]: трактован как поиск по названию/аннотации ↔ ]: treated as title/abstract search
» в тезаурусе Embase ↔ " in the Embase thesaurus
» оставлен как свободный текст ↔ " kept as free text
Введите запрос в синтаксисе PubMed. ↔ Enter a PubMed-syntax query.
Всегда проверяйте переведённый запрос в целевой базе: тезаурусы, усечения и операторы могут отличаться. Это черновик, не финальная стратегия. ↔ Always verify the translated query in the target database: thesauri, truncation and operators may differ. This is a draft, not a final strategy.
Запрос (синтаксис PubMed) ↔ Query (PubMed syntax)
Неизвестный тег [ ↔ Unknown tag [
Перевод выполнен без потерь. ↔ Translation completed without losses.
Целевая база ↔ Target database
» оставлен как свободный текст. ↔ " kept as free text.
Списки — отдельные секции с заголовком ↔ Lists — separate sections headed
и строками name,n ↔ with name,n lines

оставить ↔ keep
дубль ↔ dup
Дубликатов не найдено — все ↔ No duplicates found — all
CSV: title,year,doi,authors,source…; RIS: записи TY … ER; BibTeX: @article{…}; или просто строки: год; название; DOI ↔ CSV: title,year,doi,authors,source…; RIS: TY … ER records; BibTeX: @article{…}; or plain lines: year; title; DOI
DOI и название ↔ DOI + title
· записей: ↔ · records:
В каждой группе дублей оставлен один экземпляр (по умолчанию — с самым полным описанием). Кликните по строке, чтобы выбрать другой. Ничего не отправляется на сервер. ↔ One copy per duplicate group is kept (default: the most complete record). Click a row to choose another. Nothing is sent to a server.
Вставьте список литературы. Формат определяется автоматически: ↔ Paste a bibliography. The format is detected automatically:
Вставьте список слева — группы дубликатов появятся здесь. ↔ Paste the list on the left — duplicate groups appear here.
Группа {} · {} экз. ↔ Group {} · {} copies
Дубликатов не найдено — все {} записей уникальны. ↔ No duplicates found — all {} records are unique.
Определён формат: ↔ Detected format:
Оставлять первые (по порядку источников) ↔ Keep the first (source order)
Оставлять самые полные ↔ Keep the most complete
Отчёт ↔ Report
Отчёт о дедупликации (litagent) ↔ Deduplication report (litagent)
Записей загружено: ↔ Records loaded:
Групп дублей: ↔ Duplicate groups:
Дублей удалено: ↔ Duplicates removed:
Уникальных осталось: ↔ Unique remaining:
Для PRISMA-диаграммы: «Дубликаты удалены» = ↔ For the PRISMA diagram: "Duplicates removed" =
(плюс удаления по другим причинам, если были). ↔ (plus other-reason removals, if any).
Удалённые записи: ↔ Removed records:
Скачать CSV без дублей ↔ Download deduplicated CSV
Сначала вставьте список литературы. ↔ Paste a bibliography first.
Строже: название + год должны совпадать ↔ Stricter: title + year must match
Считать дублями одинаковый DOI ↔ Same DOI counts as duplicate
Считать дублями похожие названия (без учёта года, регистра, пунктуации) ↔ Similar titles count as duplicates (ignoring year, case, punctuation)
авторы ↔ authors
год ↔ year
групп дублей ↔ duplicate groups
дублей к удалению ↔ duplicates to remove
дубликаты в списке литературы · числа для PRISMA ↔ bibliography duplicates · PRISMA numbers
записей загружено ↔ records loaded
источник ↔ source
название ↔ title
одинаковый DOI ↔ identical DOI
останется уникальных ↔ unique remaining
похожее название ↔ similar title
строки ↔ lines
Экспорт CSV и отчёта ↔ CSV & report export
Критерий включения ↔ Inclusion criterion
Критерий исключения ↔ Exclusion criterion
Название компонента ↔ Component name
Нет заполненных критериев для экспорта. ↔ No filled criteria to export.
Нужен воспроизводимый порог для оценки точности ↔ A reproducible threshold is needed for accuracy
Нужны данные для извлечения и оценки качества ↔ Data needed for extraction and appraisal
Обзоры, кейс-репорты, исследования на животных ↔ Reviews, case reports, animal studies
Отсутствие референсного стандарта ↔ No reference standard
Оценивается класс препаратов, а не конкретная молекула ↔ A drug class is assessed, not a specific molecule
Пациенты с подозрением на заболевание X ↔ Patients with suspected disease X
Пациенты с уже подтверждённым диагнозом X ↔ Patients with already-confirmed disease X
Плацебо или стандартная терапия ↔ Placebo or standard care
Полнотекстовые публикации на любом языке ↔ Full-text publications in any language
Поперечные и когортные диагностические исследования ↔ Cross-sectional and cohort diagnostic studies
Прочее ↔ Other
Пустой каркас PICOS+ ↔ Empty PICOS+ scaffold
РКИ — наименьший риск смещений для эффекта вмешательства ↔ RCTs — least bias for intervention effects
Раздельный отбор завышает точность теста ↔ Separate recruitment inflates accuracy
Рандомизированные контролируемые исследования ↔ Randomized controlled trials
Референсный стандарт (гистология, экспертная комиссия) ↔ Reference standard (histology, expert panel)
Скачать текст ↔ Download text
Случай-контроль с раздельным отбором больных и здоровых ↔ Case-control with separate recruitment of cases and healthy controls
Смертность, госпитализация по поводу СН, качество жизни ↔ Mortality, HF hospitalization, quality of life
Строки можно переименовывать и удалять; «прочее» — для языка публикации, года, типа текста. Обоснование помогает при разногласиях скринеров. Всё сохраняется локально. ↔ Rows can be renamed and deleted; "other" is for language, years, publication type. Justification helps when screeners disagree. Everything is saved locally.
Таблица критериев ( ↔ Criteria table (
Текст для протокола ↔ Protocol text
Текст скопирован ↔ Text copied
Терапевтический обзор (РКИ) ↔ Therapeutic review (RCTs)
Тесты без описанного порога отсечения ↔ Tests without a described cut-off
Только AUC без первичных данных ↔ AUC only, without raw 2×2 data
Только суррогатные исходы (например, NT-proBNP) ↔ Surrogate outcomes only (e.g. NT-proBNP)
Только тезисы конференций без полного текста ↔ Conference abstracts only, no full text
Точность теста оценивается в диагностической популяции ↔ Accuracy is evaluated in the diagnostic population
Целевая популяция обзора — стабильные взрослые пациенты ↔ The review targets stable adult patients
Чувствительность, специфичность, данные для таблицы 2×2 ↔ Sensitivity, specificity, 2×2 table data
Шаблон-пример ↔ Example template
— выберите шаблон — ↔ — choose a template —
PICOS+ → таблица критериев для протокола ↔ PICOS+ → criteria table for the protocol
Абстракт в списке слева ↔ abstract field in the list on the left
абстракт ↔ abstract
включить · ↔ include ·
вниз/вверх · ↔ down/up ·
журнал ↔ journal
заголовок ↔ title
и др. ↔ et al.
исключить · ↔ exclude ·
причина исключения (например: не та популяция, review, animal study) ↔ exclusion reason (e.g. wrong population, review, animal study)
пробел ↔ space
раскрыть аннотацию. Работают, когда курсор не в поле ввода. ↔ expand abstract. They work when the cursor is not in a field.
релевантность: совпадения понятий включения ↔ relevance: include-concept hits
сбросить · ↔ reset ·
сигналы исключения ↔ exclusion signals
скрининг ↔ screening
слово… ↔ word…
← К списку ↔ ← Back to list
Авторы (по строке: «Фамилия ИО», напр. Smith J) ↔ Authors (one per line: "Surname I.O.", e.g. Smith J)
ГОСТ · APA · Vancouver · BibTeX ↔ GOST · APA · Vancouver · BibTeX
Заполните поля статьи слева. ↔ Fill the article fields on the left.
Название статьи ↔ Article title
Заполните поля статьи слева ↔ Fill the article fields on the left
причина ↔ reason
— без названия — ↔ — untitled —

+ Добавить строку ↔ + Add row
Активный контроль другим классом препаратов ↔ Active control with another drug class
Без референса невозможно вычислить чувствительность/специфичность ↔ Without a reference, sensitivity/specificity cannot be computed
Взрослые (≥18 лет) с хронической сердечной недостаточностью II–IV ФК ↔ Adults (≥18 y) with chronic heart failure NYHA II–IV
Вставьте текст в раздел «Критерии отбора» протокола (PRISMA-P, пункт 8). Пустые поля отмечены «—». ↔ Paste the text into the "Eligibility criteria" section of the protocol (PRISMA-P item 8). Empty fields are marked "—".
Дети, беременность, острая декомпенсация ↔ Children, pregnancy, acute decompensation
Диагностический обзор ↔ Diagnostic review
Дизайн исследования ↔ Study design
Для мета-анализа нужна таблица 2×2 ↔ Meta-analysis needs 2×2 data
Заполните критерии слева — таблица и текст для протокола появятся здесь. ↔ Fill the criteria on the left — the table and protocol text appear here.
Ингибиторы SGLT2 (эмпаглифлозин, дапаглифлозин) в любых дозах ↔ SGLT2 inhibitors (empagliflozin, dapagliflozin) at any dose
Индексный тест (например, шкала или биомаркер) ↔ Index test (e.g. a scale or biomarker)
Интересует добавочный эффект к стандартной терапии ↔ Interest: added effect on top of standard care
Исключение ↔ Exclusion
Исключение: ↔ Exclusion:
Исходы ↔ Outcomes
Клинически значимые исходы важнее суррогатных ↔ Clinically important outcomes outweigh surrogates
Комбинированные препараты без отдельного эффекта SGLT2 ↔ Combination drugs without separate SGLT2 effect
Компонент ↔ Component
Критерий ↔ Criterion
| Компонент | Включение | Исключение | |---|---|---| ↔ | Component | Include | Exclude | |---|---|---|
Критерии включения ↔ Inclusion criteria
Критерии исключения ↔ Exclusion criteria
Подсказки к каждому полю ↔ Hint for every field
Текст для копирования ↔ Text for copying
: пустое название ↔ : empty name
»: дубликат названия ↔ ": duplicate name
»: селект без опций ↔ ": select without options
да ↔ yes
нет ↔ no
Поддерживаются теги [tiab], [ti], [tw], [mh], фразы в кавычках, AND/OR/NOT, скобки, усечение *. MeSH при переводе в Embase требует проверки по Emtree. ↔ Supported: tags [tiab], [ti], [tw], [mh], quoted phrases, AND/OR/NOT, parentheses, truncation *. MeSH → Emtree requires verification.
Транслятор поисковых запросов ↔ Query translator
Транслятор поисковых запросов — litagent ↔ Query translator — litagent
дубликатов убрано ↔ duplicates removed
найдено ↔ found
CSV, RIS, BibTeX, текст ↔ CSV, RIS, BibTeX, text

CI95 разности средних (m₁−m₂) ↔ CI95 of the mean difference (m₁−m₂)
p < 0.05 — различие статистически значимо (при выбранном уровне значимости). Для отчёта укажите режим (Стьюдент/Уэлч), t, df, p и CI95 разности. ↔ p < 0.05 means a statistically significant difference (at the chosen level). For reporting, state the mode (Student/Welch), t, df, p and the CI95 of the difference.
В каждой группе нужно целое n ≥ 2. ↔ Each group needs an integer n ≥ 2.
Группа 1 — числа через пробел, запятую или перенос строки ↔ Group 1 — numbers separated by space, comma or newline
Заполните данные слева — результаты t-теста появятся здесь. ↔ Enter data on the left — t-test results appear here.
Заполните корректные данные для t-теста. ↔ Enter valid data for the t-test.
Нулевая дисперсия в обеих группах — t-тест неприменим. ↔ Zero variance in both groups — the t-test is not applicable.
Основной режим ↔ Primary mode
Показываются оба режима; основной выбирается переключателем. Уэлч не предполагает равенства дисперсий и обычно безопаснее по умолчанию. Одностороннее p дано в сторону наблюдаемой разности. Ничего не отправляется на сервер. ↔ Both modes are shown; the switch picks the primary one. Welch does not assume equal variances and is usually the safer default. One-sided p is in the direction of the observed difference. Nothing is sent to a server.
Разность средних и размер эффекта ↔ Mean difference and effect size
Режим Стьюдента (pooled) ↔ Student (pooled) mode
Режим Уэлча ↔ Welch mode
Среднее должно быть числом, SD — неотрицательным. ↔ Mean must be a number, SD non-negative.
Стьюдент (pooled) ↔ Student (pooled)
Стьюдент (pooled) · Уэлч ↔ Student (pooled) · Welch
Уэлч ↔ Welch
Сырые данные содержат нечисловые значения. ↔ Raw data contain non-numeric values.
t-тест двух выборок · Стьюдент и Уэлч ↔ two-sample t-test · Student & Welch
· основной режим ↔ · primary mode
Введите числа диссонансных пар b и c. ↔ Enter the discordant pair counts b and c.
Значимое p означает, что направления изменений несимметричны: «да→нет» и «нет→да» встречаются с разной частой. ↔ A significant p means the directions of change are asymmetric: "yes→no" and "no→yes" occur at different rates.
Значимое p означает, что направления изменений несимметричны: «да→нет» и «нет→да» встречаются с разной частотой. ↔ A significant p means change directions are asymmetric: "yes→no" and "no→yes" occur at different rates.
b и c должны быть неотрицательными целыми. ↔ b and c must be non-negative integers.
b: было «да» → стало «нет» ↔ b: was "yes" → became "no"
c: было «нет» → стало «да» ↔ c: was "no" → became "yes"
p по χ² Эдвардса ↔ p via Edwards-corrected χ²
МакНемар: b = ↔ McNemar: b =
(всего диссонантных пар ↔ (discordant pairs total
Мало диссонантных пар (n<25): используйте точное p, χ²-приближение ненадёжно. ↔ Few discordant pairs (n<25): use the exact p; the χ² approximation is unreliable.
Нет диссонантных пар (b+c=0): различий между условиями не обнаружено. ↔ No discordant pairs (b+c=0): no difference detected.
Парная таблица 2×2: «да/да» и «нет/нет» (согласные пары) не влияют на тест. Нужны только диссонантные пары: ↔ Paired 2×2 table: "yes/yes" and "no/no" (concordant pairs) do not affect the test. Only discordant pairs matter:
Пример: один и тот же пациент до/после лечения; два метода на одних и тех же образцах; два эксперта на одних и тех же случаях. ↔ Example: the same patient before/after treatment; two methods on the same specimens; two raters on the same cases.
парные бинарные исходы · точный тест + χ² Эдвардса ↔ paired binary outcomes · exact test + Edwards χ²
точное p (двустороннее) ↔ exact p (two-sided)
χ² с поравкой Эдвардса ↔ Edwards-corrected χ²
χ² с поправкой Эдвардса ↔ Edwards-corrected χ²
Точный критерий Фишера · N = ↔ Fisher's exact test · N =
альтернатива: ↔ alternative:
(с +0.5) ↔ (with +0.5)
CI95 OR (Вульф) ↔ CI95 OR (Woolf)
Альтернатива ↔ Alternative
Все клетки должны быть неотрицательными целыми числами. ↔ All cells must be non-negative integers.
Двустороннее p суммирует вероятности всех таблиц с фиксированными маргиналами, не более вероятных, чем наблюдаемая. Для отчёта укажите p, OR и CI95. ↔ The two-sided p sums probabilities of all tables with fixed marginals no more probable than the observed one. For reporting, give p, OR and CI95.
Двусторонняя (P ≤ P наблюдаемой) ↔ Two-sided (P ≤ P observed)
Есть нулевая клетка: OR и CI95 посчитаны с поправкой +0.5 ко всем клеткам (аппроксимация Вульффа с коррекцией). ↔ Zero cell present: OR and CI95 computed with a +0.5 correction to all cells (corrected Woolf approximation).
Заполните таблицу 2×2 слева — точное p и OR появятся здесь. ↔ Fill the 2×2 table on the left — exact p and OR appear here.
Исходная таблица ↔ Original table
Левосторонняя (OR < 1) ↔ Left-tailed (OR < 1)
Правосторонняя (OR > 1) ↔ Right-tailed (OR > 1)
Таблица 2×2 (неотрицательные целые частоты) ↔ 2×2 table (non-negative integer counts)
Таблица пуста — суммарная частота равна нулю. ↔ The table is empty — the total count is zero.
Точный критерий не требует больших ожидаемых частот — подходит для малых выборок и редких событий. При нулевой клетке OR и CI считаются с поправкой +0.5 ко всем клеткам (помечается в выдаче). Ничего не отправляется на сервер. ↔ The exact test needs no large expected counts — it suits small samples and rare events. With a zero cell, OR and CI use a +0.5 correction to all cells (flagged in the output). Nothing is sent to a server.
двусторонняя ↔ two-sided
левосторонняя ↔ left-tailed
правосторонняя ↔ right-tailed
таблица 2×2 · OR · CI95 Вульффа ↔ 2×2 table · OR · Woolf CI95
a — строка 1, столбец 1 ↔ a — row 1, column 1
b — строка 1, столбец 2 ↔ b — row 1, column 2
c — строка 2, столбец 1 ↔ c — row 2, column 1
d — строка 2, столбец 2 ↔ d — row 2, column 2
p левое ↔ left p
p правое ↔ right p
Категория ↔ Category
Наблюдаемые ↔ Observed
Наблюдаемые частоты (одна строка, через пробел или «;») ↔ Observed counts (one line, space or ";" separated)
Независимость (r×c) ↔ Independence (r×c)
Нужно минимум 2 категории. ↔ At least 2 categories are required.
Нужно минимум 2 столбца таблицы. ↔ The table needs at least 2 columns.
Нужно минимум 2 строки таблицы. ↔ The table needs at least 2 rows.
Нулевая ожидаемая частота при ненулевой наблюдаемой — критерий неприменим. ↔ Zero expected count with nonzero observed — the test is not applicable.
Ожидаемые ↔ Expected
Ожидаемые доли (через пробел или «;», нормируются автоматически) ↔ Expected proportions (space or ";" separated, normalized automatically)
Ожидаемые частоты малы ( ↔ Expected counts are small (
Ожидаемые частоты ↔ Expected counts
(в скобках — наблюдаемые) ↔ (in parentheses — observed)
Применена поправка Йейтса (консервативна для 2×2); V Крамера считается по χ² без поправки. ↔ Yates correction applied (conservative for 2×2); Cramér's V uses the uncorrected χ².
Согласие с ожидаемым ↔ Goodness of fit
Сумма ожидаемых долей равна нулю. ↔ The sum of expected proportions is zero.
Суммарная наблюдаемая частота равна нулю. ↔ The total observed count is zero.
Суммарная частота равна нулю. ↔ The total count is zero.
Таблица наблюдаемых частот: строка = строка таблицы, ячейки через «;» или пробел ↔ Table of observed counts: one line per row, cells separated by ";" or space
Таблица сопряжённости ↔ Contingency table
Частоты должны быть неотрицательными числами. ↔ Counts must be non-negative numbers.
Частоты и доли должны быть неотрицательными числами. ↔ Counts and proportions must be non-negative numbers.
Частоты не целые — классический критерий Пирсона предполагает счётные данные. ↔ Counts are not integers — Pearson's χ² assumes count data.
Частоты — неотрицательные числа (целые для классического критерия). Если более 20% ожидаемых частот <5 или любая <1, χ²-приближение ненадёжно: для 2×2 используйте точный критерий Фишера. Ничего не отправляется на сервер. ↔ Counts must be non-negative (integers for the classic test). If more than 20% of expected counts are <5 or any is <1, the χ² approximation is unreliable: for 2×2 use Fisher's exact test. Nothing is sent to a server.
Число ожидаемых долей должно совпадать с числом категорий. ↔ The number of expected proportions must match the number of categories.
поправка Йейтса (только для 2×2) ↔ Yates correction (2×2 only)
таблица r×c · согласие · Йейтс · V Крамера ↔ r×c table · goodness of fit · Yates · Cramér's V
Σ столбца ↔ Σ of column
Σ строки ↔ Σ of row
Заполните таблицу слева — результат χ² появится здесь. ↔ Fill the table on the left — the χ² result appears here.
Все строки должны содержать одинаковое число ячеек. ↔ All rows must have the same number of cells.
Доли нормированы к сумме 1 (исходная сумма ↔ Proportions normalized to sum 1 (original sum
Заполните корректные данные для χ². ↔ Enter valid data for χ².
Группы: одна строка — одна группа ↔ Groups: one line per group
Внутригрупповая дисперсия нулевая — F не определён. ↔ Within-group variance is zero — F is undefined.
Слишком мало наблюдений (df внутри ≤ 0). ↔ Too few observations (within df ≤ 0).
Значимый F говорит «хотя бы одна группа отличается», но не какая: для попарных сравнений нужны пост-хок тесты с поправкой на множественность. ↔ A significant F means "at least one group differs", but not which: pairwise comparisons need multiplicity-adjusted post-hoc tests.
(разделители ; или таб). Первая строка может быть заголовком. Нужны ≥2 группы, n≥2, SD≥0. Предпосылки: независимость, нормальность остатков, равенство дисперсий (при нарушении — Краскел–Уоллис). ↔ (; or tab separated). The first line may be a header. Need ≥2 groups, n≥2, SD≥0. Assumptions: independence, normal residuals, equal variances (if violated — Kruskal–Wallis).
ANOVA: ↔ ANOVA:
групп, N = ↔ groups, N =
SS между ↔ SS between
SS внутри ↔ SS within
F = MS между / MS внутри ↔ F = MS between / MS within
SS между = ↔ SS between =
· SS внутри = ↔ · SS within =

название; n; среднее; SD ↔ name; n; mean; SD
независимые группы · по сводным данным ↔ independent groups · from summary data
(с поправкой на связи) ↔ (tie-corrected)
, делённый на 1−Σ(t³−t)/(N³−N) ↔ , divided by 1−Σ(t³−t)/(N³−N)
Вставьте выборки слева — H-критерий появится здесь. ↔ Paste samples on the left — the H-test appears here.
Выборки: одна строка — одна группа ↔ Samples: one line per group
Значимый H — «хотя бы одна группа стохастически отличается». Попарные сравнения — Данн с поправкой Бонферрони/Holm. ↔ A significant H means "at least one group differs stochastically". Pairwise: Dunn test with Bonferroni/Holm adjustment.
Краскел–Уоллис: ↔ Kruskal–Wallis:
Малые выборки: χ²-приближение грубое; рассмотрите точные permutation-тесты. ↔ Small samples: the χ² approximation is rough; consider exact permutation tests.
Сумма рангов ↔ Rank sum
Числа через пробел, запятую или ;. Строки с названиями вида «Группа A: 1 2 3» тоже распознаются. Нужны ≥2 группы. Предпосылки: независимость, одинаковая форма распределений (для интерпретации как сдвига медиан). ↔ Numbers separated by space, comma or ;. Lines like "Group A: 1 2 3" are recognized too. Need ≥2 groups. Assumptions: independence, same distribution shape (to interpret as a median shift).
непараметрический аналог ANOVA ↔ nonparametric ANOVA analogue
Корреляция Пирсона / Спирмена ↔ Pearson / Spearman correlation
Корреляция Пирсона / Спирмена — litagent ↔ Pearson / Spearman correlation — litagent
r² (доля объяснённой дисперсии) ↔ r² (explained variance share)
t = r·√(n−2)/√(1−r²); ДИ: z = atanh(r), SE = 1/√(n−3), границы = tanh(z ± 1.96·SE) ↔ t = r·√(n−2)/√(1−r²); CI: z = atanh(r), SE = 1/√(n−3), bounds = tanh(z ± 1.96·SE)
ρ = Пирсон по рангам (ties — средние ранги); p — t-приближение ↔ ρ = Pearson on ranks (ties averaged); p via t-approximation
Вставьте пары слева. ↔ Enter pairs on the left.
Для Спирмена ДИ Фишера приближённый; при малых n используйте бутстрэп. ↔ For Spearman, Fisher's CI is approximate; for small n use bootstrap.
Корреляция ≠ причинность; выбросы сильно влияют на Пирсона — посмотрите диаграмму. ↔ Correlation ≠ causation; outliers strongly affect Pearson — look at the scatter.
Метод ↔ Method
Нужно минимум 3 пары. ↔ At least 3 pairs are required.
Парные данные: одна строка — одна пара «x; y» ↔ Paired data: one line per pair "x; y"
Пирсон (линейная) ↔ Pearson (linear)
Пирсон r ↔ Pearson r
Разделители: ; или таб или пробел. Первая строка может быть заголовком. Пропуски: строки с нечисловыми значениями отбрасываются. ↔ Separators: ; or tab or space. The first line may be a header. Lines with non-numeric values are dropped.
Спирмен (ранговая) ↔ Spearman (rank)
Спирмен ρ ↔ Spearman ρ
парные данные · r и ДИ Фишера ↔ paired data · r and Fisher CI
y = a + b·x по парным данным ↔ y = a + b·x from paired data
Нулевая дисперсия x. ↔ Zero variance in x.
Предпосылки OLS: линейность, независимость, гомоскедастичность, нормальность остатков. Проверьте остатки перед выводами. ↔ OLS assumptions: linearity, independence, homoscedasticity, normal residuals. Check residuals before concluding.
Прогноз при x = ↔ Prediction at x =
95% ДИ среднего ↔ 95% mean CI
). ДИ индивидуального предсказания шире. ↔ ). The individual prediction interval is wider.
Прогноз: значение x (опционально) ↔ Prediction: x value (optional)
наклон b ( ↔ slope b (
), p = ↔ ), p =
отрезок a ( ↔ intercept a (
R² · остаточная SD = ↔ R² · residual SD =
α Кронбаха (n = ↔ Cronbach's α (n =
, пунктов ↔ , items
α вырастет без пункта ↔ α rises without item
α зависит от числа пунктов и средней корреляции; высокая α не доказывает одномерность. Ориентиры: ≥0.7 приемлемо для исследований, ≥0.8–0.9 для практики. ↔ α depends on item count and mean inter-item correlation; high α does not prove unidimensionality. Benchmarks: ≥0.7 acceptable for research, ≥0.8–0.9 for practice.
Заметки ↔ Notes
Матрица: строка = респондент, столбцы = пункты шкалы ↔ Matrix: rows = respondents, columns = scale items
Нужно ≥2 респондентов и ≥2 пунктов. ↔ Need ≥2 respondents and ≥2 items.
Нулевая дисперсия суммы — α не определена. ↔ Zero variance of the total — α is undefined.
Разделители ; или таб. Все пункты должны измерять одну конструкцию; обратные пункты перекодируйте заранее. Пропуски не поддерживаются — удалите неполные строки. ↔ Separators ; or tab. All items must measure one construct; reverse-code reversed items in advance. Missing values are unsupported — drop incomplete rows.
внутренняя согласованность шкалы ↔ internal consistency of a scale
отличная (возможна избыточность пунктов) ↔ excellent (possible item redundancy)
приемлемая ↔ acceptable
слабая связь ↔ weak relation
сомнительная ↔ doubtful
стандартизованная α (средняя r = ↔ standardized α (mean r =
хорошая ↔ good
низкая ↔ poor
po (наблюдаемое согласие) = ↔ po (observed agreement) =
pe (случайное согласие) = ↔ pe (chance agreement) =
κ (95% ДИ ↔ κ (95% CI
κ Коэна ↔ Cohen's κ
(взвешенная) ↔ (weighted)
категорий, N = ↔ categories, N =
κ корректирует согласие на случайное совпадение маргиналов. При сильно несбалансированных категориях κ может быть низкой даже при высоком po («парадокс каппы») — смотрите po и pe. ↔ κ corrects agreement for chance agreement of marginals. With very unbalanced categories κ can be low even at high po ("kappa paradox") — look at po and pe.
Без весов (номинальные категории) ↔ Unweighted (nominal categories)
Веса ↔ Weights
Вставьте матрицу согласия слева. ↔ Paste the agreement matrix on the left.
Вырожденное согласие (pe=1). ↔ Degenerate agreement (pe=1).
Квадратичные (порядковые категории) ↔ Quadratic (ordinal categories)
Клетка (i,j) — сколько объектов эксперт 1 отнёс к категории i, а эксперт 2 — к j. Категорий может быть больше двух (порядок одинаковый у обоих экспертов). ↔ Cell (i,j) = how many objects rater 1 put in category i and rater 2 in category j. More than two categories are allowed (same order for both raters).
Матрица пуста. ↔ The matrix is empty.
Матрица согласия: строки = эксперт 1, столбцы = эксперт 2 ↔ Agreement matrix: rows = rater 1, columns = rater 2
незначительное (slight) ↔ slight
почти идеальное (almost perfect) ↔ almost perfect
слабое (fair) ↔ fair
согласие двух экспертов · k×k ↔ two-rater agreement · k×k
существенное (substantial) ↔ substantial
хуже случайного ↔ worse than chance
значимая связь ↔ meaningful relation
умеренная связь ↔ moderate relation
сильная связь ↔ strong relation

ICC (объектов ↔ ICC (objects
экспертов) ↔ raters)
ICC(1,1) — один случайный эксперт на объект; ICC(2,1) — те же случайные эксперты, важно абсолютное согласие; ICC(3,1) — фиксированные эксперты, важна консистентность (систематический сдвиг не штрафуется). ↔ ICC(1,1) — one random rater per object; ICC(2,1) — same random raters, absolute agreement matters; ICC(3,1) — fixed raters, consistency matters (systematic offset is not penalized).
Вырожденные данные: ICC не определена. ↔ Degenerate data: ICC is undefined.
Когда использовать ↔ When to use
Матрица: строка = объект, столбцы = эксперты/повторные измерения ↔ Matrix: rows = objects, columns = raters/repeat measurements
Надёжность ↔ Reliability
Нужно ≥2 объектов и ≥2 экспертов. ↔ Need ≥2 objects and ≥2 raters.
Пороги Koo–Li: <0.5 плохая, 0.5–0.75 умеренная, 0.75–0.9 хорошая, >0.9 отличная. Для агрегирования оценок экспертов используйте ICC средней (k измерений) — здесь показаны одиночные. ↔ Koo–Li thresholds: <0.5 poor, 0.5–0.75 moderate, 0.75–0.9 good, >0.9 excellent. To average across raters use ICC of the mean (k measurements) — single measurements are shown here.
надёжность измерений · Shrout–Fleiss ↔ measurement reliability · Shrout–Fleiss
один случайный эксперт на объект ↔ one random rater per object
случайные эксперты, абсолютное согласие ↔ random raters, absolute agreement
фиксированные эксперты, консистентность ↔ fixed raters, consistency
плохая ↔ poor
умеренная ↔ moderate
SD (выборочная) ↔ SD (sample)
SD выборочная ( ↔ Sample SD (
SD описывает разброс данных, SE — точность оценки среднего. Для описания выборки используйте SD, для сравнения средних — SE/ДИ. ↔ SD describes data spread; SE is the precision of the mean estimate. Use SD to describe the sample, SE/CI to compare means.
SE среднего ↔ SE of the mean
Введите данные или сводку. ↔ Enter data or a summary.
ИЛИ сводка (если сырых данных нет): ↔ OR a summary (if no raw data):
Нужно минимум 2 значения. ↔ At least 2 values are required.
Сырые данные (числа через пробел/запятую/перенос) ↔ Raw data (numbers separated by space/comma/newline)
генеральная дисперсия (÷n) = ↔ population variance (÷n) =
ДИ среднего (t, df ↔ Mean CI (t, df
ДИ дисперсии: (n−1)s²/χ² — [ ↔ Variance CI: (n−1)s²/χ² — [
разброс и точность оценки ↔ spread and estimate precision
Выбросов по правилу 1.5·IQR нет (границы: [ ↔ No 1.5·IQR outliers (fences: [
Выбросы (за пределами [Q1 − 1.5·IQR; Q3 + 1.5·IQR] = [ ↔ Outliers (outside [Q1 − 1.5·IQR; Q3 + 1.5·IQR] = [
Q(p): h = (n−1)p, Q = x[⌊h⌋] + (h−⌊h⌋)·(x[⌊h⌋+1] − x[⌊h⌋]) (тип 7) ↔ Q(p): h = (n−1)p, Q = x[⌊h⌋] + (h−⌊h⌋)·(x[⌊h⌋+1] − x[⌊h⌋]) (type 7)
SD (выборочный) ↔ SD (sample)
Асимметрия (adjusted) ↔ Skewness (adjusted)
Асимметрия требует n ≥ 3. ↔ Skewness requires n ≥ 3.
Все значения одинаковы (SD = 0): ДИ, асимметрия и эксцесс не определены. ↔ All values are equal (SD = 0): CI, skewness and kurtosis are undefined.
Вставьте данные слева — описательная статистика появится здесь. ↔ Paste data on the left — descriptive statistics appear here.
Вставьте корректные данные (минимум два числа). ↔ Enter valid data (at least two numbers).
Данные: числа через пробел, запятую или с новой строки ↔ Data: numbers separated by space, comma or newline
Десятичная запятая распознаётся (2,5 = 2.5). Квартили — линейная интерполяция (тип 7, как в R/NumPy по умолчанию). SD и дисперсия — выборочные (n−1). ↔ Decimal comma is recognized (2,5 = 2.5). Quartiles use linear interpolation (type 7, as in R/NumPy defaults). SD and variance are sample (n−1).
Дисперсия (выборочная) ↔ Variance (sample)
Максимум ↔ Maximum
Минимум ↔ Minimum
Ничего не отправляется на сервер. ↔ Nothing is sent to a server.
Нужно минимум два числа. ↔ At least two numbers are required.
Таблица частот ↔ Frequency table
Таблица частот значений ↔ Value frequency table
Частота ↔ Frequency
Эксцесс (избыточный, с поправкой) ↔ Excess kurtosis (corrected)
Эксцесс требует n ≥ 4. ↔ Kurtosis requires n ≥ 4.
медиана ↔ median
сырые данные · квартили · выбросы ↔ raw data · quartiles · outliers
ANOVA с повторными измерениями ↔ Repeated-measures ANOVA
t-тест для двух независимых выборок (Уэлч при неравных дисперсиях) ↔ Two-sample t-test (Welch for unequal variances)
χ² / регрессия Пуассона ↔ χ² / Poisson regression
χ² Пирсона (r×c) ↔ Pearson χ² (r×c)
χ² Пирсона (точный Фишера при малых ожидаемых) ↔ Pearson χ² (Fisher's exact for small expected)
Бинарные (да/нет) ↔ Binary (yes/no)
Бинарный исход и несколько предикторов; отношения шансов. ↔ Binary outcome with predictors; odds ratios.
Биномиальный тест / CI доли ↔ Binomial test / proportion CI
Больше двух ↔ More than two
Время до события ↔ Time-to-event
Время до события с цензурированием; hazard ratios. ↔ Time-to-event with censoring; hazard ratios.
Всегда проверяйте предпосылки: независимость наблюдений, форму распределений, равенство дисперсий, ожидаемые частоты. Рекомендация не заменяет консультацию статистика. ↔ Always check assumptions: independence, distribution shape, equal variances, expected counts. The recommendation does not replace a statistician's advice.
Да (или n большое) ↔ Yes (or large n)
Две ↔ Two
Две независимые группы, нормальность не выполняется. ↔ Two independent groups, normality not met.
Две независимые группы,приблизительная нормальность. ↔ Two independent groups, approximate normality.
Две независимые доли. ↔ Two independent proportions.
Для этого теста отдельного модуля пока нет — используйте статистический пакет (R, Python, JASP). ↔ No dedicated module for this test yet — use a statistical package (R, Python, JASP).
Доли в нескольких независимых группах. ↔ Proportions across several independent groups.
Корреляция Спирмена (или Пирсона после проверки нормальности) ↔ Spearman correlation (or Pearson after checking normality)
Критерий Манна–Уитни (U) ↔ Mann–Whitney U test
Критерий Уилкоксона для парных выборок ↔ Wilcoxon signed-rank test
Критерий Фридмана ↔ Friedman test
Линейная связь двух непрерывных переменных при приблизительной нормальности. ↔ Linear association of two continuous variables under approximate normality.
Логистическая регрессия ↔ Logistic regression
Логистическая регрессия; при сверхрассеянии — отрицательная биномиальная. ↔ Logistic regression; use negative binomial for overdispersion.
Непрерывные (измерения) ↔ Continuous (measurements)
Непрерывный исход и предикторы; проверьте линейность, гомоскедастичность, нормальность остатков. ↔ Continuous outcome with predictors; check linearity, homoscedasticity, normal residuals.
Одна выборка ↔ One sample
Одна доля против ожидаемой (или оценка доли). ↔ One proportion vs expected (or estimating a proportion).
Одна порядковая/ненормальная выборка против гипотетического значения. ↔ One ordinal/non-normal sample vs a hypothesized value.
Одновыборочный t-тест (или Уилкоксона) ↔ One-sample t-test (or Wilcoxon)
Одновыборочный критерий знаков / Уилкоксона ↔ One-sample sign / Wilcoxon test
Отношение шансов и ДИ; точный Фишера при малых частотах. ↔ Odds ratio with CI; Fisher's exact for small counts.
Порядковые (баллы, стадии) ↔ Ordinal (scores, stages)
Порядковый исход, две независимые группы. ↔ Ordinal outcome, two independent groups.
Порядковый исход, несколько групп. ↔ Ordinal outcome, several groups.
Предсказать исход ↔ Predict an outcome
Предсказание непрерывного исхода — линейная регрессия (OLS). ↔ Predicting a continuous outcome — linear regression (OLS).
Проверьте: несколько независимых групп,近似... ↔ (unused)
Связь двух бинарных признаков в таблице сопряжённости. ↔ Association of two binary features in a contingency table.
Связь/корреляция ↔ Association/correlation
Сравнение времени до события между группами с цензурированием. ↔ Comparing time-to-event between groups with censoring.
Сравнить группы ↔ Compare groups
Счётные (число событий) ↔ Count (number of events)
Счётный исход и предикторы; проверьте сверхрассеяние. ↔ Count outcome with predictors; check overdispersion.
Счётные исходы в двух группах. ↔ Count outcomes in two groups.
Тип данных ↔ Data type
Число групп ↔ Number of groups
Парность (те же объекты в разных условиях?) ↔ Pairing (same subjects under different conditions?)
Парные/повторные ↔ Paired/repeated
Независимые ↔ Independent
Нормальность распределения (для непрерывных) ↔ Distribution normality (for continuous)
Неизвестно ↔ Unknown
Нет / сильная асимметрия ↔ No / strong skew
подходящий тест ↔ recommended test
Открыть калькулятор ↔ Open calculator
Вопросы о данных и задаче ↔ Questions about data and task

Несколько независимых групп без нормальности. ↔ Several independent groups without normality.
Несколько независимых групп,приблизительная нормальность и равенство дисперсий. ↔ Several independent groups, approximate normality and equal variances.
Ответьте на вопросы слева. ↔ Answer the questions on the left.
Оценить связь/корреляцию ↔ Assess association/correlation
Однофакторный ANOVA (+ пост-хок Тьюки) ↔ One-way ANOVA (+ Tukey post-hoc)
Парные бинарные исходы: диссонантные пары b и c. ↔ Paired binary outcomes: discordant pairs b and c.
Парные измерения без нормальности разностей. ↔ Paired measurements without normal differences.
Парные порядковые исходы. ↔ Paired ordinal outcomes.
Парный t-тест ↔ Paired t-test
Повторные измерения без нормальности. ↔ Repeated measurements without normality.
Порядковые шкалы — ранговая корреляция. ↔ Ordinal scales — rank correlation.
Регрессия Кокса ↔ Cox regression
Регрессия Пуассона ↔ Poisson regression
Регрессия Пуассона / отрицательная биномиальная ↔ Poisson / negative-binomial regression
Рекомендация — отправная точка: проверьте предпосылки теста на своих данных. ↔ The recommendation is a starting point: check the test assumptions on your data.
Связь двух непрерывных переменных; при ненормальности/выбросах ранговая корреляция надёжнее. ↔ Association of two continuous variables; with non-normality/outliers the rank version is more robust.
Среднее одной выборки против известного значения. ↔ A single-sample mean vs a known value.
Счётные исходы в нескольких группах. ↔ Count outcomes across several groups.
Счётный исход; при сверхрассеянии — отрицательная биномиальная. ↔ Count outcome; negative binomial if overdispersed.
Те же объекты в двух условиях; нормальность разностей. ↔ Same subjects in two conditions; normal differences.
Те же объекты в нескольких условиях; сферичность. ↔ Same subjects in several conditions; sphericity.
Тест Пуассона для двух частот / χ² ↔ Poisson test for two rates / χ²
Тип данных исхода ↔ Outcome data type
Число групп / переменных ↔ Number of groups / variables
визард по типу данных и задаче ↔ wizard over data type and task
(округление вверх) ↔ (rounded up)
(две равные группы). Нормальное приближение; при малых n итеративно уточните по t-распределению. ↔ (two equal groups). Normal approximation; for small n refine iteratively via the t-distribution.
(две равные группы). Формула Флейса без поправки на непрерывность. ↔ (two equal groups). Fleiss formula without continuity correction.
(поправка на конечную популяцию N = ↔ (finite population correction N =
SD (σ) должно быть больше нуля. ↔ SD (σ) must be greater than zero.
SD должно быть больше нуля. ↔ SD must be greater than zero.
n на группу ↔ n per group
n на группу = (z_{α/2}+z_β)²·2σ²/Δ² = ( ↔ n per group = (z_{α/2}+z_β)²·2σ²/Δ² = (
p = 0.5 даёт максимальный (консервативный) размер выборки. ↔ p = 0.5 gives the maximum (conservative) sample size.
Все расчёты локальные, ничего не отправляется на сервер. Результат округляется вверх; для сравнения групп n указывается НА ГРУППУ (равные группы). ↔ All computations are local; nothing is sent to a server. Results round up; for group comparisons n is PER GROUP (equal groups).
Всего участников: ↔ Total participants:
Два средних ↔ Two means
Две доли ↔ Two proportions
Доли p1 и p2 должны лежать строго между 0 и 1. ↔ Proportions p1 and p2 must lie strictly between 0 and 1.
Доли p1 и p2 должны различаться. ↔ Proportions p1 and p2 must differ.
Доля p должна лежать строго между 0 и 1. ↔ Proportion p must lie strictly between 0 and 1.
Доля в группе 1 (p1) ↔ Proportion in group 1 (p1)
Доля в группе 2 (p2) ↔ Proportion in group 2 (p2)
Допустимая ошибка E ↔ Margin of error E
Допустимая ошибка E (полуширина ДИ) ↔ Margin of error E (CI half-width)
Допустимая ошибка E должна быть больше нуля. ↔ Margin of error E must be greater than zero.
Заполните поля слева — необходимый размер выборки появится здесь. ↔ Fill the fields on the left — the required sample size appears here.
Общее SD (σ) ↔ Common SD (σ)
Ожидаемая доля p (0–1) ↔ Expected proportion p (0–1)
При неизвестном p берите 0.5 — максимальный (консервативный) размер выборки. ↔ If p is unknown use 0.5 — the maximum (conservative) sample size.
Применена поправка на конечную популяцию: выборка не может превышать N. ↔ Finite population correction applied: the sample cannot exceed N.
Размер выборки рассчитан для двустороннего критерия. Округление всегда вверх — иначе заявленная точность/мощность не достигается. ↔ The sample size assumes a two-sided test. Always round up — otherwise the stated precision/power is not achieved.
Размер популяции N (необязательно, поправка) ↔ Population size N (optional, correction)
Размер популяции N должен быть ≥ 1. ↔ Population size N must be ≥ 1.
Разница средних Δ ↔ Mean difference Δ
Разница средних Δ не должна быть равна нулю. ↔ Mean difference Δ must not be zero.
Сравнение двух долей ↔ Comparing two proportions
Сравнение двух средних ↔ Comparing two means
Уровень значимости α (двусторонний) ↔ Significance level α (two-sided)
до округления ↔ before rounding
необходимый n ↔ required n
пусто = бесконечная популяция ↔ empty = infinite population
Оценка среднего: n = (z·SD/E)² ↔ Mean estimate: n = (z·SD/E)²
SD σ (общая) ↔ SD σ (common)
n для мощности ≥ ↔ n for power ≥
n пар ↔ n pairs
post-hoc и prospective · нормальное приближение ↔ post-hoc and prospective · normal approximation
α (двусторонний) ↔ α (two-sided)
Двухвыборочный t-тест ↔ Two-sample t-test
Задайте параметры слева. ↔ Set the parameters on the left.
Мощность теста ↔ Power analysis
Мощность теста — litagent ↔ Power analysis — litagent
Нормальное приближение (без нецентрального t): при малых n слегка занижает мощность. Для точных расчётов используйте G*Power / R pwr. ↔ Normal approximation (noncentral t not used): slightly underestimates power for small n. For exact values use G*Power / R pwr.
Нормальное приближение: при n < 30 на группу реальная мощность t-теста чуть ниже (нецентральное t). ↔ Normal approximation: for n < 30 per group the true t-test power is a bit lower (noncentral t).
Ожидаемая r ↔ Expected r
Целевая мощность (для подбора n) ↔ Target power (for solving n)
мощность при n = ↔ power at n =
на группу ↔ per group
пар ↔ pairs
t-тест: Δ, σ, n, α ↔ t-test: Δ, σ, n, α
Корреляция: r, n, α ↔ Correlation: r, n, α
Распределение нормальное? ↔ Is the distribution normal?
Сравнение ↔ Comparison
Связь ↔ Association
Предсказание ↔ Prediction
Непрерывные ↔ Continuous
Бинарные ↔ Binary
Порядковые ↔ Ordinal
Счётные ↔ Count
Выживаемость ↔ Survival

95% ДИ включает 1 — статистически значимой связи экспозиции с исходом на уровне 0.05 нет. ↔ The 95% CI includes 1 — no statistically significant association at the 0.05 level.
95% ДИ не включает 1: экспозиция статистически значимо связана с большими шансами исхода (OR &gt; 1). ↔ The 95% CI excludes 1: the exposure is significantly associated with higher odds of the outcome (OR > 1).
95% ДИ не включает 1: экспозиция статистически значимо связана с меньшими шансами исхода (OR &lt; 1). ↔ The 95% CI excludes 1: the exposure is significantly associated with lower odds of the outcome (OR < 1).
Была нулевая ячейка: ко всем клеткам добавлено 0.5 (поправка Холдейна–Анскомба). Расчёт выполнен по скорректированным значениям ↔ A zero cell was present: 0.5 was added to all cells (Haldane–Anscombe correction). The calculation uses the corrected values
OR < 1 — экспозиция связана с меньшими шансами исхода, OR > 1 — с большими. Если хотя бы одна ячейка нулевая, ко всем клеткам добавляется 0.5 (поправка Холдейна–Анскомба). ↔ OR < 1 means lower odds with the exposure, OR > 1 higher odds. If any cell is zero, 0.5 is added to all cells (Haldane–Anscombe correction).
a — исход при экспозиции; b — без исхода при экспозиции; c — исход без экспозиции; d — без исхода без экспозиции. ↔ a — outcome with exposure; b — no outcome with exposure; c — outcome without exposure; d — no outcome without exposure.
Все клетки таблицы должны быть неотрицательными числами. ↔ All table cells must be non-negative numbers.
Всё считается локально в браузере, ничего не отправляется на сервер. ↔ Everything is computed locally in the browser; nothing is sent to a server.
Для case-control исследований OR — основная мера связи; для когортных и РКИ при частом исходе OR завышает относительный риск. В мета-анализе используйте lnOR и SE. ↔ In case-control studies OR is the primary association measure; in cohort studies and RCTs with a common outcome OR overstates the relative risk. For meta-analysis use lnOR and SE.
Заполните все четыре клетки таблицы (a, b, c, d). ↔ Fill all four cells (a, b, c, d).
Заполните корректную таблицу 2×2. ↔ Fill a valid 2×2 table.
Заполните таблицу слева — OR, 95% ДИ и p появятся здесь. ↔ Fill the table on the left — OR, 95% CI and p appear here.
Исход есть ↔ Outcome present
Исхода нет ↔ Outcome absent
(с поправкой Холдейна) ↔ (Haldane-corrected)
Схема таблицы 2×2 (числа наблюдений): ↔ 2×2 table layout (observed counts):
двустороннее p ↔ two-sided p
таблица 2×2 · SE Woolf · поправка Холдейна ↔ 2×2 table · Woolf SE · Haldane correction
OR = (a·d)/(b·c) и lnOR ↔ OR = (a·d)/(b·c) and lnOR
SE и 95% ДИ на лог-шкале ↔ SE and 95% CI on the log scale
z-статистика и двустороннее p ↔ z-statistic and two-sided p
Поправка Холдейна при нулевых ячейках ↔ Haldane correction for zero cells
RR < 1 — экспозиция снижает риск; RR > 1 — повышает. ДИ, накрывающий 1, означает отсутствие значимого эффекта на уровне 0.05. ↔ RR < 1 means the exposure lowers risk; RR > 1 raises it. A CI covering 1 means no significant effect at 0.05.
a: исход + экспозиция ↔ a: outcome + exposure
b: без исхода + экспозиция ↔ b: no outcome + exposure
c: исход без экспозиции ↔ c: outcome without exposure
d: нет исхода без экспозиции ↔ d: no outcome without exposure
Была нулевая клетка: применена поправка +0.5 ко всем клеткам. ↔ A zero cell was present: +0.5 applied to all cells.
Все клетки должны быть неотрицательными. ↔ All cells must be non-negative.
Заполните таблицу 2×2 слева. ↔ Fill the 2×2 table on the left.
Клетки должны быть целыми числами. ↔ Cells must be integers.
Нулевые маргиналы: риск не определён. ↔ Zero marginals: risk undefined.
Риск в контроле нулевой — RR не определён. ↔ Zero control risk — RR undefined.
Таблица 2×2 (когорты/РКИ): ↔ 2×2 table (cohort/RCT):
Экспозиция = вмешательство/фактор риска. При нулевых клетках применяется поправка +0.5 (будет помечено). ↔ Exposure = intervention/risk factor. Zero cells get a +0.5 correction (flagged).
разность рисков ( ↔ risk difference (
таблица 2×2 · RR и разность рисков ↔ 2×2 table · RR and risk difference
ARR = CER − EER ↔ ARR = CER − EER
CER: риск в контроле (0–1) ↔ CER: control risk (0–1)
EER: риск при вмешательстве (0–1) ↔ EER: risk under intervention (0–1)
NNH (вред) ↔ NNH (harm)
NNT (польза) ↔ NNT (benefit)
NNT округляют ВВЕРХ до целого пациента. NNT зависит от базового риска и длительности наблюдения — сравнивайте только однородные исходы. ↔ NNT is rounded UP to a whole patient. NNT depends on baseline risk and follow-up duration — compare only homogeneous outcomes.
a (исход, вмешательство) ↔ a (outcome, intervention)
b (без исхода, вмеш.) ↔ b (no outcome, interv.)
c (исход, контроль) ↔ c (outcome, control)
d (без исхода, контроль) ↔ d (no outcome, control)
n вмешательства ↔ n intervention
n контроля ↔ n control
Введите риски или таблицу 2×2. ↔ Enter risks or a 2×2 table.
ДИ разности рисков пересекает нуль: эффект незначим, NNT формально «бесконечен» — доверительный интервал NNT разрывный (польза/вред). ↔ The risk-difference CI crosses zero: the effect is not significant, NNT is formally "infinite" — the NNT interval is discontiguous (benefit/harm).
Или заполните таблицу 2×2 — риски и n посчитаются сами: ↔ Or fill the 2×2 table — risks and n are computed:
Размеры групп должны быть ≥ 1. ↔ Group sizes must be ≥ 1.
Риски должны быть в диапазоне 0–1. ↔ Risks must be within 0–1.
не определён ( ↔ undefined (
нет эффекта ↔ no effect
FN: ложноотрицательные ↔ FN: false negatives
FP: ложноположительные ↔ FP: false positives
LR+ > 10 и LR− < 0.1 — сильные аргументы за/против диагноза. PPV/NPV зависят от распространённости болезни; Se/Sp — нет. ↔ LR+ > 10 and LR− < 0.1 are strong evidence for/against the diagnosis. PPV/NPV depend on prevalence; Se/Sp do not.
NPV (прогностичность −) ↔ NPV (post-test negative)
PPV (прогностичность +) ↔ PPV (post-test positive)
TN: истинно отрицательные ↔ TN: true negatives
TP — болезнь есть, тест +; FP — болезни нет, тест +; FN — болезнь есть, тест −; TN — болезни нет, тест −. ↔ TP — disease present, test +; FP — disease absent, test +; FN — disease present, test −; TN — disease absent, test −.
TP: истинно положительные ↔ TP: true positives
Все клетки — неотрицательные целые. ↔ All cells — non-negative integers.
Заполните TP, FP, FN, TN слева. ↔ Fill TP, FP, FN, TN on the left.
Показатель ↔ Metric
Точность теста (N = ↔ Test accuracy (N =
Таблица пуста. ↔ The table is empty.
F1 ↔ F1
Уровень 95% (Вульф/…) ↔ 95% level (Woolf/…)
Accuracy ↔ Accuracy
Превент-тест ↔ Pre-test
Пост-тест ↔ Post-test
предтестовая ↔ pre-test
посттестовая ↔ post-test
После теста ↔ After the test
До теста ↔ Before the test
сдвиг вероятности ↔ probability shift
Линия через три шкалы: предтестовая вероятность — LR — посттестовая. ↔ The line through three scales: pre-test probability — LR — post-test.
Приложите линейку к предтестовой вероятности и LR — линия пересечёт шкалу посттестовой вероятности в той же точке, что и расчёт. ↔ Align a ruler between the pre-test probability and the LR — the line meets the post-test scale at the same point as the calculation.
Предтестовая вероятность (0–1 или %) ↔ Pre-test probability (0–1 or %)
Режим LR ↔ LR mode
Задать LR напрямую ↔ Enter LR directly
Вычислить из Se/Sp ↔ Compute from Se/Sp
Отношение правдоподобия (LR+ или LR−) ↔ Likelihood ratio (LR+ or LR−)
Чувствительность Se (0–1) ↔ Sensitivity Se (0–1)
Специфичность Sp (0–1) ↔ Specificity Sp (0–1)
Какой LR использовать ↔ Which LR to use
LR+ (положительный тест) ↔ LR+ (positive test)
LR− (отрицательный тест) ↔ LR− (negative test)
Распространённость болезни в похожей популяции — хорошая предтестовая вероятность. LR+ = Se/(1−Sp), LR− = (1−Se)/Sp. ↔ The prevalence in a similar population is a good pre-test probability. LR+ = Se/(1−Sp), LR− = (1−Se)/Sp.
Предтестовая вероятность должна быть между 0 и 1 (исключительно). ↔ Pre-test probability must be strictly between 0 and 1.
LR должен быть положительным числом. ↔ LR must be a positive number.
Страты: одна строка — одна таблица 2×2 ↔ Strata: one line per 2×2 table
название; a; b; c; d ↔ name; a; b; c; d
a=исход+экспозиция, b=без исхода+экспозиция, c=исход без экспозиции, d=нет исхода без экспозиции. Стратификация контролирует конфаундинг (например, возраст). ↔ a=outcome+exposure, b=no outcome+exposure, c=outcome without exposure, d=no outcome without exposure. Stratification controls confounding (e.g. age).
OR_MH ↔ OR_MH
страт ↔ strata
Вырожденные страты: OR не определён. ↔ Degenerate strata: OR undefined.
Нет страт. ↔ No strata.
n на группу ( ↔ n per group (
Мета-анализ долей ↔ Meta-analysis of proportions
исследование; x; n ↔ study; x; n
поправка 0.5 при x=0/n ↔ 0.5 correction for x=0/n
Логит-пулинг ↔ Logit pooling
n (всего) ↔ n (total)
успехов x ↔ successes x
Наблюдение (x из n) ↔ Observation (x of n)
Уровень (CI) ↔ Level (CI)
n испытаний ↔ n trials
p успеха (0–1) ↔ p success (0–1)
k успехов ↔ k successes
Для CI наблюдаемой доли заполните n и k (p не нужен): интервал Wilson посчитается по x=k из n. ↔ For the observed proportion's CI fill n and k (p is not needed): Wilson interval from x=k of n.
Среднее и SD вычислены. ↔ Mean and SD computed.
Средние: ↔ Means:
псевдосчёт ↔ pseudocount
Среднее группы 1 (опыт) ↔ Group 1 mean (case)
Среднее группы 2 (контроль) ↔ Group 2 mean (control)
SD группы 1 ↔ SD of group 1
SD группы 2 ↔ SD of group 2
n группы 1 ↔ n of group 1
n группы 2 ↔ n of group 2
Опционально — для ДИ дельта-методом: ↔ Optional — for the delta-method CI:
направление ↔ direction
без изменений ↔ unchanged
up (повышение) ↔ up (increase)
down (понижение) ↔ down (decrease)
После псевдосчёта обе величины должны быть > 0. ↔ After the pseudocount both values must be > 0.
|log2FC| ≥ 1 = изменение в ≥2 раза. Псевдосчёт спасает от деления на нуль, но занижает FC у низкоэкспрессированных генов. ↔ |log2FC| ≥ 1 = at least a 2-fold change. The pseudocount avoids division by zero but shrinks FC for low-expressed genes.
Заполните SD и n обеих групп — появится ДИ дельта-методом. ↔ Fill SD and n for both groups to get a delta-method CI.
Изменение экспрессии ↔ Expression change

Двусторонний / правый / левый хвост ↔ Two-sided / right / left tail
Интерпретация и формула расчёта ↔ Interpretation and formula
Clopper–Pearson (точный) ↔ Clopper–Pearson (exact)
SD (стандартное отклонение) ↔ SD (standard deviation)
SD должен быть больше нуля. ↔ SD must be greater than zero.
SE (стандартная ошибка) ↔ SE (standard error)
SE = SD/√n (или задан напрямую) ↔ SE = SD/√n (or set directly)
CI = mean ± t_crit(df = n−1, α)·SE, α = 1 − уровень ↔ CI = mean ± t_crit(df = n−1, α)·SE, α = 1 − level
SE должен быть больше нуля. ↔ SE must be greater than zero.
Wald-интервал выходит за [0; 1] — границы обрезаны. При малых n или крайних долях используйте Wilson или Clopper–Pearson. ↔ The Wald interval falls outside [0; 1] — bounds clipped. For small n or extreme proportions use Wilson or Clopper–Pearson.
Wilson (рекомендуется) ↔ Wilson (recommended)
n должен быть целым ≥ 1. ↔ n must be an integer ≥ 1.
n должен быть целым ≥ 2. ↔ n must be an integer ≥ 2.
x (успехи) ↔ x (successes)
· уровень ↔ · level
В отчёте указывайте метод построения интервала и уровень доверия. Для долей в медицинских обзорах чаще рекомендуют Wilson или точный Clopper–Pearson. ↔ In reports state the interval method and confidence level. For proportions in medical reviews Wilson or exact Clopper–Pearson are usually recommended.
ДИ доли · x = ↔ Proportion CI · x =
ДИ среднего · n = ↔ Mean CI · n =
Для среднего используется t-распределение с df = n − 1. Для доли показаны три метода; при малых n и крайних долях предпочтителен Clopper–Pearson («точный»). Ничего не отправляется на сервер. ↔ The mean uses the t-distribution with df = n − 1. Three methods are shown for proportions; for small n and extreme proportions prefer Clopper–Pearson ("exact"). Nothing is sent to a server.
Заполните корректные данные для построения интервала. ↔ Enter valid data to build the interval.
Заполните поля слева — доверительный интервал появится здесь. ↔ Fill the fields on the left — the confidence interval appears here.
Значение SD / SE ↔ SD / SE value
Интервал ↔ Interval
Крайняя доля (x = 0 или x = n): Wald-интервал вырожден, рекомендуется Clopper–Pearson. ↔ Extreme proportion (x = 0 or x = n): the Wald interval degenerates; Clopper–Pearson is recommended.
Метод / уровень ↔ Method / level
Укажите выборочное среднее. ↔ Enter the sample mean.
Число успехов x должно быть целым от 0 до n. ↔ Successes x must be an integer from 0 to n.
Что известно о разбросе ↔ What is known about spread
среднее (t) · доля (Wald/Wilson/Clopper–Pearson) ↔ mean (t) · proportion (Wald/Wilson/Clopper–Pearson)
Двусторонний хвост учитывает отклонения в обе стороны; односторонний — только в указанную. ↔ A two-sided tail counts deviations in both directions; one-sided — only in the stated one.
Для χ² и F доступен только правый хвост. ↔ Only the right tail is available for χ² and F.
Для χ² и F используется только правый хвост: большие значения статистики свидетельствуют против нулевой гипотезы. ↔ χ² and F use the right tail only: larger values are evidence against the null hypothesis.
Введите статистику и параметры слева — p-значение появится здесь. ↔ Enter the statistic and parameters on the left — the p-value appears here.
Введите числовое значение статистики. ↔ Enter a numeric statistic value.
Заполните корректные данные для расчёта p-значения. ↔ Enter valid data to compute the p-value.
Значение статистики ↔ Statistic value
Левый ↔ Left
Левый (P(T ≤ t)) ↔ Left (P(T ≤ t))
Неизвестный тип статистики. ↔ Unknown statistic type.
Обе степени свободы df₁ и df₂ должны быть ≥ 1. ↔ Both df₁ and df₂ must be ≥ 1.
Правый ↔ Right
Правый (P(T ≥ t)) ↔ Right (P(T ≥ t))
Статистика F не может быть отрицательной. ↔ The F statistic cannot be negative.
Статистика χ² не может быть отрицательной. ↔ The χ² statistic cannot be negative.
Статистически значимых свидетельств против нулевой гипотезы нет (p ≥ 0.1). ↔ No statistically significant evidence against the null hypothesis (p ≥ 0.1).
Степени свободы df должны быть ≥ 1. ↔ Degrees of freedom must be ≥ 1.
F (Фишер) ↔ F (Fisher)
t (Стьюдент) ↔ t (Student)
z (нормальная) ↔ z (normal)
χ² (хи-квадрат) ↔ χ² (chi-square)
P-значение зависит от объёма выборки: при большом n значимым становится даже крошечный эффект. Сообщайте вместе с p размер эффекта и доверительный интервал. ↔ The p-value depends on sample size: with large n even a tiny effect becomes significant. Report p together with the effect size and CI.
P-значение — вероятность получить такую или более экстремальную статистику при верной нулевой гипотезе. Это не вероятность того, что гипотеза верна. Ничего не отправляется на сервер. ↔ A p-value is the probability of observing this or a more extreme statistic if the null hypothesis is true. It is not the probability that the hypothesis is true. Nothing is sent to a server.
df₁ (числитель) ↔ df₁ (numerator)
df₂ (знаменатель) ↔ df₂ (denominator)
например: 2.236068 ↔ e.g. 2.236068
например: 18 ↔ e.g. 18
p = 0.05 — граничный результат: относитесь к нему осторожно. ↔ p = 0.05 is borderline: interpret with caution.
Сильные свидетельства против H0 (p < 0.001). ↔ Strong evidence against H0 (p < 0.001).
Умеренные свидетельства против H0 (p < 0.01). ↔ Moderate evidence against H0 (p < 0.01).
Статистически значимо (p < 0.05). ↔ Statistically significant (p < 0.05).
p близко к 1: оценка SE неустойчива, результат ненадёжен. ↔ p is close to 1: the SE estimate is unstable, the result unreliable.
p должно соответствовать именно этой оценке (тест против нулевого значения: 0 для разностей, 1 для отношений). Метод приближённый и не применим при p = 0 или p = 1. Ничего не отправляется на сервер. ↔ The p-value must correspond to this exact estimate (test against the null: 0 for differences, 1 for ratios). The method is approximate and invalid for p = 0 or p = 1. Nothing is sent to a server.
p очень мало: метод чувствителен к округлению p в публикации — проверьте точное значение. ↔ p is very small: the method is sensitive to p rounding in the paper — check the exact value.
p слишком близко к 1 — метод неприменим. ↔ p is too close to 1 — the method is not applicable.
SE оценки ↔ SE of the estimate
SE(ln оценки) ↔ SE (ln) of the estimate
Введите оценку эффекта и p-значение слева — доверительный интервал появится здесь. ↔ Enter the effect estimate and p-value on the left — the confidence interval appears here.
Введите числовую оценку эффекта. ↔ Enter a numeric effect estimate.
Восстановленный ДИ ↔ Reconstructed CI
· лог-шкала (отношение) ↔ · log scale (ratio)
Границы интервала не вычислимы (слишком большое значение). ↔ Interval bounds are not computable (value too large).
Двустороннее p должно лежать строго между 0 и 1 (метод не применим при p = 0 или p = 1). ↔ The two-sided p must lie strictly between 0 and 1 (the method fails at p = 0 or p = 1).
Двустороннее p-значение ↔ Two-sided p-value
Для отношений (OR/RR/HR) оценка должна быть больше нуля. ↔ For ratios (OR/RR/HR) the estimate must be greater than zero.
Заполните корректные оценку и p-значение. ↔ Enter valid estimate and p-value.
Источник метода: Altman DG, Bland JM. How to obtain the confidence interval from a P value. BMJ 2011;343:d2090. Если в статье есть исходные данные для прямого расчёта ДИ, предпочтите их. ↔ Method source: Altman DG, Bland JM. How to obtain the confidence interval from a P value. BMJ 2011;343:d2090. If the paper provides raw data for a direct CI, prefer that.
Метод приближённый (Altman & Bland, BMJ 2011): предполагает, что p получен для этой же оценки против нулевого значения, и опирается на нормальное приближение. ↔ The method is approximate (Altman & Bland, BMJ 2011): it assumes p was computed for this very estimate against its null value and relies on a normal approximation.
Отношение (OR / RR / HR) — расчёт на лог-шкале ↔ Ratio (OR / RR / HR) — computed on the log scale
Оценка равна нулю: SE = |оценка|/z_p = 0, метод неприменим. ↔ The estimate is zero: SE = |estimate|/z_p = 0, the method is not applicable.
Оценка эффекта (разность средних, OR, RR, HR, …) ↔ Effect estimate (mean difference, OR, RR, HR, …)
Уровень доверительного интервала ↔ Confidence level
например: 0.03 ↔ e.g. 0.03
например: 0.5 ↔ e.g. 0.5
Заполните корректные n и значение величины. ↔ Enter valid n and a quantity value.
Значение величины должно быть больше нуля. ↔ The quantity value must be greater than zero.
Известная величина ↔ Known quantity
Неизвестная величина. ↔ Unknown quantity.
Полуширина 95% ДИ ↔ 95% CI half-width
Полуширина 95% ДИ среднего (t) ↔ 95% mean CI half-width (t)
Полуширина ДИ — это половина интервала: (верхняя граница − нижняя граница)/2. Для ДИ среднего используется t-критическое с df = n − 1, а не 1.96. ↔ The CI half-width is half of the interval: (upper − lower)/2. For a mean CI use t-critical with df = n − 1, not 1.96.
Размер выборки n должен быть целым ≥ 2. ↔ Sample size n must be an integer ≥ 2.
Частая ошибка в статьях: «± SE» выдают за SD или наоборот. Пересчёт помогает восстановить нужную величину для мета-анализа. Ничего не отправляется на сервер. ↔ A common paper error: "± SE" reported as SD or vice versa. Conversion helps recover the right quantity for meta-analysis. Nothing is sent to a server.
дисперсия ↔ variance
например: 10 ↔ e.g. 10
например: 25 ↔ e.g. 25
пересчёт мер разброса · t-распределение ↔ spread-measure conversion · t-distribution
полуширина 95% ДИ ↔ 95% CI half-width
SE ⟷ SD ⟷ CI ⟷ дисперсия — litagent ⟷ SE ⟷ SD ⟷ CI ↔ variance — litagent
. Пороги условны и зависят от предметной области. ↔ . Thresholds are conventions and depend on the field.
SD обеих групп должны быть больше нуля. ↔ Both group SDs must be greater than zero.
95% ДИ для d ↔ 95% CI for d
Glass's Δ (по SD контрольной группы) ↔ Glass's Δ (control-group SD)
d = (m₁ − m₂)/s_p, s_p = √[((n₁−1)s₁² + (n₂−1)s₂²)/(n₁+n₂−2)] ↔ d = (m₁ − m₂)/s_p, s_p = √[((n₁−1)s₁² + (n₂−1)s₂²)/(n₁+n₂−2)]
d > 0 — среднее группы 1 выше. Интерпретация порогов Cohen: 0.2 малый, 0.5 средний, 0.8 большой эффект. Ничего не отправляется на сервер. ↔ d > 0 means group 1 has the higher mean. Cohen's benchmarks: 0.2 small, 0.5 medium, 0.8 large. Nothing is sent to a server.
n, среднее и выборочный SD (n−1) считаются по данным автоматически. ↔ n, mean and sample SD (n−1) are computed from the data automatically.
В каждой группе нужно минимум два числа. ↔ Each group needs at least two numbers.
Группа 1 (например, вмешательство) ↔ Group 1 (e.g. intervention)
Группа 1: числа через пробел, запятую или с новой строки ↔ Group 1: numbers separated by space, comma or newline
Группа 2 (например, контроль) ↔ Group 2 (e.g. control)
Введите сводные данные (n, среднее, SD) или вставьте сырые выборки — переключите режим. ↔ Enter summary data (n, mean, SD) or paste raw samples — switch the mode.
Сводные данные ↔ Summary data
Сырые выборки ↔ Raw samples
Эффект (d) ↔ Effect (d)
Малая выборка (n < 10 в группе) — d нестабилен, ДИ широкие. ↔ Small sample (n < 10 per group) — d is unstable, CIs are wide.
Конвертер размеров эффекта — litagent ↔ Effect-size converter — litagent
Величина d ↔ Value of d
Из чего переводим ↔ Convert from
Введите положительное число. ↔ Enter a positive number.
Переводы приближённые (предполагают нормальность и равные дисперсии групп). Для мета-анализа выбирайте один размер эффекта и переводите все исследования к нему. ↔ Conversions are approximate (assume normality and equal variances). For meta-analysis pick one effect size and convert all studies to it.
f² потеряла знак (из r²) ↔ f² lost its sign (from r²)
Знак方向 ↔ (unused)
r и d направлены, OR/logOR симметричны вокруг 1/exp(0). ↔ r and d carry direction; OR/logOR are symmetric around 1/exp(0).

(лог-шкала) ↔ (log scale)
(без подгруппы) ↔ (no subgroup)
(подгруппа необязательна). ↔ (subgroup optional).
. Расчёты выполнены инструментом litagent (forest plot). ↔ . Computations done with the litagent forest-plot tool.
; межисследовательская дисперсия τ² оценена ↔ ; between-study variance τ² estimated by
; приведён % предсказательный интервал (t-распределение, df = k−2) ↔ ; prediction interval included (t-distribution, df = k−2)
I² = ↔ I² =
% — гетерогенность существенная. Проверьте различия популяций/доз/дизайна, рассмотрите анализ подгрупп и чувствительность. ↔ % — substantial heterogeneity. Check differences in populations/doses/designs; consider subgroup and sensitivity analyses.
Абзац «Методы» (черновик) ↔ Methods paragraph (draft)
Веса — обратная дисперсия; размер квадрата пропорционален весу. Итог — ромб. Всё считается локально. ↔ Weights are inverse-variance; square size is proportional to weight. The pooled result is a diamond. All computed locally.
Вставьте данные слева — график появится здесь. Строки с некорректными значениями пропускаются. ↔ Paste data on the left — the plot appears here. Lines with invalid values are skipped.
Для отношений (OR, RR, HR, IRR) вводите значения в лог-шкале либо отметьте галочку «вход в исходной шкале». ↔ For ratios (OR, RR, HR, IRR) enter log-scale values or tick "input on the original scale".
Итог (случайная, ↔ Pooled (random,
Итог (фиксированная) ↔ Pooled (fixed)
Итог [ДИ] ↔ Pooled [CI]
Мера эффекта ↔ Effect measure
Объединение эффектов выполнено в рамках ↔ Effect pooling was performed under the
Подгруппа ↔ Subgroup
Подгруппы ↔ Subgroups
Подпись оси ↔ Axis label
Произвольная (MD, SMD, z…) ↔ Custom (MD, SMD, z…)
Случайная (DL) ↔ Random (DL)
Случайная (REML) ↔ Random (REML)
Сначала введите данные. ↔ Enter data first.
Фиксированная (IV) ↔ Fixed (IV)
вход в исходной шкале (log-преобразовать; ДИ тоже) ↔ input on the original scale (log-transform; CIs too)
методом DerSimonian–Laird ↔ DerSimonian–Laird method
модели случайных эффектов ↔ random-effects model
название; эффект; нижняя граница ДИ; верхняя граница ДИ; подгруппа ↔ name; effect; CI lower; CI upper; subgroup
ограниченным максимальным правдоподобием (REML) ↔ restricted maximum likelihood (REML)
предсказательный интервал (случайная модель) ↔ prediction interval (random model)
фиксированная / случайная модель · DL, REML ↔ fixed / random model · DL, REML
фиксированной модели (обратная дисперсия) ↔ fixed-effect model (inverse variance)
чувствительность leave-one-out (таблица ниже) ↔ leave-one-out sensitivity (table below)
Forest plot ↔ Forest plot
Q1 (25-й перцентиль) ↔ Q1 (25th percentile)
Q3 (75-й перцентиль) ↔ Q3 (75th percentile)
S1: медиана + диапазон ↔ S1: median + range
S2: медиана + IQR ↔ S2: median + IQR
S3: медиана + IQR + диапазон ↔ S3: median + IQR + range
SD ≈ √[(a²+2am+2m²+2mb+b²)/8 − (a+2m+b)²/16] (Hozo et al., 2005; при n≤15) ↔ SD ≈ √[(a²+2am+2m²+2mb+b²)/8 − (a+2m+b)²/16] (Hozo et al., 2005; for n≤15)
Вставьте строки слева — таблица оценок появится здесь. ↔ Paste rows on the left — the estimates table appears here.
Данные заметно асимметричны (медиана смещена от середины диапазона на ↔ The data are notably skewed (the median sits
Должно выполняться Q1 ≤ медиана ≤ Q3. ↔ Q1 ≤ median ≤ Q3 is required.
Должно выполняться минимум ≤ медиана ≤ максимум. ↔ min ≤ median ≤ max is required.
Заполните корректные данные для пересчёта. ↔ Enter valid data for the conversion.
Заполните медиану, n и диапазон или квартили. ↔ Fill the median, n and range or quartiles.
Заполните поля слева — оценка среднего и SD появится здесь. ↔ Fill the fields on the left — mean and SD estimates appear here.
Или вставьте, как напечатано в статье ↔ Or paste as printed in the paper
Используйте эти значения в мета-анализе вместе с исходным n = ↔ Use these values in the meta-analysis together with the original n =
В разделе «Методы» укажите метод пересчёта и ссылки: Wan et al., BMC Med Res Methodol 2014;14:135; Luo et al., Stat Methods Med Res 2018;27(6):1830–1842; Hozo et al., 2005. ↔ In the Methods section state the conversion method and references: Wan et al., BMC Med Res Methodol 2014;14:135; Luo et al., Stat Methods Med Res 2018;27(6):1830–1842; Hozo et al., BMC Med Res Methodol 2005;5:13.
Квартили асимметричны относительно медианы — нормальное приближение сомнительно. ↔ Quartiles are asymmetric about the median — the normal approximation is questionable.
Квартили должны лежать внутри диапазона. ↔ Quartiles must lie within the range.
Медиана + диапазон ↔ Median + range
Медиана + IQR ↔ Median + IQR
Оба ↔ Both
Метод выбирается автоматически по доступным данным и n; проверка асимметрии предупреждает, когда нормальное приближение сомнительно. Ничего не отправляется на сервер. ↔ The method is chosen automatically by available data and n; a skewness check warns when the normal approximation is doubtful. Nothing is sent to a server.
Нет групп с корректными данными. ↔ No groups with valid data.
Один пересчёт ↔ Single conversion
Одна строка — одна группа. Формат: ↔ One row per group. Format:
название; n; медиана; min; max; q1; q3 ↔ name; n; median; min; max; q1; q3
пустые ячейки пропускайте (нужен хотя бы диапазон или IQR). Первая строка может быть заголовком. ↔ skip empty cells (a range or IQR is required). The first line may be a header.
Оценки по группам ↔ Estimates by group
Распознаются шаблоны «m (a–b)», «m (q1–q3)», «n = …»; запятая внутри числа — десятичная, если после неё не ровно три цифры. ↔ Patterns "m (a–b)", "m (q1–q3)", "n = …" are recognized; an inner comma is decimal unless followed by exactly three digits.
Сценарий ↔ Scenario
Сценарий 1: в статье есть медиана, минимум, максимум и n. ↔ Scenario 1: the paper reports median, minimum, maximum and n.
Сценарий 2: в статье есть медиана, квартили Q1/Q3 и n. ↔ Scenario 2: the paper reports median, quartiles Q1/Q3 and n.
Сценарий 3: есть и диапазон, и квартили — точность выше. ↔ Scenario 3: both range and quartiles — higher accuracy.
оценка среднего ↔ mean estimate
оценка SD ↔ SD estimate
перцентиль (qnorm) ↔ percentile (qnorm)
предсказательный интервал ↔ prediction interval
Строки: исследование; эффект; lo; hi ↔ Rows: study; effect; lo; hi
Введите исследования слева. ↔ Enter studies on the left.
Суммарный эффект (pooled) ↔ Pooled effect (DL)
Сдвиг pooled ↔ Pooled shift
максимальное влияние ↔ largest shift
без « ↔ without "
» ↔ "
Итоговый эффект устойчив к исключению исследований ↔ The pooled effect is robust to study exclusion
Результат чувствителен к этому исследованию ↔ The result is sensitive to this study
Устойчивость pooled-эффекта ↔ Pooled-effect robustness
Направление: выше/ниже ↔ Direction: above/below
Риск при вмешательстве ↔ Risk (intervention)
Риск в контроле ↔ Risk (control)
Выше диагонали — вмешательство хуже; ниже — лучше (для негативного исхода). ↔ Above the diagonal the intervention is worse; below — better (for a harmful outcome).
Размер точки ∝ вес (1/SE²). ↔ Point size ∝ weight (1/SE²).
Строки: исследование; события_Т; n_Т; события_К; n_К ↔ Rows: study; events_T; n_T; events_C; n_C
Строки: x; y; размер; метка ↔ Rows: x; y; size; label
Размер ↔ Size
Радиус ∝ √размер ↔ Radius ∝ √size
Введите точки слева. ↔ Enter points on the left.
Только A∩B и т.д. ↔ Only intersections
Множества ↔ Sets
Множество A ↔ Set A
Множество B ↔ Set B
Множество C ↔ Set C
Элементы (по строке или через запятую) ↔ Elements (per line or comma-separated)
Области ↔ Regions
Всего уникальных ↔ Total unique
Похожие названия ↔ Similar names
Порог похожести ↔ Similarity threshold
Введите множества слева. ↔ Enter sets on the left.
Таблица областей ↔ Region table
A только ↔ A only
B только ↔ B only
C только ↔ C only
A∩B только ↔ A∩B only
A∩C только ↔ A∩C only
B∩C только ↔ B∩C only
A∩B∩C ↔ A∩B∩C
Матрица значений ↔ Value matrix
Подписи строк (первая колонка) ↔ Row labels (first column)
Подписи столбцов (первая строка) ↔ Column labels (first row)
Показывать значения в ячейках ↔ Show values in cells
Минимум шкалы ↔ Scale minimum
Максимум шкалы ↔ Scale maximum
Цвет: нейтральная ⇄ красная ↔ Color: neutral ⇄ red
Введите матрицу слева. ↔ Enter the matrix on the left.
ячеек ↔ cells
min ↔ min
max ↔ max
Точки ↔ Points
Точек: ↔ Points:
порог |log2FC| ↔ |log2FC| threshold
порог p ↔ p threshold
вверх ↔ up
вниз ↔ down
незначимые ↔ not significant
Введите строки: метка; log2FC; p ↔ Enter rows: label; log2FC; p
Строки: метка; log2FC; p ↔ Rows: label; log2FC; p
p или −log10(p) ↔ p or −log10(p)
Введите данные слева. ↔ Enter data on the left.
значимые ↔ significant
границы: lo; hi ↔ bounds: lo; hi
Строки: исследование; эффект; lo; hi; подпись ↔ Rows: study; effect; lo; hi; label
Точка без усов ↔ Point without whiskers
Ромб: pooled ↔ Diamond: pooled
линия нуля ↔ zero line
линия единицы ↔ unit line
AUC по точкам ↔ AUC by points
Точки исследований ↔ Study points
Se/Sp по строкам TP; FP; FN; TN ↔ Se/Sp from TP; FP; FN; TN rows
SROC ↔ SROC
кривая ↔ curve
Диагностические исследования ↔ Diagnostic studies
время; статус; группа ↔ time; status; group
событие ↔ event
цензор ↔ censored
выживание ↔ survival
не достигнута ↔ not reached
Log-rank ↔ Log-rank
χ² ↔ χ²
p (log-rank) ↔ p (log-rank)
время ↔ time
риск ↔ risk
Строки: время; статус (1=событие, 0=цензор); группа ↔ Rows: time; status (1=event, 0=censored); group
Введите наблюдения слева. ↔ Enter observations on the left.
События ↔ Events
 censoring ↔ цензурирование
границы ↔ bounds
Точки выше/ниже диагонали ↔ Points above/below the diagonal

недостаточно данных ↔ insufficient data
например: 45 (32–58), n = 61 ↔ e.g. 45 (32–58), n = 61
⚠ — есть предупреждение (асимметрия или малая выборка); проверьте группу в одиночном режиме. ↔ ⚠ — has a warning (skew or small sample); check the group in single mode.
Молодые ↔ Younger
Пожилые ↔ Older
Воронкообразный график ↔ Funnel plot
Воронкообразный график — litagent ↔ Funnel plot — litagent
funnel plot + тест Эггера ↔ funnel plot + Egger's test
SE (0 сверху) ↔ SE (0 at top)
эффект (пунктир — объединённая оценка FE) ↔ effect (dashed — pooled FE estimate)
intercept Эггера ↔ Egger intercept
p асимметрии ↔ asymmetry p
Для теста Эггера нужно ≥3 исследований. ↔ Egger's test needs ≥3 studies.
Значимой асимметрии не обнаружено. ↔ No significant asymmetry detected.
Возможна асимметрия воронки (публикационное смещение или иные причины: гетерогенность, качество малых исследований). ↔ Funnel asymmetry possible (publication bias or other causes: heterogeneity, small-study effects).
Меньше 10 исследований: мощность теста Эггера низкая — отсутствие значимости не исключает смещение. ↔ Fewer than 10 studies: Egger's test has low power; non-significance does not rule out bias.
Нулевая вариация точности. ↔ Zero variance of precision.
Эффект: logOR, logRR, d, разность средних — что угодно аддитивное; SE — стандартная ошибка эффекта. ↔ Effect: logOR, logRR, d, mean difference — any additive measure; SE is the standard error of the effect.
название; эффект; SE ↔ name; effect; SE
1 − специфичность ↔ 1 − specificity
AUC (по точкам исследований) ↔ AUC (from study points)
Moses–Littenberg предполагает одинаковую точность во всех исследованиях и игнорирует корреляцию Se/Sp внутри исследования; при гетерогенности порога используйте bivariate/HSROC модели. ↔ Moses–Littenberg assumes equal accuracy across studies and ignores within-study Se/Sp correlation; with threshold heterogeneity use bivariate/HSROC models.
При нулевых клетках — поправка +0.5. Метод Moses–Littenberg (S=logit Se+logit Sp, D=logit Se−logit Sp, регрессия D на S) — классический приближённый; для публикаций используйте bivariate-модель (Rmada/HSROC). ↔ Zero cells get a +0.5 correction. Moses–Littenberg (S=logit Se+logit Sp, D=logit Se−logit Sp, regression of D on S) is a classic approximation; for publications use a bivariate model (Rmada/HSROC).
мета-анализ диагностической точности ↔ meta-analysis of diagnostic accuracy
регрессия D = a + b·S ↔ regression D = a + b·S
чувствительность ↔ sensitivity
Строки: исследование; TP; FP; FN; TN ↔ Rows: study; TP; FP; FN; TN
Не распознано значений: ↔ Values not recognized:
Отброшено p вне (0; 0.05]: ↔ Dropped p outside (0; 0.05]:
P-curve анализирует ТОЛЬКО значимые p. Если кривая смещена к нулю (правый перекос) — в наборе есть истинные эффекты; плоская или левосмещённая — селективная отчётность / p-hacking. ↔ P-curve analyses ONLY significant p-values. A curve skewed toward zero (right skew) indicates true effects; a flat or left-skewed curve suggests selective reporting / p-hacking.
evidential value значимых p-значений ↔ evidential value of significant p-values
(ожидалось ↔ (expected
при отсутствии эффекта) ↔ under no effect)
Вставьте значимые p-значения слева. ↔ Enter significant p-values on the left.
Кривая плоская/левая: свидетельство слабое, возможна селективная отчётность (p-hacking). ↔ Flat/left curve: weak evidence; selective reporting possible (p-hacking).
Нет значимых p-значений. ↔ No significant p-values.
Оговорки: p-curve чувствительна к тому, КАКИЕ p попали в набор (селекция исследователей); гетерогенные тесты и округление p искажают кривую. Это скрининг, не доказательство. ↔ Caveats: p-curve is sensitive to WHICH p-values entered the set (researcher selection); heterogeneous tests and p rounding distort the curve. This is a screen, not proof.
Перекос не доказан: данных мало для вывода об evidential value. ↔ Skew not demonstrated: too little data to conclude on evidential value.
Правый перекос значим: в наборе есть evidential value (истинные эффекты). ↔ Significant right skew: the set has evidential value (true effects).
биномиальное p (правый перекос) ↔ binomial p (right skew)
тестов, α = ↔ tests, α =
BH контролирует ожидаемую долю ложных открытий (FDR) при независимых/положительно зависимых тестах; BY — при произвольной зависимости (консервативнее). ↔ BH controls the expected false discovery rate under independent/positively dependent tests; BY works under arbitrary dependence (more conservative).
P-значения (по строке или через запятую) ↔ P-values (per line or comma-separated)
α (уровень FDR) ↔ α (FDR level)
Вставьте p-значения слева. ↔ Paste p-values on the left.
Пропущено значений: ↔ Skipped values:
(не числа или вне 0–1). ↔ (not numbers or outside 0–1).
значимо ↔ significant
значимых после поправки ↔ significant after correction
незначимых ↔ not significant
поправка на множественные сравнения ↔ multiple-comparison correction
ранг p (по возрастанию) ↔ p rank (ascending)
BF01 (за H0, нижняя граница) ↔ BF01 (for H0, lower bound)
BF01 (нижняя граница) ↔ BF01 (lower bound)
BF10 (за H1, верхняя граница) ↔ BF10 (for H1, upper bound)
P-значение (двустороннее) ↔ P-value (two-sided)
p должно быть в интервале (0, 1). ↔ p must be in the interval (0, 1).
p ≥ 1/e: граница неинформативна (BF01 ≥ 1) — данные не дают свидетельства против H0. ↔ p ≥ 1/e: the bound is uninformative (BF01 ≥ 1) — the data give no evidence against H0.
Граница SBB: BF01 ≥ −e·p·ln(p) при p < 1/e ≈ 0.368. Это МИНИМАЛЬНЫЙ байес-фактор против H0 среди широкого класса априорных распределений. ↔ SBB bound: BF01 ≥ −e·p·ln(p) for p < 1/e ≈ 0.368. This is the MINIMUM Bayes factor against H0 over a broad class of priors.
Это граница: даже «значимое» p=0.05 даёт BF10 ≤ 2.46 — лишь анекдотическое свидетельство против H0. p-значение преувеличивает силу доказательств. ↔ It is a bound: even a "significant" p=0.05 gives BF10 ≤ 2.46 — anecdotal evidence against H0. p-values exaggerate the strength of evidence.
анекдотическое за H0 ↔ anecdotal for H0
анекдотическое за H1 ↔ anecdotal for H1
граница Sellke–Bayarri–Berger ↔ Sellke–Bayarri–Berger bound
нет свидетельства ↔ no evidence
очень сильное за H0 ↔ very strong for H0
очень сильное за H1 ↔ very strong for H1
сильное за H0 ↔ strong for H0
сильное за H1 ↔ strong for H1
умеренное за H0 ↔ moderate for H0
умеренное за H1 ↔ moderate for H1
Исследование; x; n ↔ Study; x; n
Объединённая доля ↔ Pooled proportion
Логит-шкала ↔ Logit scale
При x=0 или x=n +0.5 поправка ↔ +0.5 correction for x=0 or x=n
Доля (p) ↔ Proportion (p)
Объединённая оценка DL ↔ DL pooled estimate
Строки: название; эффект; SE; подгруппа ↔ Rows: name; effect; SE; subgroup
Элемент данных ↔ Data item
Абзац «Методы» ↔ Methods paragraph
Итог: ромб ↔ Pooled: diamond
Подпись оси X ↔ X-axis label
Таблица: x; y; size; label ↔ Table: x; y; size; label
Строки: имя; x; y; размер ↔ Rows: name; x; y; size
Метка точки ↔ Point label
макс размер ↔ max size
макс. радиус ↔ max radius
Радиус ∝ √size, масштаб настраивается ↔ Radius ∝ √size, adjustable scale
Объектов: {} × {} ↔ objects: {} × {}
Экспертов ↔ Raters
Введите matrix слева ↔ Enter the matrix on the left
Матрица наблюдений: строки = наблюдения, столбцы = переменные ↔ Matrix of observations: rows = observations, columns = variables
первая строка — имена переменных (необязательно) ↔ first row = variable names (optional)
Показывать p-значения ↔ Show p-values
Матрица корреляций — litagent ↔ Correlation matrix — litagent
попарные r ↔ pairwise r
Тепловая карта r ↔ r heatmap
значимые p ↔ significant p

. Разделитель — «;» или табуляция. p должно быть в интервале (0, 1]. ↔ Separator — ";" or tab. p must be in (0, 1].
log2FC (логарифм кратности изменения) ↔ log2FC (log fold change)
log2FC против −log10(p) · пороги значимости ↔ log2FC vs −log10(p) · significance thresholds
x = log2FC, y = −log10(p) ↔ x = log2FC, y = −log10(p)
Вверх (up) ↔ Up
Вниз (down) ↔ Down
Вставьте данные слева — график появится здесь. Строки формата «метка; log2FC; p». ↔ Paste data on the left — the plot appears here. Lines as "label; log2FC; p".
График не построен. ↔ The plot could not be rendered.
Некорректные пороги: нужно |log2FC| > 0 и 0 < p < 1. ↔ Invalid thresholds: |log2FC| > 0 and 0 < p < 1 are required.
Одна строка — одна точка (ген, белок, исследование): ↔ One line per point (gene, protein, study):
Подписей топ-точек (по значимости) ↔ Top-point labels (by significance)
Пунктирные линии — пороги. Наведите курсор на точку, чтобы увидеть метку, log2FC и p. Всё считается локально. ↔ Dashed lines are thresholds. Hover a point to see its label, log2FC and p. All computed locally.
метка; log2FC; p ↔ label; log2FC; p
незначимо: ↔ not significant:
точек: ↔ points:
/ нет значения ↔ / no value
max шкалы ↔ scale max
min шкалы ↔ scale min
Вставьте матрицу слева — тепловая карта появится здесь. ↔ Paste the matrix on the left — the heatmap appears here.
Карта не построена. ↔ The map could not be rendered.
Матрица чисел: строки — наблюдения, столбцы — признаки. Разделитель — «;» или табуляция (десятичная точка). Первая строка может содержать названия столбцов, первый столбец — названия строк. ↔ Matrix of numbers: rows are observations, columns are features. Separator ";" or tab (decimal point). The first line may hold column names, the first column row names.
Некорректный диапазон шкалы: нужно min < max. ↔ Invalid scale range: min < max is required.
Нечисловых ячеек: ↔ Non-numeric cells:
— показаны как «—». Проверьте разделители и десятичную точку. ↔ — shown as "—". Check separators and the decimal point.
Шкала: синий (#5b9bd5) → белый → красный (#e25b5b). Для симметричных эффектов удобно ставить min = −max. Всё считается локально. ↔ Scale: blue (#5b9bd5) → white → red (#e25b5b). For symmetric values set min = −max. All local.
матрица значений · дивергентная шкала ↔ value matrix · diverging scale
первая строка — названия столбцов ↔ first row — column names
первый столбец — названия строк ↔ first column — row names
показывать значения в ячейках ↔ show values in cells
столбцов: ↔ columns:
строк: ↔ rows:
шкала min/max автоматически ↔ min/max scale automatically
шкала значений ↔ value scale
Заполните множества слева — диаграмма появится здесь. ↔ Fill the sets on the left — the diagram appears here.
Заполните хотя бы одно множество слева. ↔ Fill at least one set on the left.
Каждое множество — список элементов (по строкам или через запятую). Дубликаты внутри множества убираются. ↔ Each set is a list of elements (per line or comma-separated). Duplicates within a set are removed.
Области пересечения ↔ Intersection regions
Области пересечения появятся здесь. ↔ Intersection regions appear here.
Области: только A/B/C, попарные пересечения и общее ядро. Списки элементов раскрываются под графиком. Всё локально. ↔ Regions: A/B/C only, pairwise intersections and the common core. Element lists expand under the chart. All local.
Элементы ↔ Elements
объединение: ↔ union:
пересечения 2–3 множеств ↔ 2–3 set intersections
только A ↔ A only
только B ↔ B only
только C ↔ C only
третье множество ↔ third set
элементы ↔ elements
(метка необязательна). Размер > 0 — например, объём выборки. Разделитель «;» или табуляция. ↔ (label optional). Size > 0 — e.g. sample volume. Separator ";" or tab.
max размер: ↔ max size:
r = rMax · √(размер / maxРазмер) ↔ r = rMax · √(size / maxSize)
r ∝ √размер ↔ r ∝ √size
Вставьте пузырьки слева — график появится здесь. ↔ Paste bubbles on the left — the chart appears here.
График не построен ↔ Chart not rendered
максимальный размер ↔ maximum size
максимальный радиус ↔ maximum radius
точки ↔ points
Л'Abbé — отношение рисков между группами ↔ L'Abbé — risk between groups
Введите исследования слева — график L'Abbé появится здесь. ↔ Enter studies on the left — the L'Abbé plot appears here.
График не готов. ↔ The plot is not ready.
Риск выше в группе вмешательства ↔ Risk higher under intervention
Риск выше в контроле ↔ Risk higher in control
Разность рисков ↔ Risk difference
Точки выше диагонали ↔ Points above the diagonal
Точки ниже диагонали ↔ Points below the diagonal
Введите исследования слева — точки появятся здесь. ↔ Enter studies on the left — points appear here.
dot plot эффектов ↔ effects dot plot
исследование; эффект; lo; hi ↔ study; effect; lo; hi
Введите эффекты исследований — точки появятся здесь. ↔ Enter study effects — points appear here.
Плоский режим ↔ Flat mode
Вертикальная шкала ↔ Vertical scale
горизонтальные усы ↔ horizontal whiskers
Введите наблюдения слева — кривые появятся здесь. ↔ Enter observations on the left — curves appear here.
Кривые не построены. ↔ The curves could not be rendered.
Группы (A/B): ↔ Groups (A/B):
Время ↔ Time
Наблюдения ↔ Observations
Строка: время; статус (1=событие, 0=цензор); группа (необязательно) ↔ Line: time; status (1=event, 0=censored); group (optional)
риск-таблица ↔ risk table
Кривые выживания ↔ Survival curves
число объектов ↔ number of items
значимость log-rank ↔ log-rank significance
подписи ↔ labels
границы CI ↔ CI bounds
лог-шкала ↔ log scale
линия 0 ↔ zero line
линия 1 ↔ unit line
размер точек ↔ point size
максимум ↔ maximum
p.в. ↔ q.v.
Точки: ↔ Points:
Линии сетки ↔ Grid lines
Оси X/Y ↔ X/Y axes
Событие 1/цензор 0 ↔ event 1/censored 0
Введите группы (A/B), чтобы увидеть log-rank. ↔ Enter groups (A/B) to see the log-rank.
Точки с усами ↔ Points with whiskers
Метки точек ↔ Point labels
Пунктир 0 ↔ Dashed 0
лог-шкала для отношений ↔ log scale for ratios
Точечный график ↔ Dot plot
Графики: … ↔ Charts: …
Точечный график — litagent ↔ Dot plot — litagent
График L'Abbé — litagent ↔ L'Abbé plot — litagent
Л'Abbé ↔ L'Abbé
пузырьковый график ↔ bubble chart
пузырьковый график — litagent ↔ bubble chart — litagent
Вулканный график — litagent ↔ Volcano plot — litagent
Тепловая карта — litagent ↔ Heatmap — litagent
Диаграмма Венна — litagent ↔ Venn diagram — litagent
Кривые Каплана–Майера — litagent ↔ Kaplan–Meier curves — litagent

FASTA-заголовки (строки с «>») отбрасываются; пробелы, переносы и регистр нормализуются. Тип (ДНК/РНК) определяется автоматически по U/T. Поддерживаются IUPAC-коды вырожденности: R,Y,M,K,S,W,B,D,H,V,N. ↔ FASTA headers (lines starting ">") are dropped; spaces, newlines and case are normalized. Type (DNA/RNA) is auto-detected via U/T. IUPAC degeneracy codes R,Y,M,K,S,W,B,D,H,V,N are supported.
IUPAC · авто DNA/RNA · всё локально ↔ IUPAC · auto DNA/RNA · all local
Вставьте последовательность слева — комплемент, реверс и обратный комплемент появятся здесь. ↔ Paste a sequence on the left — complement, reverse and reverse complement appear here.
Исходная последовательность ↔ Original sequence
Комплемент ↔ Complement
Неизвестные символы заменены на N в комплементе: ↔ Unknown symbols replaced with N in the complement:
Обратный комплемент ↔ Reverse complement
Основание ↔ Base
Последовательность (можно FASTA) ↔ Sequence (FASTA allowed)
Реверс ↔ Reverse
Состав оснований ↔ Base composition
тип (авто по U/T) ↔ type (auto via U/T)
Пример: ATGCRYSWKMBDHVN ↔ Example: ATGCRYSWKMBDHVN
GC% = (G + C) / N · 100 ↔ GC% = (G + C) / N · 100
GC% = (G+C)/длина; N и вырожденные коды входят в длину, но не в GC. AT% = (A+T+U)/длина. ↔ GC% = (G+C)/length; N and degenerate codes count in length but not in GC. AT% = (A+T+U)/length.
GC% · скользящее окно · SVG ↔ GC% · sliding window · SVG
GC-состав ↔ GC content
GC-состав — litagent ↔ GC content — litagent
Вставьте последовательность слева — GC-состав, таблица и график появятся здесь. ↔ Paste a sequence on the left — GC%, table and plot appear here.
График для последовательности ↔ Plot for sequence
Нет оконных значений для экспорта. ↔ No window values to export.
Окно ( ↔ Window (
нт) больше длины последовательности « ↔ nt) exceeds the length of sequence "
» — график не построен. ↔ " — the plot was not rendered.
Окно и шаг должны быть целыми ≥ 1. ↔ Window and step must be integers ≥ 1.
Окно, нт ↔ Window, nt
Ось X — стартовая позиция окна (нт), ось Y — GC% в окне. Окон: ↔ X-axis — window start (nt), Y-axis — GC% in window. Windows:
окно ↔ window
шаг ↔ step
нт). ↔ nt).
Последовательность (можно FASTA, несколько записей) ↔ Sequence (FASTA allowed, several records)
Прочие ↔ Other
Сводка по последовательностям ↔ Sequences summary
Скользящее окно GC% ↔ Sliding GC% window
Шаг, нт ↔ Step, nt
CSV окна ↔ Window CSV
+1 · прямая, сдвиг 0 ↔ +1 · forward, offset 0
+2 · прямая, сдвиг 1 ↔ +2 · forward, offset 1
+3 · прямая, сдвиг 2 ↔ +3 · forward, offset 2
6 рамок · стандартный код · всё локально ↔ 6 frames · standard code · all local
FASTA-заголовки отбрасываются, пробелы и переносы убираются, регистр нормализуется; РНК-символ U заменяется на T. Рамки +1/+2/+3 — прямая цепь со сдвигами 0/1/2; −1/−2/−3 — обратный комплемент. Неполный конечный кодон отбрасывается. ↔ FASTA headers dropped, spaces and newlines removed, case normalized; RNA U replaced by T. Frames +1/+2/+3 are forward with offsets 0/1/2; −1/−2/−3 are the reverse complement. A trailing incomplete codon is dropped.
Аминокислот: ↔ Amino acids:
· стоп-кодонов: ↔ · stop codons:
Вставьте последовательность ДНК слева — белки по шести рамкам появятся здесь. ↔ Paste a DNA sequence on the left — proteins for six frames appear here.
Начинать от первого ATG в рамке ↔ Start from the first ATG in frame
Обнаружен U (РНК) — заменён на T для трансляции. ↔ U detected (RNA) — replaced with T for translation.
Последовательность ДНК (можно FASTA) ↔ DNA sequence (FASTA allowed)
Рамка ↔ Frame
Стандартная генетическая таблица: 64 кодона ↔ Standard genetic table: 64 codons
Старт-кодон ATG в этой рамке не найден. ↔ No ATG start codon found in this frame.
полных кодонов в рамке ↔ full codons in frame
−1 · обратный комплемент, сдвиг 0 ↔ −1 · reverse complement, offset 0
−2 · обратный комплемент, сдвиг 1 ↔ −2 · reverse complement, offset 1
−3 · обратный комплемент, сдвиг 2 ↔ −3 · reverse complement, offset 2
Правило Уоллеса ↔ Wallace rule
 nearest-neighbor ↔ nearest-neighbor
 SantaLucia 1998 ↔ SantaLucia 1998
Праймер ↔ Primer
Последовательность праймера ↔ Primer sequence
Концентрация праймера, мкМ ↔ Primer concentration, µM
Концентрация Na+, мМ ↔ Na+ concentration, mM
Концентрация Mg2+, мМ ↔ Mg2+ concentration, mM
Длина (нт) ↔ Length (nt)
GC ↔ GC
Температура отжига ↔ Annealing temperature
Метод Уоллеса (короткие) ↔ Wallace rule (short)
Метод SantaLucia (NN) ↔ SantaLucia (NN) method
Самокомплементарен ↔ Self-complementary
Нейтральная последовательность ↔ Neutral sequence
Пояснение методов ↔ Method explanation
Правило Уоллеса: Tm = 2·(A+T) + 4·(G+C), для ≤13 нт ↔ Wallace rule: Tm = 2·(A+T) + 4·(G+C), for ≤13 nt
SantaLucia 1998: 10 nearest-neighbor параметров ↔ SantaLucia 1998: 10 nearest-neighbor parameters
Инициация по терминальным G·C и A·T ↔ Initiation from terminal G·C and A·T
Солевая поправка: ΔS += 0.368·(N−1)·ln([Na+]) ↔ Salt correction: ΔS += 0.368·(N−1)·ln([Na+])
Учёт концентрации праймера Ct (мкМ) ↔ Primer concentration Ct (µM) accounted
Самокомплементарность: revcomp == seq ↔ Self-complementarity: revcomp == seq
ΔH, ΔS (до/после соли), GC%, длина ↔ ΔH, ΔS (before/after salt), GC%, length
(длина ↔ (length
нуклеотидов) ↔ nucleotides)
NT ↔ NT
Матрица counts ↔ Count matrix
Гены ↔ Genes
Образцы ↔ Samples
Метод нормализации ↔ Normalization method
Колонка длины гена ↔ Gene-length column
Общая длина гена (kb) ↔ Shared gene length (kb)
Размер библиотеки ↔ Library size
Библиотеки ↔ Libraries
Сумма TPM по образцу ↔ TPM sum per sample
Первая колонка — имя гена (необязательно) ↔ First column — gene name (optional)
Длины в kb: 1 = 1000 п.н. ↔ Lengths in kb: 1 = 1000 bp
Формулы ↔ Formulas
Матрица counts: гены × образцы, первая колонка — имя ↔ Count matrix: genes × samples, first column = name
CPM = count/библиотека·1e6 ↔ CPM = count/library·1e6
TPM по rate = count/длина_kb ↔ TPM via rate = count/length_kb
FPKM = count/(библиотека/1e6·длина_kb) ↔ FPKM = count/(library/1e6·length_kb)
Колонка длины гена (kb) или общая длина ↔ Gene-length column (kb) or shared length
Размеры библиотек по образцам ↔ Per-sample library sizes
Переключатель CPM/TPM/FPKM, CSV-экспорт ↔ CPM/TPM/FPKM switch, CSV export

(Йейтс: (|O−E|−0.5)²/E) ↔ (Yates: (|O−E|−0.5)²/E)
(с поправкой на непрерывность) ↔ (with continuity correction)
, |U−μ| уменьшено на 0.5 ↔ , |U−μ| reduced by 0.5
. Разделитель «;» или табуляция. ↔ Separator ";" or tab.
. Т — вмешательство, К — контроль. Разделитель «;» или табуляция. ↔ T — intervention, C — control. Separator ";" or tab.
0 (разности) ↔ 0 (differences)
1 (отношения) ↔ 1 (ratios)
0.3 или 30% ↔ 0.3 or 30%
95% ДИ ↔ 95% CI
95% ДИ (DL) ↔ 95% CI (DL)
95% ДИ (через ARR) ↔ 95% CI (via ARR)
: длина не распознана (« ↔ : length not recognized ("
: нечисловой count « ↔ : non-numeric count "
: нужна длина гена > 0 kb (колонка или общее значение). ↔ gene length > 0 kb required (column or shared value).
: размер библиотеки 0 — CPM принят за 0. ↔ library size 0 — CPM set to 0.
: размер библиотеки 0 — FPKM принят за 0. ↔ library size 0 — FPKM set to 0.
: сумма rate = 0 — TPM принят за 0. ↔ rate sum = 0 — TPM set to 0.
CER/EER или таблица 2×2 ↔ CER/EER or a 2×2 table
CI = оценка ± z_CI·SE, уровни 95/99% ↔ CI = estimate ± z_CI·SE, levels 95/99%
CPM · TPM · FPKM · всё локально ↔ CPM · TPM · FPKM · all local
CSV-экспорт состава оснований ↔ Base-composition CSV export
F: правый хвост, df1/df2 ↔ F: right tail, df1/df2
FASTA-заголовки задают имена записей; пробелы и переносы убираются, регистр нормализуется. GC% = (G+C)/длина·100; окно скользит от начала до конца последовательности. ↔ FASTA headers name the records; spaces and newlines are removed, case normalized. GC% = (G+C)/length·100; the window slides across the sequence.
FASTA-заголовки отбрасываются, пробелы и переносы убираются, регистр нормализуется. Допустимы только A, C, G, T. Уоллес применим к праймерам ≤13 нт; nearest-neighbor — от 2 нт. ↔ FASTA headers dropped, spaces/newlines removed, case normalized. Only A, C, G, T are allowed. Wallace applies to primers ≤13 nt; nearest-neighbor from 2 nt.
gene;length_kb;Контроль;Обработка ↔ gene;length_kb;Control;Treatment
gene;length_kb;Образец1;Образец2 ↔ gene;length_kb;Sample1;Sample2
; Контроль; Лечение ↔ ; Control; Treatment
Ген A ↔ Gene A
Ген B ↔ Gene B
Контроль 1 ↔ Control 1
Контроль 2 ↔ Control 2
Контроль 3 ↔ Control 3
Лечение 1 ↔ Treatment 1
Лечение 2 ↔ Treatment 2
Лечение 3 ↔ Treatment 3
Log-rank тест + кривые Каплана–Майера ↔ Log-rank test + Kaplan–Meier curves
MH-оценка предполагает общий OR по стратам. Сильная гетерогенность OR между стратами — признак взаимодействия: объединять нельзя. ↔ The MH estimate assumes a common OR across strata. Strong OR heterogeneity between strata indicates interaction: do not pool.
NNT и NNH ↔ NNT and NNH
Na+, мМ ↔ Na+, mM
OR_MH и RR_MH ↔ OR_MH and RR_MH
P(таблица) = C(a+b,a)·C(c+d,c)/C(N,a+c) (гипергеометрическое) ↔ P(table) = C(a+b,a)·C(c+d,c)/C(N,a+c) (hypergeometric)
RR и 95% ДИ ↔ RR and 95% CI
SD и SE ↔ SD and SE
SD → SE, дисперсия, полуширина 95% ДИ ↔ SD → SE, variance, 95% CI half-width
SE (стандартная ошибка среднего) ↔ SE (standard error of the mean)
SVG scatter + тренд ↔ SVG scatter + trend
SantaLucia J., PNAS 1998;95:1460–1465. Для длинных праймеров и буферов с Mg²⁺/dNTP точность ограничена: солевая поправка учитывает только Na+. ↔ SantaLucia J., PNAS 1998;95:1460–1465. For long primers and buffers with Mg²⁺/dNTP accuracy is limited: the salt correction accounts for Na+ only.
Tm · Уоллес (только ≤13 нт) ↔ Tm · Wallace (≤13 nt only)
Tm · самокомп. (Ct без /4) ↔ Tm · self-complementary (Ct without /4)
Tm Уоллес: ↔ Tm Wallace:
U1, U2 и U = min ↔ U1, U2 and U = min
U₁ = R₁ − n₁(n₁+1)/2, U₂ = n₁n₂ − U₁ ↔ U₁ = R₁ − n₁(n₁+1)/2, U₂ = n₁n₂ − U₁
dot plot · ДИ · линия нуля ↔ dot plot · CI · zero line
f² Коэна ↔ Cohen's f²
f² Коэна не может быть отрицательным. ↔ Cohen's f² cannot be negative.
f² не хранит знак эффекта: подразумевается положительное направление (d > 0). ↔ f² loses the effect sign: a positive direction (d > 0) is implied.
leave-one-out для мета-анализа ↔ leave-one-out for meta-analysis
logOR (натуральный логарифм OR) ↔ logOR (natural log of the OR)
n₁ (необязательно) ↔ n₁ (optional)
n₁ и n₂ должны быть целыми ≥ 1. ↔ n₁ and n₂ must be integers ≥ 1.
n₂ (необязательно) ↔ n₂ (optional)
p = I_{df/(df+t²)}(df/2, 1/2) — двустороннее p t-распределения ↔ p = I_{df/(df+t²)}(df/2, 1/2) — two-sided t p-value
p = P(F ≥ f) = I_{df₂/(df₂+df₁·f)}(df₂/2, df₁/2) (правый хвост) ↔ p = P(F ≥ f) = I_{df₂/(df₂+df₁·f)}(df₂/2, df₁/2) (right tail)
p = P(χ² ≥ x) = 1 − P(df/2, x/2) (правый хвост) ↔ p = P(χ² ≥ x) = 1 − P(df/2, x/2) (right tail)
r и p-значения ↔ r and p-values
t: распределение Стьюдент, df ↔ t: Student distribution, df
t: распределение Стьюдента, df ↔ t: Student distribution, df
t_crit(df) бисекцией по t-распределению ↔ t_crit(df) by bisection on the t-distribution
z и p-значени ↔ z and p-value
z и p-значение ↔ z and p-value
z: нормальное распределение (Φ) ↔ z: normal distribution (Φ)
z_p = Φ⁻¹(1 − p/2), SE = |оценка|/z_p ↔ z_p = Φ⁻¹(1 − p/2), SE = |estimate|/z_p
» (принят за 0) ↔ " (taken as 0)
Праймер самокомплементарен (обратный комплемент совпадает с последовательностью). Для самокомплементарных Ct не делится на 4: Tm = ↔ The primer is self-complementary (reverse complement equals the sequence). For self-complementary primers Ct is not divided by 4: Tm =
Матрица: строки=наблюдения, столбцы=переменные ↔ Matrix: rows = observations, columns = variables
Введите наблюдения и переменные слева — матрица r появится здесь. ↔ Enter observations and variables on the left — the r matrix appears here.
Попарные корреляции Пирсона ↔ Pairwise Pearson correlations
Порог |log2FC| ↔ |log2FC| threshold
Порог p ↔ p threshold
Строки: x; y; размер ↔ Rows: x; y; size
Легенда: все точки ↔ Legend: all points
Порог значимости FC ↔ FC significance threshold
Порог p-значимости ↔ p significance threshold
Границы |FC| ↔ |FC| bounds
Столбцы: первая — подписи строк ↔ First column: row labels
Значения в ячейках ↔ Values in cells
Мощность (1−β) ↔ Power (1−β)
Разность (Δ) ↔ Difference (Δ)
Двусторонний α ↔ Two-sided α
Размер n ↔ Size n
Решётка ↔ Grid
Разброс ↔ Scatter
Данные не отправляются ↔ No data is sent

IUPAC-коды: R,Y,M,K,S,W,B,D,H,V,N ↔ IUPAC codes: R,Y,M,K,S,W,B,D,H,V,N
x, y и размер пузыря ↔ x, y and bubble size
x; y; размер; метка ↔ x; y; size; label
ΔH, ккал/моль ↔ ΔH, kcal/mol
χ²: правый хвост, df ↔ χ²: right tail, df
Авто-определение ДНК/РНК по U/T ↔ Auto DNA/RNA detection via U/T
Анализ чувствительности ↔ Sensitivity analysis
Анализ чувствительности — litagent ↔ Sensitivity analysis — litagent
Введите n, p и k. ↔ Enter n, p and k.
Введите последовательность праймера. ↔ Enter the primer sequence.
Введите праймер и условия слева — Tm, ΔH и ΔS появятся здесь. ↔ Enter the primer and conditions on the left — Tm, ΔH and ΔS appear here.
Введите предтестовую вероятность и LR. ↔ Enter the pre-test probability and LR.
Введите средние двух групп. ↔ Enter the means of both groups.
Введите числовое значение. ↔ Enter a numeric value.
Все значения одинаковы — тест неприменим. ↔ All values are equal — the test is not applicable.
Вставьте данные слева — график появится здесь. Формат: «исследование; события_Т; n_Т; события_К; n_К». ↔ Paste data on the left — the plot appears here. Format: "study; events_T; n_T; events_C; n_C".
Вставьте данные слева — график появится здесь. Формат: «исследование; эффект; CI_lo; CI_hi». ↔ Paste data on the left — the plot appears here. Format: "study; effect; CI_lo; CI_hi".
Вставьте данные слева — диаграмма появится здесь. ↔ Paste data on the left — the chart appears here.
Вставьте данные слева — диаграмма появится здесь. Формат: «x; y; размер; метка». ↔ Paste data on the left — the chart appears here. Format: "x; y; size; label".
Вставьте данные слева. ↔ Paste data on the left.
Вставьте матрицу counts слева — нормализованные значения появятся здесь. ↔ Paste the counts matrix on the left — normalized values appear here.
Вставьте матрицу наблюдений слева. ↔ Paste the observations matrix on the left.
Вставьте обе выборки слева — результат теста появится здесь. ↔ Paste both samples on the left — the test result appears here.
Вставьте страты слева. ↔ Paste the strata on the left.
Вторая колонка — длина гена, kb ↔ Second column — gene length, kb
Выберите величину и введите значение слева — таблица эквивалентов появится здесь. ↔ Pick a quantity and enter a value on the left — the equivalents table appears here.
Выборка A — числа через пробел, запятую или перенос строки ↔ Sample A — numbers separated by space, comma or newline
Ген ↔ Gene
Данные содержат нечисловые значения. ↔ The data contain non-numeric values.
Дисперсия, SD, SE — litagent ↔ Variance, SD, SE — litagent
Длина ↔ Length
Длина и состав оснований с процентами ↔ Length and base composition with percentages
Для nearest-neighbor нужны минимум 2 нуклеотида. ↔ Nearest-neighbor needs at least 2 nucleotides.
Доза, мг ↔ Dose, mg
Если предсказательный интервал накрывает нуль при значимом pooled — эффект в новом исследовании может отсутствовать: гетерогенность важна для интерпретации. ↔ If the prediction interval covers zero while the pooled effect is significant — a new study may show no effect: heterogeneity matters for interpretation.
Заполните данные двух групп слева — размеры эффекта появятся здесь. ↔ Fill the two-group data on the left — effect sizes appear here.
Заполните корректное значение для конвертации. ↔ Enter a valid value for the conversion.
Заполните корректные данные двух групп. ↔ Enter valid data for both groups.
Заполните обе выборки. ↔ Fill both samples.
Заполните таблицу 2×2. ↔ Fill the 2×2 table.
Засечки — цензорированные наблюдения. Log-rank предполагает пропорциональность рисков; при пересечении кривых используйте другие тесты. ↔ Ticks mark censored observations. Log-rank assumes proportional hazards; with crossing curves use other tests.
Значимых различий между группами не обнаружено. ↔ No significant difference between groups detected.
Из какой величины ↔ From which quantity
Имя ↔ Name
Интерпретация по Cohen: эффект ↔ Cohen interpretation: effect
Каплан–Майер ↔ Kaplan–Meier
Каппа Коэна ↔ Cohen's kappa
Каппа Коэна — litagent ↔ Cohen's kappa — litagent
Комплемент, реверс и обратный комплемент ↔ Complement, reverse and reverse complement
Концентрация праймера должна быть больше 0. ↔ Primer concentration must be greater than 0.
Концентрация праймера, µM ↔ Primer concentration, µM
Копирование каждой последовательности ↔ Copy each sequence
Копировать результат ↔ Copy the result
Корреляция r должна лежать строго между −1 и 1. ↔ Correlation r must lie strictly between −1 and 1.
Корреляция Пирсона ↔ Pearson correlation
Корреляция Спирмена ↔ Spearman correlation
Критерий Манна–Уитни ↔ Mann–Whitney test
Линия отсутствия эффекта ↔ No-effect line
Макс. радиус, px ↔ Max radius, px
Мантеля–Хензеля ↔ Mantel–Haenszel
Мантеля–Хензеля — litagent ↔ Mantel–Haenszel — litagent
Метод переключается слева. CPM не требует длин генов; TPM и FPKM используют длину в kb. ↔ The method is switched on the left. CPM needs no gene lengths; TPM and FPKM use length in kb.
Наблюдения: одна строка — один объект ↔ Observations: one line per object
Наведите курсор на пузырь, чтобы увидеть значения. Всё считается локально. ↔ Hover a bubble to see its values. All computed locally.
Не удалось разобрать динуклеотиды последовательности. ↔ Could not parse the sequence dinucleotides.
Неизвестная исходная величина. ↔ Unknown source quantity.
Неизвестные символы: ↔ Unknown symbols:
Нет корректных данных для экспорта. ↔ No valid data to export.
Нормализация RNA-seq ↔ RNA-seq normalization
Нужно ≥3 наблюдений и ≥2 переменные. ↔ Need ≥3 observations and ≥2 variables.
Обе выборки должны быть непустыми. ↔ Both samples must be non-empty.
Образец ↔ Sample
Одна строка — один пузырь: ↔ One line per bubble:
Округление вверх, показ формул и предупреждений ↔ Ceiling rounding, formulas and warnings shown
Отбрасывание FASTA-заголовков, пробелов и переносов ↔ Strips FASTA headers, spaces and newlines
Отношение шансов OR должно быть больше нуля. ↔ The odds ratio OR must be greater than zero.
Отношения OR/RR/HR: лог-шкала, exp границ ↔ Ratios OR/RR/HR: log scale, exponentiated bounds
Оценка доли с поправкой на конечную популяцию N ↔ Proportion estimate with finite-population correction N
Подбор n под мощность ↔ Solving n for power
Подсказка при малых частотах ↔ Hint for small counts
Показывать ↔ Show
Полуширина ДИ → SD: SD = CI·√n/t_crit ↔ CI half-width → SD: SD = CI·√n/t_crit
Поправка J ↔ Correction J
Поправка при нулях ↔ Correction for zero cells
Последовательность ↔ Sequence
Последовательность должна содержать только A, C, G, T. ↔ The sequence must contain only A, C, G, T.
Посттестовая ↔ Post-test
Праймер длиннее 13 нт — правило Уоллеса не применяется. ↔ The primer is longer than 13 nt — Wallace rule does not apply.
Предтестовая ↔ Pre-test
Предупреждение при n<20 ↔ Warning for n<20
Предупреждения ↔ Warnings
Предупреждения о малых n ↔ Warnings for small n
Предупреждения о приближённости метода ↔ Approximation-method warnings
Проверьте: n≥1 целое, 0≤k≤n целое, 0≤p≤1. ↔ Check: n≥1 integer, 0≤k≤n integer, 0≤p≤1.
Размеры групп n₁ и n₂ должны быть целыми ≥ 2. ↔ Group sizes n₁ and n₂ must be integers ≥ 2.
Размеры эффекта ↔ Effect sizes
Разность рисков и ДИ ↔ Risk difference and CI
Разность средних Δ ↔ Mean difference Δ
Ранги усредняются при связях, σ учитывает поправку на связи. p считается по нормальному приближению; при n<20 в любой группе оно грубое — интерпретируйте осторожно. Ничего не отправляется на сервер. ↔ Ranks are averaged over ties, σ includes the tie correction. p uses the normal approximation; for n<20 in any group it is rough — interpret with care. Nothing is sent to a server.
Распределение эффектов ↔ Distribution of effects
Распределение эффектов — litagent ↔ Distribution of effects — litagent
Расчётная Tm вне типичного диапазона 0–100 °C — проверьте длину праймера и концентрации. ↔ The computed Tm is outside the usual 0–100 °C range — check primer length and concentrations.
Результат устойчив к исключению отдельных исследований. ↔ The result is robust to excluding individual studies.
Результат чувствителен к этому исследованию — проверьте его качество и данные. ↔ The result is sensitive to this study — check its quality and data.
Слишком большое значение: OR выходит за пределы машинного представления. ↔ Value too large: OR exceeds the numeric range.
Случай ДИ, пересекающего 0 ↔ Case of a CI crossing 0
Сначала введите корректные данные праймера. ↔ Enter valid primer data first.
Сначала введите последовательность. ↔ Enter a sequence first.
Страта ↔ Stratum
Страты: название; a; b; c; d ↔ Strata: name; a; b; c; d
Строки: исследование; x; n ↔ Rows: study; x; n
Суммарный эффект ↔ Pooled effect
Сырые данные или сводка ↔ Raw data or summary
Сырые данные любым разделителем ↔ Raw data, any separator
Таблица 2×2 ↔ 2×2 table
Таблица 2×2 с русскими подписями ↔ 2×2 table with labeled cells
Таблица CI для 95% и 99% ↔ CI table for 95% and 99%
Таблица всех величин и формулы ↔ Table of all quantities and formulas
Таблица страт ↔ Strata table
Тест ↔ Test
Только r ↔ Only r
Точечный график эффектов ↔ Dot plot of effects
Точечный график эффектов — litagent ↔ Dot plot of effects — litagent
Точка — оценка эффекта, усы — доверительный интервал. Пунктир — линия отсутствия эффекта. Всё локально. ↔ A point is the effect estimate, whiskers are the CI. The dashed line marks no effect. All local.
Точки ниже диагонали — польза вмешательства, выше — вред. Наведите курсор для деталей. Всё локально. ↔ Points below the diagonal favor the intervention, above — harm. Hover for details. All local.
Укажите оба размера групп n₁ и n₂ или оставьте оба поля пустыми. ↔ Set both group sizes n₁ and n₂, or leave both empty.
Укажите средние обеих групп. ↔ Enter the means of both groups.
Уоллес · SantaLucia 1998 · всё локально ↔ Wallace · SantaLucia 1998 · all local
Цвет ↔ Color
все точки ↔ all points
выживаемость · log-rank ↔ survival · log-rank
выше: ↔ above:
гистограмма · DL · prediction interval ↔ histogram · DL · prediction interval
две группы · pooled SD · 95% ДИ ↔ two groups · pooled SD · 95% CI
две независимые выборки · нормальное приближение ↔ two independent samples · normal approximation
до теста ↔ before the test
единый ↔ uniform
изменение экспрессии между группами ↔ expression change between groups
исследование; события_Т; n_Т; события_К; n_К ↔ study; events_T; n_T; events_C; n_C
исследование; эффект; CI_lo; CI_hi ↔ study; effect; CI_lo; CI_hi
ккал/моль; ΔS: ↔ kcal/mol; ΔS:
корреляция r ↔ correlation r
например 1.5 — для всех генов ↔ e.g. 1.5 — for all genes
ниже диагонали: ↔ below the diagonal:
нт, GC ↔ nt, GC
отличная ↔ excellent
по знаку y ↔ by sign of y
попарные r · тепловая карта ↔ pairwise r · heatmap
предтестовая вероятность × LR → посттестовая ↔ pre-test probability × LR → post-test
пузырей: ↔ bubbles:
пулинг частот · логит-шкала ↔ frequency pooling · logit scale
риск контроль vs вмешательство ↔ risk: control vs intervention
ромб суммарного эффекта ↔ pooled-effect diamond
стратифицированные таблицы 2×2 ↔ stratified 2×2 tables
точные вероятности · n, p, k ↔ exact probabilities · n, p, k
экстремальное за H0 ↔ extreme for H0
экстремальное свидетельство за H1 ↔ extreme evidence for H1
— соответствующие кодоны дают «X». ↔ — the corresponding codons become "X".
Поправка на непрерывность (опция) ↔ Continuity correction (option)
η² и ω² ↔ η² and ω²

Пропущено строк: ↔ Skipped lines:
Контроль; 5; 10; 2 ↔ Control; 5; 10; 2
Лечение A; 5; 12; 2 ↔ Treatment A; 5; 12; 2
Лечение B; 5; 14; 2 ↔ Treatment B; 5; 14; 2
Введите p-значение (0 < p < 1). ↔ Enter a p-value (0 < p < 1).
ДИ ↔ CI
Матрица: строка = наблюдение, столбцы = переменные ↔ Matrix: rows = observations, columns = variables
x = риск в контроле = события_К / n_К ↔ x = control risk = events_C / n_C
события_Т ↔ events_T
события_К ↔ events_C
n_К ↔ n_C
χ² MH и p ↔ χ² MH and p
Значимые p-значения (0–0.05] ↔ Significant p-values (0–0.05]
Отброшено p вне (0; 0.05]: {} — p-curve использует только значимые. ↔ Dropped p outside (0; 0.05]: {} — p-curve uses significant values only.
При x=0 или x=n применяется поправка +0.5. Логит-преобразование стабилизирует дисперсию; объединение на логит-шкале, результат обратно в долю. ↔ For x=0 or x=n a +0.5 correction applies. The logit transform stabilizes variance; pooling runs on the logit scale and the result maps back to a proportion.
Шт. ↔ Count
Уровни доверия 90/95/99%, мощность 80/90% ↔ Confidence levels 90/95/99%, power 80/90%
(без ↔ (no
Только ↔ Only
ANOVA: {} групп, N = {} ↔ ANOVA: {} groups, N = {}
Краскел–Уоллис: {} групп, N = {} ↔ Kruskal–Wallis: {} groups, N = {}
Тест Манна–Уитни · n₁ = {}, n₂ = {} ↔ Mann–Whitney test · n₁ = {}, n₂ = {}
· связей: {} ↔ · ties: {}
P-curve: {} значимых p ↔ P-curve: {} significant p-values
{} тестов, α = {} ↔ {} tests, α = {}
SROC ({} исследований) ↔ SROC ({} studies)
Funnel plot ({} исследований) ↔ Funnel plot ({} studies)
Распределение эффектов ({} исследований) ↔ Distribution of effects ({} studies)
Матрица ({} исследований × {} характеристик) ↔ Matrix ({} studies × {} characteristics)
Матрица корреляций ({} переменных, n = {}) ↔ Correlation matrix ({} variables, n = {})
ICC (объектов {}, экспертов {}) ↔ ICC (objects {}, raters {})
Cohen's d / Hedges' g (n₁ = ↔ Cohen's d / Hedges' g (n₁ =
Корреляция Пирсона / Спирмена (n = ↔ Pearson / Spearman correlation (n =
α Кронбаха (n = {}, пунктов {}) ↔ Cronbach's α (n = {}, items {})
κ Коэна ({} категорий, N = {}) ↔ Cohen's κ ({} categories, N = {})
Таблица наблюдаемых частот ↔ Observed frequency table
Согласие с ожидаемым распределением ↔ Goodness of fit against expected
Таблица ожидаемых частот (в скобках — наблюдаемые) ↔ Expected frequency table (in parentheses — observed)
Введите числа диссонантных пар b и c. ↔ Enter the discordant pair counts b and c.
№,Раздел,Пункт,Обязательный,Выполнен,Раздел/стр.,Заметка ↔ №,Section,Item,Required,Done,Section/page,Note
CPM = count / lib · 1e6 ↔ CPM = count / lib · 1e6
Ген {} ↔ Gene {}
Пример: ↔ Example:
Итог ({} ↔ Pooled ({}
• {} ↔ • {}
Диаграмма не построена. ↔ The chart could not be rendered.
Данные слева ↔ Data on the left
Ген A; -0.2; 1.8 ↔ Gene A; -0.2; 1.8
Ген B; 0.3; -1.5 ↔ Gene B; 0.3; -1.5

μ и σ — параметры распределения (например, IQ: μ = 100, σ = 15). Перцентиль — доля значений ниже x, в процентах. ↔ μ and σ are distribution parameters (e.g. IQ: μ = 100, σ = 15). The percentile is the share of values below x, in percent.
z показывает, на сколько SD значение отклоняется от среднего: |z| ≤ 1 — около 68% значений, |z| ≤ 2 — около 95%, |z| ≤ 3 — около 99.7%. ↔ z shows how many SDs the value deviates from the mean: |z| ≤ 1 ≈ 68% of values, |z| ≤ 2 ≈ 95%, |z| ≤ 3 ≈ 99.7%.
z-оценка ↔ z-score
z-оценки считаются по выборочным среднему и SD (n−1): z_i = (x_i − mean)/SD. Перцентиль — нормальный приближённый. ↔ z-scores use the sample mean and SD (n−1): z_i = (x_i − mean)/SD. The percentile is a normal approximation.
z_i = (x_i − mean)/SD, SD — выборочный (n−1) перцентиль ≈ Φ(z)·100 (нормальное приближение) ↔ z_i = (x_i − mean)/SD, SD is the sample one (n−1); percentile ≈ Φ(z)·100 (normal approximation)
Φ⁻¹ — квантиль стандартного нормального распределения. Например, 95-й перцентиль соответствует z ≈ 1.645. ↔ Φ⁻¹ is the quantile of the standard normal distribution. E.g. the 95th percentile corresponds to z ≈ 1.645.
Заполните поля слева — z-оценка или таблица появятся здесь. ↔ Fill the fields on the left — the z-score or the table appears here.
Z-оценки данных · n = ↔ z-scores of the data · n =
X: перцентиль ↔ X: percentile
X: значение ↔ X: value
μ (среднее) ↔ μ (mean)
σ (SD) ↔ σ (SD)
x → z ↔ x → z
перцентиль → x ↔ percentile → x
сырые данные ↔ raw data
Числа через пробел, запятую или перенос ↔ Numbers separated by space, comma or newline
Заполните значения слева. ↔ Fill the values on the left.
Среднее и SD (по данным) ↔ Mean and SD (from data)
Таблица z-оценок ↔ z-score table
Исходное x ↔ Original x
Перцентиль (%) ↔ Percentile (%)
Выше среднего ↔ Above average
Ниже среднего ↔ Below average
около 68% ↔ about 68%
Уоллес: Tm = 2·(A+T) + 4·(G+C), для ≤13 нт ↔ Wallace: Tm = 2·(A+T) + 4·(G+C), for ≤13 nt
Относительный риск и разность рисков по таблице 2×2: RR с 95% ДИ (лог-метод Вульфа), z и p, разность рисков (ARR/RD) с ДИ, риски в группах. ↔ Relative risk and risk difference from a 2×2 table: RR with 95% CI (Woolf log method), z and p, risk difference (ARR/RD) with CI, group risks.
Выборочные среднее и SD для данных ↔ Sample mean and SD for raw data
Формулы расчёта ↔ Calculation formulas
Матрица counts: имя гена; длина kb (опц.); образцы… ↔ Count matrix: gene name; length kb (opt.); samples…
Нормализация ↔ Normalization
Общая длина гена, kb (если колонки длины нет) ↔ Shared gene length, kb (if no length column)
Разделители: «;», табуляция или запятая. Первая строка может быть заголовком образцов. Для TPM/FPKM нужна длина каждого гена в kb или общее значение. ↔ Separators: ";", tab or comma. The first line may be a sample header. TPM/FPKM need each gene's length in kb or a shared value.
Размеры библиотек (Σ counts) ↔ Library sizes (Σ counts)
· размер библиотеки ↔ · library size
…и ещё ↔ …and {} more
TPM = rate / Σrate_образца · 1e6, rate = count / length_kb ↔ TPM = rate / Σrate_sample · 1e6, rate = count / length_kb
FPKM = count / (lib / 1e6 · length_kb) ↔ FPKM = count / (lib / 1e6 · length_kb)
lib — размер библиотеки ↔ lib — library size
GC% = (G + C) / N · 100 Окно: GC% в каждой позиции i..i+окно−1, шаг сдвига ↔ GC% = (G + C) / N · 100 Window: GC% at each position i..i+window−1, shifted by step
Стандартная генетическая таблица: 64 кодона Стоп-кодоны: TAA, TAG, TGA → «*» Старт: ATG → M ↔ Standard genetic table: 64 codons Stops: TAA, TAG, TGA → "*" Start: ATG → M
ΔH = Σ(динуклеотиды) + инициация по концам ΔS(соль) = ΔS + 0.368·(N−1)·ln(…) ↔ ΔH = Σ(dinucleotides) + end initiation ΔS(salt) = ΔS + 0.368·(N−1)·ln(…)
ΔS до соли, кал/(моль·К) ↔ ΔS before salt, cal/(mol·K)
ΔS после соли, кал/(моль·К) ↔ ΔS after salt, cal/(моль·К)
Последовательность праймера (5′→3′, ДНК) ↔ Primer sequence (5′→3′, DNA)
Уоллес (≤13 нт): Tm = 2·(A+T) + 4·(G+C) SantaLucia 1998: Tm = ΔH·1000 / (ΔS + R·ln(Ct/4)) − 273.15 R = 1.987 кал/(моль·К), Ct — молярная концентрация ↔ Wallace (≤13 nt): Tm = 2·(A+T) + 4·(G+C) SantaLucia 1998: Tm = ΔH·1000 / (ΔS + R·ln(Ct/4)) − 273.15 R = 1.987 cal/(mol·K), Ct is molar concentration
Высокая гетерогенность: объединённая доля может быть малополезной — исследуйте источники различий (подгруппы, мета-регрессия). ↔ High heterogeneity: the pooled proportion may be of limited use — explore sources of differences (subgroups, meta-regression).
Объединённая доля ( ↔ Pooled proportion (
Полный набор ( ↔ Full set (
объединённый эффект (DL); пунктир — полный набор ↔ pooled effect (DL); dashed — full set
вред (выше) ↔ harm (above)
польза (ниже) ↔ benefit (below)
размер пузыря ∝ точности (1/SE²) ↔ bubble size ∝ precision (1/SE²)
x = риск в контроле = события_К / n_К y = риск при вмешательстве = события_Т / n_Т ↔ x = control risk = events_C / n_C; y = intervention risk = events_T / n_T
Оценка (пропорция) ↔ Estimate (proportion)
up: p < порог и log2FC ≥ порог FC down: p < порог и log2FC ≤ −порог FC ↔ up: p < threshold and log2FC ≥ FC threshold; down: p < threshold and log2FC ≤ −FC threshold
Группа опциональна (до двух групп для log-rank). Время — любое положительное число (месяцы, дни). Цензор = событие не наблюдалось к концу наблюдения. ↔ Group is optional (up to two groups for log-rank). Time is any positive number (months, days). Censored = the event was not observed by the end of follow-up.
время; статус (1=событие, 0=цензор); группа ↔ time; status (1=event, 0=censored); group
Тест сравнивает распределения (сдвиг), а не средние. Для отчёта укажите U, z, p и размеры выборок; при связях — что использована поправка на связи. ↔ The test compares distributions (a shift), not means. For reporting give U, z, p and sample sizes; with ties — that a tie correction was used.
с поправкой на непрерывность (−0.5 к |U−μ|) ↔ with continuity correction (−0.5 to |U−μ|)
U₁ = R₁ − n₁(n₁+1)/2, U₂ = n₁n₂ − U₁ σ = √(n₁n₂/12 · ((N+1) − Σ(t³−t)/(N(N−1)))) z = (U − n₁n₂/2)/σ ↔ U₁ = R₁ − n₁(n₁+1)/2, U₂ = n₁n₂ − U₁ σ = √(n₁n₂/12 · ((N+1) − Σ(t³−t)/(N(N−1)))) z = (U − n₁n₂/2)/σ
OR_MH = Σ(aᵢdᵢ/nᵢ) / Σ(bᵢcᵢ/nᵢ) SE(ln OR) по Робинсу–Бреслоу–Гринланд ↔ OR_MH = Σ(aᵢdᵢ/nᵢ) / Σ(bᵢcᵢ/nᵢ); SE(ln OR) per Robins–Breslow–Greenland
a = исход+экспозиция, b = без исхода+экспозиция, c = исход без экспозиции, d = нет исхода без экспозиции. Стратификация контролирует конфаундинг (например, возраст). ↔ a = outcome+exposure, b = no outcome+exposure, c = outcome without exposure, d = no outcome without exposure. Stratification controls confounding (e.g. age).
Мантеля–Хензель: ↔ Mantel–Haenszel:
χ² = (|b−c|−1)²/(b+c) точное p = 2·Σ C(n,k)·0.5ⁿ по k ≤ min(b,c) ↔ χ² = (|b−c|−1)²/(b+c); exact p = 2·Σ C(n,k)·0.5ⁿ over k ≤ min(b,c)
P(таблица) = C(a+b,a)·C(c+d,c)/C(N,a+c) (гипергеометрическое) p дву = Σ P(таблиц) по всем таблицам с P ≤ P наблюдаемой OR = ad/bc ↔ P(table) = C(a+b,a)·C(c+d,c)/C(N,a+c) (hypergeometric); two-sided p = Σ P(tables) over all tables with P ≤ P(observed); OR = ad/bc
R = rMax · √(размер / maxРазмер) площадь пузыря ∝ размеру ↔ r = rMax · √(size / maxSize); bubble area ∝ size
SeSp… ↔ (n/a)
intercept Эггера (SE ↔ Egger intercept (SE
R… ↔ (n/a)
Граница SBB: BF01 ≥ −e·p·ln(p) при p < 1/e ≈ 0.368. Это МИНИМАЛЬНЫЙ байес-фактор против H0 среди широкого класса априорных распределений — реальный BF обычно больше (данные ещё сильнее против H0, чем показывает эта граница... наоборот: граница показывает, насколько МАЛО может быть свидетельство против H0). ↔ SBB bound: BF01 ≥ −e·p·ln(p) for p < 1/e ≈ 0.368. This is the MINIMUM Bayes factor against H0 over a broad class of priors — the bound shows how LITTLE the evidence against H0 can be.
Первая строка — имена переменных (опционально). Минимум 3 наблюдения и 2 переменные. ↔ The first line may hold variable names (optional). Minimum 3 observations and 2 variables.
Синий — отрицательная связь, белый — нулевая, красный — положительная. Корреляция не подразумевает причинность; при множественных сравнениях помните о поправке (см. модуль FDR). ↔ Blue is a negative relation, white none, red positive. Correlation is not causation; with multiple comparisons remember a correction (see the FDR module).
Q(p): h = (n−1)p, Q = x[⌊h⌋] + (h−⌊h⌋)·(x[⌊h⌋+1] − x[⌊h⌋]) (тип 7) SD = √[Σ(x−mean)²/(n−1)], SE = SD/√n, ДИ95 = mean ± t_crit(n−1)·SE ↔ Q(p): h = (n−1)p, Q = x[⌊h⌋] + (h−⌊h⌋)·(x[⌊h⌋+1] − x[⌊h⌋]) (type 7) SD = √[Σ(x−mean)²/(n−1)], SE = SD/√n, CI95 = mean ± t_crit(n−1)·SE
Предсказательный интервал показывает, где ожидается эффект НОВОГО похожего исследования (учитывает гетерогенность τ²) — в отличие от ДИ объединённой оценки. ↔ The prediction interval shows where a NEW similar study's effect is expected (it accounts for heterogeneity τ²) — unlike the CI of the pooled estimate.
эффект (жёлтая линия — DL pooled, зелёная — предсказательный интервал) ↔ effect (yellow line — DL pooled, green — prediction interval)
среднее = ↔ mean =
· медиана = ↔ · median =
· диапазон ↔ · range
Ромб итога не построен: заполните эффект и границы ДИ (hi ≥ lo). ↔ The pooled diamond is not drawn: fill the effect and CI bounds (hi ≥ lo).
Группа 2 (контроль) ↔ Group 2 (control)
Для мета-анализа обычно используют Hedges' g (менее смещён при малых n). В разделе «Методы» укажите формулу SE(d) и источник порогов. ↔ Meta-analyses usually use Hedges' g (less biased for small n). In the Methods section state the SE(d) formula and the threshold source.
d = (m₁ − m₂)/s_p, s_p = √[((n₁−1)s₁² + (n₂−1)s₂²)/(n₁+n₂−2)] g = d·J, J = 1 − 3/(4df − 1), df = n₁+n₂−2 SE_d = √[(n₁+n₂)/(n₁n₂) + d²/(2(n₁+n₂))] ↔ d = (m₁ − m₂)/s_p, s_p = √[((n₁−1)s₁² + (n₂−1)s₂²)/(n₁+n₂−2)] g = d·J, J = 1 − 3/(4df − 1), df = n₁+n₂−2 SE_d = √[(n₁+n₂)/(n₁n₂) + d²/(2(n₁+n₂))]
Если n₁ и n₂ не указаны, группы считаются равными (a = 4). Для неравных групп заполните оба поля: a = (n₁+n₂)²/(n₁·n₂). ↔ If n₁ and n₂ are not given, groups are assumed equal (a = 4). For unequal groups fill both fields: a = (n₁+n₂)²/(n₁·n₂).
Переводы d ⟷ OR ⟷ logOR не зависят от n. Переводы d ⟷ r и f² ⟷ r используют поправку a. Знак эффекта сохраняется, кроме входа f² (f² всегда ≥ 0). ⟷ d ⟷ OR ⟷ logOR conversions do not depend on n. d ⟷ r and f² ↔ r use the correction a. The effect sign is preserved, except f² input (always ≥ 0).
Переводы приближённые (предполагают нормальность и равные дисперсии групп). Для мета-анализа предпочитайте исходную метрику исследования. ↔ Conversions are approximate (assume normality and equal variances). For meta-analysis prefer the study's original metric.
Эквиваленты для ↔ Equivalents for
r = d/√(d² + a), a = (n₁+n₂)²/(n₁·n₂) (равные n: a = 4) d = r·√a/√(1 − r²) (равные n: d = 2r/√(1 − r²)) logOR = d·π/√3 OR = exp(logOR) ↔ r = d/√(d² + a), a = (n₁+n₂)²/(n₁·n₂) (equal n: a = 4) d = r·√a/√(1 − r²) (equal n: d = 2r/√(1 − r²)) logOR = d·π/√3 OR = exp(logOR)
odds = p/(1−p) odds после = odds × LR p после = odds/(1+odds) ↔ odds = p/(1−p); posterior odds = odds × LR; posterior p = odds/(1+odds)
после теста (LR = ↔ after the test (LR =
п.п. ↔ pp
=0?'+':'' ↔ (n/a)
CI95 = (m₁−m₂) ± t_crit·se t_crit = (бисекция по pT2) * одностороннее p — в сторону наблюдаемой разности ↔ CI95 = (m₁−m₂) ± t_crit·se; t_crit by bisection on pT2; * one-sided p in the direction of the observed difference
Wald: p̂ ± z·√(p̂(1−p̂)/n) Wilson: (p̂ + z²/2n ± z·√(p̂(1−p̂)/n + z²/4n²))/(1 + z²/n) Clopper–Pearson: lower = B⁻¹(α/2; x, n−x+1), upper = B⁻¹(1−α/2; x+1, n−x) при x=0 lower=0; при x=n upper=1; z = Φ⁻¹(1−α/2) ↔ Wald: p̂ ± z·√(p̂(1−p̂)/n) Wilson: (p̂ + z²/2n ± z·√(p̂(1−p̂)/n + z²/4n²))/(1 + z²/n) Clopper–Pearson: lower = B⁻¹(α/2; x, n−x+1), upper = B⁻¹(1−α/2; x+1, n−x) for x=0 lower=0; for x=n upper=1; z = Φ⁻¹(1−α/2)
Двустороннее p — в обе стороны ↔ (n/a)
Уоллес ↔ Wallace
Диаграмма не построена ↔ Chart not rendered

+1: RR > 2 или < 0.5 без правдоподобных конфаундеров; +2: RR > 5 или < 0.2. ↔ +1: RR > 2 or < 0.5 without plausible confounders; +2: RR > 5 or < 0.2.
z показывает, на сколько SD значение отклоняется от среднего: |z| ≤ 1 — около 68% значений, |z| ≤ 2 — около 95%, |z| ≤ 3 — около 99.7% (правило трёх сигм). Ничего не отправляется на сервер. ↔ z shows how many SDs a value deviates from the mean: |z| ≤ 1 ≈ 68% of values, |z| ≤ 2 ≈ 95%, |z| ≤ 3 ≈ 99.7% (three-sigma rule). Nothing is sent to a server.
Перцентили по z-оценке предполагают нормальность данных; для скошенных распределений используйте эмпирические перцентили. ↔ Percentiles from z assume normality; for skewed data use empirical percentiles.
Значение по перцентилю ↔ Value from percentile
Перцентиль (0–100) ↔ Percentile (0–100)
Стандартизация x ↔ Standardize x
выборочное среднее ↔ sample mean
выборочный SD (n−1) ↔ sample SD (n−1)
например: 15.87 ↔ e.g. 15.87
например: 85 ↔ e.g. 85
стандартизация · нормальное распределение ↔ standardization · normal distribution
Разделители: «;», табуляция или запятая. Первая строка может быть заголовком образцов. Для TPM/FPKM нужна длина каждого гена в kb (колонка или общее значение). ↔ Separators: ";", tab or comma. The first line may be a sample header. TPM/FPKM need each gene's length in kb (a column or a shared value).
): итог предварительный, по худшему среди оценённых. ↔ ): the overall is preliminary, worst among assessed.
Переводы приближённые (предполагают нормальность и равные дисперсии групп). Для мета-анализа предпочитайте исходную метрику исследования; конвертацию делайте один раз для всего набора. ↔ Conversions are approximate (assume normality and equal variances). For meta-analysis prefer the study's original metric; convert once for the whole set.
r = d/√(d² + a), a = (n₁+n₂)²/(n₁·n₂) (равные n: a = 4) d = r·√a/√(1 − r²) (равные n: d = 2r/√(1 − r²)) logOR = d·π/√3, OR = exp(logOR), f² = d²/4 ↔ r = d/√(d² + a), a = (n₁+n₂)²/(n₁·n₂) (equal n: a = 4) d = r·√a/√(1 − r²) (equal n: d = 2r/√(1 − r²)) logOR = d·π/√3, OR = exp(logOR), f² = d²/4
Для мета-анализа обычно используют Hedges' g (менее смещён при малых n). В разделе «Методы» укажите формулу SE(d) и источник порогов интерпретации. ↔ Meta-analyses usually use Hedges' g (less biased at small n). In Methods state the SE(d) formula and the source of interpretation thresholds.
d = (m₁ − m₂)/s_p, s_p = √[((n₁−1)s₁² + (n₂−1)s₂²)/(n₁+n₂−2)] g = d·J, J = 1 − 3/(4df − 1), df = n₁+n₂−2 SE_d = √[(n₁+n₂)/(n₁n₂) + d²/(2(n₁+n₂))], CI95 = d ± 1.96·SE_d ↔ d = (m₁ − m₂)/s_p, s_p = √[((n₁−1)s₁² + (n₂−1)s₂²)/(n₁+n₂−2)] g = d·J, J = 1 − 3/(4df − 1), df = n₁+n₂−2 SE_d = √[(n₁+n₂)/(n₁n₂) + d²/(2(n₁+n₂))], CI95 = d ± 1.96·SE_d
Q(p): h = (n−1)p, Q = x[⌊h⌋] + (h−⌊h⌋)·(x[⌊h⌋+1] − x[⌊h⌋]) (тип 7) SD = √[Σ(x−mean)²/(n−1)], SE = SD/√n, ДИ95 = mean ± t_crit(n−1)·SE Асимметрия G1 = n/((n−1)(n−2)) · Σ((x−mean)/SD)³ ↔ Q(p): h = (n−1)p, Q = x[⌊h⌋] + (h−⌊h⌋)·(x[⌊h⌋+1] − x[⌊h⌋]) (type 7) SD = √[Σ(x−mean)²/(n−1)], SE = SD/√n, CI95 = mean ± t_crit(n−1)·SE Skewness G1 = n/((n−1)(n−2)) · Σ((x−mean)/SD)³
Используйте эти значения в мета-анализе вместе с исходным n. В разделе «Методы» укажите метод пересчёта и ссылки: Wan et al., BMC Med Res Methodol 2014;14:135; Luo et al., Stat Methods Med Res 2018;27(6):1830–1842; Hozo et al., BMC Med Res Methodol 2005;5:13. ↔ Use these values in the meta-analysis together with the original n. In Methods state the conversion method and references: Wan et al., BMC Med Res Methodol 2014;14:135; Luo et al., Stat Methods Med Res 2018;27(6):1830–1842; Hozo et al., BMC Med Res Methodol 2005;5:13.
odds после = odds × LR ↔ posterior odds = odds × LR
p после = odds/(1+odds) ↔ posterior p = odds/(1+odds)
точное p = 2·Σ C(n,k)·0.5ⁿ по k ≤ min(b,c) ↔ exact p = 2·Σ C(n,k)·0.5ⁿ over k ≤ min(b,c)
SE(ln OR) по Робинсу–Бреслоу–Гринланд ↔ SE(ln OR) per Robins–Breslow–Greenland
σ = √(n₁n₂/12 · ((N+1) − Σ(t³−t)/(N(N−1)))) z = (U − n₁n₂/2)/σ ↔ σ = √(n₁n₂/12 · ((N+1) − Σ(t³−t)/(N(N−1)))) z = (U − n₁n₂/2)/σ
* одностороннее p — в сторону наблюдаемой разности ↔ * one-sided p in the direction of the observed difference
(бисекция по pT2) ↔ (bisection on pT2)
границы = tanh(z ± 1.96·SE) ↔ bounds = tanh(z ± 1.96·SE)
t = r·√(n−2)/√(1−r²); ДИ: z = atanh(r), SE = 1/√(n−3) ↔ t = r·√(n−2)/√(1−r²); CI: z = atanh(r), SE = 1/√(n−3)
площадь пузыря ∝ размеру ↔ bubble area ∝ size
размер = ↔ size =
x = log2FC, y = −log10(p) up: p < порог и log2FC ≥ порог FC down: p < порог и log2FC ≤ −порог FC ↔ x = log2FC, y = −log10(p); up: p < threshold and log2FC ≥ FC threshold; down: p < threshold and log2FC ≤ −FC threshold
y = риск при вмешательстве = события_Т / n_Т ↔ y = intervention risk = events_T / n_T
SE² = pТ(1−pТ)/nТ + pК(1−pК)/nК ↔ SE² = pT(1−pT)/nT + pC(1−pC)/nC
ниже диагонали y=x → вмешательство уменьшает событие ↔ below the diagonal y=x → the intervention reduces the event
выше диагонали → увеличивает ↔ above the diagonal → increases
контроль ↔ control
вмешательство ↔ intervention
SE(log2FC) = √(s₁²/(n₁·m₁²) + s₂²/(n₂·m₂²)) / ln2 ↔ SE(log2FC) = √(s₁²/(n₁·m₁²) + s₂²/(n₂·m₂²)) / ln2
Псевдосчёт (прибавляется к обоим) ↔ Pseudocount (added to both)
ΔH = Σ(динуклеотиды) + инициация по концам ↔ ΔH = Σ(dinucleotides) + end initiation
ΔS(соль) = ΔS + 0.368·(N−1)·ln([Na+]) ↔ ΔS(salt) = ΔS + 0.368·(N−1)·ln([Na+])
Уоллес (≤13 нт): ↔ Wallace (≤13 nt):
R = 1.987 кал/(моль·К), Ct — моль/л ↔ R = 1.987 cal/(mol·K), Ct in mol/l
Солевая поправка ↔ Salt correction
инициация по концам ↔ end initiation
моль/л ↔ mol/l
или просто строки: год; название; DOI ↔ or plain lines: year; title; DOI
записи TY … ER ↔ TY … ER records
ДИ среднего ↔ Mean CI

Укажите n и одну из величин слева — остальные появятся здесь. ↔ Enter n and one quantity on the left — the rest appear here.
Если в статье ДИ построен по z (1.96), а не по t, пересчёт из полуширины ДИ даст слегка заниженный SD при малых n. Уточните метод в тексте статьи. ↔ If the paper built the CI with z (1.96) instead of t, converting from the CI half-width slightly underestimates SD for small n. Check the method in the paper.
оценка среднего/доли · сравнение двух групп ↔ mean/proportion estimation · two-group comparison
Заполнено {} из {} полей ↔ Filled {} of {} fields
Незаполненные поля помечены [НЕ ЗАПОЛНЕНО] — PROSPERO требует большинство из них. ↔ Missing fields are marked [NOT FILLED] — PROSPERO requires most of them.
Исследований из предыдущих версий ↔ Studies from previous versions
При детализации итог считается автоматически из перечисленных источников — такую разбивку просят большинство журналов. ↔ With detailing the total is computed automatically from the listed sources — most journals require this breakdown.
Эти три числа вычисляются из ваших данных: стадии PRISMA 2020 обязаны сходиться. Если число расходится с вашим протоколом — проверьте исходные счётчики. ↔ These three numbers derive from your data: PRISMA 2020 stages must reconcile. If a number differs from your protocol, check the source counts.
Добавьте исследования и по каждому из 6 доменов QUIPS вынесите суждение о риске смещений. Сигнальные вопросы — подсказки (официальные формулировки QUIPS). ↔ Add studies and judge each of the 6 QUIPS domains. Signaling questions are hints (official QUIPS wording).
Добавьте исследования и по каждому из 7 доменов вынесите суждение о риске смещений. Сигнальные вопросы — подсказки (официальные формулировки ROBINS-I / ROBINS-E). ↔ Add studies and judge each of the 7 domains. Signaling questions are hints (official ROBINS wording).
Выберите тип исследования и добавьте работы. По каждому пункту официального чеклиста JBI (русский перевод) выберите ответ: Да / Нет / Неясно / Неприменимо. ↔ Pick the study type and add papers. For each official JBI checklist item choose: Yes / No / Unclear / Not applicable.
Восстанавливает приблизительный ДИ из оценки эффекта и двустороннего p-значения методом Altman–Bland: z_p=Φ⁻¹(1−p/2), SE=|оценка|/z_p, CI=оценка±z_CI·SE. Для отношений (OR/RR/HR) расчёт на лог-шкале с экспоненцированием границ. Уровни 95/99%. Всё считается локально. ↔ Recovers an approximate CI from an estimate and a two-sided p-value via Altman–Bland: z_p=Φ⁻¹(1−p/2), SE=|estimate|/z_p, CI=estimate±z_CI·SE. For ratios (OR/RR/HR) the math runs on the log scale with exponentiated bounds. Levels 95/99%. Computed locally.
z_p из p-значения ↔ z_p from the p-value
восстановление ДИ из оценки и p ↔ recovering the CI from estimate and p
Например: 40 событий из 100 пациентов. Доля p̂ = x/n. ↔ For example: 40 events out of 100 patients. Proportion p̂ = x/n.
P-curve: ↔ P-curve:
значимых p ↔ significant p-values
Файл выгрузки (RIS, PubMed .nbib/MEDLINE, CSV, TSV) ↔ Export file (RIS, PubMed .nbib/MEDLINE, CSV, TSV)
Перцентиль → x ↔ Percentile → x
Пропущено строк: {} (нечисловые или разной длины). ↔ Skipped rows: {} (non-numeric or ragged).
выборка ↔ sample
» без правки кода ↔ " without touching the code
Воронкообразный график ({} ↔ Funnel plot ({}
Полный набор ({} ↔ Full set ({}
Распределение эффектов ({} ↔ Distribution of effects ({}
Объединённая доля ({} ↔ Pooled proportion ({}
Матрица корреляций ({} ↔ Correlation matrix ({}
ICC (объектов {} ↔ ICC (objects {}

PRISMA и отбор исследований ↔ PRISMA & study selection
Поиск и запросы ↔ Search & queries
Качество и риск смещений ↔ Quality & risk of bias
Мета-анализ ↔ Meta-analysis
Статистические тесты ↔ Statistical tests
Эпидемиология и таблицы 2×2 ↔ Epidemiology & 2×2 tables
Корреляции, регрессия, надёжность ↔ Correlation, regression, reliability
Описательная статистика и ДИ ↔ Descriptive stats & confidence intervals
Мощность и размер выборки ↔ Power & sample size
P-значения и множественные сравнения ↔ P-values & multiple testing
Графики и визуализация ↔ Charts & visualization
Протоколы и отчётность ↔ Protocols & reporting
Биоинформатика ↔ Bioinformatics
▲ свернуть ↔ ▲ collapse
▼ ещё ↔ ▼ more
подробнее ↔ details
цель по PDF ↔ PDF goal
Цель по PDF ↔ PDF goal
без PDF / ошибок ↔ no PDF / errors
доп. файлов ( ↔ supp. files (
оценка ↔ score
Цитирований: ↔ Citations:
📎 доп. ↔ 📎 supp.
📎 есть ↔ 📎 present
📎 нет ↔ 📎 none
Доп. материалы скачаны: ↔ Supp. materials downloaded:
+ тег ↔ + tag
готово ↔ done
ошибка (код ↔ error (code
выполняется ↔ in progress
мин ↔ min
{n} мин {n} с ↔ {n} min {n} s
{} зап. · {} ↔ {} rec. · {}
запусков ↔ runs
Найденные записи ↔ Found records
· взято: ↔ · kept:
· ошибок: ↔ · errors:
без скачивания ↔ no download
Отчётов к удалению: {}. Файлы runs/ будут удалены с диска. Статьи и индекс не затрагиваются ↔ Reports to delete: {}. Files in runs/ will be removed from disk. Articles and the index are untouched
Отчётов к удалению: {} ↔ Reports to delete: {}
← ко всем запускам ↔ ← back to all runs
показано {} из {} ↔ showing {} of {}
отмечено: {} ↔ checked: {}
Шаг 3 — выберите статьи для скачивания ↔ Step 3 — choose articles to download
Сайт «{}» сохранён ↔ Site "{}" saved
Сайт «{}» обновлён ↔ Site "{}" updated
Сайт «{}» добавлен ↔ Site "{}" added
Сайт «{}» удалён ↔ Site "{}" deleted
Сайт «{}» будет удалён из custom_sites.json. ↔ Site "{}" will be removed from custom_sites.json.
Как сайт понимает запрос ↔ How the site parses a query
Заголовок для ключа ↔ Heading for the key
кэш ответов источников (.http_cache) — после очистки повторные запросы снова идут в сеть; статьи и запуски не трогаются ↔ source response cache (.http_cache) — after clearing, requests hit the network again; articles and runs are untouched
просто слова ↔ plain words
описание некорректно ↔ invalid description
пауза ↔ delay
перекрывается ↔ overridden by
Таймаут, с ↔ Timeout, s
Потолок лимита при углублении ↔ Per-source limit cap when deepening
LLM построит запрос по цели и заметкам из конфига, при необходимости уточнит план по результатам. ↔ The LLM builds the query from the goal and config notes, refining the plan when needed.
litagent.toml — почта, ключи, LLM, скачивание и веб-интерфейс. ↔ litagent.toml — email, keys, LLM, downloads and the web interface.
Основное ↔ Main
Числа ↔ Numbers
Признак OA ↔ OA flag
Файл своих сайтов ↔ Custom sites file
Веб-интерфейс ↔ Web interface
поиск научных статей ↔ scholarly article search
темы из файла ↔ topics from file
фильтр релевантности LLM ↔ LLM relevance filter
доп. материалы настроены ↔ supp. materials configured
возможен ↔ likely
файл не скачан ↔ file not downloaded
статьи ↔ articles
Авто-теги проставлены статьям: {} ↔ Auto-tags applied to {} articles
Теги по ключевым словам: {} ↔ Keyword tags: {}
Цитирования получены для {} статей (OpenAlex) ↔ Citations fetched for {} articles (OpenAlex)
Добавлен файл: {} ↔ File added: {}
Доп. материалы: добавлено файлов — {} ↔ Supp. materials: files added — {}
Кэш очищен: {} файлов ↔ Cache cleared: {} files
Кэш очищен: {} файлов ( ↔ Cache cleared: {} files (
Удалено: {} записей, {} файлов ↔ Deleted: {} records, {} files
Записей к удалению: {} ↔ Records to delete: {}
Файл: ↔ File:
Пресет «{}» выбран — нажмите «Искать». ↔ Preset "{}" selected — press "Search".
Пресет «{}» будет удалён из файла. ↔ Preset "{}" will be deleted from the file.
Запуск ↔ Run
Модуль ↔ Module
(id, title, description, category, features) и ↔ (id, title, description, category, features) and
Ничего не выбрано — берутся источники из конфига (включённые свои сайты подключаются сами). ↔ Nothing selected — sources come from the config (enabled custom sites join automatically).
Ничего не выбрано — all available from the config; the model chooses. ↔ Nothing selected — all config-available; the model picks.
Ничего не выбрано — все доступные из конфига; модель выберет сама. ↔ Nothing selected — all config-available; the model picks.
Ничего не скачивать сразу: агент покажет список найденных статей, вы отметите нужные галочками и скачаете только их ↔ Don't download anything yet: the agent lists found papers, you tick the needed ones and download only those
Подходят только официальные API, которые отдают JSON по GET. HTML-выдачу агент не разбирает. ↔ Only official APIs returning JSON over GET qualify. The agent never parses HTML.
Пресетов нет. Сохраните запрос из формы поиска (поле «Сохранить как пресет») или из консоли: ↔ No presets. Save a query from the search form (the "Save as preset" field):
Выбрано: ↔ Selected:
Сайт « ↔ Site "
обновлён ↔ updated
добавлен ↔ added
удалён ↔ deleted
автоматически ↔ automatically
руками ↔ manually
Запрос: ↔ Query:
найдено: ↔ found:
взято: ↔ fetched:
верхний уровень ответа ↔ top level of the response
Верхний уровень ответа: ↔ Top level of the response:
Подсказки: ↔ Hints:
Поле: ↔ Field:
значения ↔ values
пример записи ↔ sample record
нет записей ↔ no records
агент ничего не скачал ↔ the agent downloaded nothing
открыть ↔ open
все источники ↔ all sources
записей ↔ records
статей ↔ articles
статей (OpenAlex) ↔ articles (OpenAlex)
записей, ↔ records,
полей ↔ fields

(список) ↔ (list)
Дополнительные материалы ↔ Supplementary materials
Записей к удалению: {}. Файлы PDF/XML удалятся с диска, индекс обновится. Это необратимо. ↔ Records to delete: {}. PDF/XML files will be removed from disk and the index updated. This is irreversible.
Кэш очищен: {} файлов, {} ↔ Cache cleared: {} files, {}
МБ) ↔ MB)
Сайт «{}» сохранён. ↔ Site "{}" saved.
Файлы на диске без записей в индексе — библиотек вернёт их при следующем обновлении (или кнопкой ниже) ↔ Files on disk without index entries — the library returns them on the next refresh (or via the button below)
Проставить скачанным статьям теги по их ключевым словам ↔ Tag downloaded articles by their keywords
Снять выделение ↔ Clear selection
Список пуст. ↔ The list is empty.
Фильтр по наличию дополнительных материалов ↔ Filter by presence of supp. materials
Подходят только официальные API, которые отдают JSON по GET. HTML-выдачу агент не разбирает. Консольный опросник тоже на месте: ↔ Only official APIs that return JSON over GET qualify. The agent never parses HTML.
Раунд {} · ↔ Round {} ·
файлов ↔ files
файлов ( ↔ files (

Кэш очищен: {} файлов ({} ↔ Cache cleared: {} files ({}
Раунд {} · {} · {} ↔ Round {} · {} · {}
Раунд {} · {} ↔ Round {} · {}
эвристика ↔ heuristic
план подтверждён ↔ plan confirmed
уточнён ↔ refined
Сайт «{}» сохранён (обновлён). ↔ Site "{}" saved (updated).
авто-теги ↔ auto tags
скачать всё (без лимита) ↔ download all (no limit)
только с PDF ↔ PDFs only
удалить статью ↔ delete article
по нему карточка статьи покажет кнопку «докачать» ↔ the article card will then show a "download" button
например title:({query}) ↔ e.g. title:({query})
{n} с ↔ {n} s

Заметки для модели: {} (меняются в конфиге) ↔ Notes for the model: {} (edited in Config)
Официального API нет; автоматические запросы запрещены условиями, результат — CAPTCHA и бан IP. ↔ No official API; automated queries violate the terms — expect CAPTCHA and IP bans.
Открытого поискового API не найдено; автоматизация HTML не реализуется. ↔ No open search API found; HTML scraping is not viable.
Документированного API нет; автоматизация HTML не реализуется. ↔ No documented API; HTML scraping is not viable.
API только для зарегистрированных заранее IP/User-Agent. ↔ API is limited to pre-registered IPs/User-Agents.
Нужны подписка и ключ Elsevier; в этот инструмент не входит. ↔ Requires an Elsevier subscription and key; not part of this tool.
Нужна платная лицензия; в этот инструмент не входит. ↔ Requires a paid license; not part of this tool.
Платный/ограниченный доступ; в этот инструмент не входит. ↔ Paid/limited access; not part of this tool.
Сайт PMC (pmc.ncbi.nlm.nih.gov, ncbi.nlm.nih.gov/pmc/articles) для программ закрыт: массовая загрузка запрещена, нужны официальные каналы — E-utilities (поиск, db=pmc), OA Web Service и FTP по https (PDF/пакеты Open Access Subset), Europe PMC REST. ↔ The PMC website blocks programmatic bulk downloads. Use the official channels instead: E-utilities (search, db=pmc), the OA Web Service and FTP over https (PDF/packages of the Open Access Subset), and Europe PMC REST.
доп. ↔ supp.
HTTP-запросы ↔ HTTP requests
Повторы ↔ Retries
записи ↔ records
файлы ↔ files
запись ↔ record
файл ↔ file
МБ ↔ MB
Автоматизация HTML ↔ HTML scraping
не реализуется ↔ is not viable
не найдено ↔ not found
автоматические запросы запрещены условиями ↔ automated queries violate the terms
бан IP ↔ IP ban
результат — ↔ result:
будут удалены с диска ↔ will be removed from disk
Статьи и индекс не затрагиваются ↔ Articles and the index are untouched
Это необратимо ↔ This is irreversible
уточнён план ↔ plan refined
план уточнён ↔ plan refined
Файлы ↔ Files
без описания ↔ no description
будет удалён ↔ will be deleted
из файла ↔ from the file
Пресетов нет ↔ No presets
Сохраните запрос из формы поиска ↔ Save a query from the search form
поле «Сохранить как пресет» ↔ the "Save as preset" field
значение ↔ value
через ↔ separated by
запятую ↔ commas

P-значение из статистики — litagent ↔ P-value from a statistic — litagent
Байес-фактор из p-значения — litagent ↔ Bayes factor from a p-value — litagent
Введите p-значение ↔ Enter a p-value
Значимые p-значения ↔ Significant p-values
Всё считается локально. ↔ Everything is computed locally.
Всё считается локально в браузере. ↔ Everything is computed locally in the browser.
Аналог Rayyan — всё локально в браузере. ↔ A Rayyan analog — all local in the browser.
или ↔ or
эффект ↔ effect
Контроль ↔ Control
Лечение ↔ Treatment
статус ↔ status
группа ↔ group
успехов ↔ successes
нт ↔ nt
umеренное ↔ moderate
длина ↔ length
образца ↔ sample
размер библиотеки ↔ library size
по основаниям ↔ per base
для одной или нескольких последовательностей ↔ for one or more sequences
критерий включения ↔ inclusion criterion
критерий исключения ↔ exclusion criterion
пунктов ↔ items
доменов ↔ domains
экземпляр ↔ instance
получен ↔ obtained
или задан напрямую ↔ or given directly
уровень ↔ level
обратный пересчёт ↔ back-conversion
Ввод сводных данных (n, среднее, SD) или сырых значений. ↔ Summary input (n, mean, SD) or raw values.
Ввод сводных данных (n/среднее/SD) или сырых данных. ↔ Summary input (n/mean/SD) or raw data.
GC% и AT%, длина и counts по основаниям для одной или нескольких последовательностей (FASTA). ↔ GC% and AT%, length and per-base counts for one or more sequences (FASTA).
SE=SD/√n, var=SD², полуширина ДИ = t_crit(n−1)·SE; обратный пересчёт из ДИ. ↔ SE=SD/√n, var=SD², CI half-width = t_crit(n−1)·SE; inverse conversion from a CI.
U1, U2, U, z с поправкой на связи, двустороннее и одностороннее p нормального приближения, опциональная поправка на непрерывность. ↔ U1, U2, U, z with tie correction, two-sided and one-sided normal-approximation p, optional continuity correction.
z показывает, на сколько SD значение отклоняется от среднего: |z| ≤ 1 — около 68% значений, |z| ≤ 2 — около 95%, |z| ≤ 3 — около 99.7% (правило трёх сигм). ↔ z shows how many SD a value lies from the mean: |z| ≤ 1 — about 68% of values, |z| ≤ 2 — about 95%, |z| ≤ 3 — about 99.7% (three-sigma rule).
Авто-определение типа по U/T, очистка FASTA-заголовков и пробелов, поддержка IUPAC-кодов вырожденности, состав оснований, копирование результатов. ↔ Auto type detection by U/T, FASTA-header and whitespace cleanup, IUPAC degeneracy codes, base composition, copy results.
Восстанавливает приблизительный доверительный интервал из оценки эффекта и двустороннего p-значения методом Altman–Bland: z_p=Φ⁻¹(1−p/2), SE=|оценка|/z_p, CI=оценка±z_CI·SE. ↔ Recovers an approximate confidence interval from an effect estimate and a two-sided p-value by the Altman–Bland method: z_p=Φ⁻¹(1−p/2), SE=|estimate|/z_p, CI=estimate±z_CI·SE.
Выберите тип исследования и добавьте работы. По каждому пункту официального чеклиста JBI (русский перевод) выберите ответ: Да / Нет / Неясно / Неприменимо. Доля «Да» считается только среди применимых пунктов («Неприменимо» исключается из знаменателя). ↔ Pick the study type and add papers. For each official JBI checklist item (Russian translation) choose: Yes / No / Unclear / Not applicable. The "Yes" share counts applicable items only ("Not applicable" is excluded from the denominator).
Выдаёт ΔH, ΔS, GC%, длину; определяет самокомплементарность. ↔ Outputs ΔH, ΔS, GC%, length; detects self-complementarity.
Вычисляет p-значение по статистике z, t, χ² или F с заданными степенями свободы и хвостом (двусторонний/правый/левый). ↔ Computes a p-value from a z, t, χ² or F statistic with given degrees of freedom and tail (two-sided/right/left).
Готовые строки для PubMed (с тегами полей и MeSH), Scopus, Web of Science, Cochrane и мини-языка litagent — с копированием в один клик. ↔ Ready-made query strings for PubMed (field tags and MeSH), Scopus, Web of Science, Cochrane and the litagent mini-language — one-click copy.
Двустороннее и одностороннее p, разность средних с CI95, Cohen's d. ↔ Two-sided and one-sided p, mean difference with CI95, Cohen's d.
Для χ² и F всегда правый хвост. ↔ For χ² and F the right tail is always used.
Для каждой строки — критерий включения, критерий исключения и обоснование. ↔ For each row — an inclusion criterion, an exclusion criterion and a rationale.
Для отношений (OR/RR/HR) расчёт на лог-шкале с экспоненцированием границ. ↔ For ratios (OR/RR/HR) the math runs on the log scale with exponentiated bounds.
Добавьте исследования и по каждому из 6 доменов QUIPS вынесите суждение о риске смещений. Сигнальные вопросы — подсказки (официальные формулировки QUIPS в переводе): они направляют рассуждение, но суждение по домену ставит человек. Общий итог вычисляется автоматически как худший домен. ↔ Add studies and judge each of the 6 QUIPS domains for risk of bias. Signaling questions are hints (official QUIPS wording, translated): they guide reasoning, but the domain judgment is made by the reviewer. The overall rating is computed automatically as the worst domain.
Добавьте исследования и по каждому из 7 доменов вынесите суждение о риске смещений. Сигнальные вопросы — подсказки (официальные формулировки ROBINS-E в переводе): они направляют рассуждение, но итоговое суждение по домену ставит человек. Общий итог вычисляется автоматически как худший домен. ↔ Add studies and judge each of the 7 domains for risk of bias. Signaling questions are hints (official ROBINS-E wording, translated): they guide reasoning, but the final domain judgment is made by the reviewer. The overall rating is computed automatically as the worst domain.
Добавьте исследования и по каждому из 7 доменов вынесите суждение о риске смещений. Сигнальные вопросы — подсказки (официальные формулировки ROBINS-I в переводе): они направляют рассуждение, но итоговое суждение по домену ставит человек. Общий итог вычисляется автоматически как худший домен. ↔ Add studies and judge each of the 7 domains for risk of bias. Signaling questions are hints (official ROBINS-I wording, translated): they guide reasoning, but the final domain judgment is made by the reviewer. The overall rating is computed automatically as the worst domain.
Доверительные интервалы для среднего (n, среднее, SD или SE; t-распределение) и для доли (x успехов из n): Wald, Wilson и точный Clopper–Pearson через обратную неполную бета-функцию. ↔ Confidence intervals for a mean (n, mean, SD or SE; t-distribution) and a proportion (x successes of n): Wald, Wilson and exact Clopper–Pearson via the inverse incomplete beta function.
Интерактивный чеклист PRISMA-ScR для обзорных (scoping) обзоров: 20 обязательных пунктов и 2 дополнительных. ↔ Interactive PRISMA-ScR checklist for scoping reviews: 20 required and 2 optional items.
Интерпретация величины эффекта (0.2/0.5/0.8). ↔ Effect-size interpretation (0.2/0.5/0.8).
Колонка длины гена в kb (или общая длина), размеры библиотек, переключатель метода, таблица результатов и CSV-экспорт. ↔ Gene-length column in kb (or a common length), library sizes, method switch, results table and CSV export.
Комплемент, реверс и обратный комплемент последовательности ДНК/РНК. ↔ Complement, reverse and reverse complement of a DNA/RNA sequence.
Конструктор таблицы критериев отбора исследований по PICOS+: популяция, вмешательство, компаратор, исходы, дизайн и свои строки. ↔ PICOS+ eligibility table builder: population, intervention, comparator, outcomes, design and custom rows.
Критерий χ² Пирсона для таблицы сопряжённости r×c и для согласия с ожидаемым распределением. ↔ Pearson's χ² test for r×c contingency tables and goodness-of-fit to an expected distribution.
Критическая оценка исследований по чеклистам JBI: РКИ (13 пунктов), когортные и случай-контроль (11), поперечные (8), серии случаев (10), качественные (10). ↔ Critical appraisal of studies with JBI checklists: RCTs (13 items), cohort and case-control (11), cross-sectional (8), case series (10), qualitative (10).
Найдите и удалите дубликаты в списке литературы: вставьте CSV, RIS, BibTeX или строки «год; название; DOI». ↔ Find and remove duplicates in a reference list: paste CSV, RIS, BibTeX or lines of "year; name; DOI".
Непараметрическое сравнение двух независимых выборок по сырым данным. ↔ Nonparametric comparison of two independent samples from raw data.
Нормализация матрицы counts RNA-seq (строки — гены, столбцы — образцы) методами CPM, TPM и FPKM. ↔ Normalization of an RNA-seq count matrix (rows — genes, columns — samples) by CPM, TPM and FPKM.
Округление вверх, формулы и предупреждения. ↔ Rounded up, with formulas and warnings.
Отбор исследований для систематического обзора: импорт RIS, PubMed .nbib/MEDLINE, CSV/TSV с автодедупликацией, критерии включения и сигналы исключения, ранжирование по релевантности, подсветка терминов, скрининг с клавиатуры (i/m/e), причины исключения, счётчики PRISMA 2020 и экспорт решений. ↔ Study selection for a systematic review: RIS, PubMed .nbib/MEDLINE and CSV/TSV import with auto-dedup, inclusion criteria and exclusion signals, relevance ranking, term highlighting, keyboard screening (i/m/e), exclusion reasons, PRISMA 2020 counters and decision export.
Ответы Да/Нет/Неясно/Неприменимо, доля «Да» среди применимых, условная рекомендация (включить/обсудить/исключить), сводная таблица и CSV. ↔ Yes/No/Unclear/Not applicable answers, "Yes" share among applicable items, conditional recommendation (include/discuss/exclude), summary table and CSV.
Отмечайте выполнение, добавляйте заметки и номер раздела — прогресс считается сам, итог выгружается в CSV для приложения к рукописи. ↔ Tick completion, add notes and a section number — progress is computed automatically and the result exports to CSV as a manuscript appendix.
Отношение шансов и CI95 по Вульффу; при нулях — поправка +0.5 с пометкой. ↔ Odds ratio and CI95 by the Woolf method; zero cells get a +0.5 correction, flagged.
Оценка среднего и стандартного отклонения из медианы, межквартильного размаха и/или диапазона по методам Wan et al. ↔ Mean and standard-deviation estimates from the median, IQR and/or range by the Wan et al. methods.
Пакетный режим для нескольких групп, экспорт CSV. ↔ Batch mode for several groups, CSV export.
Перевод между Cohen's d, корреляцией r, отношением шансов OR, logOR и f² Коэна. ↔ Conversion between Cohen's d, correlation r, odds ratio OR, logOR and Cohen's f².
Переводы приближённые (предполагают нормальность и равные дисперсии групп). Для мета-анализа предпочитайте исходную метрику исследования; конвертацию указывайте в «Методах». ↔ Conversions are approximate (assume normality and equal group variances). For meta-analysis prefer the study's original metric; report the conversion in Methods.
Пересчёт мер разброса по n и одной известной величине: SD, SE, дисперсия или полуширина 95% ДИ (t-распределение). ↔ Converts spread measures given n and one known quantity: SD, SE, variance or 95% CI half-width (t-distribution).
Показывает p, интерпретацию против нулевой гипотезы, формулу и таблицу p для всех хвостов (z/t). ↔ Shows p, its interpretation against the null hypothesis, the formula and a p table for all tails (z/t).
Показывает все величины, t-критическое и формулы. ↔ Shows all quantities, t-critical and the formulas.
Полная описательная статистика по сырым данным: n, сумма, среднее, медиана, min/max, квартили Q1/Q3 (тип 7), IQR, выборочные SD и дисперсия, SE, 95% ДИ среднего (t), асимметрия (adjusted Fisher–Pearson), эксцесс с поправкой, выбросы по 1.5·IQR, таблица частот. ↔ Full descriptive statistics of raw data: n, sum, mean, median, min/max, quartiles Q1/Q3 (type 7), IQR, sample SD and variance, SE, 95% mean CI (t), skewness (adjusted Fisher–Pearson), corrected kurtosis, 1.5·IQR outliers, frequency table.
Поправка Йейтса для 2×2, V Крамера, таблица ожидаемых частот, предупреждения при малых ожидаемых (<5 и <1). ↔ Yates correction for 2×2, Cramér's V, expected-count table, warnings for small expected counts (<5 and <1).
Предупреждение при малых выборках (n<20). ↔ Warning for small samples (n<20).
При нулевых ячейках — поправка Холдейна (+0.5) с пометкой. ↔ Zero cells get Haldane's +0.5 correction, flagged.
Проверка асимметрии подсказывает, когда пересчёт по нормальному распределению ненадёжен. ↔ The skewness check flags when normal-based conversion is unreliable.
Пропущено строк: {n} (проверьте формат). ↔ Skipped rows: {n} (check the format).
Пропущено строк: {n} — некорректные счётчики. ↔ Skipped rows: {n} — invalid counts.
Пропущено строк: {n} — некорректные числа или p вне (0; 1]. ↔ Skipped rows: {n} — bad numbers or p outside (0; 1].
Пропущено строк: {n} — некорректные числа или ДИ. ↔ Skipped rows: {n} — bad numbers or CI.
Пропущено строк: {n} — некорректные числа или размер ≤ 0. ↔ Skipped rows: {n} — bad numbers or size ≤ 0.
Пропущено строк: {n} — нужны корректные счётчики (0 ≤ события ≤ n, n > 0). ↔ Skipped rows: {n} — valid counts required (0 ≤ events ≤ n, n > 0).
Пропущено строк: {n} — нужны числа x, y и размер > 0. ↔ Skipped rows: {n} — numbers x, y and size > 0 required.
Пропущено строк: {n} — нужны эффект и границы ДИ (hi ≥ lo). ↔ Skipped rows: {n} — effect and CI bounds required (hi ≥ lo).
Пропущено строк: {n} — проверьте формат и диапазон p (0; 1]. ↔ Skipped rows: {n} — check the format and the p range (0; 1].
Публикационный forest plot из эффектов и доверительных интервалов исследований: фиксированная и случайная модели (DerSimonian–Laird и REML), уровни доверия 80–99%, подгруппы, гетерогенность Q, I², τ², предсказательный интервал, анализ чувствительности leave-one-out. ↔ Publication-ready forest plot from study effects and confidence intervals: fixed and random effects (DerSimonian–Laird and REML), 80–99% confidence levels, subgroups, heterogeneity Q, I², τ², prediction interval, leave-one-out sensitivity analysis.
Разделители: «;», табуляция или запятая. Первая строка может быть заголовком образцов. Для TPM/FPKM нужна длина каждого гена в kb (колонка или общее значение); для CPM длина не нужна. ↔ Separators: ";", tab or comma. The first row may be a sample header. TPM/FPKM need each gene's length in kb (column or shared value); CPM does not.
Расчёт Tm праймеров двумя методами: правило Уоллеса (для ≤13 нт) и nearest-neighbor SantaLucia 1998 с инициацией по концам, солевой поправкой по Na+ и учётом концентрации праймера. ↔ Primer Tm by two methods: Wallace rule (for ≤13 nt) and SantaLucia 1998 nearest-neighbor with end initiation, Na+ salt correction and primer concentration.
Расчёт необходимого размера выборки для оценки среднего и доли (с поправкой на конечную популяцию), а также для сравнения двух средних и двух долей. ↔ Sample size needed to estimate a mean and a proportion (finite-population correction), and to compare two means or two proportions.
Расчёт отношения шансов по таблице 2×2: OR, lnOR, стандартная ошибка SE=√(1/a+1/b+1/c+1/d), 95% ДИ, z-статистика и двустороннее p. ↔ Odds ratio from a 2×2 table: OR, lnOR, standard error SE=√(1/a+1/b+1/c+1/d), 95% CI, z-statistic and two-sided p.
Скользящее окно GC% с настройкой окна и шага, SVG-график по позиции, таблица по последовательностям, CSV-экспорт. ↔ Sliding-window GC% with adjustable window and step, SVG position plot, per-sequence table, CSV export.
Соберите булев запрос из блоков синонимов: OR внутри блока, AND между блоками, NOT для исключений. ↔ Build a Boolean query from synonym blocks: OR inside a block, AND between blocks, NOT for exclusions.
Совпадения по DOI и нормализованному названию, выбор какой экземпляр оставить, экспорт очищенного списка и отчёта. ↔ Matches by DOI and normalized title, choice of which copy to keep, export of the cleaned list and a report.
Сравнение средних двух независимых групп: режимы Стьюдента (pooled) и Уэлча, оба результата сразу. ↔ Compares means of two independent groups: Student (pooled) and Welch modes, both results at once.
Сравнивает 2 или 3 множества (списки исследований, генов, исходов): круги Венна с мощностями всех областей пересечения, раскрывающиеся списки элементов каждой области, экспорт CSV областей и SVG. ↔ Compares 2 or 3 sets (study, gene or outcome lists): Venn circles with cardinalities of every region, expandable element lists per region, CSV and SVG export of regions.
Стандартизация значений нормального распределения: z=(x−μ)/σ и перцентиль Φ(z)·100; обратный пересчёт перцентиля в x=μ+Φ⁻¹(p)·σ; таблица z-оценок для сырых данных (выборочные среднее и SD). ↔ Standardization for a normal distribution: z=(x−μ)/σ and percentile Φ(z)·100; inverse percentile to x=μ+Φ⁻¹(p)·σ; z-score table for raw data (sample mean and SD).
Стандартизованная разность средних двух групп: Cohen's d с объединённым SD, Hedges' g с поправкой на малую выборку, SE(d) и 95% ДИ, Glass's Δ по SD контрольной группы. ↔ Standardized mean difference of two groups: Cohen's d with pooled SD, Hedges' g with small-sample correction, SE(d) and 95% CI, Glass's Δ from the control-group SD.
Строит dot plot эффектов исследований с доверительными интервалами: горизонтальные точки с усами ДИ, линия нуля (или 1 для отношений), опциональный ромб суммарного эффекта, подписи исследований и шкала снизу. ↔ Builds a dot plot of study effects with confidence intervals: horizontal points with CI whiskers, a zero line (or 1 for ratios), an optional summary-effect diamond, study labels and a bottom axis.
Строит вулканный график по log2FC и p-значениям: настраиваемые пороги значимости (|log2FC| и p), раскраска вверх/вниз/незначимо, подписи топ-точек, hover-подсказки, оси, сетка и легенда. ↔ Builds a volcano plot from log2FC and p-values: adjustable significance thresholds (|log2FC| and p), up/down/not-significant coloring, labels for top points, tooltips, axes, grid and legend.
Строит график L'Abbé для бинарных исходов: риск в контроле против риска при вмешательстве, диагональ y=x, точки выше/ниже окрашены, размер пузыря пропорционален точности (1/SE², опция), подписи осей и hover-подсказки. ↔ Builds an L'Abbé plot for binary outcomes: control risk vs intervention risk, y=x diagonal, points above/below colored, bubble size ∝ precision (1/SE², option), axis labels and tooltips.
Строит пузырьковую диаграмму по строкам «x; y; размер; метка»: радиус пропорционален корню из размера (масштаб настраивается), оси с делениями и сеткой, подписи точек, цвет по знаку y или единый, hover-подсказки. ↔ Builds a bubble chart from rows "x; y; size; label": radius ∝ √size (adjustable scale), axes with ticks and grid, point labels, color by sign of y or uniform, tooltips.
Строит тепловую карту матрицы значений (эффекты, экспрессия, корреляции): подписи строк и столбцов, дивергентная шкала синий–белый–красный, автоматический или ручной диапазон, значения в ячейках, легенда-градиент. ↔ Builds a heatmap of a value matrix (effects, expression, correlations): row and column labels, blue–white–red divergent scale, automatic or manual range, in-cell values, gradient legend.
Таблица всех эквивалентов с формулами. ↔ Table of all equivalents with formulas.
Точный критерий Фишера для таблицы 2×2: двустороннее p (сумма гипергеометрических вероятностей таблиц с P≤P наблюдаемой), односторонние левый/правый хвосты. ↔ Fisher's exact test for a 2×2 table: two-sided p (sum of hypergeometric probabilities of tables with P ≤ observed), one-sided left/right tails.
Трансляция последовательности ДНК в белок по стандартной генетической таблице (все 64 кодона, стоп-кодоны '*'). ↔ Translates a DNA sequence into protein using the standard genetic table (all 64 codons, stop codons '*').
Уровни 90/95/99%. ↔ Levels 90/95/99%.
Уровни 95/99%. ↔ Levels 95/99%.
Формулы для равных групп по умолчанию; поля n1/n2 включают поправку a=(n1+n2)²/(n1·n2) для неравных групп. ↔ Formulas assume equal groups by default; n1/n2 fields add the a=(n1+n2)²/(n1·n2) correction for unequal groups.
Формулы и экспорт в CSV. ↔ Formulas and CSV export.
Формулы, предупреждения о малых выборках и крайних долях. ↔ Formulas, warnings for small samples and extreme proportions.
Шаблоны-примеры, предпросмотр таблицы, экспорт текста для протокола и CSV. ↔ Example templates, table preview, protocol text and CSV export.
Шесть рамок считывания: 3 прямых и 3 обратного комплемента, опция старта от первого ATG, подсветка стоп-кодонов, копирование. ↔ Six reading frames: 3 forward and 3 reverse-complement, optional first-ATG start, stop-codon highlighting, copy.
Экспорт SVG/PNG и CSV, автоабзац «Методы». ↔ SVG/PNG and CSV export, an auto-generated Methods paragraph.
Окно ({n} нт) больше длины последовательности «{}» ({n} нт) — график не построен. ↔ The window ({n} nt) exceeds the length of sequence "{}" ({n} nt) — chart not drawn.
ДИ доли · x = {} из {} · p̂ = {} · уровень {} ↔ CI of a proportion · x = {} of {} · p̂ = {} · level {}

проверьте формат ↔ check the format
некорректные счётчики ↔ invalid counts
некорректные числа ↔ bad numbers
вне (0; 1] ↔ outside (0; 1]
нужны ↔ required
корректные счётчики ↔ valid counts
размер ≤ 0 ↔ size ≤ 0
числа ↔ numbers
диапазон ↔ range
график не построен ↔ chart not drawn
больше длины последовательности ↔ exceeds the sequence length
Инициация ↔ Initiation
терминальный ↔ terminal
Асимметрия ↔ Skewness
Эксцесс ↔ Kurtosis
Выбросы ↔ Outliers
квартили ↔ quartiles
тип ↔ type
выборочные ↔ sample
средних ↔ means
разность средних ↔ mean difference
вмешательство снижает риск ↔ intervention lowers risk
ниже диагонали ↔ below the diagonal
выше диагонали ↔ above the diagonal
риск в контроле ↔ control risk
риск при вмешательстве ↔ intervention risk
или просто строки ↔ or plain lines
Контрольная ↔ Control
или общая длина ↔ or a common length
или общее значение ↔ or a shared value
первая строка ↔ the first row
заголовком образцов ↔ sample header
остальные ↔ the rest
направления ↔ directions
выберите ↔ choose
Образец{n} ↔ Sample{n}
Ген {n} ↔ Gene {n}
Группа {n} ↔ Group {n}
Строка {n} ↔ Row {n}

контрольной группы ↔ control group
события ↔ events
и размер ↔ and size
размер ↔ size
вид ↔ format

Вход ↔ Sign in
Регистрация ↔ Sign up
Имя (необязательно) ↔ Name (optional)
E-mail ↔ E-mail
Пароль ↔ Password
не короче 8 символов ↔ at least 8 characters
Войти ↔ Sign in
Создать аккаунт ↔ Create account
Каталог модулей без входа → ↔ Module catalog without signing in →
Войти / Регистрация ↔ Sign in / Sign up
Аккаунт ↔ Account
Админ ↔ Admin
Выйти ↔ Sign out
Ваш профиль, квота хранилища и смена пароля. ↔ Your profile, storage quota and password change.
E-mail (логин) ↔ E-mail (login)
Роль ↔ Role
Хранилище ↔ Storage
Смена пароля ↔ Change password
Текущий пароль ↔ Current password
Новый пароль ↔ New password
Повторите новый ↔ Repeat new password
Сменить пароль ↔ Change password
Администратор ↔ Administrator
Пользователь ↔ User
Новые пароли не совпадают. ↔ New passwords do not match.
Пароль изменён. ↔ Password changed.
Хранилище без лимита · занято ↔ Unlimited storage · used
Занято ↔ Used
Хранилище: ↔ Storage:
без лимита ↔ unlimited
ГБ ↔ GB
КБ ↔ KB
Администрирование ↔ Administration
Пользователи, квоты хранилища, блокировка и сброс паролей. Глобальный конфиг (ключи/LLM) — в разделе «Конфиг». ↔ Users, storage quotas, blocking and password resets. Global config (keys/LLM) is under Config.
Пользователи ↔ Users
квота, МБ ↔ quota, MB
Блокировать ↔ Block
Разблокировать ↔ Unblock
Сбросить пароль ↔ Reset password
админ ↔ admin
заблокирован ↔ blocked
занято ↔ used
квота ↔ quota
Пользователей нет. ↔ No users.
Квота обновлена. ↔ Quota updated.
Пользователь заблокирован. ↔ User blocked.
Пользователь разблокирован. ↔ User unblocked.
Сбросить пароль? ↔ Reset password?
Будет сгенерирован временный пароль — передайте его пользователю. ↔ A temporary password will be generated — give it to the user.
Временный пароль ↔ Temporary password
Удалить аккаунт? ↔ Delete account?
Аккаунт и все его статьи будут удалены безвозвратно. ↔ The account and all its articles will be permanently deleted.
Аккаунт удалён. ↔ Account deleted.
Только для администратора. ↔ Administrators only.
Требуется вход. ↔ Sign-in required.
Неверный e-mail или пароль. ↔ Wrong e-mail or password.
Аккаунт с таким e-mail уже существует. ↔ An account with this e-mail already exists.
Некорректный e-mail. ↔ Invalid e-mail.
Пароль должен быть не короче 8 символов. ↔ Password must be at least 8 characters.
Слишком много регистраций с этого адреса — попробуйте позже. ↔ Too many registrations from this address — try later.
Слишком много попыток входа — подождите 15 минут. ↔ Too many sign-in attempts — wait 15 minutes.
Квота хранилища исчерпана — удалите статьи или обратитесь к администратору. ↔ Storage quota exhausted — delete articles or contact the administrator.
У вас уже идёт задача — дождитесь окончания или отмените её. ↔ You already have a running job — wait for it to finish or cancel it.
Текущий пароль неверен. ↔ Current password is incorrect.
Новый пароль должен быть не короче 8 символов. ↔ New password must be at least 8 characters.
Нельзя заблокировать администратора. ↔ Cannot block an administrator.
Нельзя удалить администратора. ↔ Cannot delete an administrator.
Хранилище без лимита ↔ Unlimited storage
Сервер занят ↔ Server busy
попробуйте чуть позже ↔ try again shortly
Меню ↔ Menu
Описание ↔ Description
Полное описание ↔ Full description
Закрыть ↔ Close
Скачанные статьи, теги и доп. материалы ↔ Downloaded articles, tags and supplementary materials
Сохранённые поисковые запросы ↔ Saved search queries
Файл своих сайтов повреждён и не загружен — исправьте его или обратитесь к администратору. ↔ The custom sites file is corrupted and was not loaded — fix it or contact the administrator.
Список ↔ List
Граф ↔ Graph
Связать ↔ Link
Предложить связи (LLM) ↔ Suggest links (LLM)
Пересобрать ↔ Re-layout
узлов: ↔ nodes:
связей: ↔ links:
В списке ↔ In list
Предложения LLM ↔ LLM suggestions
Применить группы ↔ Apply groups
Скрыть ↔ Hide
Связь добавлена. ↔ Link added.
Группы применены. ↔ Groups applied.
Группы применены: {n}. ↔ Groups applied: {n}.
Нет групп для применения — сначала предложите связи. ↔ No groups to apply — suggest links first.
Кликните вторую статью, чтобы связать ↔ Click a second article to link
Кликните первую статью, затем вторую ↔ Click the first article, then the second
LLM не настроен — включите провайдера (openai/gigachat/ollama) в конфиге. ↔ LLM is not configured — enable a provider (openai/gigachat/ollama) in Config.
Мало статей для предложений (нужно хотя бы 2). ↔ Too few articles to suggest (need at least 2).
Обе статьи должны быть в библиотеке. ↔ Both articles must be in the library.
Показаны первые 220 ↔ showing first 220
Карточки ↔ Cards
Соты ↔ Honeycomb
перетаскивайте · колесо/щипок — зум · тап — открыть ↔ drag · wheel/pinch — zoom · tap — open
кольцо = доп. материалы ↔ ring = supplementary materials
тем: ↔ topics:
Тематические группы ↔ Topic groups
Группа = название + слова/фразы (по одной на строку): статья попадает в группу, если найдено любое из них; строка «-слово» запрещает попадание. Ищется в названии, аннотации, ключевых словах и тегах. Статьи группы красятся в её цвет и стягиваются вместе; первая подошедшая группа — главная. Вручную добавить/исключить статью можно в её панели (кнопки «＋ в тему» / «✕ из темы»). Группы хранятся у вас на сервере. ↔ A group = name + words/phrases (one per line): a paper joins the group if any of them is found; a "-word" line forbids joining. Matching searches the title, abstract, keywords and tags. Group papers are painted in its color and pulled together; the first matching group wins. You can add/exclude a paper manually in its panel ("＋ to topic" / "✕ from topic" buttons). Groups are stored on the server for your account.
Групп пока нет — создайте первую или предложите через LLM. ↔ No groups yet — create one or ask the LLM to suggest.
Название группы ↔ Group name
Цвет группы ↔ Group color
Слова и фразы — по одной на строку («-слово» — исключить) ↔ Words and phrases — one per line ("-word" to exclude)
например: графовые нейросети ↔ e.g. graph neural networks
Сохранить группу ↔ Save group
＋ Новая группа ↔ ＋ New group
Предложить темы (LLM) ↔ Suggest topics (LLM)
проверьте и добавьте нужные: ↔ review and add the ones you need:
Добавить все ↔ Add all
Темы сохранены. ↔ Topics saved.
Удалить группу? ↔ Delete group?
Группа «{}» будет удалена. Статьи и связи не затрагиваются. ↔ Group "{}" will be deleted. Papers and links are unaffected.
Введите название группы. ↔ Enter a group name.
LLM не предложил тем. ↔ The LLM suggested no topics.
＋ в тему ↔ ＋ to topic
✕ из темы ↔ ✕ from topic
Тематическая группа ↔ Topic group
Добавить статью в выбранную тему вручную ↔ Add the paper to the selected topic manually
Исключить статью из выбранной темы ↔ Exclude the paper from the selected topic
только ручные статьи ↔ manual papers only
статей: ↔ papers:
Настройки ↔ Settings
Настройки, пресеты и свои сайты — всё для вашего аккаунта. ↔ Settings, presets and custom sites — everything for your account.
Диалог с агентом: один запрос — цель и параметры. Отчёт о поиске и скачивании приходит сообщением в ленту. ↔ A dialog with the agent: one request carries the goal and the parameters. The search and download report arrives as a message in the feed.
Настройки запроса ↔ Request settings
Очистить ленту ↔ Clear feed
Очистить ленту? ↔ Clear the feed?
История диалога будет удалена у вашего аккаунта. Библиотека и запуски не затрагиваются. ↔ The dialog history will be deleted from your account. Library and runs are not affected.
Лента очищена. ↔ Feed cleared.
Отправить ↔ Send
Напишите запрос. ↔ Write a request.
Цель и параметры одним сообщением: «найди статьи по графовым нейросетям 2020–2024, только OA, скачай 20 PDF» ↔ Goal and parameters in one message: "find papers on graph neural networks 2020–2024, OA only, download 20 PDFs"
Темы мини-языка, по одной на строку: «graph neural networks; drug discovery | drug design; -review». Параметры — в настройках. ↔ Mini-language topics, one per line: "graph neural networks; drug discovery | drug design; -review". Parameters — in settings.
— он помещён в поле сообщения ниже. Проверьте его и отправьте. ↔ — it was placed into the message field below. Review it and send.
Выберите статьи для скачивания ↔ Select papers to download
Лог задачи ↔ Job log
Загружаю отчёт… ↔ Loading report…
Отчёт недоступен: {} ↔ Report unavailable: {}
Ищу статьи… ↔ Searching papers…
Ищу по темам… ↔ Searching by topics…
Задача… ↔ Job…
Задача отменена. ↔ Job cancelled.
годы: {}–{} ↔ years: {}–{}
скачать ≤{} ↔ download ≤{}
ровно {} PDF ↔ exactly {} PDFs
Каталог ↔ Catalog
Конструктор ↔ Builder
Магазин ↔ Shop
Мои модули ↔ My modules
Новый модуль ↔ New module
Рубрика ↔ Category
Входы ↔ Inputs
＋ Вход ↔ ＋ Input
Функция compute(v) — код JavaScript ↔ compute(v) function — JavaScript code
Создать модуль ↔ Create module
Редактор: ↔ Editor:
Предпросмотр ↔ Preview
Откатиться ↔ Roll back
Сохранить версию ↔ Save version
В магазин ↔ To shop
Установить себе ↔ Install for me
Одобрить ↔ Approve
Отклонить ↔ Reject
Снять ↔ Unpublish
Публикации аккаунтов; перед появлением в магазине их одобряет админ. Установка копирует модуль к вам — потом правится в конструкторе. ↔ Account publications; an admin approves them before they appear in the shop. Installing copies the module to you — editable in the builder afterwards.
Публикаций пока нет. Опубликуйте свой модуль из редактора конструктора. ↔ No publications yet. Publish your module from the builder editor.
Своих модулей пока нет — создайте в конструкторе или установите из магазина. ↔ No own modules yet — create one in the builder or install from the shop.
Модуль создан — откройте редактор, чтобы править код. ↔ Module created — open the editor to modify the code.
Версия {} сохранена. ↔ Version {} saved.
Откат выполнен (новая версия). ↔ Rolled back (new version).
Откатиться? ↔ Roll back?
Текущий код станет новой версией, выбранная — содержимым редактора. ↔ The current code becomes a new version; the selected one becomes the editor content.
Удалить модуль? ↔ Delete module?
Модуль и его версии будут удалены у вашего аккаунта. ↔ The module and its versions will be deleted from your account.
Модуль удалён. ↔ Module deleted.
Опубликовано в магазине. ↔ Published in the shop.
Отправлено на модерацию админу. ↔ Sent to admin moderation.
Одобрено. ↔ Approved.
Отклонено. ↔ Rejected.
Снять публикацию? ↔ Unpublish?
Модуль исчезнет из магазина; установленные копии останутся. ↔ The module will disappear from the shop; installed copies remain.
Публикация снята. ↔ Publication removed.
Модуль установлен — он в «Мои модули», можно править. ↔ Module installed — it is in "My modules", editable.
мой модуль ↔ my module
магазин ↔ shop
в магазине ↔ in shop
на модерации ↔ in moderation
отклонён ↔ rejected
установок: {} ↔ installs: {}
Начните диалог с агентом ↔ Start a dialog with the agent
Опишите цель поиска и параметры одним сообщением — агент найдёт статьи и пришлёт отчёт сюда. Пример: «найди статьи по графовым нейросетям 2020–2024, только OA, скачай 20 PDF». ↔ Describe the search goal and parameters in one message — the agent will find papers and send the report here. Example: "find papers on graph neural networks 2020–2024, OA only, download 20 PDFs".
Enter — отправить, Shift+Enter — новая строка ↔ Enter — send, Shift+Enter — new line
Архив ↔ Archive
＋ Новый диалог ↔ ＋ New dialog
Архив диалогов у вашего аккаунта — переключайтесь между запросами. ↔ Dialog archive in your account — switch between requests.
Архив пуст. ↔ Archive is empty.
Новый диалог создан. ↔ New dialog created.
Удалить диалог? ↔ Delete dialog?
Диалог и его сообщения будут удалены из архива. Библиотека и запуски не затрагиваются. ↔ The dialog and its messages will be removed from the archive. Library and runs are not affected.
Удалить диалог ↔ Delete dialog
Диалог удалён. ↔ Dialog deleted.
# Карта тем ↔ # Topic map
Статей в библиотеке: {} · тем: {} ↔ Papers in library: {} · topics: {}
| Тема | Статей | Доля | ↔ | Topic | Papers | Share |
| Тема | ↔ | Topic |
## Темы × годы ↔ ## Topics × years
# Скрининг по темам ↔ # Screening by topics
Всего: {} · включено: {} · исключено: {} · не решено: {} ↔ Total: {} · included: {} · excluded: {} · undecided: {}
| Статья | Год | Решение | Причина | ↔ | Paper | Year | Decision | Reason |
включена ↔ included
исключена ↔ excluded
Нет тем для экспорта. ↔ No topics to export.
сообщ. ↔ msgs
Полный лог ↔ Full log
Скачанные статьи ({}) — клик откроёт библиотеку ↔ Downloaded papers ({}) — click opens the library
Цель и параметры одним сообщением… ↔ Goal and parameters in one message…
Темы мини-языка, по одной на строку… ↔ Mini-language topics, one per line…
Доп. материалы есть (не скачаны) ↔ Supplementary materials exist (not downloaded)
Докачать ↔ Download supp.
свайп — перебор · колесо/щипок — зум (отдалить = видно все) · тап — открыть ↔ swipe — browse · wheel/pinch — zoom (zoom out = see all) · tap — open
Теги статьи ↔ Article tags
Свои нейросети ↔ Custom neural networks
＋ Добавить нейросеть ↔ ＋ Add network
профиль перекрывает поля выше; пусто — встроенные настройки ↔ a profile overrides the fields above; empty — built-in settings
встроенные настройки ↔ built-in settings
Сохранить профиль ↔ Save profile
Своих нейросетей пока нет — добавьте OpenAI-совместимый сервер, ollama или gigachat. ↔ No custom networks yet — add an OpenAI-compatible server, ollama or gigachat.
Укажите имя профиля. ↔ Enter a profile name.
Имя уже занято. ↔ Name already taken.
модель по умолчанию ↔ default model
адрес по умолчанию ↔ default address
Изменить ↔ Edit

Авто-теги проставлены статьям ↔ Auto-tags added to papers
Брать только статьи, у которых реально скачался ↔ Take only papers that actually downloaded
В режиме аккаунтов контактная почта берётся из аккаунта и совпадает с ним. ↔ In accounts mode the contact email comes from the account and matches it.
Введите название модуля. ↔ Enter a module name.
Верхний уровень ответа ↔ Upper response level
Вместе со статьёй скачать доп. материалы (приложения, данные ↔ Download supplementary materials (apps, data) with the paper
Все статьи уже помечены тегами ↔ All papers are already tagged
Выбрано ↔ Selected
Выбрать статью ↔ Select paper
Групп пока нет — создайте первую или предложите через ↔ No groups yet — create one or suggest via
Данные сайта (мост, только чтение ↔ Site data (bridge, read-only
Делаю пробный запрос ↔ Making a probe request
Добавлен файл ↔ File added
Доп. материал удалён. ↔ Supplementary file removed.
Доп. материалы скачаны ↔ Supplementary materials downloaded
Доп. материалы: добавлено файлов ↔ Supplements: files added
Загружаю отчёт ↔ Loading report
Заметки для модели ↔ Notes for the model
Записей к удалению ↔ Records to delete
Запуск был прерван ↔ Run was interrupted
Запуск завершился с ошибкой. ↔ The run finished with an error.
Исправьте ошибки ↔ Fix the errors
Исправьте ошибки в полях. ↔ Fix the errors in the fields.
Ключевых слов для тегов не нашлось ↔ No keywords found for tags
Кэш ответов источников ↔ Source response cache
Кэш очищен ↔ Cache cleared
Найдено / взято / фильтр ↔ Found / fetched / kept
Не задан контактный ↔ Contact not set
Новых доп. материалов не нашлось. ↔ No new supplementary materials found.
Описание некорректно ↔ Description is invalid
Опишите цель поиска и параметры одним сообщением — агент найдёт статьи и пришлёт отчёт сюда. Пример: «найди статьи по графовым нейросетям ↔ Describe the goal and parameters in one message — the agent finds papers and sends the report here. Example: "find papers on graph neural
Открытая копия или ссылка на ↔ Open copy or link to
Отменяю ↔ Cancelling
Отчёт недоступен ↔ Report unavailable
Отчётов к удалению ↔ Reports to delete
Ошибка (код ↔ Error (code
Подробности — в консоли ниже. ↔ Details — in the console below.
Подсказки ↔ Hints
Проверить через ↔ Check via
Проверяю запрос и разбор полей ↔ Checking the query and field parsing
Своих нейросетей пока нет — добавьте ↔ No custom networks yet — add one
Сервер не отвечает ↔ Server is not responding
Скачать доп. материалы автоматически (источник ↔ Download supplements automatically (source
Скачать файл доп. материалов по указанному ↔ Download a supplement file by the given
Теги по ключевым словам ↔ Tags from keywords
У статьи доп. материалов не найдено ↔ No supplements found for the paper
У статьи есть доп. материалы (не скачаны ↔ The paper has supplements (not downloaded
У статьи есть доп. материалы — можно докачать ↔ The paper has supplements — you can download them
Удалено запусков ↔ Runs deleted
Удалить доп. материал? ↔ Delete supplement?
Удалить запуски? ↔ Delete runs?
Удалить из библиотеки? ↔ Delete from library?
Удалить сайт? ↔ Delete site?
Файл будет удалён с диска. Это необратимо. ↔ The file will be deleted from disk. This is irreversible.
Файлы на диске без записей в индексе — библиотек вернёт их при следующем обновлении (или кнопкой ниже ↔ Files on disk without index records — the library will restore them on the next update (or via the button below
Цель и параметры одним сообщением ↔ Goal and parameters in one message
Цель и параметры одним сообщением: «найди статьи по графовым нейросетям ↔ Goal and parameters in one message: "find papers on graph neural
Цитирований ↔ Citations
Цитирования получены для ↔ Citations fetched for
будет удалена. Статьи и связи не затрагиваются. ↔ will be deleted. Papers and links are unaffected.
будет удалён из ↔ will be deleted from
будет удалён: повторные запросы снова пойдут в сеть. Статьи, индекс и запуски не трогаются. ↔ will be deleted: repeat queries will hit the network again. Papers, index and runs are untouched.
выбран — нажмите «Искать». ↔ selected — press "Search".
докачать доп. материалы ↔ download supplements
должен начинаться с ↔ must start with
доп. файлов ↔ supp. files
есть ли у статьи доп. материалы ↔ whether the paper has supplements
имя (латиница ↔ name (latin)
клик откроёт библиотеку ↔ click opens the library
меняются в конфиге). ↔ (edited in Config).
не дал цитирований — уже заполнены или ↔ returned no citations — already filled or
не предложил тем. ↔ suggested no topics.
неизвестный запрос моста ↔ unknown bridge request
объект входов; верните объект результатов. ↔ input object; return a results object.
отмена) — сохранены параметры и то, что успело скачаться ↔ cancelled) — parameters and anything already downloaded are kept
реальные запросы не отправятся. Укажите его в ↔ real queries won't be sent. Set it in
с · правка ↔ s · edit
свернуть ↔ collapse
скачанное сохранится на диске. ↔ downloaded files are kept on disk.
совместимый сервер ↔ compatible server
удалятся с диска, индекс обновится. Это необратимо. ↔ will be deleted from disk, the index updates. This is irreversible.
файла вручную ↔ file manually
файла доп. материалов (вручную ↔ supplement file (manually
файла доп. материалов. ↔ supplement file.
цитирования неизвестны — нажмите «цитирования» ↔ citations unknown — press "citations"
Кэш очищен: ↔ Cache cleared:
Записей к удалению: ↔ Records to delete:
Отчётов к удалению: ↔ Reports to delete:
Пропущено строк ↔ Lines skipped
Пропущено значений ↔ Values skipped
Название исследования (автор, год ↔ Study name (author, year
Малая выборка ↔ Small sample
Нужно минимум ↔ Need at least
Нужно хотя бы ↔ Need at least
Скопировано ↔ Copied
Библиотека недоступна ↔ Library unavailable
Войдите в аккаунт на сайте. ↔ Sign in to the account on the site.
название; эффект ↔ label; effect
Выбор отчитываемого результата ↔ Outcome reporting selection
не определён. ↔ is undefined.
не определена. ↔ is undefined.
не определено. ↔ is undefined.
статей в библиотеке ↔ papers in library
должен быть целым ↔ must be an integer
должна быть целой ↔ must be an integer
должно быть целым ↔ must be an integer
должны быть целыми ↔ must be integers
должны быть неотрицательными целыми. ↔ must be non-negative integers.
должна лежать строго между ↔ must lie strictly between
должны лежать строго между ↔ must lie strictly between
должно лежать строго между ↔ must lie strictly between
должно быть больше нуля. ↔ must be greater than zero.
должна быть больше нуля. ↔ must be greater than zero.
должен быть больше нуля. ↔ must be greater than zero.
должно быть больше ↔ must be greater than
должна быть больше ↔ must be greater than
должна быть в ↔ must be in
должно быть в интервале ↔ must be in the interval
должно быть в ↔ must be in
должны различаться. ↔ must differ.
должны быть ↔ must be
должен быть ↔ must be
должна быть ↔ must be
должно быть ↔ must be
Укажите ↔ Enter
Введите ↔ Enter
Заполните ↔ Fill in
Проверьте ↔ Check
критерий появится здесь. ↔ criterion will appear here.
Отклонения от намеченных вмешательств ↔ Deviations from intended interventions
Измерение исхода ↔ Outcome measurement
Измерение исходов ↔ Outcome measurements
пары. ↔ pairs.
Вставьте пары слева (минимум ↔ Paste pairs on the left (at least
появятся здесь. ↔ will appear here.
слева. ↔ on the left.
значения. ↔ values.
значения слева. ↔ values on the left.
Тематических групп пока нет. ↔ No topic groups yet.
Создайте их в модуле «Тематические группы» или в графе библиотеки (кнопка ↔ Create them in the "Topic groups" module or in the library graph (the
Темы»). ↔ Topics" button).
Открыть «Тематические группы» ↔ Open "Topic groups"
пунктов. ↔ items.
категории. ↔ categories.
Заполните корректные данные для ↔ Enter valid data for
Заполните хотя бы ↔ Fill in at least
Недостающие данные ↔ Missing data
Заполните таблицу ↔ Fill the table
Коэна ↔ Cohen's
Йейтса ↔ Yates
Холдейна–Анскомба ↔ Haldane–Anscombe
Поправка ↔ Correction
Псевдосчёт (прибавляется к обоим ↔ Pseudocount (added to both
Отчёты исключены ↔ Reports excluded
Записи исключены ↔ Records excluded
Записи из баз данных и регистров ↔ Records from databases and registers
Записи из других методов ↔ Records from other methods
Исследования из предыдущих версий ↔ Studies from previous versions
дубликаты ↔ duplicates
другие причины ↔ other reasons
помечено автофильтрами ↔ marked by auto-filters
не вошли ↔ not included
отчётов ↔ reports
Базы данных ↔ Databases
Регистры ↔ Registers
Регистр ↔ Register
База ↔ Database
Введите запрос, чтобы найти статью вне группы и добавить её. ↔ Enter a query to find a paper outside the group and add it.
Выберите группу слева или создайте новую. ↔ Select a group on the left or create a new one.
Пока пусто — задайте слова или добавьте статьи вручную. ↔ Empty for now — set words or add papers manually.
На пересечении — число статей, входящих в обе темы (по диагонали — размер темы). ↔ At the intersection — papers in both topics (diagonal — topic size).
Статья может входить в несколько тем — сумма долей может быть больше 100%. ↔ A paper can be in several topics — shares may sum over 100%.
Скачанные статьи ↔ Downloaded papers
Итог домена ↔ Domain overall
Итог появится после заполнения всех ↔ The overall rating appears once all
Пороги ↔ Thresholds
Дизайн случай-контроль ↔ Case-control design
Различие моделей статистически значимо (парный тест). ↔ The models differ significantly (paired test).
Различие моделей не значимо на этой выборке. ↔ The models do not differ significantly on this sample.
Есть несохранённые изменения — нажмите «Сохранить». ↔ You have unsaved changes — press "Save".
Есть пункты с ↔ There are items with
кандидаты на исключение. ↔ candidates for removal.
Надёжность низкая ↔ Reliability is low
Надёжность приемлемая для исследований, но ниже ↔ Reliability is acceptable for research but below
Проверьте n ↔ Check n
Матрица неровная или есть не-числа. ↔ The matrix is ragged or has non-numbers.
Матрица ошибок пуста. ↔ The confusion matrix is empty.
Доля p должна быть в ↔ The proportion p must be in
SD>0 для среднего. ↔ SD>0 for a mean.
Заполните корректные данные для расчёта. ↔ Enter valid data to compute.
Темы сохранены — откройте граф, чтобы увидеть группы. ↔ Topics saved — open the graph to see the groups.
Добавлены черновики тем ↔ Draft topics added
проверьте и сохраните. ↔ review and save.
Импортировано групп ↔ Groups imported
не забудьте сохранить. ↔ don't forget to save.
Группы загружены с сервера. ↔ Groups loaded from the server.
Сохранено на сервере. ↔ Saved on the server.
Выберите группу слева ↔ Select a group on the left
или создайте новую. ↔ or create a new one.
Поиск по библиотеке: название, автор, DOI… ↔ Search the library: title, author, DOI…
Сбросить все решения по этой теме ↔ Reset all decisions for this topic
Сбросить все решения по теме ↔ Reset all decisions for the topic
Нейросеть предложит темы по названиям и аннотациям ↔ The neural network will suggest topics from titles and abstracts
эвристика (без LLM) ↔ heuristic (no LLM)
Открытый доступ ↔ Open access
Порог релевантности LLM ↔ LLM relevance threshold
Пресеты поиска сохранены в presets.json ↔ Search presets saved to presets.json
вид имя=значение, через & или запятую ↔ name=value, separated by & or comma
limit / per_page / size ↔ limit / per_page / size
page / offset ↔ page / offset
publication_year ↔ publication_year
pdf_url ↔ pdf_url
keywords / keywordList.keyword ↔ keywords / keywordList.keyword
hasSuppl / isSupplemented ↔ hasSuppl / isSupplemented
supplementaryFiles[].url ↔ supplementaryFiles[].url
https://site.org/{id}/supp.zip ↔ https://site.org/{id}/supp.zip
pmcid / articleId ↔ pmcid / articleId
folders_by_source — pdf/&lt;источник&gt;/ ↔ folders_by_source — pdf/&lt;source&gt;/
Результат статистически значим на уровне 5% (p < 0.05). ↔ The result is statistically significant at the 5% level (p < 0.05).
Очень сильные свидетельства против нулевой гипотезы (p < 0.001). ↔ Very strong evidence against the null (p < 0.001).
Сильные свидетельства против нулевой гипотезы (p < 0.01). ↔ Strong evidence against the null (p < 0.01).
Слабые / пограничные свидетельства против нулевой гипотезы (0.05 ≤ p < 0.1). ↔ Weak / borderline evidence against the null (0.05 ≤ p < 0.1).
Нет значимых различий между условиями не обнаружено. ↔ No significant differences between conditions detected.
Мета-анализ случайных эффектов ↔ Random-effects meta-analysis
обратная дисперсия ↔ inverse variance
Гетерогенность оценена статистикой Q Кохрана ↔ Heterogeneity assessed with Cochran's Q statistic
Для мета-анализа нужна таблица ↔ For a meta-analysis you need a table
Для мета-анализа обычно используют Hedges ↔ Meta-analysis usually uses Hedges
график появится здесь. ↔ chart appears here.
диаграмма появится здесь. ↔ diagram appears here.
результаты появятся здесь. ↔ results appear here.
оценка или таблица появятся здесь. ↔ estimate or table appear here.
значение появится здесь. ↔ value appears here.
появится здесь. ↔ appears here.
Риск в контроле нулевой ↔ Control risk is zero
Экспозиция статистически значимо связана с большими шансами исхода ↔ Exposure is significantly associated with higher odds of the outcome
экспозиция статистически значимо связана с меньшими шансами исхода ↔ exposure is significantly associated with lower odds of the outcome
Дизайн случай-контроль (высокий риск в домене отбора). Ослепление референсного стандарта не описано — авто «Неясно», оставлено вручную. Часть пациентов исключена из анализа. ↔ Case-control design (high risk in the selection domain). Blinding of the reference standard is not described — auto "Unclear", left manual. Some patients were excluded from the analysis.
Последовательная серия пациентов с подозрением на разрыв ПКС; артроскопия как референсный стандарт; интервал ↔ Consecutive series of patients with suspected ACL tear; arthroscopy as the reference standard; interval
Референсный стандарт (гистология, экспертная комиссия ↔ Reference standard (histology, expert panel
Использовали ли авторы всестороннюю стратегию поиска литературы? ↔ Did the authors use a comprehensive search strategy?
Были ли группы сходны и набраны из одной и той же популяции? ↔ Were the groups similar and drawn from the same population?
Было ли распределение по группам скрыто ↔ Was the assignment to groups concealed
Было ли явное заявление о заранее установленных методах обзора до его начала (протокол, регистрация)? ↔ Was there an explicit statement of methods predefined before the review began (protocol, registration)?
Выполнялся ли отбор исследований в дубликате (двумя независимыми рецензентами)? ↔ Was study selection done in duplicate (two independent reviewers)?
Выполнялось ли извлечение данных в дубликате? ↔ Was data extraction done in duplicate?
Конгруэнтна ли интерпретация результатов (выводы следуют из данных)? ↔ Is the interpretation of results congruent (conclusions follow from the data)?
Выбран ли отчитываемый результат из множественных анализов? ↔ Was the reported outcome selected from multiple analyses?
Выбран ли отчитываемый результат из множественных измерений исхода? ↔ Was the reported outcome selected from multiple outcome measurements?
Были ли участники проанализированы в тех группах, в которые они были рандомизированы ↔ Were participants analyzed in the groups they were randomized to
Доступны ли данные по исходу почти для всех рандомизированных участников ↔ Are outcome data available for almost all randomized participants
Использовали ли авторы адекватные методы оценки риска смещений отдельных исследований? ↔ Did the authors use an adequate risk-of-bias assessment for individual studies?
Использовали ли авторы адекватные методы статистического объединения результатов (если проводился мета-анализ)? ↔ Did the authors use adequate methods to statistically combine results (if a meta-analysis was done)?
Обсудили ли авторы адекватно гетерогенность результатов? ↔ Did the authors adequately discuss heterogeneity?
Оценили ли авторы влияние риска смещений отдельных исследований на объединённый результат (если проводился мета-анализ)? ↔ Did the authors assess the impact of individual study risk of bias on the pooled result (if a meta-analysis was done)?
Провели ли авторы адекватную оценку публикационного смещения (если проводился мета-анализ)? ↔ Did the authors adequately assess publication bias (if a meta-analysis was done)?
Представили ли авторы список исключённых исследований с обоснованием исключения? ↔ Did the authors provide a list of excluded studies with reasons?
Объяснили ли авторы выбор дизайнов исследований для включения в обзор? ↔ Did the authors explain the choice of study designs for inclusion?
Описали ли авторы включённые исследования адекватно (популяция, вмешательство, сравнение, исходы, дизайн)? ↔ Did the authors adequately describe included studies (population, intervention, comparison, outcomes, design)?
Адекватно ли проведено сопоставление ↔ Was matching adequate
Были ли все важные конфаундеры учтены при дизайне или анализе ↔ Were all important confounders addressed in design or analysis
Низкий: анализ проведён по заранее заявленному плану. Высокий: результат отобран из множественных анализов или измерений исхода. Иначе — некоторые опасения. ↔ Low: analysis followed a pre-specified plan. High: the result was selected from multiple analyses or measurements. Otherwise — some concerns.
Низкий: данные почти по всем участникам ↔ Low: data for almost all participants
Низкий: адекватная последовательность ↔ Low: adequate sequence
нет проблемного дисбаланса. Высокий: неадекватная последовательность/скрытие или дисбаланс указывает на проблему. Иначе — некоторые опасения. ↔ no problematic imbalance. High: inadequate sequence/concealment or imbalance indicates a problem. Otherwise — some concerns.
или пропуски вряд ли связаны с истинным значением исхода. Высокий: пропуски вероятно связаны с истинным значением. Иначе — некоторые опасения. ↔ or missingness is unlikely related to the true outcome value. High: missingness likely related to the true value. Otherwise — some concerns.
Двойное слепое РКИ, централизованная рандомизация, данные по исходу у ↔ Double-blind RCT, centralized randomization, outcome data for
Исследование контролирует важнейший фактор (укажите его в примечании ↔ The study controls the key factor (specify it in the note
Важнейший фактор: возраст; наблюдение ↔ Key factor: age; observation
РКИ, ослепление оценщиков ↔ RCT, assessor blinding
Когортные исследования: риск смещений ↔ Cohort studies: risk of bias
Кто изучается: заболевание, возраст, пол, контекст. Синонимы через запятую. ↔ Who is studied: disease, age, sex, context. Synonyms separated by commas.
Что оценивается: препарат, метод, технология, экспозиция. ↔ What is assessed: drug, method, technology, exposure.
С чем сравниваем: плацебо, стандартная помощь, другое вмешательство. ↔ Compared with: placebo, standard care, another intervention.
Что измеряем: смертность, осложнения, качество жизни; сроки наблюдения. ↔ What is measured: mortality, complications, quality of life; follow-up.
Какие дизайны включаем: РКИ, когортные, случай-контроль… ↔ Which designs to include: RCTs, cohorts, case-control…
Контроли из сообщества ↔ Community controls
Пациенты с подозрением на заболевание ↔ Patients with suspected disease
Пациенты с уже подтверждённым диагнозом ↔ Patients with an established diagnosis
Реверс-пункты (номера через запятую, 1-based) ↔ Reverse items (comma-separated numbers, 1-based)
CV весов (коэф. вариации, 0 если без весов) ↔ Weight CV (coefficient of variation, 0 if unweighted)
Средний размер кластера m (ПСР/регион/школа) ↔ Mean cluster size m (PSU/region/school)
Матрица ответов: строка = респондент, столбцы = пункты (пробел/запятая/таб) ↔ Response matrix: row = respondent, columns = items (space/comma/tab)
Надёжные записи (например, хирургические карты ↔ Reliable records (e.g., surgical charts
Пирсон (линейная ↔ Pearson (linear
Корреляция Спирмена (или Пирсона после проверки нормальности ↔ Spearman correlation (or Pearson after checking normality
Пирсона; точный Фишера при ожидаемых ↔ Pearson; exact Fisher when expected
χ² Пирсона; точный Фишера при ожидаемых <5 ↔ Pearson χ²; exact Fisher when expected <5
тест для двух независимых выборок (Уэлч при неравных дисперсиях ↔ test for two independent samples (Welch for unequal variances
тест (или Уилкоксона ↔ test (or Wilcoxon
пост-хок Тьюки ↔ post-hoc Tukey
бисекция по ↔ bisection by
Итог (случайная ↔ Overall (random
Итог (фиксированная ↔ Overall (fixed
Итог (вручную ↔ Overall (manual
Метод приближённый ↔ The method is approximate
Версия ↔ Version
Вставьте ↔ Paste
Группы применены ↔ Groups applied
Диалог ↔ Dialog
Конфиг сохранён ↔ Config saved
Модуль не найден ↔ Module not found
Ничего не нашлось. ↔ Nothing found.
Ошибка запроса ↔ Request error
Параметры — в настройках. ↔ Parameters — in settings.
Предложить темы ↔ Suggest topics
Раунд ↔ Round
Сайт удалён. ↔ Site deleted.
Сводка запуска ↔ Run summary
Связей не предложено. ↔ No links suggested.
Темы мини-языка, по одной на строку ↔ Mini-language topics, one per line
Удалено ↔ Deleted
Фильтр: название, автор ↔ Filter: title, author
Цель по ↔ Target
аноним ↔ anonymous
без папок ↔ no folders
без пресета ↔ no preset
в область ↔ to area
версия ↔ version
взято ↔ fetched
запросов ↔ queries
известна ↔ known
качаю ↔ downloading
кольцо ↔ ring
конструктор ↔ builder
модулей ↔ modules
не задан ↔ not set
не найдены ↔ not found
отмечено ↔ marked
ошибок ↔ errors
повторов ↔ retries
подпись ↔ signature
показано ↔ shown
показаны первые ↔ showing first
проверяю ↔ checking
ровно ↔ exactly
ручной ↔ manual
связей ↔ links
скачай ↔ download
скачан ↔ downloaded
скачано ↔ downloaded
скачать ↔ download
скачать всё ↔ download all
сохранена. ↔ saved.
сохранён ↔ saved
список ↔ list
строго ↔ strict
только ↔ only
только найти ↔ find only
только с ↔ only with
узлов ↔ nodes
умолчание ↔ default
уникальных ↔ unique
цель по ↔ target
число ↔ number
читаю ↔ reading
исследований ↔ studies
тем ↔ topics
тег ↔ tag
Встречаются и U, и T — последовательность трактуется как ДНК (U комплементируется как T). ↔ Both U and T occur — the sequence is treated as DNA (U is complemented as T).
Выборочный SD равен нулю: z-оценки не определены. ↔ Sample SD is zero: z-scores are undefined.
Групп пока нет. ↔ No groups yet.
Заполните хотя бы P и I ↔ Fill in at least P and I
Заполните хотя бы P или I ↔ Fill in at least P or I
Импорт не удался: ↔ Import failed:
Исключить из группы ↔ Exclude from group
Концентрация Na+ должна быть больше 0 (солевая поправка требует ln([Na+])). ↔ Na+ concentration must be > 0 (the salt correction needs ln([Na+])).
Корреляция r ↔ Correlation r
Кривые значимо различаются. ↔ The curves differ significantly.
Надёжность приемлемая для исследований, но ниже 0.7 — осторожно. ↔ Reliability is acceptable for research but below 0.7 — be careful.
Надёжность хорошая (α≥0.7). ↔ Reliability is good (α≥0.7).
Незначимо (ns) ↔ Not significant (ns)
Нужно минимум 2 пункта (столбца). ↔ Need at least 2 items (columns).
Нужно минимум 3 респондента (строки). ↔ Need at least 3 respondents (rows).
Нулевая дисперсия одной из переменных. ↔ Zero variance in one of the variables.
Нулевой SD в одной из групп: проверка равенства дисперсий и интерпретация затруднены. ↔ Zero SD in one group: the equal-variance check and interpretation are difficult.
Обоснование: ↔ Rationale:
Отбор источников ↔ Source selection
Перцентиль должен лежать строго между 0 и 100. ↔ The percentile must lie strictly between 0 and 100.
Причина исключения (можно пусто): ↔ Reason for exclusion (optional):
Самокомплементарный: Tm (Ct без /4) = ↔ Self-complementary: Tm (Ct without /4) =
Удалить группу ↔ Delete group
Укажите x, μ и σ (σ должно быть больше нуля). ↔ Enter x, μ and σ (σ must be greater than zero).
Укажите μ и σ (σ должно быть больше нуля). ↔ Enter μ and σ (σ must be greater than zero).
Эффект (95% ДИ) ↔ Effect (95% CI)
Эффект (OR/RR/MD) ↔ Effect (OR/RR/MD)
большой (|d| ≥ 0.8) ↔ large (|d| ≥ 0.8)
умеренное (moderate) ↔ moderate
малый (0.2 ≤ |d| < 0.5) ↔ small (0.2 ≤ |d| < 0.5)
пренебрежимо малый (|d| < 0.2) ↔ negligible (|d| < 0.2)
средний (0.5 ≤ |d| < 0.8) ↔ medium (0.5 ≤ |d| < 0.8)
не определён (ДИ ARR пересекает 0) ↔ undefined (the ARR CI crosses 0)
Обсудить ↔ Discuss
Доза ↔ Dose
Сумма ↔ Sum
копировать ↔ copy
скопировано ↔ copied
по правилу ↔ by rule
вручную ↔ manually
База A ↔ Database A
База B ↔ Database B
База C ↔ Database C
Группа A ↔ Group A
Группа B ↔ Group B
Группа C ↔ Group C
Группа D ↔ Group D
Лечение A ↔ Treatment A
Лечение B ↔ Treatment B
взрослые ↔ adults
взрослые, сердечная недостаточность ↔ adults, heart failure
стандартная терапия ↔ standard therapy
Подростки с ↔ Adolescents with
Взрослые ↔ Adults
Взрослые с ↔ Adults with
Кто изучается ↔ Who is studied
Что оценивается ↔ What is assessed
Что измеряем ↔ What is measured
С чем сравниваем ↔ Compared with
Какие дизайны включаем ↔ Which designs to include
Population — популяция ↔ Population
Comparison — сравнение ↔ Comparison
Outcome — исходы ↔ Outcomes
Study design — дизайн исследований ↔ Study design
Черновик запроса ↔ Draft query
Критерии PICOS ↔ PICOS criteria
не та популяция ↔ wrong population
Всего: ↔ Total:
дубликаты (n = ↔ duplicates (n =
отчётов: n = ↔ reports: n =
отчётов: ↔ reports:
Регистры (n = ↔ Registers (n =
Базы данных (n = ↔ Databases (n =
нет records ↔ no records
нет fields ↔ no fields
ожидается {topics:[...]} или массив групп ↔ expected {topics:[...]} or an array of groups
нет названия. ↔ no name.
нет исхода без экспозиции ↔ no outcome without exposure
· Высокий: ↔ · High:
· Неясно: ↔ · Unclear:
· включено: ↔ · included:
· исключено: ↔ · excluded:
· не решено: ↔ · undecided:
· поправка Йейтса ↔ · Yates correction
· тем: ↔ · topics:
· из ↔ · from
б. г. ↔ n/a
Включение: ↔ Included:
Итог: ↔ Overall:
Поле « ↔ Field "
Праймер: ↔ Primer:
У группы № ↔ Group #
Удалить группу « ↔ Delete group "
»? Статьи и связи не затрагиваются. ↔ "? Papers and links are unaffected.
Свой итог исключений не равен сумме причин ( ↔ Custom exclusion total does not match the sum of reasons (
Неравные группы: r и f² пересчитаны с поправкой a = (n₁+n₂)²/(n₁·n₂) = ↔ Unequal groups: r and f² recalculated with correction a = (n₁+n₂)²/(n₁·n₂) =
% полуразмаха). Пересчёт по нормальному распределению может быть ненадёжен — рассмотрите методы для скошенных данных или исключите группу из пулинга. ↔ % half-range). Normal-distribution conversion may be unreliable — consider methods for skewed data or exclude the group from pooling.
): χ²-приближение ненадёжно. Для 2×2 используйте точный критерий Фишера, иначе — объедините категории. ↔ ): the χ² approximation is unreliable. For 2×2 use Fisher's exact test, otherwise merge categories.
* По возможности укажите число записей из каждой базы и регистра отдельно, а не только общий итог. ↔ * Where possible, report records from each database and register separately, not only the total.
кал/(моль·К); ΔS после соли: ↔ cal/(mol·K); ΔS after salt:
Асимметрия требует ↔ Skewness requires
Биномиальный тест ↔ Binomial test
Были ли все важные конфаундеры учтены при дизайне или анализе (например, рандомизация невозможна — использованы стратификация, регрессия ↔ Were all important confounders addressed in design or analysis (e.g., randomization impossible — stratification, regression used
Были ли участники проанализированы в тех группах, в которые они были рандомизированы (анализ ↔ Were participants analyzed in the groups they were randomized to (analysis
Было ли наблюдение ↔ Was the observation
В каждой группе нужно целое ↔ Each group needs an integer
Включено после скрининга ↔ Included after screening
Внутригрупповая дисперсия нулевая ↔ Within-group variance is zero
Возможно» (нужен полный текст ↔ Likely" (full text needed)
Время до события с цензурированием ↔ Time-to-event with censoring
Все значения одинаковы ↔ All values are identical
Все пункты выполнены, кроме сообщения о финансировании включённых исследований ↔ All items met except reporting funding of included studies
Всего участников ↔ Total participants
Выбытие участников ↔ Participant attrition
Вырожденное согласие ↔ Degenerate agreement
Вырожденные данные ↔ Degenerate data
Вырожденные страты ↔ Degenerate strata
Групп дублей ↔ Duplicate groups
ДИ включает ↔ CI includes
ДИ для ↔ CI for
ДИ доли ↔ Proportion CI
ДИ не включает ↔ CI excludes
ДИ узкие; оснований для понижения нет. ↔ CIs are narrow; no grounds to downgrade.
ДИ, асимметрия и эксцесс не определены. ↔ CI, skewness and kurtosis are undefined.
Да (укажите период в примечании ↔ Yes (specify the period in the note
Да, с независимой валидацией (например, несколько врачей, регистр ↔ Yes, with independent validation (e.g., several physicians, a registry
Данные об изменениях экспозиции во времени отсутствуют. ↔ No data on exposure changes over time.
Двустороннее ↔ Two-sided
Дисперсия (выборочная ↔ Variance (sample
Для отношений ↔ For ratios
Для теста Эггера нужно ↔ Egger's test needs
Должно выполняться ↔ Must hold
Доли нормированы к сумме ↔ Shares normalized to the sum
Доля отказов ↔ Refusal rate
Допустимая ошибка ↔ Margin of error
Достаточна ли доля участия ↔ Is the participation rate sufficient
Дублей удалено ↔ Duplicates removed
Заметка (что сделано, что осталось ↔ Note (what is done, what remains)
Записей загружено ↔ Records loaded
Заполните корректную таблицу ↔ Fill in a valid table
Заполните корректные ↔ Enter valid
Заполните корректные данные для расчёта ↔ Enter valid data to compute
Заполните корректные оценку и ↔ Enter valid estimate and
Извлечение данных ↔ Data extraction
Измерение прогностического фактора ↔ Prognostic factor measurement
Импорт не удался ↔ Import failed
Ингибиторы ↔ Inhibitors
Индексный тест (например, шкала или биомаркер ↔ Index test (e.g., a scale or biomarker
Исключено на скрининге ↔ Excluded at screening
Какие дизайны включаем: РКИ, когортные, случай-контроль ↔ Which designs to include: RCTs, cohorts, case-control
Карта тем ↔ Topic map
Классификация вмешательств ↔ Intervention classification
Классификация экспозиции ↔ Exposure classification
Комбинированные препараты без отдельного эффекта ↔ Combination drugs without a separate effect
Контроль; Лечение ↔ Control; Treatment
Контроль;Обработка ↔ Control;Treatment
Концентрация ↔ Concentration
Концентрация праймера должна быть больше ↔ Primer concentration must be greater than
Коэна не может быть отрицательным. ↔ Cohen's cannot be negative.
Крайняя доля ↔ Extreme proportion
Крамера считается по ↔ Cramér's is computed via
Кривая плоская/левая: свидетельство слабое, возможна селективная отчётность ↔ The curve is flat/left: weak evidence, possible selective reporting
Линейная регрессия ↔ Linear regression
МРТ при разрыве ПКС ↔ MRI for ACL tear
НЕ ЗАПОЛНЕНО ↔ NOT FILLED
Надёжность хорошая ↔ Reliability is good
Название исхода (например: общая смертность ↔ Outcome name (e.g., all-cause mortality
Название обзора (автор, год ↔ Review title (author, year
Название определяет работу как ↔ The title identifies the report as
Например: снижает ли препарат ↔ For example: does the drug reduce
Не похоже на проект скрининга ↔ Doesn't look like a screening project
Не похоже на шаблон ↔ Doesn't look like a template
Не удалось отрисовать ↔ Failed to render
Не удалось разобрать ↔ Failed to parse
Недостающие данные по исходу ↔ Missing outcome data
Неизвестные символы ↔ Unknown characters
Неизвестные символы заменены на ↔ Unknown characters replaced with
Неизвестный тег ↔ Unknown tag
Неравные группы ↔ Unequal groups
Нет диссонантных пар ↔ No discordant pairs
Нет значимых ↔ No significant
Нет ли признаков избирательной отчётности ↔ Any signs of selective reporting
Низкое. Дополнительно ↔ Low. Additionally
Нулевая дисперсия ↔ Zero variance
Нулевая дисперсия в обеих группах ↔ Zero variance in both groups
Нулевая дисперсия суммы ↔ Zero variance of the sum
Обе степени свободы ↔ Both degrees of freedom
Обнаружен ↔ Detected
Обоснование решений по доменаам (необязательно): ссылки на результаты, ДИ ↔ Rationale for domain judgments (optional): links to results, CIs
Обоснование решений по доменах (необязательно): ссылки на результаты, ДИ ↔ Rationale for domain judgments (optional): links to results, CIs
Обоснование решений по доменам (необязательно): ссылки на результаты, ДИ ↔ Rationale for domain judgments (optional): links to results, CIs
Одновыборочный ↔ One-sample
Однофакторный ↔ One-way
Ожидаемые частоты малы ↔ Expected counts are small
Описаны ли исходы и период наблюдения ↔ Are outcomes and follow-up described
Описаны ли компоненты ↔ Are the components described
Определён формат ↔ The format is defined
Оригинальное название (если не на английском ↔ Original title (if not in English
Особая группа пользователей (например, добровольцы, медперсонал ↔ A special user group (e.g., volunteers, staff
Отбор участников ↔ Participant selection
Отбор участников в исследование ↔ Participant recruitment
Отклонения от намеченной экспозиции ↔ Deviations from the intended exposure
Отчёт о дедупликации ↔ Deduplication report
Оценка равна нулю ↔ The estimate is zero
Парные бинарные исходы: диссонантные пары ↔ Paired binary outcomes: discordant pairs
Парный ↔ Paired
Перекос не доказан: данных мало для вывода об ↔ Skew not proven: too little data to conclude about
Пирсон по рангам ↔ Pearson on ranks
Пирсона (точный Фишера при малых ожидаемых ↔ Pearson (Fisher's exact for small expected
Поиск по библиотеке: название, автор ↔ Search the library: title, author
Поиск: название, автор ↔ Search: title, author
Полуширина ↔ Half-width
Последовательность должна содержать только ↔ The sequence must contain only
Потери ↔ Losses
Потери наблюдения ↔ Loss to follow-up
Правый перекос значим: в наборе есть ↔ Right skew is significant: the set has
Праймер длиннее ↔ The primer is longer than
Предтестовая вероятность должна быть между ↔ Pre-test probability must be between
Применена поправка Йейтса (консервативна для ↔ Yates' correction applied (conservative for
Применена поправка на конечную популяцию: выборка не может превышать ↔ Finite-population correction applied: the sample cannot exceed
Примечания и обоснование (необязательно): ключевые ограничения, решение команды ↔ Notes and rationale (optional): key limitations, team decision
Примечания и обоснование (необязательно): ключевые факторы, период наблюдения ↔ Notes and rationale (optional): key factors, follow-up
Примечания и обоснование (необязательно): протокол, регистрация, детали поиска ↔ Notes and rationale (optional): protocol, registration, search details
Примечания и обоснование переопределений (необязательно): целевое состояние, порог, референсный стандарт ↔ Notes and rationale for overrides (optional): target condition, threshold, reference standard
Примечания и обоснование суждений (необязательно): исход, сравнение, ключевые конфаундеры ↔ Notes and rationale for judgments (optional): outcome, comparison, key confounders
Примечания и обоснование суждений (необязательно): фактор, исход, ключевые конфаундеры ↔ Notes and rationale for judgments (optional): factor, outcome, key confounders
Примечания и обоснование суждений (необязательно): экспозиция, исход, ключевые конфаундеры ↔ Notes and rationale for judgments (optional): exposure, outcome, key confounders
Примечания и обоснование суждений/переопределений (необязательно): исход, сравнение, детали рандомизации ↔ Notes and rationale for judgments/overrides (optional): outcome, comparison, randomization details
Причина исключения (можно пусто ↔ Reason for exclusion (optional
Протокол не зарегистрирован (критический пункт ↔ The protocol is not registered (critical item
Процесс рандомизации ↔ Randomization process
Прошло скрининг ↔ Passed screening
РНК) — заменён на ↔ RNA) — replaced with
Раздел,Пункт,Обязательный,Выполнен,Раздел/стр.,Заметка ↔ Section,Item,Mandatory,Fulfilled,Section/page,Note
Размер популяции ↔ Population size
Размеры групп ↔ Group sizes
Размеры групп должны быть ↔ Group sizes must be
Разница средних ↔ Mean difference
Расчётная ↔ Computed
Расчёты выполнены инструментом ↔ Calculations done by the tool
Режим Стьюдента ↔ Student's mode
Решение ↔ Decision
Риски должны быть в диапазоне ↔ Risks must be in the range
Самокомплементарный ↔ Self-complementary
Свой итог исключений не равен сумме причин ↔ Custom exclusion total differs from the sum of reasons
Связывание записей (регистры ↔ Record linking (registers
Скопируйте ссылку ↔ Copy the link
Скрининг по темам ↔ Screening by topics
Слишком большое значение ↔ Too large a value
Слишком мало наблюдений ↔ Too few observations
Снижает ли ингибитор ↔ Does the inhibitor reduce
Снизить на ↔ Reduce by
Сообщили ли авторы об источниках финансирования включённых исследований? ↔ Did the authors report funding sources of included studies?
Сообщили ли авторы об конфликтах интересов, включая финансирование самого обзора? ↔ Did the authors report conflicts of interest, including funding of the review itself?
Составлено в ↔ Generated in
Спирмен ↔ Spearman
Среднее должно быть числом ↔ The mean must be a number
Стандартная терапия (гидроксимочевина, трансфузии ↔ Standard care (hydroxyurea, transfusions
Статей ↔ Papers
Статей в библиотеке ↔ Papers in library
Статистически значимых свидетельств против нулевой гипотезы нет ↔ No statistically significant evidence against the null
Статистический анализ и отчётность ↔ Statistical analysis and reporting
Статьи и связи не затрагиваются. ↔ Papers and links are unaffected.
Счётчики для ↔ Counters for
Таблица скопирована ↔ Table copied
Тег поля для ↔ Field tag for
Темы × годы ↔ Topics × years
Тест Пуассона для двух частот ↔ Poisson test for two rates
Только суррогатные исходы (например ↔ Surrogate outcomes only (e.g.
У группы ↔ In the group
Укажите оба размера групп ↔ Enter both group sizes
Уникальных осталось ↔ Unique remaining
Участие в исследовании ↔ Study participation
Учитывали ли авторы риск смещений отдельных исследований при интерпретации результатов обзора? ↔ Did the authors account for individual studies' risk of bias when interpreting the review results?
Фон; цель; критерии допуска; источники доказательств; методы картирования ↔ Background; objective; eligibility criteria; evidence sources; mapping methods
Частота вазоокклюзионных кризов за ↔ Vaso-occlusive crisis rate per
Число успехов ↔ Number of successes
Чувствительность, специфичность, данные для таблицы ↔ Sensitivity, specificity, data for the table
Экспозиция по самоотчёту после диагноза — возможна дифференциальная ошибка классификации ↔ Self-reported exposure after diagnosis — possible differential misclassification
Эксцесс (избыточный, с поправкой ↔ Kurtosis (excess, corrected
Эксцесс требует ↔ Kurtosis requires
Эффективность и безопасность ↔ Efficacy and safety
анализ по протоколу регистрации. ↔ analysis by the registered protocol.
без первичных данных ↔ without raw data
без подгруппы ↔ without subgroup
без поправки. ↔ without correction.
бесконечная популяция ↔ infinite population
большой ↔ large
в комплементе ↔ in the complement
в одной из групп: проверка равенства дисперсий и интерпретация затруднены. ↔ in one group: the equal-variance check and interpretation are difficult.
в публикации — проверьте точное значение. ↔ in the publication — verify the exact value.
в скобках — наблюдаемые ↔ in parentheses — observed
в статье есть медиана, квартили ↔ the paper has median and quartiles
в статье есть медиана, минимум, максимум и ↔ the paper has median, min, max and
в тезаурусе ↔ in the thesaurus
важные конфаундеры учтены, но возможна остаточная конфаундация по тяжести состояния. ↔ important confounders are addressed, but residual confounding by severity is possible.
вне типичного диапазона ↔ outside the typical range
внутри ↔ within
время; статус ↔ time; status
все правдоподобные конфаундеры сместили бы эффект к нулю (наблюдаемый эффект недооценён). ↔ all plausible confounders would shift the effect toward zero (the observed effect is underestimated).
вставьте в генератор ↔ paste into the generator
выборочный ↔ sample
выбыли преимущественно пациенты с ухудшением ↔ dropouts were mainly patients who worsened
выходит за пределы машинного представления. ↔ exceeds machine representation.
граница неинформативна ↔ the bound is uninformative
границы обрезаны. При малых ↔ bounds are truncated. For small
данные не дают свидетельства против ↔ the data give no evidence against
даёт максимальный (консервативный) размер выборки. ↔ gives the maximum (conservative) sample size.
два и более серьёзных расхождения. ↔ two or more serious discrepancies.
две равные группы). Нормальное приближение; при малых ↔ two equal groups). Normal approximation; for small
две равные группы). Формула Флейса без поправки на непрерывность. ↔ two equal groups). Fleiss' formula without continuity correction.
делённый на ↔ divided by
диаграмм. Шаблон ↔ diagrams. Template:
диаграммы ↔ diagram
диаграммы: «Дубликаты удалены» ↔ diagram: "Duplicates removed"
дизайн исследований ↔ study design
димер при ТЭЛА ↔ dimer for PE
длина не распознана ↔ length not recognized
для РКИ ↔ for RCTs
для всех генов ↔ for all genes
для нерандомизированных ↔ for non-randomized
для трансляции. ↔ for translation.
до момента включения участников? ↔ before participants were included?
должен быть положительным числом. ↔ must be a positive number.
должно быть больше нуля). ↔ must be greater than zero).
должно быть целым от ↔ must be an integer from
доступен только правый хвост. ↔ only the right tail is available.
дубликат названия ↔ duplicate title
есть и диапазон, и квартили — точность выше. ↔ both range and quartiles present — accuracy is higher.
животные ↔ animals
животные — через запятую ↔ animals — separated by commas
заполнено ↔ filled
значение. ↔ value.
значительная необъяснённая неоднородность эффектов (высокий ↔ substantial unexplained heterogeneity of effects (high
и значение величины. ↔ and the statistic value.
и название ↔ and title
и описаны ли отказавшиеся? ↔ and whether refusals are described?
и строками ↔ and lines
или крайних долях используйте ↔ or extreme proportions use
или массив групп ↔ or an array of groups
или оставьте оба поля пустыми. ↔ or leave both fields empty.
или просто строки: год; название ↔ or just lines: year; title
интервал вырожден, рекомендуется ↔ the interval is degenerate, recommended
интервал выходит за ↔ the interval goes beyond
используйте точный критерий Фишера, иначе — объедините категории. ↔ use Fisher's exact test, otherwise merge categories.
исходная сумма ↔ original sum
исходы ↔ outcomes
итеративно уточните по ↔ iteratively refine by
итог (вручную ↔ overall (manual
когорта, загрязнение воздуха и астма ↔ cohort, air pollution and asthma
когорта, хирургия ↔ cohort, surgery
комплементируется как ↔ is complemented as
консервативно ↔ conservatively
контактного лица ↔ of the contact person
кривые Каплана–Майера ↔ Kaplan–Meier curves
критический недостаток ↔ critical flaw
лет) с хронической сердечной недостаточностью ↔ years) with chronic heart failure
летняя выживаемость. Коррекция по ↔ -year survival. Adjustment for
межисследовательская дисперсия ↔ between-study variance
метод не применим при ↔ the method is not applicable when
метод неприменим. ↔ the method is inapplicable.
мини-язык темы ↔ mini-language topic
наличие градиента «доза–ответ». ↔ presence of a dose–response gradient.
не должна быть равна нулю. ↔ must not be zero.
не может быть отрицательной. ↔ cannot be negative.
не оценено ↔ not assessed
не поддерживает ↔ does not support
не решено ↔ undecided
незначительное ↔ trivial
некритическая слабость). ↔ non-critical weakness).
некритических слабостей. ↔ non-critical weaknesses.
необходимый ↔ required
неустойчива, результат ненадёжен. ↔ unstable, the result is unreliable.
нечисловой ↔ non-numeric
нт — правило Уоллеса не применяется. ↔ nt — Wallace's rule does not apply.
нт) больше длины последовательности ↔ nt) exceeds the sequence length
нужны минимум ↔ need at least
обеих групп должны быть больше нуля. ↔ of both groups must be greater than zero.
обзор РКИ, зарегистрирован в ↔ RCT review, registered in
обзор без регистрации протокола ↔ review without a registered protocol
обзоры ↔ reviews
обратный комплемент, сдвиг ↔ reverse complement, shift
объектов и ↔ objects and
ограниченным максимальным правдоподобием ↔ restricted maximum likelihood
одинаковый ↔ identical
ожидается ↔ expected
основной режим ↔ main mode
оставлен как свободный текст ↔ left as free text
осторожно. ↔ carefully.
отличная (возможна избыточность пунктов ↔ excellent (possible item redundancy
оценка должна быть больше нуля. ↔ the estimate must be greater than zero.
оценки не определены. ↔ estimates are undefined.
очень мало: метод чувствителен к округлению ↔ very few: the method is sensitive to rounding
очень серьёзная, противоречивые результаты без объяснения. ↔ very serious, contradictory results without explanation.
очень серьёзные (множественные грубые нарушения). ↔ very serious (multiple major flaws).
очень сильное за ↔ very strong for
очень широкие ДИ, крайне малая выборка. ↔ very wide CIs, extremely small sample.
переопределён: исход частично объективный (лабораторный), влияние знания ограничено. ↔ overridden: the outcome is partly objective (laboratory), the impact of knowledge is limited.
пересекает ↔ crosses
пересчитаны с поправкой ↔ recalculated with correction
плюс удаления по другим причинам, если были). ↔ plus removals for other reasons, if any).
по сравнению с ↔ compared with
по станциям мониторинга (надёжные записи). Коррекция по курению и социально-экономическому статусу; возможна остаточная конфаундация. ↔ by monitoring stations (reliable records). Adjustment for smoking and socioeconomic status; residual confounding possible.
повышение ↔ increase
подозрение на неопубликованные негативные результаты (только малые исследования, спонсорство ↔ suspicion of unpublished negative results (only small studies, sponsorship
полным; если нет — описаны ли причины потерь и проведён ли их анализ? ↔ complete; if not — are reasons for losses described and analyzed?
полуразмаха). Пересчёт по нормальному распределению может быть ненадёжен — рассмотрите методы для скошенных данных или исключите группу из пулинга. ↔ % half-range). Normal conversion may be unreliable — consider methods for skewed data or exclude the group from pooling.
получен для этой же оценки против нулевого значения, и опирается на нормальное приближение. ↔ obtained for the same estimate against zero, and relies on the normal approximation.
польза ↔ benefit
понижение ↔ downgrade
поправка Йейтса ↔ Yates' correction
поправка на конечную популяцию ↔ finite-population correction
популяция ↔ population
популяция, вмешательство, компаратор, исход) или косвенное сравнение ↔ population, intervention, comparator, outcome) or indirect comparison
популяция, вмешательство, сравнение, исход) в вопросах обзора и критериях включения? ↔ population, intervention, comparison, outcome) in review questions and eligibility criteria?
после соли ↔ after salt
последовательность трактуется как ДНК ↔ the sequence is treated as DNA
поток отбора исследований ↔ study selection flow
почти идеальное ↔ almost perfect
правый хвост ↔ right tail
предполагает, что ↔ assumes that
при высокой гетерогенности — нарративный синтез ↔ with high heterogeneity — narrative synthesis
приближение ненадёжно. Для ↔ approximation is unreliable. For
приведён ↔ given
принят за ↔ taken as
причина исключения (например: не та популяция ↔ reason for exclusion (e.g., wrong population
причины не описаны — высокий риск смещения по выбытию. ↔ reasons are not described — high risk of bias due to attrition.
проверьте длину праймера и концентрации. ↔ check the primer length and concentrations.
проверьте термин ↔ check the term
прогностичность ↔ prognostic value
прямая, сдвиг ↔ direct, shift
пункта (столбца). ↔ item (column).
пустое название ↔ empty name
равен нулю ↔ equals zero
различий между условиями не обнаружено. ↔ no differences between conditions detected.
разнонаправленные результаты ↔ results in opposite directions
регрессия Пуассона ↔ Poisson regression
редактирование аутологичных ↔ autologous editing
редактирования генома при серповидноклеточной болезни у взрослых и детей ↔ genome editing for sickle cell disease in adults and children
результаты; выводы. ↔ results; conclusions.
респондента (строки). ↔ respondent (rows).
респондентов и ↔ respondents and
ретроспективная база ↔ retrospective base
ретроспективный набор); большой эффект ↔ retrospective set); large effect
с повторными измерениями ↔ with repeated measures
с поправкой на непрерывность ↔ with continuity correction
с поправкой на связи ↔ with a tie correction
селект без опций ↔ select without options
серьёзные ограничения дизайна/проведения (неослеплённые субъективные исходы, заметные потери ↔ serious design/conduct limitations (unblinded subjective outcomes, notable losses
сильное за ↔ strong for
сильное подозрение (например, асимметрия воронкообразного графика). ↔ strong suspicion (e.g., funnel plot asymmetry).
синонимы через запятую ↔ synonyms separated by commas
скачайте ↔ download
скрытие распределения ↔ allocation concealment
слабое ↔ weak
слишком близко к ↔ too close to
случаев и контролей? ↔ of cases and controls?
случай-контроль, пестициды ↔ case-control, pesticides
смертность у взрослых с сердечной недостаточностью по сравнению со стандартной терапией? ↔ mortality in adults with heart failure versus standard therapy?
смертность у пациентов с ↔ mortality in patients with
смертность, госпитализация ↔ mortality, hospitalization
солевая поправка требует ↔ the salt correction requires
соответствующие кодоны дают ↔ the corresponding codons give
сравнение ↔ comparison
средние ранги ↔ mean ranks
статистически значимой связи экспозиции с исходом на уровне ↔ a significant association of exposure with the outcome at the
столбца таблицы. ↔ table column.
строки таблицы. ↔ table rows.
существенное ↔ substantial
терапия ↔ therapy
терапия серповидноклеточной болезни: систематический обзор и мета-анализ ↔ therapy for sickle cell disease: a systematic review and meta-analysis
тест неприменим. ↔ the test is inapplicable.
точный ↔ exact
трактован как поиск по названию/аннотации ↔ treated as a title/abstract search
уменьшено на ↔ reduced by
умеренное за ↔ moderate for
фиксированной модели (обратная дисперсия ↔ fixed-effect model (inverse variance
цензор); группа ↔ censored); group
частичное несоответствие ↔ partial mismatch
черновик регистрации систематического обзора ↔ draft registration of a systematic review
числитель ↔ numerator
широкий ДИ вокруг порога клинической значимости или мало событий/участников ↔ a wide CI around the clinical-relevance threshold or few events/participants
экспертов. ↔ of raters.
экспозиция статистически значимо связана с большими шансами исхода ↔ exposure is significantly associated with higher odds of the outcome
экстремальное за ↔ extreme for
экстремальное свидетельство за ↔ extreme evidence for
эмпаглифлозин, дапаглифлозин) в любых дозах ↔ empagliflozin, dapagliflozin) at any doses
Обзоры вмешательств и диагностических тестов в стиле Cochrane: RCT и нерандомизированные исследования, пулинг эффектов, GRADE, клиническая значимость. ↔ Cochrane-style reviews of interventions and diagnostic tests: RCTs and non-randomized studies, effect pooling, GRADE, clinical significance.
Обзоры психотерапии и психометрики: размеры эффекта d/g, надёжность шкал (α, ω, ICC), корреляции и регрессии, publication bias, мощность. ↔ Psychotherapy and psychometrics reviews: effect sizes d/g, scale reliability (α, ω, ICC), correlations and regressions, publication bias, power.
Обзоры социальных вмешательств и опросных исследований (Campbell-стиль): доли и OR/RR, веса и дизайн-эффект опросов, нерандомизированные оценки, GRADE. ↔ Campbell-style reviews of social interventions and survey studies: proportions and OR/RR, survey weights and design effect, non-randomized estimates, GRADE.
Обзоры прикладных ИИ-исследований и бенчмарков: скрининг и scoping-чеклисты, согласие разметки (κ, ICC), доверительные интервалы метрик (accuracy/precision/recall/F1), парные сравнения моделей (McNemar), мета-анализ производительности, графики и карты тем. ↔ Reviews of applied AI studies and benchmarks: screening and scoping checklists, annotation agreement (κ, ICC), confidence intervals for metrics (accuracy/precision/recall/F1), paired model comparisons (McNemar), performance meta-analysis, plots and topic maps.
модулей · ↔ modules ·
эксклюзивных ↔ exclusive
Была нулевая ячейка: ко всем клеткам добавлено ↔ A cell was zero; added to all cells
Была нулевая клетка: применена поправка ↔ A cell was zero: correction applied
Выбросов по правилу ↔ Outliers by the rule
Выбросы (за пределами ↔ Outliers (beyond
Для мета-анализа обычно используют ↔ Meta-analysis usually uses
Если использовались автофильтры, укажите, сколько записей исключено человеком и сколько — автоматически. ↔ If auto-filters were used, state how many records were excluded by humans and how many automatically.
Не распознано значений ↔ No values recognized
Нечисловых ячеек ↔ Non-numeric cells
Отвечено не на все сигнальные вопросы ↔ Not all signaling questions were answered
Оценены не все домены ↔ Not all domains were assessed
Перцентиль должен лежать строго между ↔ The percentile must lie strictly between
По возможности укажите число записей из каждой базы и регистра отдельно, а не только общий итог. ↔ Where possible, report records from each database and register separately, not only the total.
После псевдосчёта обе величины должны быть ↔ After the pseudocount both values must be
Праймер самокомплементарен (обратный комплемент совпадает с последовательностью). Для самокомплементарных ↔ The primer is self-complementary (the reverse complement equals the sequence). For self-complementary
Сильнее всего на результат влияет ↔ The strongest influence on the result has
Сумма изменений вышла за пределы шкалы ↔ The sum of changes exceeded the scale range
колонка или общее значение). ↔ column or a common value).
не хранит знак эффекта: подразумевается положительное направление ↔ does not store the effect sign: a positive direction is assumed
нужна длина гена ↔ gene length is needed
нет (границы ↔ none (bounds
поправка Холдейна–Анскомба). Расчёт выполнен по скорректированным значениям ↔ Haldane–Anscombe correction). The calculation uses corrected values
не делится на ↔ is not divisible by
не применимо ↔ not applicable
неотрицательным. ↔ non-negative.
анекдотическое за ↔ anecdotal for
без языковых ограничений; до ↔ no language limits; up to
близко к ↔ close to
для среднего. ↔ for the mean.
истинные эффекты). ↔ true effects).
исключительно). ↔ exclusively).
Пирсон ↔ Pearson
Пирсона ↔ Pearson's
Причина ↔ Reason
Отброшено ↔ Discarded
Встречаются и ↔ Both occur and
Нулевой ↔ Zero
Выборочный ↔ Sample
пример ↔ example
генератор ↔ generator
полуширина ↔ half-width
перепад ↔ GC skew
распределение ↔ distribution
распределению. ↔ distribution.
распределения ↔ distribution
приближение ↔ approximation
методом ↔ by method
оценки ↔ estimates
оценена ↔ estimated
значений. ↔ values.
клеток ↔ cells
месяцев ↔ months
недель. ↔ weeks.
двустороннее ↔ two-sided
столбца ↔ column
теста. ↔ test.
среднего ↔ of the mean
кал/(моль·К ↔ cal/(mol·K
ккал/моль ↔ kcal/mol
не определён (ДИ ↔ undefined (the CI
высокий). ↔ high).
Непоследовательность (неоднородность ↔ Inconsistency (heterogeneity
нуклеотида. ↔ nucleotide.
например ↔ for example
Применить модуль к группе ↔ Apply a module to the group
Группы статей ↔ Paper groups
группы + журнал применений модулей; выделение в графе — лассо (на компьютере) ↔ groups + module-application journal; graph selection via lasso (desktop)
Лассо ↔ Lasso
Выделить область рамкой и создать группу (на компьютере) ↔ Drag a frame to select an area and create a group (desktop)
Протяните рамку вокруг статей — они станут группой ↔ Drag a frame around papers — they become a group
В выделенной области нет статей. ↔ No papers in the selected area.
Группа создана: ↔ Group created:
Выберите статьи. ↔ Select papers.
Модуль для группы ↔ Module for group
Нет модулей, работающих с группой. ↔ No modules that work with a group.
Групп пока нет. Выделите статьи и нажмите «Применить модуль к группе». ↔ No groups yet. Select papers and press "Apply a module to the group".
Журнал JSON ↔ JSON journal
Удалить группу и её журнал? ↔ Delete the group and its journal?
Группа не передана. Откройте модуль через «Применить к группе» в библиотеке. ↔ No group passed. Open the module via "Apply to group" in the library.
Запустить ИИ ↔ Run AI
Записать в журнал ↔ Write to journal
ИИ думает… ↔ AI is thinking…
Записано в журнал группы. ↔ Written to the group journal.
Сначала запустите ИИ. ↔ Run the AI first.
ИИ-скрининг группы ↔ AI group screening
ИИ-тематизация группы ↔ AI group theming
ИИ-сводка группы ↔ AI group summary
Как тема графа ↔ As a graph topic
В группу статей ↔ To paper group
Выбрать все ↔ Select all
Снять все ↔ Deselect all
Группа сохранена как тема графа. ↔ Group saved as a graph topic.
Группа: ↔ Group:
Копировать все ↔ Copy all
Bland–Altman: согласие методов ↔ Bland–Altman: method agreement
Fairness: group-метрики ↔ Fairness: group metrics
TOST: эквивалентность различий ↔ TOST: equivalence of differences
SROC-кривая ↔ SROC curve
Анализ шкал ↔ Scale analysis
Дизайн-эффект опросов ↔ Survey design effect
Калибровка: ECE / MCE / Brier ↔ Calibration: ECE / MCE / Brier
Калибровка ↔ Calibration
Метрики ИИ: CI + McNemar ↔ AI metrics: CI + McNemar
Anchor-MCID (необязательно) ↔ Anchor-MCID (optional)
C — сравнение (необязательно) ↔ C — comparison (optional)
O — исход (необязательно) ↔ O — outcome (optional)
P — популяция (термины через ; или ,) ↔ P — population (terms separated by ; or ,)
ICC (внутрикластерная корреляция) ↔ ICC (intraclass correlation)
SD шкалы (базовая) ↔ Scale SD (baseline)
Надёжность r (α или ICC, 0–1) ↔ Reliability r (α or ICC, 0–1)
Граница эквивалентности Δ (SESOI) ↔ Equivalence bound Δ (SESOI)
n (наблюдений) ↔ n (observations)
n (размер выборки) ↔ n (sample size)
k (число studies) ↔ k (number of studies)
Матрица ошибок (одна модель) ↔ Confusion matrix (one model)
Парное сравнение двух моделей (одна выборка) ↔ Paired comparison of two models (one sample)
Минимум (a) ↔ Minimum (a)
Максимум (b) ↔ Maximum (b)
Медиана (m) ↔ Median (m)
Доля p ↔ Proportion p
Значение x ↔ Value x
Дисперсия (SD²) ↔ Variance (SD²)
SD (только для среднего) ↔ SD (mean only)
p (для доли) или среднее ↔ p (for a proportion) or mean
n, среднее, SD ↔ n, mean, SD
Control: до (mean) ↔ Control: pre (mean)
Control: до (SE) ↔ Control: pre (SE)
Control: после (mean) ↔ Control: post (mean)
Control: после (SE) ↔ Control: post (SE)
Treatment: до (mean) ↔ Treatment: pre (mean)
Treatment: до (SE) ↔ Treatment: pre (SE)
Treatment: после (mean) ↔ Treatment: post (mean)
Treatment: после (SE) ↔ Treatment: post (SE)
Тип оценки ↔ Estimate type
Тип исследований ↔ Study type
Без фильтра дизайна ↔ No design filter
Импорт JSON ↔ Import JSON
Открыть граф ↔ Open graph
Войти / открыть библиотеку ↔ Sign in / open library
Да/Нет ↔ Yes/No
Исключить (NOT) ↔ Exclude (NOT)
Нужен вход ↔ Sign-in required
Загрузка группы… ↔ Loading group…
Базы ↔ Databases
Выборка B ↔ Sample B
Название A ↔ Name A
Название B ↔ Name B
Название C ↔ Name C
«-слово» ↔ "-word"
LLM делает краткую сводку группы: общие темы, методы, выводы, пробелы. ↔ The LLM writes a concise group summary: common themes, methods, findings, gaps.
LLM проходит по названиям/аннотациям группы и предлагает include/exclude с причиной. ↔ The LLM goes through the group's titles/abstracts and suggests include/exclude with a reason.
LLM раскладывает группу по темам и предлагает названия кластеров. ↔ The LLM splits the group into topics and suggests cluster names.
Эксклюзив области ↔ Exclusive to the
Метрики ИИ: CI accuracy/precision/recall/F1 + McNemar — litagent ↔ AI metrics: CI + McNemar — litagent
Bland–Altman: согласие методов (bias, LoA) ↔ Bland–Altman: method agreement (bias, LoA)
MCID / SEM / MDC: значимость изменений шкалы ↔ MCID / SEM / MDC: meaningful change of a scale
Значимость изменений шкалы: MCID, SEM, MDC95. ↔ Meaningful change of a scale: MCID, SEM, MDC95.
TOST: эквивалентность / несущественность различий ↔ TOST: equivalence / non-superiority of differences
Две группы и граница ±Δ → два односторонних теста и вывод. ↔ Two groups and a ±Δ bound → two one-sided tests and a conclusion.
Fail-safe N: Rosenthal и Orwin ↔ Fail-safe N: Rosenthal and Orwin
Cramér's V / φ: сила связи в таблицах ↔ Cramér's V / φ: association strength in tables
Таблица частот: строка = строка таблицы, числа через пробел/запятую ↔ Frequency table: row = table row, numbers space/comma separated
Difference-in-Differences (2×2, агрегаты) ↔ Difference-in-Differences (2×2, aggregates)
DiD по агрегатам → ATT, SE, ДИ. ↔ DiD from aggregates → ATT, SE, CI.
Калибровка модели: ECE / MCE / Brier + reliability ↔ Model calibration: ECE / MCE / Brier + reliability
Fairness: group-метрики (DP, EO, equal opportunity) ↔ Fairness: group metrics (DP, EO, equal opportunity)
Строки «group; y; pred» (y, pred ∈ {0,1}) ↔ Rows "group; y; pred" (y, pred ∈ {0,1})
Строки «y; p» (y ∈ {0,1}, p ∈ [0,1]) ↔ Rows "y; p" (y ∈ {0,1}, p ∈ [0,1])
Пары «метод A; метод B» — по строке на наблюдение ↔ Pairs "method A; method B" — one per row
b: модель1 верна, модель2 ошиблась ↔ b: model1 correct, model2 wrong
c: модель2 верна, модель1 ошиблась ↔ c: model2 correct, model1 wrong
Граница SBB ↔ SBB bound
Двусторонняя ↔ Two-sided
назад ↔ back
Всё сохраняется локально в браузере ↔ Everything is saved locally in the browser
Группа = название + слова/фразы. Статья попадает в группу, если найдено ↔ A group = name + words/phrases. A paper joins if any is found
Добавьте исследования и ответьте на сигнальные вопросы каждого домена (Да / Нет / Неясно) ↔ Add studies and answer the signaling questions of each domain (Yes / No / Unclear)
Добавьте исследования и по каждому из 6 QUIPS domains вынесите суждение о риске смещений ↔ Add studies and judge the risk of bias for each of the 6 QUIPS domains
Добавьте исследования и по каждому из 7 доменов вынесите суждение о риске смещений ↔ Add studies and judge the risk of bias for each of the 7 domains
Добавьте исходы (каждый исход — отдельная оценка уверенности в теле доказательств) ↔ Add outcomes (each outcome is a separate body-of-evidence certainty rating)
Заполняйте то, что применимо: для обзорного (scoping) обзора C и S могут быть пустыми ↔ Fill in what applies: for a scoping review C and S may be empty
ИТОГ = max(суждения доменов), порядок: Низкий < Умеренный < Высокий (как в ROBINS) ↔ OVERALL = max(domain judgments), order: Low < Moderate < High (as in ROBINS)
ИТОГ = худший домен: Низкий < Some concerns < Высокий ↔ OVERALL = worst domain: Low < Some concerns < High
Инициация: terminal G·C ΔH=0.1, ΔS=−2.8; A·T ΔH=2.3, ΔS=4.1 ↔ Initiation: terminal G·C ΔH=0.1, ΔS=−2.8; A·T ΔH=2.3, ΔS=4.1
Итог = старт (4 — РКИ, 2 — обсервационные) + Σ понижений + Σ повышений, ограничение 1…4 ↔ Overall = start (4 — RCT, 2 — observational) + Σ downgrades + Σ upgrades, clamped 1…4
Калибровка — litagent ↔ Calibration — litagent
Критические пункты отмечены ↔ Critical items are marked
Неоценённые домены не участвуют в итоге — заполните все 6 доменов ↔ Unassessed domains don't count toward the overall — fill all 6 domains
Обоснование помогает при разногласиях скринеров. Всё сохраняется локально ↔ Rationale helps when screeners disagree. Everything is saved locally
Общего балла QUADAS-2 не имеет — итог показывается как профиль по доменам ↔ QUADAS-2 has no total score — the result is shown as a per-domain profile
Один блок = одно понятие. Синонимы внутри блока (через запятую или с новой строки) ↔ One block = one concept. Synonyms within a block (comma or new line)
Окно: GC% в каждой позиции i..i+окно−1, шаг сдвига ↔ Window: GC% at each position i..i+window−1, step
Отметьте пункт, когда он отражён в рукописи; в поле «Раздел/стр.» укажите, где именно ↔ Mark an item when covered in the manuscript; set the Section/page field to where
Отношение (OR, RR, HR, IRR) ↔ Ratio (OR, RR, HR, IRR)
Пары (y, p) → калибровка и reliability-диаграмма. ↔ (y, p) pairs → calibration and a reliability diagram.
Поиск Cochrane/PubMed — litagent ↔ Cochrane/PubMed search — litagent
Предложить (LLM) ↔ Suggest (LLM)
РИСК по домену: все «Да» → Низкий · любое «Нет» → Высокий · иначе → Неясно ↔ DOMAIN RISK: all "Yes" → Low · any "No" → High · otherwise → Unclear
Рассчитать ↔ Compute
Синонимы перечисляйте через запятую — они попадут в черновик запроса через OR ↔ List synonyms separated by commas — they go into the draft query with OR
Систематические обзоры / мета-анализы ↔ Systematic reviews / meta-analyses
RCT (высокочувствительный фильтр Cochrane) ↔ RCT (Cochrane highly sensitive filter)
Reverse complement = реверс комплемента ↔ Reverse complement = reverse of the complement
SROC-кривая — litagent ↔ SROC curve — litagent
Wilson CI для доли; F1 = 2TP/(2TP+FP+FN), CI — дельта-метод по мультиномиальной ковариации ↔ Wilson CI for a proportion; F1 = 2TP/(2TP+FP+FN), CI via the delta method on multinomial covariance
d = m1−m2;  SE = √(s1²/n1 + s2²/n2)  (Уэлч) ↔ d = m1−m2;  SE = √(s1²/n1 + s2²/n2)  (Welch)
distribution статей по тематическим группам ↔ distribution of papers across topic groups
lib — library size образца (Σ counts) ↔ lib — sample library size (Σ counts)
TPM  = rate / Σrate_образца · 1e6,  rate = count / length_kb ↔ TPM  = rate / Σrate_of_sample · 1e6,  rate = count / length_kb
DEFF_кластер = 1 + (m − 1)·ICC ↔ DEFF_cluster = 1 + (m − 1)·ICC
DEFF_веса   = 1 + CV² ↔ DEFF_weights   = 1 + CV²
DEFF        = DEFF_кластер · DEFF_веса ↔ DEFF        = DEFF_cluster · DEFF_weights
n_eff       = n / DEFF;   SE_дизайн = SE_простой · √DEFF ↔ n_eff       = n / DEFF;   SE_design = SE_naive · √DEFF
SE = √(SE_Tpost² + SE_Tpre² + SE_Cpost² + SE_Cpre²)  (независимые агрегаты) ↔ SE = √(SE_Tpost² + SE_Tpre² + SE_Cpost² + SE_Cpre²)  (independent aggregates)
Salt correction: ΔS += 0.368·(N−1)·ln([Na+], моль/л) ↔ Salt correction: ΔS += 0.368·(N−1)·ln([Na+], mol/L)
up:   p < порог и log2FC ≥ порог FC ↔ up:   p < threshold and log2FC ≥ FC threshold
down: p < порог и log2FC ≤ −порог FC ↔ down: p < threshold and log2FC ≤ −FC threshold
item-total — корреляция пункта с суммой остальных (норма ≥ 0.3) ↔ item-total — correlation of an item with the sum of the rest (norm ≥ 0.3)
(«Неприменимо» исключается из знаменателя) ↔ ("Not applicable" is excluded from the denominator)
(с обоснованием в примечании). Общий итог — худший домен ↔ (with rationale in the note). Overall = worst domain)
. Для PubMed можно выбрать тег поля ↔ . For PubMed you can pick a field tag
(метка необязательна). Размер > 0 — например, объём выборки ↔ (label optional). Size > 0 — e.g. sample volume
Стоп-кодоны: TAA, TAG, TGA → «*» ↔ Stop codons: TAA, TAG, TGA → "*"
Старт: ATG → M ↔ Start: ATG → M
Важно: JBI не предписывает суммарный балл и пороги — проценты и рекомендация здесь лишь условность для обзора. ↔ Note: JBI prescribes no total score or thresholds — percentages and the recommendation here are only a convention for a review.
Всё считается локально в браузере; данные сохраняются между визитами. ↔ Everything is computed locally in the browser; data persists between visits.
Выберите тип исследования и добавьте работы. По каждому пункту официального чеклиста JBI (русский перевод) ↔ Choose the study type and add works. For each item of the official JBI checklist (translation)
Доля = «Да» / («Да» + «Нет» + «Неясно»). ↔ Share = "Yes" / ("Yes" + "No" + "Unclear").
SE ⟷ SD ⟷ CI ⟷ дисперсия ↔ SE ↔ SD ↔ CI ↔ variance
SE ⟷ SD ⟷ CI ⟷ дисперсия — litagent ↔ SE ↔ SD ↔ CI ↔ variance — litagent
Переводы d ⟷ r ⟷ OR ⟷ logOR ⟷ f² ↔ Conversions d ↔ r ↔ OR ↔ logOR ↔ f²
Переводы d ⟷ OR ⟷ logOR не зависят от n. Переводы d ⟷ r и f² ⟷ r используют поправку a. Знак эффекта сохраняется, кроме входа f² (всегда ≥ 0). Ничего не отправляется на сервер. ↔ d ↔ OR ↔ logOR conversions do not depend on n. d ↔ r and f² ↔ r use the correction a. The sign is preserved, except f² input (always ≥ 0). Nothing is sent to a server.
Пары: A↔T (РНК: A↔U), G↔C, R↔Y, M↔K, S↔S, W↔W, B↔V, D↔H, N↔N ↔ Pairs: A↔T (RNA: A↔U), G↔C, R↔Y, M↔K, S↔S, W↔W, B↔V, D↔H, N↔N
Обратный комплемент = реверс комплемента ↔ Reverse complement = reverse of the complement
распределение статей по тематическим группам ↔ distribution of papers across topic groups
lib — размер библиотеки образца (Σ counts) ↔ lib — sample library size (Σ counts)
реверс комплемента ↔ reverse of the complement
(group, y, pred) → метрики по группам и разрывы. ↔ (group, y, pred) → per-group metrics and gaps.
(название, аннотация, ключевые слова, теги); строка ↔ (title, abstract, keywords, tags); a line
2×2 по агрегатам → ATT, SE, ДИ. ↔ 2×2 from aggregates → ATT, SE, CI.
Confidence intervals метрик и парное сравнение моделей для обзоров прикладного ИИ. ↔ Confidence intervals for metrics and paired model comparison for applied AI reviews.
Contingency table → χ², φ, V и сила связи. ↔ Contingency table → χ², φ, V and association strength.
Кнопка «Ссылка» копирует адрес с вашими числами — удобно поделиться с соавторами. ↔ The "Link" button copies a URL with your numbers — handy for sharing with coauthors.
Тип (ДНК/РНК) определяется автоматически по U/T ↔ Type (DNA/RNA) is determined automatically from U/T
разница accuracy ↔ accuracy difference
PICO → запросы для PubMed и Cochrane CENTRAL с фильтрами Cochrane (RCT / систематические обзоры). ↔ PICO → queries for PubMed and Cochrane CENTRAL with Cochrane filters (RCT / systematic reviews).
Это МИНИМАЛЬНЫЙ байес-фактор против H0 среди широкого класса априорных распределений — реальный BF обычно больше (данные ещё сильнее против H0, чем показывает эта граница... наоборот: граница показывает, насколько МАЛО может быть свидетельство против H0). ↔ This is the MINIMUM Bayes factor against H0 across a broad class of priors — the real BF is usually larger (the data are even more against H0 than this bound shows... rather: the bound shows how LITTLE evidence against H0 there can be).
при p < 1/e ≈ 0.368. ↔ when p < 1/e ≈ 0.368.
при p &lt; 1/e ≈ 0.368. ↔ when p &lt; 1/e ≈ 0.368.
ln([Na+], моль/л) ↔ ln([Na+], mol/L)
≥70% — включить; 50–70% — обсудить; <50% — исключить. ↔ ≥70% — include; 50–70% — discuss; <50% — exclude.
≥70% — включить; 50–70% — обсудить; &lt;50% — исключить. ↔ ≥70% — include; 50–70% — discuss; &lt;50% — exclude.
Signaling questions — подсказки (официальные формулировки QUIPS в переводе): они направляют рассуждение, ↔ Signaling questions are prompts (official QUIPS wordings in translation): they guide the reasoning,
Signaling questions — подсказки (официальные формулировки ROBINS-E в переводе): они направляют рассуждение, ↔ Signaling questions are prompts (official ROBINS-E wordings in translation): they guide the reasoning,
Signaling questions — подсказки (официальные формулировки ROBINS-I в переводе): они направляют рассуждение, ↔ Signaling questions are prompts (official ROBINS-I wordings in translation): they guide the reasoning,
но итоговое суждение по домену ставит человек. Общий итог вычисляется автоматически как худший домен. ↔ but the final domain judgment is made by a person. The overall result is computed automatically as the worst domain.
но суждение по домену ставит человек. Общий итог вычисляется автоматически как худший домен. ↔ but the domain judgment is made by a person. The overall result is computed automatically as the worst domain.
по домену вычисляется автоматически; при необходимости переопределите его селектором и обоснуйте в примечании. ↔ per domain is computed automatically; override it with the selector if needed and justify in the note.
по упрощённому официальному алгоритму RoB 2; при необходимости переопределите его вручную ↔ automatically by the simplified official RoB 2 algorithm; override it manually if needed
d > 0 — среднее группы 1 выше. Интерпретация порогов Cohen: 0.2 малый, 0.5 средний, 0.8 большой эффект. ↔ d > 0 — group 1 mean is higher. Cohen thresholds: 0.2 small, 0.5 medium, 0.8 large effect.
d &gt; 0 — среднее группы 1 выше. Интерпретация порогов Cohen: 0.2 малый, 0.5 средний, 0.8 большой эффект. ↔ d &gt; 0 — group 1 mean is higher. Cohen thresholds: 0.2 small, 0.5 medium, 0.8 large effect.
OR < 1 — экспозиция связана с меньшими шансами исхода, OR > 1 — с большими. Если хотя бы одна ячейка нулевая, ко всем клеткам добавляется 0.5 (поправка Haldane–Anscombe). ↔ OR < 1 — exposure is associated with lower odds of the outcome, OR > 1 — with higher. If any cell is zero, 0.5 is added to all cells (Haldane–Anscombe correction).
OR &lt; 1 — экспозиция связана с меньшими шансами исхода, OR &gt; 1 — с большими. Если хотя бы одна ячейка нулевая, ко всем клеткам добавляется 0.5 (поправка Haldane–Anscombe). ↔ OR &lt; 1 — exposure is associated with lower odds of the outcome, OR &gt; 1 — with higher. If any cell is zero, 0.5 is added to all cells (Haldane–Anscombe correction).
up:   p &lt; порог и log2FC ≥ порог FC ↔ up:   p &lt; threshold and log2FC ≥ FC threshold
down: p &lt; порог и log2FC ≤ −порог FC ↔ down: p &lt; threshold and log2FC ≤ −FC threshold
Молодые; 10; 20; 30; 40 ↔ Young; 10; 20; 30; 40
Пожилые; 5; 15; 20; 30 ↔ Elderly; 5; 15; 20; 30
название; TP; FP; FN; TN ↔ name; TP; FP; FN; TN
название; x успехов; n ↔ name; x successes; n
«No information»: если все домены НИ — итог НИ; иначе худший среди оценённых доменов с пометкой о числе НИ. ↔ "No information" (NI): if all domains are NI — overall NI; otherwise the worst among assessed domains, with a note of the NI count.
Варианты, дающие звезду, отмечены ★. Домен «Comparability» даёт до 2 звёзд, остальные — по одной. ↔ Options that earn a star are marked ★. "Comparability" gives up to 2 stars, other domains — one each.
Выберите дизайн: РКИ стартует с «Высокой» (4), обсервационные исследования — с «Низкой» (2). ↔ Choose the design: an RCT starts at "High" (4), observational studies — at "Low" (2).
Высокое: 0 критических недостатков и ≤1 слабости · Умеренное: 0 критических, >1 слабости · Низкое: ровно 1 critical flaw · Critically low: >1 критического недостатка. ↔ High: 0 critical flaws and ≤1 weakness · Moderate: 0 critical, >1 weaknesses · Low: exactly 1 critical flaw · Critically low: >1 critical flaws.
Высокое: 0 критических недостатков и ≤1 слабости · Умеренное: 0 критических, &gt;1 слабости · Низкое: ровно 1 critical flaw · Critically low: &gt;1 критического недостатка. ↔ High: 0 critical flaws and ≤1 weakness · Moderate: 0 critical, &gt;1 weaknesses · Low: exactly 1 critical flaw · Critically low: &gt;1 critical flaws.
Для первых трёх доменов отдельно оцените applicability (озабоченность соответствием цели обзора). ↔ For the first three domains also rate applicability (concern about fit to the review objective).
Добавьте исследования и для каждого пункта выберите формулировку, которая лучше всего описывает работу. ↔ Add studies and for each item choose the wording that best describes the work.
Добавьте исследования и ответьте на сигнальные вопросы каждого домена. Суждение домена вычисляется ↔ Add studies and answer the signaling questions of each domain. The domain judgment is computed
Добавьте исследования и по каждому из 6 QUIPS domains вынесите суждение о риске смещений. ↔ Add studies and judge the risk of bias for each of the 6 QUIPS domains.
Добавьте обзоры и ответьте на 16 AMSTAR 2 items: Да / Partially yes / Нет (для пунктов 11, 12, 15 также «No meta-analysis»). ↔ Add reviews and answer the 16 AMSTAR 2 items: Yes / Partially yes / No (items 11, 12, 15 also allow "No meta-analysis").
Если все ответы «No information» — итог «No information». Переопределения участвуют в итоге. ↔ If all answers are "No information" — the overall is "No information". Overrides count toward the overall.
Зафиксируйте порог качества в протоколе заранее; для формального подхода используйте стандарты AHRQ (Good/Fair/Poor) по доменам. ↔ Set the quality threshold in the protocol upfront; for a formal approach use AHRQ standards (Good/Fair/Poor) per domain.
Зафиксируйте правило включения в протоколе заранее; при пограничных случаях принимайте решение командой. ↔ Set the inclusion rule in the protocol upfront; decide borderline cases as a team.
ИТОГ = max(суждения доменов), порядок: Низкий < Умеренный < Высокий (как в ROBINS). ↔ OVERALL = max(domain judgments), order: Low < Moderate < High (as in ROBINS).
ИТОГ = max(суждения доменов), порядок: Низкий &lt; Умеренный &lt; Высокий (как в ROBINS). ↔ OVERALL = max(domain judgments), order: Low &lt; Moderate &lt; High (as in ROBINS).
ИТОГ = max(суждения доменов), порядок: Низкий < Умеренный < Серьёзный < Критический. ↔ OVERALL = max(domain judgments), order: Low < Moderate < Serious < Critical.
ИТОГ = max(суждения доменов), порядок: Низкий &lt; Умеренный &lt; Серьёзный &lt; Критический. ↔ OVERALL = max(domain judgments), order: Low &lt; Moderate &lt; Serious &lt; Critical.
ИТОГ = худший домен: Низкий < Some concerns < Высокий. ↔ OVERALL = worst domain: Low < Some concerns < High.
ИТОГ = худший домен: Низкий &lt; Some concerns &lt; Высокий. ↔ OVERALL = worst domain: Low &lt; Some concerns &lt; High.
Критический недостаток = критический пункт с «Нет». Некритическая слабость = «Нет» или «Partially yes» (кроме критических «Нет»). ↔ A critical flaw = a critical item answered "No". A non-critical weakness = "No" or "Partially yes" (except critical "No").
Левосторонняя (OR &lt; 1) ↔ Left-sided (OR &lt; 1)
Правосторонняя (OR &gt; 1) ↔ Right-sided (OR &gt; 1)
Оригинальная шкала не задаёт валидированных порогов по сумме звёзд — эти полосы лишь распространённая условность. ↔ The original scale sets no validated thresholds on the star sum — these bands are just a common convention.
Парные измерения двух методов → bias, LoA, пропорциональное смещение, график. ↔ Paired measurements of two methods → bias, LoA, proportional bias, plot.
Первой подошедшей группе статья обязана цветом и местом в графе. Ручные правки сильнее правил. ↔ A paper takes its color and place in the graph from the first matching group. Manual edits outrank rules.
По 5 доменам понижения выберите «не снижать / −1 / −2», для обсервационных доступны 3 домена повышения. ↔ For the 5 downgrade domains choose "no downgrade / −1 / −2"; observational studies also have 3 upgrade domains.
Повышения применяются только к обсервационным исследованиям. 4 → Высокая, 3 → Умеренная, 2 → Низкая, 1 → Very low. ↔ Upgrades apply to observational studies only. 4 → High, 3 → Moderate, 2 → Low, 1 → Very low.
Психометрика для обзоров доказательной психологии. ↔ Psychometrics for evidence-based psychology reviews.
Пункты 12 и 22 — дополнительные (critical appraisal), для scoping-обзора необязательны и не входят в прогресс. ↔ Items 12 and 22 are extra (critical appraisal), optional for scoping reviews and not counted in progress.
Ранги усредняются при связях, σ учитывает поправку на связи. p считается по нормальному приближению; при n<20 в любой группе оно грубое — интерпретируйте осторожно. ↔ Ranks are averaged for ties, σ includes the tie correction. p uses the normal approximation; with n<20 in any group it is crude — interpret with care.
Ранги усредняются при связях, σ учитывает поправку на связи. p считается по нормальному приближению; при n&lt;20 в любой группе оно грубое — интерпретируйте осторожно. ↔ Ranks are averaged for ties, σ includes the tie correction. p uses the normal approximation; with n&lt;20 in any group it is crude — interpret with care.
Реверс: x' = min + max − x. α — внутренняя согласованность; ω — надёжность однофакторной модели; ↔ Reverse: x' = min + max − x. α is internal consistency; ω is single-factor reliability;
Сколько нулевых studies «в ящике стола» обнулят эффект. ↔ How many null studies "in the file drawer" would zero the effect.
Собрать запросы ↔ Build queries
Среднее 1 ↔ Mean 1
Среднее 2 ↔ Mean 2
Среднее m₂ ↔ Mean m₂
Среднее μ ↔ Mean μ
Средний z (для Rosenthal, необяз.) ↔ Mean z (for Rosenthal, optional)
Средний эффект d ↔ Mean effect d
Страницы (100-105) ↔ Pages (100-105)
Строки можно переименовывать и удалять; «прочее» — для языка публикации, года, типа текста. ↔ Rows can be renamed and deleted; "other" is for publication language, year, text type.
Термины PICO объединяются ИЛИ внутри блока и И между блоками; в PubMed добавляются [tiab]/[mh], в CENTRAL — title/abstract keyword. ↔ PICO terms are joined by OR within a block and by AND between blocks; PubMed adds [tiab]/[mh], CENTRAL uses title/abstract keyword.
Только CENTRAL ↔ CENTRAL only
Только PubMed ↔ PubMed only
Учёт кластеризации и взвешивания при пулинге опросных данных. ↔ Clustering and weighting when pooling survey data.
Фильтр RCT — высокочувствительная стратегия Cochrane (HSSS); фильтр обзоров — по publication type и title/abstract. ↔ The RCT filter is the Cochrane highly sensitive search strategy (HSSS); the reviews filter uses publication type and title/abstract.
Целевой (тривиальный) d для Orwin ↔ Target (trivial) d for Orwin
Частоты — неотрицательные числа (целые для классического критерия). Если более 20% ожидаемых частот <5 или любая <1, χ²-приближение ненадёжно: для 2×2 используйте точный критерий Фишера. ↔ Counts are non-negative numbers (integers for the classical test). If more than 20% of expected counts are <5 or any is <1, the χ² approximation is unreliable: for 2×2 use Fisher's exact test.
Частоты — неотрицательные числа (целые для классического критерия). Если более 20% ожидаемых частот &lt;5 или любая &lt;1, χ²-приближение ненадёжно: для 2×2 используйте точный критерий Фишера. ↔ Counts are non-negative numbers (integers for the classical test). If more than 20% of expected counts are &lt;5 or any is &lt;1, the χ² approximation is unreliable: for 2×2 use Fisher's exact test.
Черновик — отправная точка: доработайте синтаксис под базу (PubMed, Scopus…) ↔ Draft — a starting point: refine the syntax for the database (PubMed, Scopus…)
Шаблон: PRISMA 2020 (Page MJ et al., BMJ 2021;372:n71). ↔ Template: PRISMA 2020 (Page MJ et al., BMJ 2021;372:n71).
Экспозиция + ↔ Exposure +
Экспозиция − ↔ Exposure −
Экспорт JSON ↔ Export JSON
в модуле «Search query builder». ↔ in the "Search query builder" module.
включить / исключить статьи внутри каждой темы ↔ include / exclude papers within each topic
возможно · ↔ possible ·
выберите ответ: Да / Нет / Неясно / Неприменимо. Доля «Да» считается только среди применимых пунктов ↔ choose an answer: Yes / No / Unclear / Not applicable. The "Yes" share counts only applicable items
запрещает попадание. ↔ blocks matching.
из слов ↔ from its words
объединяются через ↔ are joined by
итог: ↔ overall:
любое ↔ any
напр. 3.0 ↔ e.g. 3.0
напр. 5 ↔ e.g. 5
правила + ручное включение/исключение · для графа статей ↔ rules + manual include/exclude · for the paper graph
слова с «MeSH» попадут в запрос как термины MeSH. ↔ words with "MeSH" go into the query as MeSH terms.
эквивалентность, если оба односторонних p < α (90% ДИ внутри ±Δ) ↔ equivalence if both one-sided p < α (90% CI within ±Δ)
эквивалентность, если оба односторонних p &lt; α (90% ДИ внутри ±Δ) ↔ equivalence if both one-sided p &lt; α (90% CI within ±Δ)
← Каталог ↔ ← Catalog
FASTA-заголовки (строки с «>») отбрасываются; пробелы, переносы и регистр нормализуются. ↔ FASTA headers (lines with "&gt;") are dropped; spaces, line breaks and case are normalized.
FASTA-заголовки (строки с «&gt;») отбрасываются; пробелы, переносы и регистр нормализуются. ↔ FASTA headers (lines with "&gt;") are dropped; spaces, line breaks and case are normalized.
(метка необязательна). Размер &gt; 0 — например, объём выборки ↔ (label optional). Size &gt; 0 — e.g. sample volume
&lt;50%: исключить ↔ &lt;50%: exclude
OR &lt; 1 — экспозиция связана с меньшими шансами исхода, OR &gt; 1 — с большими. Если хотя бы одна ячейка нулевая, ко всем клеткам добавляется 0.5 (поправка Холдейна–Анскомба). ↔ OR &lt; 1 — exposure is associated with lower odds of the outcome, OR &gt; 1 — with higher. If any cell is zero, 0.5 is added to all cells (Haldane–Anscombe correction).
ориентир Rosenthal: Nfs > 5k + 10 — устойчиво к «ящику стола» ↔ Rosenthal benchmark: Nfs > 5k + 10 — robust to the file drawer
ориентир Rosenthal: Nfs &gt; 5k + 10 — устойчиво к «ящику стола» ↔ Rosenthal benchmark: Nfs &gt; 5k + 10 — robust to the file drawer
Сколько нулевых исследований «в ящике стола» обнулят эффект. ↔ How many null studies "in the file drawer" would zero the effect.
Варианты, дающие звезду, отмечены ★. Домен «Сопоставимость» даёт до 2 звёзд, остальные — по одной. ↔ Options that earn a star are marked ★. The "Comparability" domain gives up to 2 stars, the others one each.
Сигнальные вопросы — подсказки (официальные формулировки ROBINS-I в переводе): они направляют рассуждение, ↔ Signaling questions are prompts (official ROBINS-I wordings in translation): they guide the reasoning,
Сигнальные вопросы — подсказки (официальные формулировки ROBINS-E в переводе): они направляют рассуждение, ↔ Signaling questions are prompts (official ROBINS-E wordings in translation): they guide the reasoning,
Сигнальные вопросы — подсказки (официальные формулировки QUIPS в переводе): они направляют рассуждение, ↔ Signaling questions are prompts (official QUIPS wordings in translation): they guide the reasoning,
Добавьте исследования и по каждому из 6 доменов QUIPS вынесите суждение о риске смещений. ↔ Add studies and judge the risk of bias for each of the 6 QUIPS domains.
Добавьте исследования и по каждому из 7 доменов вынесите суждение о риске смещений. ↔ Add studies and judge the risk of bias for each of the 7 domains.
Добавьте обзоры и ответьте на 16 пунктов AMSTAR 2: Да / Частично да / Нет (для пунктов 11, 12, 15 также «Нет мета-анализа»). ↔ Add reviews and answer the 16 AMSTAR 2 items: Yes / Partially yes / No (items 11, 12, 15 also allow "No meta-analysis").
Критический недостаток = критический пункт с «Нет». Некритическая слабость = «Нет» или «Частично да» (кроме критических «Нет»). ↔ A critical flaw = a critical item answered "No". A non-critical weakness = "No" or "Partially yes" (except critical "No").
Высокое: 0 критических недостатков и ≤1 слабости · Умеренное: 0 критических, >1 слабости · Низкое: ровно 1 критический недостаток · Критически низкое: >1 критического недостатка. ↔ High: 0 critical flaws and ≤1 weakness · Moderate: 0 critical, >1 weaknesses · Low: exactly 1 critical flaw · Critically low: >1 critical flaws.
Высокое: 0 критических недостатков и ≤1 слабости · Умеренное: 0 критических, &gt;1 слабости · Низкое: ровно 1 критический недостаток · Критически низкое: &gt;1 критического недостатка. ↔ High: 0 critical flaws and ≤1 weakness · Moderate: 0 critical, &gt;1 weaknesses · Low: exactly 1 critical flaw · Critically low: &gt;1 critical flaws.
Доверительные интервалы метрик и парное сравнение моделей для обзоров прикладного ИИ. ↔ Confidence intervals for metrics and paired model comparison for applied AI reviews.
ИТОГ = худший домен: Низкий < Некоторые опасения < Высокий. ↔ OVERALL = worst domain: Low < Some concerns < High.
ИТОГ = худший домен: Низкий &lt; Некоторые опасения &lt; Высокий. ↔ OVERALL = worst domain: Low &lt; Some concerns &lt; High.
Если все ответы «Нет информации» — итог «Нет информации». Переопределения участвуют в итоге. ↔ If all answers are "No information" — the overall is "No information". Overrides count toward the overall.
«Нет информации»: если все домены НИ — итог НИ; иначе худший среди оценённых доменов с пометкой о числе НИ. ↔ "No information" (NI): if all domains are NI — overall NI; otherwise the worst among assessed domains, with a note of the NI count.
Повышения применяются только к обсервационным исследованиям. 4 → Высокая, 3 → Умеренная, 2 → Низкая, 1 → Очень низкая. ↔ Upgrades apply to observational studies only. 4 → High, 3 → Moderate, 2 → Low, 1 → Very low.
Инициация: терминальный G·C ΔH=0.1, ΔS=−2.8; A·T ΔH=2.3, ΔS=4.1 ↔ Initiation: terminal G·C ΔH=0.1, ΔS=−2.8; A·T ΔH=2.3, ΔS=4.1
Уоллес (≤13 нт): Tm = 2·(A+T) + 4·(G+C) ↔ Wallace (≤13 nt): Tm = 2·(A+T) + 4·(G+C)
Солевая поправка: ΔS += 0.368·(N−1)·ln([Na+], моль/л) ↔ Salt correction: ΔS += 0.368·(N−1)·ln([Na+], mol/L)
Поддерживаются IUPAC-коды вырожденности: R,Y,M,K,S,W,B,D,H,V,N. ↔ IUPAC degeneracy codes are supported: R,Y,M,K,S,W,B,D,H,V,N.
Таблица сопряжённости → χ², φ, V и сила связи. ↔ Contingency table → χ², φ, V and association strength.
k (число исследований) ↔ k (number of studies)
Для первых трёх доменов отдельно оцените применимость (озабоченность соответствием цели обзора). ↔ For the first three domains also rate applicability (concern about fit to the review objective).
Ссылка: Aromataris E, Munn Z (ред.). JBI Manual for Evidence Synthesis, 2024; критические чеклисты JBI. ↔ Reference: Aromataris E, Munn Z (eds.). JBI Manual for Evidence Synthesis, 2024; JBI critical appraisal checklists.
Ссылка: Sterne JAC et al. RoB 2: a revised tool for assessing risk of bias in randomised trials. BMJ 2019;366:l4898. Оценивайте риск смещений для конкретного исхода и сравнения. ↔ Reference: Sterne JAC et al. RoB 2: a revised tool for assessing risk of bias in randomised trials. BMJ 2019;366:l4898. Assess risk of bias for a specific outcome and comparison.
в модуле «Конструктор поисковых запросов». ↔ in the "Search query builder" module.
Некорректные пороги: нужно |log2FC| > 0 и 0 < p < 1 ↔ Invalid thresholds: need |log2FC| > 0 and 0 < p < 1
Пропущено строк:  ↔ Skipped rows: 
— нужны числа x, y и размер > 0. ↔ — need numbers x, y and size > 0.
— нужны эффект и границы ДИ (hi ≥ lo). ↔ — need the effect and CI bounds (hi ≥ lo).
— некорректные числа или ДИ. ↔ — invalid numbers or CI.
— нужны корректные счётчики (0 ≤ события ≤ n, n > 0). ↔ — need valid counts (0 ≤ events ≤ n, n > 0).
Каждая строка — два числа. ↔ Each row — two numbers.
Заметная связь разности со средним — возможно пропорциональное смещение; рассмотрите регрессионные LoA. ↔ Noticeable association of the difference with the mean — possible proportional bias; consider regression-based LoA.
Пропорциональное смещение не выражено. ↔ Proportional bias is not present.
Каждая строка: y ∈ {0,1}, p ∈ [0,1]. ↔ Each row: y ∈ {0,1}, p ∈ [0,1].
Каждая строка: group; y; pred. ↔ Each row: group; y; pred.
y и pred ∈ {0,1}. ↔ y and pred ∈ {0,1}.
Таблица неровная или есть отрицательные/нечисловые. ↔ The table is ragged or has negative/non-numeric values.
Сумма частот >0. ↔ Sum of counts > 0.
Rosenthal Nfs выше порога 5k+10 — эффект устойчив к неопубликованным нулевым. ↔ Rosenthal Nfs is above the 5k+10 benchmark — the effect is robust to unpublished nulls.
Rosenthal Nfs ниже порога 5k+10 — возможна уязвимость к «ящику стола». ↔ Rosenthal Nfs is below the 5k+10 benchmark — the file-drawer concern applies.
n<20 хотя бы в одной группе: нормальное приближение грубое — для малых выборок используйте точный критерий ↔ n<20 in at least one group: the normal approximation is crude — for small samples use the exact test
Надёжность r в [0,1]. ↔ Reliability r must be in [0,1].
Эквивалентность подтверждена: оба односторонних p < α, 90% ДИ внутри ±Δ. ↔ Equivalence demonstrated: both one-sided p < α, 90% CI within ±Δ.
Эквивалентность НЕ подтверждена на этой границе Δ. ↔ Equivalence NOT demonstrated at this Δ bound.
The overall rating appears once all 16 пунктов. ↔ The overall rating appears once all 16 items are answered.
Reliability is low (α<0.6): пересмотрите пункты. ↔ Reliability is low (α<0.6): revise the items.
Need at least 10 пар. ↔ Need at least 10 pairs.
Need at least 2 строки. ↔ Need at least 2 rows.
Need at least 4 строки. ↔ Need at least 4 rows.
Нужно минимум 4 строки. ↔ Need at least 4 rows.
Малая выборка (n < 30): интервал опирается на предположение о приблизительной нормальности данных. ↔ Small sample (n < 30): the interval relies on approximate normality of the data.
Малая выборка (n < 30): ДИ среднего опирается на предположение о приблизительной нормальности данных. ↔ Small sample (n < 30): the mean CI relies on approximate normality of the data.
Малая выборка (n<15): приближения Hozo грубые, интерпретируйте осторожно. ↔ Small sample (n<15): the Hozo approximations are crude — interpret with care.
Малая выборка (n < 30): пересчёт из ДИ чувствителен к тому, какое распределение использовали авторы (t или z). ↔ Small sample (n < 30): the CI back-conversion is sensitive to which distribution the authors used (t or z).
Малая выборка (n<30): t-тест чувствителен к ненормальности данных — проверьте распределение или используйте Манна–Уитни. ↔ Small sample (n<30): the t-test is sensitive to non-normality — check the distribution or use Mann–Whitney.
SD ≈ √[(a²+2am+2m²+2mb+b²)/8 − (a+2m+b)²/16]  (Hozo et al., 2005; при n≤15) ↔ SD ≈ √[(a²+2am+2m²+2mb+b²)/8 − (a+2m+b)²/16]  (Hozo et al., 2005; for n≤15)
mean ≈ (a + 2m + b)/4  (Hozo/Luo; при 15<n≤70 близко к медиане) ↔ mean ≈ (a + 2m + b)/4  (Hozo/Luo; for 15<n≤70 close to the median)
Дубликатов не найдено — все  ↔ No duplicates found — all 
записей уникальны. ↔ records are unique.
Отброшено p вне (0; 0.05]:  ↔ Dropped p outside (0; 0.05]: 
— p-curve использует только значимые. ↔ — p-curve uses only significant ones.
ячеек <5 ↔ cells <5
, есть <1 ↔ , some <1
χ²-приближение ненадёжно. Для 2×2 используйте точный критерий Фишера ↔ the χ² approximation is unreliable. For 2×2 use Fisher's exact test
Мало диссонантных пар (n<25): используйте точное p, χ²-приближение ненадёжно ↔ Few discordant pairs (n<25): use the exact p; the χ² approximation is unreliable
FASTA-заголовки отбрасываются, пробелы и переносы убираются, регистр нормализуется. ↔ FASTA headers are dropped; spaces and line breaks are removed, case is normalized.
Допустимы только A, C, G, T. ↔ Only A, C, G, T are allowed.
Уоллес применим к праймерам ≤13 нт; nearest-neighbor — от 2 нт. ↔ Wallace applies to primers ≤13 nt; nearest-neighbor — from 2 nt.
Tm Уоллес:  ↔ Tm Wallace: 
нечисловые или разной длины ↔ non-numeric or of differing lengths
метод_A ↔ Method A
метод_B ↔ Method B
разность ↔ difference
наклон ↔ slope
SD_разностей ↔ SD of differences
LoA_верхн ↔ LoA upper
LoA_нижн ↔ LoA lower
DEFF_кластер ↔ DEFF_cluster
DEFF_веса ↔ DEFF_weights
SE_дизайн ↔ SE_design
SE_простой ↔ SE_naive
n_эффективный ↔ n_eff
множитель_SE ↔ SE_multiplier
ДИ_верхн ↔ CI_upper
ДИ_нижн ↔ CI_lower
бин_верхн ↔ bin_upper
бин_нижн ↔ bin_lower
доля_отбора ↔ selection rate
точность ↔ accuracy
уверенность ↔ confidence
доли ↔ proportions
база ↔ database
запрос ↔ query
реверс ↔ reverse
пункт ↔ item
слабая ↔ weak
сильная ↔ strong
пренебрежимая ↔ negligible
интерпретация ↔ interpretation
% ДИ ↔ % CI
Отношение [ ↔ Ratio [
Эффект [ ↔ Effect [
риск смещения ↔ risk of bias
Низкий: {n} · Высокий: {n} · Неясно: {n} ↔ Low: {n} · High: {n} · Unclear: {n}
· не оценено: {n} ↔ · unassessed: {n}
вручную: {} ↔ manual: {}
Группа: {} · {} статей ↔ Group: {} · {} papers
· статей: ↔ · papers:
· связей: ↔ · ties:
Тема ↔ Topic
Темы × источники ↔ Topics × sources
Пересечения тем ↔ Topic overlaps
без года ↔ no year
Сводка по темам ↔ Topic summary
Создайте их в модуле «Тематические группы» или в графе библиотеки (кнопка «🎨 Темы»). ↔ Create them in the "Topic groups" module or in the library graph (the "🎨 Topics" button).
Групп нет — создайте первую. ↔ No groups yet — create the first one.
Ничего не нашлось вне этой группы. ↔ Nothing was found outside this group.
(меняются в конфиге) ↔ (changed in the config page)
Заметки для модели: ↔ Notes for the model:
сообщ. · ↔ msgs ·
· найдено: ↔ · found:
» сохранён ↔ » saved
и включён ↔ and enabled
Занято {} из {} · ↔ Used {} of {} ·
занято {} · квота {} ↔ used {} · quota {}
повторов {n} ↔ retries {n}
доп. {n} ↔ supp. {n}
только PDF ↔ PDF only
группа не выбрана ↔ no group selected
не найден ↔ not found
проверяю… ↔ checking…
качаю… ↔ downloading…
Группа создана: {n} статей. ↔ Group created: {n} papers.
URL must start with http:// или https:// ↔ URL must start with http:// or https://
Вставьте URL supplement file. ↔ Paste the supplement file URL.
текст ↔ text
LLM: эвристика ↔ LLM: heuristic
Сначала рассчитайте. ↔ Compute first.
пара ↔ pair
пары ↔ pairs
Группы ↔ Groups
Показать все темы ↔ Show all topics
Итог появляется после заполнения всех 16 пунктов. ↔ The overall rating appears once all 16 items are answered.
Итог появится после заполнения всех 16 пунктов. ↔ The overall rating appears once all 16 items are answered.
показаны первые 300 из ↔ showing first 300 of
Столбец {n} ↔ Column {n}
мой ↔ mine
URL должен начинаться с http:// или https:// ↔ URL must start with http:// or https://
Вставьте URL файла доп. материалов. ↔ Paste the supplement file URL.
Малая выборка (n < 20 в группе): нормальное приближение для ДИ(d) грубое, интерпретируйте осторожно. ↔ Small sample (n < 20 in a group): the normal approximation for CI(d) is crude — interpret with care.
Мало успехов или неудач (< 5): нормальное приближение (Wald) ненадёжно. ↔ Few successes or failures (< 5): the normal (Wald) approximation is unreliable.
Надёжность низкая (α<0.6): пересмотрите пункты. ↔ Reliability is low (α<0.6): revise the items.
Нужно минимум 10 пар. ↔ Need at least 10 pairs.
Нужно минимум 2 строки. ↔ Need at least 2 rows.
Сначала соберите запросы. ↔ Build queries first.
Целевой d должен быть между 0 и |d̄|. ↔ Target d must be between 0 and |d̄|.
б/г ↔ n/a
мост недоступен ↔ bridge unavailable
не применимо (>13 нт) ↔ not applicable (>13 nt)
{n} записей ↔ {n} records
· {} статей ↔ · {} papers
alpha_без_пункта ↔ alpha_without_item
разрыв ↔ gap
Р/П ↔ App
— проверьте формат и диапазон p (0; 1]. ↔ — check the format and the p range (0; 1].
— некорректные числа или p вне (0; 1]. ↔ — invalid numbers or p outside (0; 1].
— некорректные числа или размер ≤ 0. ↔ — invalid numbers or size ≤ 0.
Низкий: ↔ Low:
Высокий: ↔ High:
Неясно: ↔ Unclear:
{n} модулей · {n} эксклюзивных ↔ {n} modules · {n} exclusive
URL файла доп. материалов ↔ Supplement file URL
Задача завершена. ↔ Task finished.

Хранилище: {} / {} ({}%) ↔ Storage: {} / {} ({}%)
Хранилище: {} / {} ↔ Storage: {} / {}
Хранилище: {} · без лимита ↔ Storage: {} · unlimited
узлов: {n} · связей: {n} ↔ nodes: {n} · links: {n}
(показаны первые 220) ↔ (first 220 shown)
· тем: {n} ↔ · topics: {n}
Связь удалена. ↔ Link removed.
Доп. материалы: +{n} ↔ Supplements: +{n}
Кликните статью, чтобы увидеть детали ↔ Click a paper to see details
предсказательный интервал (t-распределение, df = k−2) ↔ prediction interval (t-distribution, df = k−2)
Доверительные интервалы — {n}% ↔ Confidence intervals — {n}%
Отчётов к удалению: {n}. Файлы runs/ будут удалены с диска. Статьи и индекс не затрагиваются. Это необратимо. ↔ Runs to delete: {n}. The runs/ files will be removed from disk. Papers and the index are untouched. This is irreversible.
Сайт «{}» сохранён и включён. ↔ Site "{}" saved and enabled.
Записи из баз данных и регистров* ↔ Records from databases and registers*
α (хорошая) ↔ α (good)
α (приемлемая) ↔ α (acceptable)
α (сомнительная) ↔ α (doubtful)
α (низкая) ↔ α (low)
α (отличная (возможна избыточность пунктов)) ↔ α (excellent — possible item redundancy)
ATT и SE ↔ ATT and SE
CI доли/среднего с учётом дизайна ↔ Design-adjusted CI for proportion/mean
CI разницы accuracy ↔ CI for accuracy difference
DEFF кластеризации и весов ↔ DEFF for clustering and weights
F1 CI дельта-методом ↔ F1 CI via the delta method
McNemar для парных моделей ↔ McNemar for paired models
PICO → булев запрос ↔ PICO → boolean query
PubMed + CENTRAL синтаксис ↔ PubMed + CENTRAL syntax
accuracy/TPR/FPR/PPV по группам ↔ accuracy/TPR/FPR/PPV per group
bias и LoA ↔ bias and LoA
reliability-диаграмма ↔ reliability diagram
α Кронбаха и α-без-пункта ↔ Cronbach's α and α-without-item
φ и Cramér's V ↔ φ and Cramér's V
χ² и p ↔ χ² and p
ω Макдональда (1 фактор) ↔ McDonald's ω (1 factor)
Гистограмма p ↔ p-value histogram
ДИ (RBG) ↔ CI (RBG)
Дисперсия → SD: SD = √var ↔ Variance → SD: SD = √var
ИИ над группой ↔ AI over the group
Инфляция SE (√DEFF) ↔ SE inflation (√DEFF)
Копирование запросов ↔ Copy queries
Матрица ошибок → метрики ↔ Confusion matrix → metrics
Матрица пересечений тем ↔ Topic overlap matrix
Подсказки по отчётности ↔ Reporting guidance
Покрытие библиотеки ↔ Library coverage
Правила подбора с запретами ↔ Selection rules with exclusions
Предложения тем от LLM ↔ LLM topic suggestions
Предпросмотр совпадений ↔ Match preview
Предупреждения о надёжности ↔ Reliability warnings
Применение в графе статей ↔ Applied in the paper graph
Причина исключения ↔ Exclusion reason
Реверс-пункты (min+max−x) ↔ Reverse-scored items (min+max−x)
Решения включить/исключить ↔ Include/exclude decisions
Решения хранятся локально ↔ Decisions stored locally
Ручное включение/исключение ↔ Manual include/exclude
Сводка по темам с долями ↔ Topic summary with shares
Сигнальные вопросы Да/Нет/Неясно ↔ Signaling questions Yes/No/Unclear
Средние/SD пунктов ↔ Item means/SDs
Счётчики и прогресс по темам ↔ Counters and progress per topic
Фильтр RCT (Cochrane HSSS) ↔ RCT filter (Cochrane HSSS)
Фильтр нерешённых ↔ Unresolved filter
Фильтр систематических обзоров ↔ Systematic review filter
Экспорт .txt ↔ .txt export
Экспорт CSV и Markdown ↔ CSV and Markdown export
Экспорт и импорт JSON ↔ JSON export and import
Эффективный n ↔ Effective n
граница ±Δ (SESOI) ↔ ±Δ bound (SESOI)
график Bland–Altman ↔ Bland–Altman plot
два односторонних t ↔ two one-sided t-tests
запись в журнал ↔ journal entry
интерпретация по df* ↔ interpretation by df*
мост к группе ↔ group bridge
порог 5k+10 ↔ 5k+10 threshold
пропорциональное смещение ↔ proportional bias
{} и I² = {} ↔ {} and I² = {}
приведён {}% предсказательный интервал ↔ a {}% prediction interval is given
[{}] найдено {}, взято {}, после фильтра {} ↔ [{}] found {}, taken {}, after filter {}
[{}] OK найдено {}, первая: {} ↔ [{}] OK found {}, first: {}
[{}] ошибка: {} ↔ [{}] error: {}
[{}] пропуск: {} ↔ [{}] skipped: {}
[{}] СТОП: {} ↔ [{}] STOP: {}
[{}] сырой запрос не сработал ({}), повтор со стандартным ↔ [{}] raw query failed ({}), retrying with the standard one
[{}] недоступен: {} ↔ [{}] unavailable: {}
[{}] неизвестный источник; доступны: {} ↔ [{}] unknown source; available: {}
[{}] пользовательский сайт пропущен: имя занято встроенным или запрещённым источником ↔ [{}] custom site skipped: the name is taken by a built-in or forbidden source
[{}] пользовательский сайт пропущен: {} ↔ [{}] custom site skipped: {}
Итог скачивания: {} ↔ Download summary: {}
Скачиваю выбранные статьи ({} из {}), только легальные OA-копии: ↔ Downloading the selected papers ({} of {}), only legal OA copies:
новых кандидатов: {} ↔ new candidates: {}
Квота хранилища исчерпана — скачивание остановлено. ↔ Storage quota exhausted — download stopped.
глубже источники ничего не дают — останавливаюсь. ↔ sources give nothing deeper — stopping.
лимит на источник: {} ↔ per-source limit: {}
оставлено {} из {} ↔ kept {} of {}
… ещё {} ↔ … {} more
PMC: найдено {}, взято {} ↔ PMC: found {}, taken {}
PMC не знает поля {}; повтор запроса без тегов ↔ PMC doesn't know fields {}; retrying the query without tags
PMC-часть не сработала: {} ↔ The PMC part failed: {}
Фильтр релевантности LLM (порог {}) для {} записей… ↔ LLM relevance filter (threshold {}) for {} records…
Прервано. Скачанное сохранено; повторный запуск пропустит уже скачанное. ↔ Interrupted. What was downloaded is saved; a rerun skips already downloaded files.
Раунд {}: [{}] {} ↔ Round {}: [{}] {}
запрос: {} ↔ query: {}
источники: {} ↔ sources: {}
Ручной режим: {} запрос(ов), источники: {}, лимит {}/источник ↔ Manual mode: {} queries, sources: {}, limit {} per source
План [{}]: {} ↔ Plan [{}]: {}
ревью LLM: {} — {} ↔ LLM review: {} — {}
ревью пропущено: {} ↔ review skipped: {}
фильтр: пакет {} пропущен ({}) ↔ filter: package {} skipped ({})
Скачивание заняло {} с (потоков: {}; запросов: {} ↔ Download took {} s (workers: {}; requests: {}
HTTP {} от {}, пауза {} с ↔ HTTP {} from {}, pausing {} s
Пресет «{}» ({}) применён; параметры из формы главнее. ↔ Preset "{}" ({}) applied; form parameters take precedence.
Пресет «{}» сохранён в {}. ↔ Preset "{}" saved to {}.
Пресет «{}» обновлён в {}. ↔ Preset "{}" updated in {}.
Библиотека: {} | отчёт запуска: {} ↔ Library: {} | run report: {}
В запуске {} нет найденных статей. ↔ Run {} has no found papers.
Список сохранён. Скачать выбранные статьи можно в веб-интерфейсе: Запуски → «Найденные статьи». ↔ List saved. Download the selected papers in the web UI: Runs → "Found papers".
Ничего не выбрано — ничего не скачиваю. ↔ Nothing selected — nothing to download.
Доп. материалы: {} файлов в supp/ ↔ Supplements: {} files in supp/
С доступным PDF: {} из {} найденных (без PDF/ошибка: {} ↔ With available PDF: {} of {} found (no PDF/error: {}
Набрано {} из {} PDF: доступные источники исчерпаны или достигнут ↔ Collected {} of {} PDFs: sources exhausted or the limit was reached
PDF в библиотеке по источникам: ↔ PDFs in library by source:
LLM не дала план ({}); эвристика ↔ LLM gave no plan ({}); heuristic
LLM не дала план ({}); использую эвристику ↔ LLM gave no plan ({}); using the heuristic
GigaChat недоступна ↔ GigaChat unavailable
Локальная LLM не отвечает ({} @ {}) ↔ Local LLM is not responding ({} @ {})
пользовательские сайты не подключены. Исправьте файл или удалите его. ↔ custom sites are not connected. Fix the file or remove it.
Отчёт прерванного запуска: {} ↔ Interrupted run report: {}
Нужен контактный e-mail ↔ A contact e-mail is required
Готово: {n} записей ↔ Done: {n} records
Ошибка (код {}) ↔ Error (code {})
Скачивание ( ↔ Downloading (
Показать отчёт ↔ Show report
параметры ↔ parameters
Найденные ↔ Found
скачать выбранное можно в «Запусках» ↔ you can download the selection under "Runs"
control_до ↔ Control: pre
control_после ↔ Control: post
treatment_до ↔ Treatment: pre
treatment_после ↔ Treatment: post
p_верхн ↔ p_upper
p_нижн ↔ p_lower
t_верхн ↔ t_upper
t_нижн ↔ t_lower
ДИ95_верхн ↔ CI95_upper
ДИ95_нижн ↔ CI95_lower
ДИ90_верхн ↔ CI90_upper
ДИ90_нижн ↔ CI90_lower
α Кронбаха ↔ Cronbach's α
ω Макдональда ↔ McDonald's ω
1. Конфаундинг ↔ 1. Confounding
5. Конфаундинг ↔ 5. Confounding
Красным — разрыв между уверенностью и точностью (пере/недо-уверенность). ↔ Red — the gap between confidence and accuracy (over/under-confidence).
Меньший разрыв — большая справедливость по соответствующему критерию; пороги задаются контекстом. ↔ A smaller gap means more fairness by that criterion; thresholds are context-dependent.
В обзорах бенчмарков приводите метрики с CI, а не только точечные значения; для сравнения моделей на одной выборке используйте парный тест (McNemar), а не независимые t-тесты. ↔ In benchmark reviews report metrics with CIs, not only point estimates; to compare models on one sample use the paired test (McNemar), not independent t-tests.
Изменение меньше MDC95 может быть ошибкой измерения; MCID — порог клинической значимости. ↔ A change smaller than MDC95 may be measurement error; MCID is the clinical significance threshold.
Сопоставьтеanchor и distribution-оценки. ↔ Compare the anchor- and distribution-based estimates.
Счётчики для PRISMA 2020 ↔ Counters for PRISMA 2020
вставьте в генератор PRISMA-диаграммы ↔ paste into the PRISMA flow generator
Добавлено записей: ↔ Records added:
Убрано дубликатов: ↔ Duplicates removed:
Всего в проекте: ↔ Total in project:
Пример: записей, дубликатов убрано: ↔ Example: records, duplicates removed:
Интерпретация V по Cohen с поправкой на df* ↔ Interpretation of V by Cohen adjusted for df*
исследований × характеристик ↔ studies × features
переменных, n = ↔ variables, n =
Размеры библиотек ↔ Library sizes
Для PRISMA-диаграммы: «Дубликаты удалены» = (плюс удаления по другим причинам, если были). ↔ For the PRISMA flow: "Duplicates removed" = (plus removals for other reasons, if any).
Доля «Да» ↔ Share of "Yes"
Итог {} / {} ↔ Overall {} / {}
вопросы: {} ↔ questions: {}
Не повышать (0 ↔ No downgrade (0
Повышение уверенности (только обсервационные ↔ Confidence upgrade (observational only
NNH (вред ↔ NNH (harm
NNT (польза ↔ NNT (benefit
вред (выше ↔ harm (higher
польза (ниже ↔ benefit (lower
Clopper–Pearson (точный ↔ Clopper–Pearson (exact
SD (выборочный ↔ SD (sample
SE(ln оценки ↔ SE(ln estimate
df₁ (числитель ↔ df₁ (numerator
p верхний (d ↔ p upper (d
p нижний (d ↔ p lower (d
отрезок a (ДИ – ↔ segment a (CI –
наклон b (ДИ – ), p = ↔ slope b (CI – ), p =
χ² Пирсона (r×c ↔ Pearson χ² (r×c
Нормальное приближение: при n ↔ Normal approximation: with n
Tm · самокомп. (Ct без /4 ↔ Tm · self-complement (Ct without /4
Tm Уоллес ↔ Tm Wallace
кал/(моль·К); ΔS после соли ↔ cal/(mol·K); ΔS after salt
ккал/моль; ΔS ↔ kcal/mol; ΔS
log2FC (логарифм кратности изменения ↔ log2FC (log fold change
стоп-кодонов ↔ stop codons
Всего (дубликатов убрано: ↔ Total (duplicates removed:
Группа · экз. ↔ Group · excl.
Ось X — стартовая позиция окна (нт), ось Y — GC% в окне. ↔ X axis — window start position (nt), Y axis — GC% in the window.
не определён (ДИ ARR пересекает 0 ↔ undefined (the ARR CI crosses 0
итог ограничен диапазоном 1–4. ↔ the overall is clamped to 1–4.
показаны как «—». Проверьте разделители и десятичную точку. ↔ are shown as "—". Check the separators and the decimal point.
покрыто темами ↔ covered by topics
с +0.5 ↔ with +0.5
с поправкой Холдейна ↔ with the Haldane correction
лог-шкала (отношение ↔ log scale (ratio
умеренное (moderate ↔ moderate (moderate
слабое (fair ↔ weak (fair
большой (|d| ≥ 0.8 ↔ large (|d| ≥ 0.8
малый (0.2 ≤ |d| < 0.5 ↔ small (0.2 ≤ |d| < 0.5
средний (0.5 ≤ |d| < 0.8 ↔ medium (0.5 ≤ |d| < 0.8
пренебрежимо малый (|d| < 0.2 ↔ negligible (|d| < 0.2
не применимо (>13 нт ↔ not applicable (>13 nt)
не числа или вне 0–1). ↔ non-numeric or outside 0–1).
нечисловой count « ↔ non-numeric count "
Вверх (up ↔ Up (up
Вниз (down ↔ Down (down
✓ Включить ↔ ✓ Include
✕ Исключить ↔ ✕ Exclude
＋ добавить ↔ ＋ add
заполнено / ↔ filled /
не отвечено ↔ unanswered
авто: — (нет ответов ↔ auto: — (no answers
Orwin Nfs (до d= ↔ Orwin Nfs (until d=
Orwin: нулевых исследований свели бы эффект к тривиальному. ↔ Orwin: null studies would reduce the effect to a trivial one.
Мало диссонантных пар (n ↔ Few discordant pairs (n
t = r·√(n−2)/√(1−r²); ДИ: z = atanh(r), SE = 1/√(n−3), границы = tanh(z ± 1.96·SE ↔ t = r·√(n−2)/√(1−r²); CI: z = atanh(r), SE = 1/√(n−3), bounds = tanh(z ± 1.96·SE
SD ≈ √[(a²+2am+2m²+2mb+b²)/8 − (a+2m+b)²/16] (Hozo et al., 2005; при n≤15 ↔ SD ≈ √[(a²+2am+2m²+2mb+b²)/8 − (a+2m+b)²/16] (Hozo et al., 2005; for n≤15
mean ≈ (a + 2m + b)/4 (Hozo/Luo; при 15<n≤70 близко к медиане ↔ mean ≈ (a + 2m + b)/4 (Hozo/Luo; for 15<n≤70 close to the median
нужны числа x, y и размер > 0. ↔ need numbers x, y and size > 0.
нужны эффект и границы ДИ (hi ≥ lo). ↔ need the effect and CI bounds (hi ≥ lo).
нужны корректные счётчики (0 ≤ события ≤ n, n > 0). ↔ need valid counts (0 ≤ events ≤ n, n > 0).
некорректные числа или ДИ. ↔ invalid numbers or CI.
некорректные числа или размер ≤ 0. ↔ invalid numbers or size ≤ 0.
проверьте формат и диапазон p (0; 1]. ↔ check the format and the p range (0; 1].
некорректные числа или p вне (0; 1]. ↔ invalid numbers or p outside (0; 1].
заполнено {} из {} ↔ filled {} of {}
без темы ↔ no topic
эквивалентность ↔ equivalence
Наклон ↔ Slope
среднее двух методов ↔ mean of the two methods
сумма rate = 0 — TPM принят за 0. ↔ sum of rates = 0 — TPM taken as 0.
округление вверх ↔ rounded up
Wilson (рекомендуется ↔ Wilson (recommended
(таблицы U) ↔ (U tables)
Итог {} ↔ Overall {}
Clopper–Pearson (точный CI ↔ Clopper–Pearson (exact CI
Fisher (точный ↔ Fisher (exact
(точный CI) ↔ (exact CI)
; точный) ↔ ; exact)
точный CI ↔ exact CI
точный (Clopper ↔ exact (Clopper
up (повышение уверенности) ↔ up (confidence upgrade)
down (понижение риска смещений) ↔ down (risk-of-bias downgrade)
Блок · OR ↔ Block · OR
Окно: {n} ↔ Window: {}
НИ в {} доменах ↔ NI in {} domains
+1: RR > 2 или ↔ +1: RR > 2 or
· хвост ↔ · tail
нет значения ↔ no value
Отброшено p вне (0; 0.05] ↔ Dropped p outside (0; 0.05]
Предостережения: допущение параллельных трендов не проверяется здесь; при staggered-внедрении (разные даты) классический 2×2 DiD может быть смещён (Goodman-Bacon 2021) — используйте современные оценки. ↔ Caveats: the parallel-trends assumption is not checked here; with staggered adoption (different dates) the classic 2×2 DiD can be biased (Goodman-Bacon 2021) — use modern estimators.
Предпросмотр формы ({n} полей) ↔ Form preview ({} fields)
BF01 (нижняя граница ↔ BF01 (lower bound
SE (0 сверху ↔ SE (0 at top
окно {n} нт, шаг {n} нт ↔ window {} nt, step {} nt
· включено {n} · возможно {n} · исключено {n} ↔ · included {} · possible {} · excluded {}
Окно GC: {n} ↔ GC window: {}
шаг: {n} ↔ step: {}
Итог {n}/9 ↔ Overall {n}/9
вопросы: {n}/{n} ↔ questions: {n}/{n}
Применимость (озабоченность соответствием цели обзора) ↔ Applicability (concerns about fit to the review objective)
межисследовательская дисперсия τ² оценена ↔ between-study variance τ² estimated by
разность A−B ↔ difference A−B
разность (m1−m2 ↔ difference (m1−m2
крит. недостатков: {n} · слабостей: {n} · заполнено {n}/16 ↔ critical flaws: {} · weaknesses: {} · filled {}/16
контроль / = , вмешательство / = ↔ control / = , treatment / =
5 или < 0.2. ↔ 5 or < 0.2.`;
