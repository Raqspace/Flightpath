import { useCallback, useEffect, useState } from "react";
import { checkAgentHealth, sendA2AMessage } from "./api/a2a";
import { AssistantPanel } from "./components/AssistantPanel";
import { PassengerPanel } from "./components/PassengerPanel";
import { ResolutionPanel } from "./components/ResolutionPanel";
import {
  createContextId,
  createId,
  type ActivityStep,
  type ChatMessage,
  type ResolutionDetails,
} from "./types";
import { parseResolution, QUICK_PROMPTS } from "./utils/parseResolution";
import "./App.css";

const INITIAL_STEPS: ActivityStep[] = [
  { id: "1", label: "Listening to passenger", status: "pending" },
  { id: "2", label: "Extracting flight details", status: "pending" },
  { id: "3", label: "Contacting airline CS", status: "pending" },
  { id: "4", label: "Relaying resolution", status: "pending" },
];

export default function App() {
  const [contextId] = useState(createContextId);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [steps, setSteps] = useState<ActivityStep[]>(INITIAL_STEPS);
  const [resolution, setResolution] = useState<ResolutionDetails | null>(null);
  const [agentOnline, setAgentOnline] = useState<boolean | null>(null);

  useEffect(() => {
    checkAgentHealth("/api/personal").then(setAgentOnline);
  }, []);

  const updateSteps = useCallback((activeIndex: number, error = false) => {
    setSteps(
      INITIAL_STEPS.map((step, i) => ({
        ...step,
        status:
          error && i === activeIndex
            ? "error"
            : i < activeIndex
              ? "done"
              : i === activeIndex
                ? "active"
                : "pending",
      })),
    );
  }, []);

  const sendMessage = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || loading) return;

      const userMsg: ChatMessage = {
        id: createId(),
        role: "user",
        text: trimmed,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, userMsg]);
      setInput("");
      setLoading(true);
      setResolution(null);
      updateSteps(0);

      const timers = [
        setTimeout(() => updateSteps(1), 600),
        setTimeout(() => updateSteps(2), 1400),
        setTimeout(() => updateSteps(3), 2800),
      ];

      try {
        const { reply, state } = await sendA2AMessage(
          "/api/personal",
          trimmed,
          contextId,
        );

        const agentMsg: ChatMessage = {
          id: createId(),
          role: "agent",
          text: reply,
          timestamp: new Date(),
        };

        setMessages((prev) => [...prev, agentMsg]);
        setResolution(parseResolution(reply));
        updateSteps(4, state === "failed");
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Something went wrong";
        const errorMsg: ChatMessage = {
          id: createId(),
          role: "agent",
          text: `Unable to reach the travel assistant: ${message}. Make sure agents are running on ports 9001/9002 and GOOGLE_API_KEY is set.`,
          timestamp: new Date(),
        };
        setMessages((prev) => [...prev, errorMsg]);
        updateSteps(2, true);
      } finally {
        timers.forEach(clearTimeout);
        setLoading(false);
      }
    },
    [contextId, loading, updateSteps],
  );

  const handleQuickPrompt = (type: string) => {
    const prompt =
      type === "cancelled"
        ? QUICK_PROMPTS[0]
        : type === "delay"
          ? QUICK_PROMPTS[1]
          : QUICK_PROMPTS[2];
    setInput(prompt.text);
  };

  return (
    <div className="app">
      <header className="top-bar">
        <div className="brand">
          <div className="brand-mark" aria-hidden>
            <svg viewBox="0 0 32 32" fill="none">
              <path
                d="M4 16c6-10 18-10 24 0"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <path
                d="M10 16h12M18 12l4 4-4 4"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <div>
            <h1>Flightpath</h1>
            <p>Travel Disruption Handler</p>
          </div>
        </div>
        <div className="status-row">
          <span className={`status-pill ${agentOnline ? "online" : "offline"}`}>
            {agentOnline === null
              ? "Checking agents..."
              : agentOnline
                ? "Agents online"
                : "Agents offline"}
          </span>
          <span className="session-id">Session {contextId}</span>
        </div>
      </header>

      <main className="triple-screen">
        <PassengerPanel
          messages={messages}
          input={input}
          loading={loading}
          onInputChange={setInput}
          onSend={() => sendMessage(input)}
          onQuickPrompt={handleQuickPrompt}
        />
        <AssistantPanel messages={messages} steps={steps} loading={loading} />
        <ResolutionPanel resolution={resolution} hasSession={messages.length > 0} />
      </main>
    </div>
  );
}
