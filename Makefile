# litagent web — Docker + nginx + HTTPS
# Использование:
#   make up                      # запуск (litagent + nginx, HTTP; создаёт .env из шаблона, если нет)
#   make certbot DOMAIN=litagent.cloud-ip.cc
#                                # получить сертификат Let's Encrypt (одна строка, без почты)
#   make renew DOMAIN=...        # то же самое (алиас для cron)
#   make reload-nginx            # перечитать конфиг nginx после получения сертификата
#   make update                  # git pull + пересборка + перезапуск (данные не трогает)
#   make refresh                 # git pull + restart litagent без пересборки (код примонтирован из папки)
#   make down                    # остановить всё

COMPOSE = docker compose
DOMAIN ?= litagent.cloud-ip.cc
export DOMAIN

.PHONY: up down build logs certbot reload-nginx conf renew update refresh env

# Подставить домен в nginx.conf ({{DOMAIN}} → $DOMAIN).
conf:
	sed -i 's/{{DOMAIN}}/$(DOMAIN)/g' nginx.conf

# Создать .env из шаблона, если его нет (секреты не коммитятся).
env:
	test -f .env || cp .env.example .env

up: conf env
	$(COMPOSE) up -d --build

down:
	$(COMPOSE) down

# Обновить код и контейнеры: git pull → пересборка → перезапуск.
# Данные (volume litagent-data) и сертификаты не трогаются.
# Если в рабочем дереве есть незакоммиченные правки — git pull упадёт, ничего не перезапуская.
update:
	git pull --ff-only && \
	$(COMPOSE) up -d --build

# Быстрое обновление доменовского сайта: код примонтирован из этой папки (.:/app:ro),
# образ пересобирать не нужно — рестарт контейнера перечитывает код.
refresh:
	git pull --ff-only && $(COMPOSE) restart litagent

build:
	$(COMPOSE) build

logs:
	$(COMPOSE) logs -f

# Получить TLS-сертификат через certbot (webroot, одна строка).
# Требует запущенного nginx (make up) — он отдаёт /.well-known/acme-challenge/.
# Email не нужен: аккаунт ACME регистрируется без почты (--register-unsafely-without-email).
# После успеха nginx автоматически перечитывает сертификат.
certbot:
	$(COMPOSE) run --rm --entrypoint sh certbot -c 'rm -rf /etc/letsencrypt/live/$(DOMAIN) /etc/letsencrypt/archive/$(DOMAIN) /etc/letsencrypt/renewal/$(DOMAIN).conf 2>/dev/null; true' && \
	$(COMPOSE) run --rm certbot certonly --webroot -w /var/www/certbot \
		-d $(DOMAIN) --non-interactive --agree-tos --register-unsafely-without-email && \
	sed -i 's#/etc/ssl/litagent-dummy/#/etc/letsencrypt/live/$(DOMAIN)/#g' nginx.conf && \
	$(COMPOSE) exec nginx nginx -s reload

# Алиас certbot для cron-строки автопродления (см. DEPLOY.md).
renew: certbot

# Перечитать nginx после того, как сертификат появился на volume.
reload-nginx:
	$(COMPOSE) exec nginx nginx -s reload
