#!/bin/sh
# entrypoint для nginx: подставляет $DOMAIN в конфиг, при отсутствии TLS-сертификата
# кладёт самоподписанную заглушку (чтобы nginx поднялся и отдал ACME-challenge),
# затем запускает nginx. После `make certbot` сертификат появляется на общем
# volume — перечитайте nginx: `make reload-nginx`.
set -e

DOMAIN="${DOMAIN:-litagent.cloud-ip.cc}"

# подставить домен в nginx.conf ({{DOMAIN}} → $DOMAIN); cp поверх bind-mount файла
# (sed -i rename на bind-mount файле в overlay падает "Device or resource busy")
sed "s/{{DOMAIN}}/${DOMAIN}/g" /etc/nginx/conf.d/default.conf > /tmp/default.conf
cp /tmp/default.conf /etc/nginx/conf.d/default.conf

CERT_DIR="/etc/letsencrypt/live/${DOMAIN}"
if [ ! -f "${CERT_DIR}/fullchain.pem" ]; then
    mkdir -p "${CERT_DIR}"
    openssl req -x509 -nodes -days 365 \
        -newkey rsa:2048 \
        -keyout "${CERT_DIR}/privkey.pem" \
        -out "${CERT_DIR}/fullchain.pem" \
        -subj "/CN=${DOMAIN}"
fi

exec nginx -g 'daemon off;'
