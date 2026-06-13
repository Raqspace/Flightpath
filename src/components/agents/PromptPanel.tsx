import { useState } from 'react'
import type { DisruptionSummary, PersonalAgentState } from '../../types'
import { urgencyLabels } from '../../constants/agents'

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
}

interface PromptPanelProps {
  disruption: DisruptionSummary
  personalAgent: PersonalAgentState
  onNavigateToRecovery: () => void
  onNavigateToApproval: () => void
  needsApproval: boolean
}

export function PromptPanel({
  disruption,
  personalAgent,
  onNavigateToRecovery,
  onNavigateToApproval,
  needsApproval,
}: PromptPanelProps) {
  const [draft, setDraft] = useState('')
  const urgency = urgencyLabels[disruption.urgency]

  return (
    <div className="flex h-full min-h-0 flex-col bg-white">
      <div className="shrink-0 border-b border-stone-200 px-4 py-3">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-stone-900">
              {disruption.originalFlight} · {disruption.route}
            </p>
            <p className="truncate text-xs text-stone-500">{disruption.cancellationStatus}</p>
          </div>
          <span className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-medium ${urgency.className}`}>
            {urgency.label}
          </span>
        </div>
        <div className="mt-2 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onNavigateToRecovery}
            className="rounded-md border border-stone-200 px-2.5 py-1 text-[10px] font-semibold text-stone-600 hover:bg-stone-50"
          >
            Recovery options
          </button>
          {needsApproval && (
            <button
              type="button"
              onClick={onNavigateToApproval}
              className="rounded-md bg-amber-600 px-2.5 py-1 text-[10px] font-semibold text-white hover:bg-amber-700"
            >
              Approve action
            </button>
          )}
        </div>
      </div>

      <div className="scrollbar-thin min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4">
        {personalAgent.messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`max-w-[90%] rounded-lg px-3 py-2 ${
                msg.role === 'user'
                  ? 'bg-[#1e3a5f] text-white'
                  : msg.role === 'system'
                    ? 'bg-stone-100 text-stone-600 italic'
                    : 'bg-stone-50 text-stone-800'
              }`}
            >
              <p className="text-xs leading-relaxed">{msg.content}</p>
              <p className={`mt-1 text-[10px] ${msg.role === 'user' ? 'text-blue-200' : 'text-stone-400'}`}>
                {formatTime(msg.timestamp)}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="shrink-0 border-t border-stone-200 p-4">
        <label htmlFor="prompt-input" className="sr-only">
          Message to Personal Agent
        </label>
        <div className="flex gap-2">
          <textarea
            id="prompt-input"
            rows={2}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Tell the Personal Agent what you need…"
            className="min-h-[2.75rem] flex-1 resize-none rounded-lg border border-stone-200 px-3 py-2 text-xs text-stone-900 placeholder:text-stone-400 focus:border-[#1e3a5f] focus:outline-none focus:ring-1 focus:ring-[#1e3a5f]"
          />
          <button
            type="button"
            disabled={!draft.trim()}
            className="self-end rounded-lg bg-[#1e3a5f] px-3 py-2 text-xs font-semibold text-white hover:bg-[#152a45] disabled:cursor-not-allowed disabled:opacity-40"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  )
}
