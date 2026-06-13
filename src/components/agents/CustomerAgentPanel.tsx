import type { CustomerAgentState } from '../../types'
import { AgentCard } from './AgentCard'

function StatusRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-2 border-b border-stone-50 py-2.5 last:border-0">
      <span className="text-xs text-stone-500">{label}</span>
      <span className="max-w-[60%] text-right text-xs font-medium text-stone-800">{value}</span>
    </div>
  )
}

interface CustomerAgentPanelProps {
  state: CustomerAgentState
  layout?: 'default' | 'centered'
}

export function CustomerAgentPanel({ state, layout = 'centered' }: CustomerAgentPanelProps) {
  return (
    <AgentCard
      title="Customer Agent"
      subtitle="Airline portals, support & requests"
      status={state.status}
      accentColor="bg-sky-50 text-sky-700"
      layout={layout}
      icon={
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18.75a60.07 60.07 0 0115.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 013 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 00-.75.75v.75m0 0H3.75m0 0h-.375a1.125 1.125 0 01-1.125-1.125V15m1.5 1.5v-.75A.75.75 0 003 15h-.75M15 10.5a3 3 0 11-6 0 3 3 0 016 0zm3 0h.008v.008H18V10.5zm-12 0h.008v.008H6V10.5z" />
        </svg>
      }
    >
      <div>
        <StatusRow label="Airline portal" value={state.portalStatus} />
        <StatusRow label="Support contact" value={state.supportContactStatus} />
        <StatusRow label="Refund / rebooking" value={state.refundRebookingStatus} />
        <StatusRow label="Escalation" value={state.escalationStatus} />
      </div>

      {state.status === 'blocked' && (
        <div className="mt-3 rounded-lg border border-red-200 bg-red-50 p-3">
          <p className="text-xs font-medium text-red-800">Contact blocked</p>
          <p className="mt-1 text-xs text-red-600">
            Airline portal requires CAPTCHA. Manual intervention needed.
          </p>
        </div>
      )}
    </AgentCard>
  )
}
