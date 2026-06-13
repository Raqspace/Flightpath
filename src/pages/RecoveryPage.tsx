import { RecoveryOptionCard, RecommendedActionCard } from '../components/recovery/RecoveryOptionCard'
import type { DisruptionCase } from '../types'

interface RecoveryPageProps {
  caseData: DisruptionCase
  onNavigateToApproval: () => void
}

export function RecoveryPage({ caseData, onNavigateToApproval }: RecoveryPageProps) {
  const sorted = [...caseData.recoveryOptions].sort((a, b) => a.rank - b.rank)

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-lg font-semibold text-stone-900">Recovery options</h2>
        <p className="mt-1 text-sm text-stone-500">
          Ranked paths to recover from the disruption. Review the recommendation before approving
          agent action.
        </p>
      </div>

      <RecommendedActionCard
        title={caseData.recommendedAction.title}
        summary={caseData.recommendedAction.summary}
        whyRecommended={caseData.recommendedAction.whyRecommended}
        airlineOwes={caseData.recommendedAction.airlineOwes}
        agentNextSteps={caseData.recommendedAction.agentNextSteps}
        userMustApprove={caseData.recommendedAction.userMustApprove}
      />

      <div>
        <h3 className="mb-4 text-sm font-semibold text-stone-900">All options</h3>
        <div className="grid gap-4 lg:grid-cols-2">
          {sorted.map((option) => (
            <RecoveryOptionCard
              key={option.id}
              option={option}
              isRecommended={option.id === 'opt3' || option.id === 'opt1'}
            />
          ))}
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={onNavigateToApproval}
          className="rounded-lg bg-[#1e3a5f] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#152a45]"
        >
          Proceed to approval →
        </button>
      </div>
    </div>
  )
}
