import type { AgentStatus } from '../../types'

const statusConfig: Record<
  AgentStatus,
  { label: string; className: string; dotClassName: string }
> = {
  idle: {
    label: 'Idle',
    className: 'bg-stone-100 text-stone-600 border-stone-200',
    dotClassName: 'bg-stone-400',
  },
  working: {
    label: 'Working',
    className: 'bg-blue-50 text-blue-700 border-blue-200',
    dotClassName: 'bg-blue-500 animate-pulse',
  },
  needs_input: {
    label: 'Needs Input',
    className: 'bg-amber-50 text-amber-800 border-amber-200',
    dotClassName: 'bg-amber-500',
  },
  complete: {
    label: 'Complete',
    className: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dotClassName: 'bg-emerald-500',
  },
  blocked: {
    label: 'Blocked',
    className: 'bg-red-50 text-red-700 border-red-200',
    dotClassName: 'bg-red-500',
  },
}

interface StatusBadgeProps {
  status: AgentStatus
  size?: 'sm' | 'md'
}

export function StatusBadge({ status, size = 'md' }: StatusBadgeProps) {
  const config = statusConfig[status]
  const sizeClass = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs'

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-medium ${config.className} ${sizeClass}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${config.dotClassName}`} />
      {config.label}
    </span>
  )
}
