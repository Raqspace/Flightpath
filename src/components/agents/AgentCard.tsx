import type { ReactNode } from 'react'
import type { AgentStatus } from '../../types'
import { Card } from '../ui/Card'
import { StatusBadge } from '../ui/StatusBadge'

interface AgentCardProps {
  title: string
  subtitle: string
  status: AgentStatus
  icon: ReactNode
  accentColor: string
  children: ReactNode
  layout?: 'default' | 'centered'
}

export function AgentCard({
  title,
  subtitle,
  status,
  icon,
  accentColor,
  children,
  layout = 'default',
}: AgentCardProps) {
  return (
    <Card className="flex h-full min-h-0 flex-col rounded-none border-0 shadow-none" padding="none">
      {layout === 'centered' ? (
        <div className="flex shrink-0 flex-col items-center border-b border-stone-200 px-4 py-5">
          <div className={`flex h-11 w-11 items-center justify-center rounded-full ${accentColor}`}>
            {icon}
          </div>
          <h3 className="mt-2 text-sm font-semibold text-stone-900">{title}</h3>
          <p className="mt-0.5 text-xs text-stone-500">{subtitle}</p>
          <div className="mt-2">
            <StatusBadge status={status} size="sm" />
          </div>
        </div>
      ) : (
        <div className="flex shrink-0 items-start justify-between border-b border-stone-100 p-4">
          <div className="flex items-start gap-3">
            <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${accentColor}`}>
              {icon}
            </div>
            <div>
              <h3 className="text-sm font-semibold text-stone-900">{title}</h3>
              <p className="text-xs text-stone-500">{subtitle}</p>
            </div>
          </div>
          <StatusBadge status={status} size="sm" />
        </div>
      )}
      <div className="scrollbar-thin min-h-0 flex-1 overflow-y-auto p-4">{children}</div>
    </Card>
  )
}
