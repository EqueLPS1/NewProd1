#!/usr/bin/env bash
set -euo pipefail

# Deploy from your PC via VibeCode Deploy API
: "${VIBE_API_KEY:?Set VIBE_API_KEY env var}"
SERVER_ID="${SERVER_ID:-fe9a9393-2723-44e9-8137-48bbd10fa0b9}"
API_BASE="${API_BASE:-https://vibecode.bitrix24.tech}"
REMOTE_DIR="${REMOTE_DIR:-/opt/bitrix-partner-analyzer}"

log(){ printf '[pc-deploy] %s\n' "$1"; }

need(){ command -v "$1" >/dev/null 2>&1 || { echo "Missing command: $1" >&2; exit 1; }; }
need curl
need tar

TMP_TAR="/tmp/bitrix-partner-analyzer-$(date +%s).tar.gz"
log "Packing project files"
tar -czf "$TMP_TAR" \
  --exclude='.git' \
  --exclude='node_modules' \
  --exclude='.env' \
  --exclude='*.log' \
  .

if [[ ! -s "$TMP_TAR" ]]; then
  echo "Archive is empty" >&2
  exit 1
fi

# NOTE: assumes API supports shell command execution and curl/wget on remote host
DEPLOY_CMD="mkdir -p ${REMOTE_DIR} && cd ${REMOTE_DIR} && cat > app.tar.gz && tar -xzf app.tar.gz && rm -f app.tar.gz && docker compose up -d --build"

log "Uploading archive and triggering deploy on server ${SERVER_ID}"
# 1) start remote receiver with base64 via stdin (portable path)
B64=$(base64 -w0 "$TMP_TAR")
JSON=$(cat <<JSON
{"command":"mkdir -p ${REMOTE_DIR} && cd ${REMOTE_DIR} && echo ${B64} | base64 -d > app.tar.gz && tar -xzf app.tar.gz && rm -f app.tar.gz && docker compose up -d --build && docker compose ps"}
JSON
)

curl -sS -X POST "${API_BASE}/v1/infra/servers/${SERVER_ID}/exec" \
  -H "Authorization: Bearer ${VIBE_API_KEY}" \
  -H 'Content-Type: application/json' \
  --data "$JSON"

log "Done. Check app URL after successful API response."
