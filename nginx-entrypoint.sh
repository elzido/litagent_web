#!/bin/sh
# entrypoint для nginx: подставляет $DOMAIN в конфиг, при старте кладёт
# самоподписанную заглушку в /etc/ssl/litagent-dummy/ (НЕ в /etc/letsencrypt — туда
# пишет только certbot; если заглушку положить в live/<домен>/, certbot решит, что
# сертификат уже есть, и не получит настоящий). После `make certbot` Makefile сам
# переключает nginx.conf на /etc/letsencrypt/live/<домен>/ и делает reload.
set -e

DOMAIN="${DOMAIN:-litagent.cloud-ip.cc}"

# подставить домен в nginx.conf ({{DOMAIN}} → $DOMAIN); cp поверх bind-mount файла
# (sed -i rename на bind-mount файле в overlay падает "Device or resource busy")
sed "s/{{DOMAIN}}/${DOMAIN}/g" /etc/nginx/conf.d/default.conf > /tmp/default.conf
cp /tmp/default.conf /etc/nginx/conf.d/default.conf

# заглушка для 443, чтобы nginx поднялся до получения настоящего сертификата
mkdir -p /etc/ssl/litagent-dummy
openssl req -x509 -nodes -days 365 \
    -newkey rsa:2048 \
    -keyout /etc/ssl/litagent-dummy/privkey.pem \
    -out /etc/ssl/litagent-dummy/fullchain.pem \
    -subj "/CN=${DOMAIN}" 2>/dev/null || true

exec nginx -g 'daemon off;'
