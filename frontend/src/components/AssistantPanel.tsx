import type { ActivityStep, ChatMessage } from "../types";

interface AssistantPanelProps {
  messages: ChatMessage[];
  steps: ActivityStep[];
  loading: boolean;
}

export function AssistantPanel({ messages, steps, loading }: AssistantPanelProps) {
  const agentMessages = messages.filter((m) => m.role === "agent");

  return (
    <section className="panel assistant-panel">
      <header className="panel-header">
        <div className="panel-icon assistant-icon" aria-hidden>
          <svg viewBox="0 0 24 24" fill="none">
            <path
              d="M12 3l2.2 6.8H21l-5.5 4 2.1 6.7L12 16.5 6.4 20.5l2.1-6.7L3 9.8h6.8L12 3z"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <div>
          <p className="panel-eyebrow">Screen 2</p>
          <h2>Travel Assistant</h2>
          <p className="panel-subtitle">Working on your behalf</p>
        </div>
      </header>

      <div className="activity-track">
        {steps.map((step) => (
          <div key={step.id} className={`activity-step status-${step.status}`}>
            <span className="step-dot" />
            <span>{step.label}</span>
          </div>
        ))}
      </div>

      <div className="chat-feed assistant-feed" aria-live="polite">
        {agentMessages.length === 0 && !loading ? (
          <div className="empty-state">
            <p>Your assistant will appear here once you send a message.</p>
            <p className="muted">
              It contacts the airline, negotiates, and relays the outcome.
            </p>
          </div>
        ) : (
          agentMessages.map((msg) => (
            <article key={msg.id} className="assistant-card">
              <div className="assistant-card-head">
                <span>Personal Agent</span>
                <time>{msg.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</time>
              </div>
              <p>{msg.text}</p>
            </article>
          ))
        )}
        {loading && (
          <div className="assistant-working">
            <div className="pulse-ring" />
            <p>Contacting airline customer service...</p>
          </div>
        )}
      </div>
    </section>
  );
}
