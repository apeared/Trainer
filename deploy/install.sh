#!/usr/bin/env bash
# One-time setup of a fresh Ubuntu 22.04 / 24.04 server for Baseline. Run as root from deploy/:
#   sudo ./install.sh
# Installs Docker from Ubuntu's own repositories, asks for the domains and the first admin, generates the
# secrets, builds and starts everything (HTTPS included) and schedules the daily jobs and backups.
set -euo pipefail
cd "$(dirname "$0")"
DIR="$(pwd)"

[ "$(id -u)" -eq 0 ] || { echo "Run as root: sudo ./install.sh"; exit 1; }
. /etc/os-release
[ "${ID:-}" = "ubuntu" ] || echo "Warning: tested on Ubuntu; this is ${PRETTY_NAME:-unknown}."

ask() { # ask VAR "question" [default]
  local cur="${!1:-}" def="${3:-}" ans
  [ -n "$cur" ] && return
  read -r -p "$2${def:+ [$def]}: " ans
  printf -v "$1" '%s' "${ans:-$def}"
}
setenv() { # setenv KEY VALUE  (in .env)
  if grep -q "^$1=" .env; then sed -i "s|^$1=.*|$1=$2|" .env; else echo "$1=$2" >> .env; fi
}
getenv() { awk -v k="$1" 'index($0, k "=") == 1 { v = substr($0, length(k) + 2); sub(/[[:space:]]*#.*$/, "", v); print v; exit }' .env; }
# Random letters and digits. (No `tr < /dev/urandom | head`: with pipefail its SIGPIPE ends the script.)
rand() {
  local s=""
  while [ "${#s}" -lt "$1" ]; do s="$s$(head -c 96 /dev/urandom | base64 | tr -dc 'A-Za-z0-9')"; done
  printf '%s' "${s:0:$1}"
}

# 1. Settings
[ -f .env ] || cp .env.example .env
DOMAIN="$(getenv DOMAIN)"; [ "$DOMAIN" = "example.ir" ] && DOMAIN=""
APP_DOMAIN="$(getenv APP_DOMAIN)"; [ "$APP_DOMAIN" = "app.example.ir" ] && APP_DOMAIN=""
ACME_EMAIL="$(getenv ACME_EMAIL)"; [ "$ACME_EMAIL" = "you@example.com" ] && ACME_EMAIL=""
ADMIN_EMAIL="$(getenv DJANGO_SUPERUSER_EMAIL)"
ask DOMAIN "Main domain (coach panel), e.g. example.ir"
ask APP_DOMAIN "Athlete app domain" "app.$DOMAIN"
ask ACME_EMAIL "Email for the HTTPS certificates"
ask ADMIN_EMAIL "First admin's email" "$ACME_EMAIL"
setenv DOMAIN "$DOMAIN"; setenv APP_DOMAIN "$APP_DOMAIN"; setenv ACME_EMAIL "$ACME_EMAIL"
setenv DJANGO_SUPERUSER_EMAIL "$ADMIN_EMAIL"
setenv WEBPUSH_SUBJECT "mailto:$ACME_EMAIL"
if [ -z "$(getenv DJANGO_SUPERUSER_PASSWORD)" ]; then
  ADMIN_PASSWORD="$(rand 16)"; setenv DJANGO_SUPERUSER_PASSWORD "$ADMIN_PASSWORD"
else
  ADMIN_PASSWORD="$(getenv DJANGO_SUPERUSER_PASSWORD)"
fi
[ -n "$(getenv DJANGO_SECRET_KEY)" ] || setenv DJANGO_SECRET_KEY "$(rand 50)"
[ -n "$(getenv POSTGRES_PASSWORD)" ] || setenv POSTGRES_PASSWORD "$(rand 32)"
chmod 600 .env

# 2. Docker (Ubuntu packages: no access to download.docker.com needed)
if ! command -v docker >/dev/null || ! docker compose version >/dev/null 2>&1; then
  apt-get update
  apt-get install -y docker.io docker-compose-v2 || apt-get install -y docker.io docker-compose-plugin
fi
MIRROR="$(getenv DOCKER_MIRROR)"
if [ -n "$MIRROR" ]; then
  mkdir -p /etc/docker
  printf '{ "registry-mirrors": ["%s"] }\n' "$MIRROR" > /etc/docker/daemon.json
fi
systemctl enable --now docker
systemctl restart docker

# 3. Time zone (daily jobs at 00:05 Tehran time) and swap for the build on small servers
timedatectl set-timezone Asia/Tehran || true
if [ "$(awk '/MemTotal/ {print int($2/1024)}' /proc/meminfo)" -lt 3500 ] && [ -z "$(swapon --show 2>/dev/null)" ]; then
  fallocate -l 2G /swapfile && chmod 600 /swapfile && mkswap /swapfile && swapon /swapfile
  grep -q '/swapfile' /etc/fstab || echo '/swapfile none swap sw 0 0' >> /etc/fstab
fi

# Small TCP packets: some Iranian networks drop large ones and the site times out there.
./mss-clamp.sh

# 4. Build, Web Push keys, start
docker compose build
if [ -z "$(getenv WEBPUSH_PRIVATE_KEY)" ]; then
  keys="$(docker compose run --rm --no-deps -e DJANGO_DEBUG=true api python manage.py webpush_keys)"
  setenv WEBPUSH_PUBLIC_KEY "$(echo "$keys" | sed -n 's/^WEBPUSH_PUBLIC_KEY=//p' | tr -d '\r')"
  setenv WEBPUSH_PRIVATE_KEY "$(echo "$keys" | sed -n 's/^WEBPUSH_PRIVATE_KEY=//p' | tr -d '\r')"
fi
docker compose up -d

# 5. Daily jobs and backups
chmod +x backup.sh update.sh mss-clamp.sh
cat > /etc/cron.d/baseline <<CRON
# Baseline: daily maintenance (expired coaches, missed sessions) and backups (deploy/backups, 14 days)
5 0 * * * root cd $DIR && docker compose exec -T api python manage.py daily_jobs >> /var/log/baseline-daily.log 2>&1
30 3 * * * root $DIR/backup.sh >> /var/log/baseline-backup.log 2>&1
CRON

cat <<DONE

Baseline is starting (the first HTTPS certificate can take a minute).
  Coach panel:   https://$DOMAIN
  Admin panel:   https://$DOMAIN/admin/login
  Athlete app:   https://$APP_DOMAIN
  App download:  https://$DOMAIN/download/   (put the APK at $DIR/download/baseline.apk)

  First admin:   $ADMIN_EMAIL
  Password:      $ADMIN_PASSWORD   (saved in $DIR/.env — change it after signing in)

Status: docker compose ps      Logs: docker compose logs -f api
DONE
