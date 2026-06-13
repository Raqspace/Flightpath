#!/usr/bin/env bash
# Start Flightpath agents locally (no Docker required)
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

if ! redis-cli MODULE LIST 2>/dev/null | grep -q search; then
  echo "Redis Stack is required (plain Redis lacks RediSearch)."
  echo "Install: brew trust redis-stack/redis-stack && brew install redis-stack-server"
  echo "Start:   /opt/homebrew/bin/redis-stack-server /opt/homebrew/Caskroom/redis-stack-server/*/etc/redis-stack.conf"
  exit 1
fi

if [[ -f .env ]]; then
  set -a
  # shellcheck disable=SC1091
  source .env
  set +a
fi

# Local overrides (harness env API runs on 8090 during smoke/run tests)
export ENV_API_URL="${ENV_API_URL:-http://localhost:8090}"
export ENV_API_URL="${ENV_API_URL/host.docker.internal/localhost}"
export CS_AGENT_URL="${CS_AGENT_URL:-http://localhost:8090/cs-agent}"
export CS_AGENT_URL="${CS_AGENT_URL/host.docker.internal/localhost}"
export REDIS_URL="${REDIS_URL:-redis://localhost:6379/0}"
export KB_DOCUMENTS_DIR="$ROOT/kb/documents"
export KB_POLICY_PATH="$ROOT/kb/policy.md"
export PERSONAL_ENV_API_TOKEN="${PERSONAL_ENV_API_TOKEN:-dev-user-token}"
export CS_ENV_API_TOKEN="${CS_ENV_API_TOKEN:-dev-agent-token}"

source "$ROOT/.venv/bin/activate"
export PATH="${HOME}/.local/bin:${PATH}"
HACKATHON_ROOT="${HACKATHON_ROOT:-$ROOT/../a2a-hackathon}"

echo "Starting CS agent on :9002..."
(
  cd "$ROOT/cs_agent"
  export ENV_API_TOKEN="$CS_ENV_API_TOKEN"
  uvicorn main:app --host 0.0.0.0 --port 9002
) &
CS_PID=$!

echo "Waiting for CS agent..."
for _ in $(seq 1 30); do
  if curl -sf http://localhost:9002/.well-known/agent-card.json >/dev/null 2>&1; then
    break
  fi
  sleep 1
done

echo "Starting harness env API on :8090..."
(
  cd "$HACKATHON_ROOT"
  export CS_AGENT_URL="http://localhost:9002"
  export PERSONAL_ENV_API_TOKEN CS_ENV_API_TOKEN
  uv run python "$ROOT/scripts/start-env-api.py"
) &
ENV_PID=$!

echo "Waiting for env API..."
for _ in $(seq 1 30); do
  if curl -sf http://localhost:8090/cs-agent/.well-known/agent-card.json >/dev/null 2>&1; then
    break
  fi
  sleep 1
done

echo "Starting personal agent on :9001..."
(
  cd "$ROOT/personal_agent"
  export ENV_API_TOKEN="$PERSONAL_ENV_API_TOKEN"
  uvicorn main:app --host 0.0.0.0 --port 9001
) &
PERSONAL_PID=$!

cleanup() {
  echo "Stopping services..."
  kill "$PERSONAL_PID" "$ENV_PID" "$CS_PID" 2>/dev/null || true
}
trap cleanup EXIT INT TERM

echo ""
echo "Services running:"
echo "  personal agent -> http://localhost:9001"
echo "  cs agent       -> http://localhost:9002"
echo "  env API        -> http://localhost:8090"
echo ""
echo "Test without a frontend:"
echo "  cd ../a2a-hackathon"
echo "  export GOOGLE_API_KEY=\"\$GOOGLE_API_KEY\""
echo "  uv run a2a-hack smoke --personal-url http://localhost:9001 --cs-url http://localhost:9002"
echo ""
echo "Press Ctrl+C to stop."

wait
