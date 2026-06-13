export type MessageRole = "user" | "agent";

export interface ChatMessage {
  id: string;
  role: MessageRole;
  text: string;
  timestamp: Date;
}

export interface ActivityStep {
  id: string;
  label: string;
  status: "pending" | "active" | "done" | "error";
}

export interface ResolutionDetails {
  eligible: boolean | null;
  compensation: string | null;
  dutyOfCare: string[];
  rebooking: string | null;
  summary: string | null;
}

export function createId(): string {
  return crypto.randomUUID();
}

export function createContextId(): string {
  return `fp-${crypto.randomUUID().slice(0, 12)}`;
}
