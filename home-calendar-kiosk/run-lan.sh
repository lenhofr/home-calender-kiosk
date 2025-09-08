#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR=$(cd "$(dirname "$0")" && pwd)
PORT=${PORT:-5000}
CLIENT_PORT=${CLIENT_PORT:-3000}
MOCK=${1:-true}

export HOST=0.0.0.0
export MOCK_MODE=${MOCK}
export VITE_SERVER_PORT=$PORT
export CLIENT_PORT

# Install deps if missing
(cd "$ROOT_DIR" && npm install >/dev/null 2>&1 || true)
(cd "$ROOT_DIR/packages/server" && npm install >/dev/null 2>&1 || true)
(cd "$ROOT_DIR/packages/client" && npm install >/dev/null 2>&1 || true)

# Bump port if busy
if lsof -i tcp:$PORT -sTCP:LISTEN >/dev/null 2>&1; then
  echo "[run-lan] Port $PORT in use, trying $((PORT+1))"
  PORT=$((PORT+1))
  export PORT
  export VITE_SERVER_PORT=$PORT
fi

# Bump client port if busy
if lsof -i tcp:$CLIENT_PORT -sTCP:LISTEN >/dev/null 2>&1; then
  echo "[run-lan] Client port $CLIENT_PORT in use, trying $((CLIENT_PORT+1))"
  CLIENT_PORT=$((CLIENT_PORT+1))
  export CLIENT_PORT
fi

# Determine LAN IPs
IPS=$(ipconfig getifaddr en0 2>/dev/null || true)
if [[ -z "$IPS" ]]; then
  IPS=$(ipconfig getifaddr en1 2>/dev/null || true)
fi
if [[ -z "$IPS" ]]; then
  # fallback parse if multiple
  IPS=$(ifconfig | awk '/inet / && $2 != "127.0.0.1" {print $2}' | head -n1)
fi

echo "[run-lan] Starting in LAN mode (MOCK_MODE=$MOCK)"
if [[ -n "$IPS" ]]; then
  echo "[run-lan] Tablet URL:   http://$IPS:$CLIENT_PORT"  
  echo "[run-lan] API URL:      http://$IPS:$PORT/api/calendar/events"
  echo "[run-lan] (If unreachable: check macOS Firewall > Allow incoming connections for node & ensure same Wi-Fi)"
else
  echo "[run-lan] Could not determine LAN IP automatically; run: ipconfig getifaddr en0"
fi

echo "[run-lan] Press Ctrl+C to stop"
echo "[run-lan] Using SERVER PORT=$PORT CLIENT_PORT=$CLIENT_PORT HOST=$HOST"
(cd "$ROOT_DIR" && PORT=$PORT npm run dev:lan -- --port "$CLIENT_PORT")
