#!/usr/bin/env bash
set -euo pipefail

# Optional first arg: mock (true/false). If provided, override MOCK_MODE for server.
# For LAN/tablet testing use ./run-lan.sh which binds host 0.0.0.0 and prints LAN URL.
MOCK=${1:-}
PORT=${PORT:-5000}

ROOT_DIR=$(cd "$(dirname "$0")" && pwd)

if [[ -n "$MOCK" ]]; then
  echo "[run-local] Setting MOCK_MODE=$MOCK for server"
  export MOCK_MODE="$MOCK"
fi

echo "[run-local] Installing dependencies (server/client) if needed..."
(cd "$ROOT_DIR" && npm install)
(cd "$ROOT_DIR/packages/server" && npm install)
(cd "$ROOT_DIR/packages/client" && npm install)

# If port is in use, bump it
if lsof -i tcp:$PORT -sTCP:LISTEN >/dev/null 2>&1; then
  echo "[run-local] Port $PORT in use, trying $((PORT+1))"
  PORT=$((PORT+1))
fi

export PORT
export VITE_SERVER_PORT="$PORT"

echo "[run-local] Starting server on :$PORT and client (Ctrl+C to stop)"
(cd "$ROOT_DIR" && npm run dev)
