"""Точка входа для развёртывания сайта: uvicorn app:app, gunicorn или python app.py.

Настройки через переменные окружения (12-factor):
  LITAGENT_HOST      адрес сервера (по умолчанию 127.0.0.1 — только этот компьютер)
  LITAGENT_PORT      порт (по умолчанию 8765)
  LITAGENT_DATA_DIR  каталог данных: library/, litagent.toml, custom_sites.json, presets.json
                     (по умолчанию — текущий каталог)
  LITAGENT_CONFIG    путь к litagent.toml (по умолчанию <LITAGENT_DATA_DIR>/litagent.toml)

Режим аккаунтов (LITAGENT_ACCOUNTS=on): приватные библиотеки, квоты, админ-панель.
  LITAGENT_ACCOUNTS         on|off (по умолчанию off — один общий каталог без входа)
  LITAGENT_DEFAULT_QUOTA_MB квота нового пользователя, МБ (по умолчанию 1024; 0 — без лимита)
  LITAGENT_MAX_JOBS         сколько задач одновременно на сервер (по умолчанию 2; по одной на пользователя)
  LITAGENT_ADMIN_EMAIL      e-mail первого администратора (создаётся при старте)
  LITAGENT_ADMIN_PASSWORD   пароль первого администратора (не короче 8 символов)

Ключи источников и LLM — переменные LITAGENT_EMAIL, NCBI_API_KEY, OPENALEX_API_KEY,
S2_API_KEY, CORE_API_KEY, GIGACHAT_CLIENT_ID/SECRET (см. README).

ВАЖНО: один процесс/воркер. Фоновые задачи живут в памяти процесса; в режиме аккаунтов
у каждого пользователя свой каталог и индекс, поэтому один процесс безопасен для многих
пользователей, но несколько реплик на один каталог данных по-прежнему нельзя.
"""
from __future__ import annotations

import os
from pathlib import Path

from server import WebApp, create_app

def _resolve_data_dir() -> Path:
    env = os.environ.get("LITAGENT_DATA_DIR")
    if env:
        return Path(env).resolve()
    cwd = Path.cwd()
    if (cwd / "litagent.toml").exists():
        return cwd
    # dev-раскладка «репозиторий + каталог данных рядом»: запуск из репозитория без env
    sibling = cwd.parent / "litagent-web-data"
    if (sibling / "litagent.toml").exists() and not (cwd / "litagent.toml").exists():
        return sibling
    return cwd


DATA_DIR = _resolve_data_dir()
CONFIG = os.environ.get("LITAGENT_CONFIG") or None
CONFIG_PATH = Path(CONFIG) if CONFIG else Path(DATA_DIR) / "litagent.toml"

ACCOUNTS_ON = os.environ.get("LITAGENT_ACCOUNTS", "off").strip().lower() in ("on", "1", "true", "yes")

if ACCOUNTS_ON:
    from server.accounts import AccountManager
    accounts = AccountManager(
        Path(DATA_DIR), CONFIG_PATH,
        default_quota_mb=int(os.environ.get("LITAGENT_DEFAULT_QUOTA_MB", "1024")),
        admin_email=os.environ.get("LITAGENT_ADMIN_EMAIL", ""),
        admin_password=os.environ.get("LITAGENT_ADMIN_PASSWORD", ""),
        max_jobs=int(os.environ.get("LITAGENT_MAX_JOBS", "2")),
    )
    app = create_app(accounts=accounts)
else:
    app = create_app(WebApp(config_path=CONFIG, cwd=DATA_DIR))

if __name__ == "__main__":
    import uvicorn

    host = os.environ.get("LITAGENT_HOST", "127.0.0.1")
    port = int(os.environ.get("LITAGENT_PORT", "8765"))
    uvicorn.run(app, host=host, port=port, log_level="info", ws="none")
