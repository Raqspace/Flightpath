import type { ResearchAgentState } from '../../types'
import { AgentCard } from './AgentCard'

const severityStyles = {
  info: 'border-stone-200 bg-stone-50',
  warning: 'border-amber-200 bg-amber-50',
  critical: 'border-red-200 bg-red-50',
}

interface ResearchAgentPanelProps {
  state: ResearchAgentState
  layout?: 'default' | 'centered'
}

export function ResearchAgentPanel({ state, layout = 'centered' }: ResearchAgentPanelProps) {
  return (
    <AgentCard
      title="Research Agent"
      subtitle="Policy, rights & alternatives"
      status={state.status}
      accentColor="bg-teal-50 text-teal-700"
      layout={layout}
      icon={
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" />
        </svg>
      }
    >
      <div className="space-y-4">
        <Section title="Passenger rights" items={state.passengerRights} dotColor="bg-teal-500" />
        <Section title="Compensation eligibility" items={state.compensationEligibility} dotColor="bg-emerald-500" />

        <div>
          <p className="mb-2 text-xs font-medium text-stone-600">Airline policy</p>
          <div className="space-y-2">
            {state.airlinePolicy.map((finding) => (
              <div key={finding.id} className={`rounded-lg border p-2.5 ${severityStyles[finding.severity]}`}>
                <p className="text-xs font-medium text-stone-800">{finding.title}</p>
                <p className="mt-0.5 text-xs text-stone-600">{finding.detail}</p>
              </div>
            ))}
          </div>
        </div>

        <Section title="Alternative routes" items={state.alternativeRoutes} dotColor="bg-sky-500" />

        {state.riskFlags.length > 0 && (
          <div>
            <p className="mb-2 text-xs font-medium text-red-700">Risk flags</p>
            <ul className="space-y-1">
              {state.riskFlags.map((flag) => (
                <li key={flag} className="flex items-start gap-2 text-xs text-red-600">
                  <svg className="mt-0.5 h-3 w-3 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126z" />
                  </svg>
                  {flag}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </AgentCard>
  )
}

function Section({ title, items, dotColor }: { title: string; items: string[]; dotColor: string }) {
  return (
    <div>
      <p className="mb-2 text-xs font-medium text-stone-600">{title}</p>
      <ul className="space-y-1">
        {items.map((item) => (
          <li key={item} className="flex items-start gap-2 text-xs text-stone-700">
            <span className={`mt-1.5 h-1 w-1 flex-shrink-0 rounded-full ${dotColor}`} />
            {item}
          </li>
        ))}
      </ul>
    </div>
  )
}
