#!/usr/bin/env bash
# Update to the latest code of the current branch and restart (migrations run on start).
set -euo pipefail
cd "$(dirname "$0")"
git pull --ff-only
docker compose up -d --build
docker image prune -f >/dev/null
docker compose ps
