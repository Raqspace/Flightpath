"""Run the hackathon env API locally on :8090 (tools + CS gateway)."""

import os
import signal
import time

from a2a_hack.env_api.sessions import SessionManager
from a2a_hack.runner import start_env_api

CS_URL = os.environ.get("CS_AGENT_URL", "http://localhost:9002").replace(
    "/cs-agent", ""
)
HOST = os.environ.get("ENV_API_HOST", "0.0.0.0")
PORT = int(os.environ.get("ENV_API_PORT", "8090"))
USER_TOKEN = os.environ.get("PERSONAL_ENV_API_TOKEN", "dev-user-token")
AGENT_TOKEN = os.environ.get("CS_ENV_API_TOKEN", "dev-agent-token")

manager = SessionManager(
    user_token=USER_TOKEN,
    agent_token=AGENT_TOKEN,
    cs_url=CS_URL,
)
server = start_env_api(
    manager,
    HOST,
    PORT,
    advertise_base=f"http://localhost:{PORT}",
)

print(f"Env API running on http://localhost:{PORT}")
print(f"CS gateway -> {CS_URL}")

def shutdown(*_):
    server.should_exit = True

signal.signal(signal.SIGINT, shutdown)
signal.signal(signal.SIGTERM, shutdown)

while not server.should_exit:
    time.sleep(1)
