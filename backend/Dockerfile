# The Baseline API (Django + Daphne: HTTP and the chat WebSocket). Built by deploy/docker-compose.yml.
FROM python:3.12-slim

# Optional PyPI mirror for servers where pypi.org is slow or blocked (e.g. https://<mirror>/simple).
ARG PIP_INDEX_URL=
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1 PIP_DISABLE_PIP_VERSION_CHECK=1 PIP_NO_CACHE_DIR=1

WORKDIR /app
COPY requirements.txt .
RUN if [ -n "$PIP_INDEX_URL" ]; then export PIP_INDEX_URL; fi; pip install -r requirements.txt

COPY . .
RUN chmod +x docker-entrypoint.sh

EXPOSE 8000
ENTRYPOINT ["./docker-entrypoint.sh"]
