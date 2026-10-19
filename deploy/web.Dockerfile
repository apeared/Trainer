# Builds the coach / admin panel (apps/web) and the athlete web app (apps/mobile, Expo web export with
# the PWA files), then serves them with Caddy, which also gets the HTTPS certificates and proxies the API.
# Build context: the repository root (see docker-compose.yml).
FROM node:22-slim AS build
ARG DOMAIN
ARG NPM_REGISTRY=
ENV CI=1 EXPO_NO_TELEMETRY=1 NODE_OPTIONS=--max-old-space-size=2048
WORKDIR /src
RUN if [ -n "$NPM_REGISTRY" ]; then npm config set registry "$NPM_REGISTRY"; fi && npm i -g pnpm@10.33.0
COPY . .
RUN if [ -n "$NPM_REGISTRY" ]; then pnpm config set registry "$NPM_REGISTRY"; fi && pnpm install --frozen-lockfile
# Coach panel: same origin as the API (https://DOMAIN/api, wss://DOMAIN/ws/).
RUN pnpm --filter @baseline/web build
# Athlete web app on its own subdomain, talking to https://DOMAIN/api.
RUN cd apps/mobile && EXPO_PUBLIC_API_URL="https://${DOMAIN}/api" npx expo export --platform web --output-dir dist-web

FROM caddy:2
COPY deploy/Caddyfile /etc/caddy/Caddyfile
COPY --from=build /src/apps/web/dist /srv/coach
COPY --from=build /src/apps/mobile/dist-web /srv/athlete
# The landing page on the bare domain (static, nothing to build: landing/README.md).
COPY landing/index.html /srv/landing/index.html
COPY landing/site /srv/landing/site
