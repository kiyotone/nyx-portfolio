# syntax=docker/dockerfile:1
# Self-hosted alternative to GitHub Pages: build the static export, serve it
# with Caddy. The final image is Caddy plus a few hundred KB of files.

FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
ARG NEXT_PUBLIC_BOT_MODEL_URL=""
ARG NEXT_PUBLIC_SITE_URL=""
ENV NEXT_TELEMETRY_DISABLED=1 \
    NEXT_PUBLIC_BOT_MODEL_URL=$NEXT_PUBLIC_BOT_MODEL_URL \
    NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL
RUN npm run build

FROM caddy:2.8.4-alpine
COPY caddy/Caddyfile /etc/caddy/Caddyfile
COPY --from=build /app/out /srv
