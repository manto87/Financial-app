#!/usr/bin/env bash
# Start the FastAPI backend and the Vite frontend together for local development.
# Requires: backend/.venv created & deps installed, frontend/node_modules installed,
# and backend/.env with FMP_API_KEY set.
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

if [[ ! -f "$ROOT/backend/.env" ]]; then
  echo "⚠️  backend/.env not found — copy backend/.env.example and set FMP_API_KEY." >&2
fi

cleanup() { kill 0 2>/dev/null || true; }
trap cleanup EXIT INT TERM

echo "▶ Starting FastAPI on :8000"
( cd "$ROOT/backend" && source .venv/bin/activate && uvicorn app.main:app --reload --port 8000 ) &

echo "▶ Starting Vite on :5173"
( cd "$ROOT/frontend" && npm run dev ) &

wait
