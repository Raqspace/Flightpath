# Flightpath

[![A2A Protocol](https://img.shields.io/badge/A2A-Protocol-blue)](https://a2a-protocol.org)

**Flightpath** is a disruption-recovery command center UI plus an [A2A Hackathon](https://hackathon.a2anet.com) two-agent submission.

| Layer | What it is |
|-------|------------|
| **Dashboard** (`src/`) | Premium SaaS UI for airline-initiated cancellations — agents, recovery options, approval flow |
| **A2A agents** (`personal_agent/`, `cs_agent/`) | Hackathon track: personal assistant + customer service over the A2A protocol |

The UI uses mock data for a cancelled **BA 117 LHR → JFK** case. The agents run against the official hackathon harness (banking domain — env tools and KB are fixed by the harness).

## A2A Hackathon — quick start

### Prerequisites

- Docker
- [Vertex AI API key](https://cloud.google.com/vertex-ai/generative-ai/docs/start/quickstarts/quickstart-multimodal) (`GOOGLE_API_KEY`)
- Clone the harness CLI next to this repo: [a2anet/a2a-hackathon](https://github.com/a2anet/a2a-hackathon)

### 1. Configure

```bash
cp .env.hackathon.example .env
# Edit .env — set GOOGLE_API_KEY
```

### 2. Run agents

```bash
docker compose up --build
```

Services:

| Service | Port | Role |
|---------|------|------|
| `personal-agent` | 9001 | User's personal assistant (env user tools + contacts CS) |
| `cs-agent` | 9002 | Bank customer service (env bank tools + Redis RAG) |
| `redis` | 6379 | Knowledge-base index for CS agent |

### 3. Smoke test (from harness repo)

```bash
export GOOGLE_API_KEY=your_key   # same key as .env

uv run a2a-hack smoke \
  --personal-url http://localhost:9001 \
  --cs-url http://localhost:9002
```

### 4. Train split

```bash
uv run a2a-hack run \
  --personal-url http://localhost:9001 \
  --cs-url http://localhost:9002 \
  --tasks train --save-to results/dev --auto-resume

uv run tau2 view results/dev
```

### Submission

Public GitHub repo + Vertex API key at [hackathon.a2anet.com](https://hackathon.a2anet.com).

**Rules (must follow):**

- Both agents use **`gemini-3.5-flash`** (set via `MODEL` in `.env`)
- **`contextId`** from every A2A message → reuse on all env tool calls and on every personal→CS message
- Compose shape: `personal-agent`, `cs-agent`, `redis` — do not remove or rename
- Tools come from the harness env API — never hardcode

See [A2A Hackathon Template README](https://github.com/a2anet/a2a-hackathon-template) for the full contract.

## Agent architecture

```
Simulated user ──A2A──► personal-agent (:9001)
                              │
                              ├── env tools (user scope)
                              │
                              └──A2A──► cs-agent (:9002)
                                            ├── env tools (bank scope)
                                            └── Redis RAG (kb/)
```

**Personal Agent** (`personal_agent/`)

- Talks to the simulated user over A2A
- Executes user-side env tools
- Delegates policy / bank-side work via `ask_customer_service` → CS agent
- Propagates `contextId` on every CS call

**Customer Agent** (`cs_agent/`)

- Answers policy questions via `kb_search_bm25` / `kb_search_vector`
- Executes bank-side env tools
- Searches `kb/` (698 public documents + `policy.md`)

## Dashboard UI

```bash
npm install
npm run dev
```

Open **http://localhost:5173** — Command Center with disruption summary, three-agent panels (Personal / Customer / Research), recovery options, approval, and activity timeline.

> The dashboard is a product demo for flight disruption. The hackathon agents operate in the harness banking domain; Research Agent capabilities in the UI map conceptually to CS agent RAG.

## Project layout

```
personal_agent/   A2A personal assistant (ADK + gemini-3.5-flash)
cs_agent/         A2A customer service agent + RAG ingest
kb/               Public knowledge base (hackathon — do not replace)
docker-compose.yml
src/              React disruption-recovery dashboard
server/           Optional flight API proxy (FlightAware / AviationStack)
```

## What's where (hackathon)

```
personal_agent/  agent.py, env_toolset.py, cs_client_tool.py, main.py
cs_agent/        agent.py, env_toolset.py, rag_tools.py, ingest.py, main.py
kb/              documents/ + policy.md
```

## Join A2A Net

[A2A Net](https://a2anet.com) — community for the [A2A protocol](https://a2a-protocol.org). [Join Discord](https://discord.gg/674NGXpAjU).
