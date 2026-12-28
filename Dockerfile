# Stage 1 — build the Vite application.
# The DAMap submodule and matching package-lock.json must already be present.
FROM node:24-alpine AS builder
WORKDIR /app

COPY package.json package-lock.json ./
COPY src/libs/damap/ ./src/libs/damap/

# TypeScript, Vite and their plugins are development dependencies.
RUN npm ci --include=dev

COPY . .

# Public client configuration, supplied by Compose at build time.
ARG VITE_APP_NAME="DAMap Application"
ARG VITE_APP_SUBTITLE="Application Boilerplate"
ARG VITE_APP_LOGO_URL=""
ARG VITE_APP_COPYRIGHT=""
ARG VITE_DEFAULT_MAP_EXTENT="6800000,2700000,8600000,4500000"
# Optional browser-exposed, restricted mapping provider key — never a server secret.
ARG VITE_BING_MAPS_KEY=""

# Production uses server authentication and same-origin /api requests.
# API_URL/API_ENDPOINT are kept for source consumers which use the older names.
ENV VITE_AUTH_MODE=server \
    VITE_APP_URL="" \
    VITE_MAP_URL="" \
    VITE_APP_PORT="" \
    VITE_MAP_PORT="" \
    VITE_MAP_ENDPOINT=/api \
    VITE_API_URL="" \
    VITE_API_ENDPOINT=/api

RUN npm run build

# Stage 2 — serve only the compiled static frontend.
FROM nginx:stable-alpine
RUN apk add --no-cache curl \
    && rm -rf /usr/share/nginx/html/*

COPY --from=builder /app/dist/ /usr/share/nginx/html/
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
