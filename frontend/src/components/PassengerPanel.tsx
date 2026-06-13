import type { ChatMessage } from "../types";

interface PassengerPanelProps {
  messages: ChatMessage[];
  input: string;
  loading: boolean;
  onInputChange: (value: string) => void;
  onSend: () => void;
  onQuickPrompt: (text: string) => void;
}

export function PassengerPanel({
  messages,
  input,
  loading,
  onInputChange,
  onSend,
  onQuickPrompt,
}: PassengerPanelProps) {
  return (
    <section className="panel passenger-panel">
      <header className="panel-header">
        <div className="panel-icon passenger-icon" aria-hidden>
          <svg viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="1.5" />
            <path
              d="M4 20c0-4 3.6-6 8-6s8 2 8 6"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        </div>
        <div>
          <p className="panel-eyebrow">Screen 1</p>
          <h2>Passenger</h2>
          <p className="panel-subtitle">Describe your disruption</p>
        </div>
      </header>

      <div className="chat-feed" aria-live="polite">
        {messages.length === 0 ? (
          <div className="empty-state">
            <p>Tell us what happened with your flight.</p>
            <p className="muted">Include route, flight number, and what you need.</p>
          </div>
        ) : (
          messages.map((msg) => (
            <article
              key={msg.id}
              className={`bubble ${msg.role === "user" ? "bubble-user" : "bubble-agent"}`}
            >
              <span className="bubble-label">
                {msg.role === "user" ? "You" : "Assistant"}
              </span>
              <p>{msg.text}</p>
            </article>
          ))
        )}
        {loading && (
          <div className="typing-indicator">
            <span />
            <span />
            <span />
          </div>
        )}
      </div>

      <div className="quick-prompts">
        <button type="button" onClick={() => onQuickPrompt("cancelled")}>
          Cancelled
        </button>
        <button type="button" onClick={() => onQuickPrompt("delay")}>
          Delayed
        </button>
        <button type="button" onClick={() => onQuickPrompt("connection")}>
          Missed connection
        </button>
      </div>

      <form
        className="composer"
        onSubmit={(e) => {
          e.preventDefault();
          onSend();
        }}
      >
        <textarea
          value={input}
          onChange={(e) => onInputChange(e.target.value)}
          placeholder="e.g. My BA234 flight to Madrid was cancelled..."
          rows={3}
          disabled={loading}
        />
        <button type="submit" disabled={loading || !input.trim()}>
          Send
        </button>
      </form>
    </section>
  );
}
