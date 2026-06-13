import type { PersonalAgentState } from '../../types'
import { urgencyLabels } from '../../constants/agents'
import { AgentCard } from './AgentCard'

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
}

const approvalLabels = {
  pending: { label: 'Awaiting approval', className: 'text-amber-700 bg-amber-50 border-amber-200' },
  approved: { label: 'Approved', className: 'text-emerald-700 bg-emerald-50 border-emerald-200' },
  declined: { label: 'Declined', className: 'text-stone-600 bg-stone-50 border-stone-200' },
  not_required: { label: 'Not required', className: 'text-stone-500 bg-stone-50 border-stone-200' },
}

interface PersonalAgentPanelProps {
  state: PersonalAgentState
}

export function PersonalAgentPanel({ state }: PersonalAgentPanelProps) {
  const approval = approvalLabels[state.approvalStatus]
  const urgency = urgencyLabels[state.urgency]

  return (
    <AgentCard
      title="Personal Agent"
      subtitle="Traveler communication & approval"
      status={state.status}
      accentColor="bg-violet-50 text-violet-700"
      icon={
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z" />
        </svg>
      }
    >
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          <span className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${urgency.className}`}>
            Urgency: {urgency.label}
          </span>
          <span className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${approval.className}`}>
            {approval.label}
          </span>
        </div>

        {state.preferences.length > 0 && (
          <div>
            <p className="mb-1.5 text-xs font-medium text-stone-600">Passenger preferences</p>
            <ul className="space-y-1">
              {state.preferences.map((pref) => (
                <li key={pref} className="flex items-start gap-2 text-xs text-stone-700">
                  <span className="mt-1.5 h-1 w-1 flex-shrink-0 rounded-full bg-violet-400" />
                  {pref}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="space-y-3">
          {state.messages.map((msg) => (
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
      </div>
    </AgentCard>
  )
}
