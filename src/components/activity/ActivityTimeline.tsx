import type { AuditLogEntry } from '../../types'
import { agentDisplayNames } from '../../constants/agents'
import { Card } from '../ui/Card'

interface ActivityTimelineProps {
  entries: AuditLogEntry[]
}

const agentColors: Record<string, string> = {
  personal: 'bg-violet-500',
  customer: 'bg-sky-500',
  research: 'bg-teal-500',
  user: 'bg-stone-500',
  system: 'bg-stone-400',
}

function formatTimestamp(iso: string) {
  return new Date(iso).toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
}

export function ActivityTimeline({ entries }: ActivityTimelineProps) {
  return (
    <Card padding="lg">
      <div className="mb-6">
        <h2 className="text-sm font-semibold text-stone-900">Agent activity timeline</h2>
        <p className="text-xs text-stone-500">Complete record of actions across all agents</p>
      </div>

      <div className="relative">
        <div className="absolute bottom-2 left-[15px] top-2 w-0.5 bg-stone-200" />

        <div className="space-y-0">
          {entries.map((entry, index) => (
            <div key={entry.id} className="relative flex gap-4 pb-6 last:pb-0">
              <div
                className={`relative z-10 mt-1.5 h-[13px] w-[13px] flex-shrink-0 rounded-full ring-4 ring-white ${agentColors[entry.agent] ?? 'bg-stone-400'}`}
              />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                  <p className="text-sm font-medium text-stone-900">{entry.action}</p>
                  {index === entries.length - 1 && (
                    <span className="rounded bg-amber-50 px-1.5 py-0.5 text-[10px] font-medium text-amber-700">
                      Latest
                    </span>
                  )}
                </div>
                <p className="mt-0.5 text-xs text-stone-600">{entry.description}</p>
                <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[10px] text-stone-400">
                  <span>{formatTimestamp(entry.timestamp)}</span>
                  <span>·</span>
                  <span className="font-medium">{agentDisplayNames[entry.agent]}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Card>
  )
}
