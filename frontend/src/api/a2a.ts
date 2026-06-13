type TextPart = { kind?: string; type?: string; text?: string };
type A2AMessage = {
  role?: string;
  parts?: TextPart[];
};
type A2ATask = {
  kind?: string;
  artifacts?: A2AMessage[];
  status?: { message?: A2AMessage; state?: string };
  history?: A2AMessage[];
};

function partText(part: TextPart): string {
  return part.text ?? "";
}

function messageText(message?: A2AMessage): string {
  if (!message?.parts?.length) return "";
  return message.parts.map(partText).filter(Boolean).join("\n");
}

function taskText(task: A2ATask): string {
  const texts: string[] = [];

  for (const artifact of task.artifacts ?? []) {
    const text = messageText(artifact);
    if (text) texts.push(text);
  }

  const statusText = messageText(task.status?.message);
  if (statusText) texts.push(statusText);

  if (!texts.length) {
    for (const entry of task.history ?? []) {
      if (entry.role === "agent") {
        const text = messageText(entry);
        if (text) texts.push(text);
      }
    }
  }

  return texts.join("\n\n");
}

export async function sendA2AMessage(
  agentPath: "/api/personal" | "/api/cs",
  text: string,
  contextId: string,
): Promise<{ reply: string; state: string }> {
  const payload = {
    jsonrpc: "2.0",
    id: crypto.randomUUID(),
    method: "message/send",
    params: {
      message: {
        messageId: crypto.randomUUID(),
        role: "user",
        parts: [{ kind: "text", text }],
        contextId,
      },
    },
  };

  const response = await fetch(agentPath, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(`Agent request failed (${response.status})`);
  }

  const data = await response.json();

  if (data.error) {
    throw new Error(data.error.message ?? "Agent returned an error");
  }

  const result = data.result as A2ATask;
  const reply = taskText(result);
  const state = result.status?.state ?? "unknown";

  if (!reply) {
    throw new Error("Agent returned an empty response");
  }

  return { reply, state };
}

export async function checkAgentHealth(
  agentPath: "/api/personal" | "/api/cs",
): Promise<boolean> {
  try {
    const response = await fetch(`${agentPath}/.well-known/agent-card.json`);
    return response.ok;
  } catch {
    return false;
  }
}
