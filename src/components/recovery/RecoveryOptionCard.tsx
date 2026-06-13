import type { RecoveryOption } from '../../types'
import { confidenceLabels } from '../../constants/agents'
import { Card } from '../ui/Card'

interface RecoveryOptionCardProps {
  option: RecoveryOption
  isRecommended?: boolean
}

export function RecoveryOptionCard({ option, isRecommended }: RecoveryOptionCardProps) {
  const confidence = confidenceLabels[option.confidence]

  return (
    <Card
      padding="md"
      className={isRecommended ? 'border-[#1e3a5f] ring-1 ring-[#1e3a5f]/20' : ''}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-stone-100 text-xs font-semibold text-stone-600">
            {option.rank}
          </span>
          <div>
            <h3 className="text-sm font-semibold text-stone-900">{option.title}</h3>
            <p className="mt-0.5 text-xs text-stone-500">{option.expectedOutcome}</p>
          </div>
        </div>
        <span className={`flex-shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-medium ${confidence.className}`}>
          {confidence.label}
        </span>
      </div>

      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        <Meta label="Estimated time" value={option.estimatedTime} />
        <Meta label="Required action" value={option.requiredAction} />
      </div>

      <p className="mt-3 text-xs leading-relaxed text-stone-600">{option.policyExplanation}</p>

      {option.riskWarning && (
        <div className="mt-3 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2">
          <svg className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9-.75a9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
          </svg>
          <p className="text-xs text-amber-800">{option.riskWarning}</p>
        </div>
      )}
    </Card>
  )
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[10px] font-medium uppercase tracking-wide text-stone-400">{label}</p>
      <p className="text-xs text-stone-700">{value}</p>
    </div>
  )
}

interface RecommendedActionCardProps {
  title: string
  summary: string
  whyRecommended: string[]
  airlineOwes: string[]
  agentNextSteps: string[]
  userMustApprove: string[]
}

export function RecommendedActionCard({
  title,
  summary,
  whyRecommended,
  airlineOwes,
  agentNextSteps,
  userMustApprove,
}: RecommendedActionCardProps) {
  return (
    <Card padding="lg" className="border-[#1e3a5f] bg-gradient-to-br from-[#1e3a5f]/5 to-white">
      <div className="mb-4 flex items-center gap-2">
        <span className="rounded bg-[#1e3a5f] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
          Recommended
        </span>
      </div>
      <h2 className="text-lg font-semibold text-stone-900">{title}</h2>
      <p className="mt-2 text-sm leading-relaxed text-stone-600">{summary}</p>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <ListSection title="Why this is recommended" items={whyRecommended} />
        <ListSection title="What the airline owes you" items={airlineOwes} accent />
        <ListSection title="What agents will do next" items={agentNextSteps} />
        <ListSection title="What you must approve" items={userMustApprove} highlight />
      </div>
    </Card>
  )
}

function ListSection({
  title,
  items,
  accent,
  highlight,
}: {
  title: string
  items: string[]
  accent?: boolean
  highlight?: boolean
}) {
  return (
    <div>
      <p className="mb-2 text-xs font-semibold text-stone-700">{title}</p>
      <ul className="space-y-1.5">
        {items.map((item) => (
          <li key={item} className="flex items-start gap-2 text-xs text-stone-600">
            <span
              className={`mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full ${
                highlight ? 'bg-amber-500' : accent ? 'bg-emerald-500' : 'bg-stone-400'
              }`}
            />
            {item}
          </li>
        ))}
      </ul>
    </div>
  )
}
