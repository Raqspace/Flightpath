"""Rho-Bank customer service agent: policy + env tools + KB search (RAG)."""

import os
from pathlib import Path

from google.adk.agents import LlmAgent

from env_toolset import EnvApiToolset
from rag_tools import kb_search_bm25, kb_search_vector

MODEL = os.environ.get("MODEL", "gemini-3.5-flash")
POLICY_PATH = Path(os.environ.get("KB_POLICY_PATH", "/app/kb/policy.md"))

RAG_GUIDANCE = """

## Knowledge Base Access

You do NOT have the knowledge base inlined. Before answering policy questions
or performing scenario-specific procedures, search the knowledge base:
- kb_search_bm25(query): keyword search — use product names, tool names, error codes.
- kb_search_vector(query): semantic search — use for natural-language questions.

## Operating procedure
1. Search before you act. Procedures, eligibility, internal tool names, and
   scenario-specific guidance live in the KB — not in this prompt.
2. If the first search is weak, rephrase (try both BM25 and vector) before
   telling the customer you cannot find information.
3. Cite specific rules from search results when explaining eligibility or denials.
4. Verify customer identity using bank-side env tools when required before
   sensitive operations — follow the verification flow in the KB.
5. Prefer the narrowest env tool that completes the request. Do not guess
   tool parameters; ask the personal agent (via your reply) for missing fields.
6. Be precise about what the customer vs. the personal agent must do. If an
   action must be performed from the user side with a user-scoped tool, say so
   clearly and name the tool if the KB specifies it.

## Response style
- Professional, concise, and accurate. No invented policies or account data.
- When multiple steps apply, list them in order.
- If a request is out of scope or prohibited, say why using KB evidence.
"""

root_agent = LlmAgent(
    name="cs_agent",
    model=MODEL,
    instruction=POLICY_PATH.read_text() + RAG_GUIDANCE,
    tools=[EnvApiToolset(), kb_search_bm25, kb_search_vector],
)
