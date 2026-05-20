#!/usr/bin/env bash
set -euo pipefail

APP_DIR="${APP_DIR:-/opt/bitrix-partner-analyzer}"
SERVICE_NAME="${SERVICE_NAME:-bitrix-partner-analyzer}"
PORT="${PORT:-3000}"

log() {
  printf '[deploy] %s\n' "$1"
}

require_cmd() {
  command -v "$1" >/dev/null 2>&1 || {
    echo "Error: required command '$1' is not installed." >&2
    exit 1
  }
}

require_cmd docker
require_cmd docker compose

log "Preparing application directory: ${APP_DIR}"
mkdir -p "${APP_DIR}"

log "Syncing project files"
rsync -av --delete \
  --exclude '.git' \
  --exclude 'node_modules' \
  --exclude '.env' \
  ./ "${APP_DIR}/"

cd "${APP_DIR}"

log "Building and starting containers"
docker compose down --remove-orphans || true
docker compose up -d --build

log "Deployment complete"
log "Service: ${SERVICE_NAME}"
log "URL: http://<server-ip>:${PORT}"

log "Current container status"
docker compose ps
