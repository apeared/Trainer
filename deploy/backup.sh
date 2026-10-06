#!/usr/bin/env bash
# Daily backup (cron from install.sh): the database and the uploaded files into deploy/backups, kept 14 days.
# Restore: see deploy/README.md.
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p backups
stamp="$(date +%F-%H%M)"
docker compose exec -T db pg_dump -U baseline -d baseline --no-owner | gzip > "backups/db-$stamp.sql.gz"
docker compose exec -T api tar czf - -C /app media > "backups/media-$stamp.tar.gz"
find backups -type f -mtime +14 -delete
echo "$(date) backup done: db-$stamp.sql.gz, media-$stamp.tar.gz"
