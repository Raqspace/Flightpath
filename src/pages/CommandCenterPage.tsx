import { PromptPanel } from '../components/agents/PromptPanel'
import { CustomerAgentPanel } from '../components/agents/CustomerAgentPanel'
import { ResearchAgentPanel } from '../components/agents/ResearchAgentPanel'
import type { DisruptionCase } from '../types'

interface CommandCenterPageProps {
  caseData: DisruptionCase
  onNavigateToRecovery: () => void
  onNavigateToApproval: () => void
}

export function CommandCenterPage({
  caseData,
  onNavigateToRecovery,
  onNavigateToApproval,
}: CommandCenterPageProps) {
  const needsApproval = caseData.personalAgent.approvalStatus === 'pending'

  return (
    <div className="h-full min-h-0 overflow-hidden bg-white">
      <div className="grid h-full min-h-0 grid-cols-3 divide-x divide-stone-200">
        <PromptPanel
          disruption={caseData.disruption}
          personalAgent={caseData.personalAgent}
          onNavigateToRecovery={onNavigateToRecovery}
          onNavigateToApproval={onNavigateToApproval}
          needsApproval={needsApproval}
        />
        <ResearchAgentPanel state={caseData.researchAgent} />
        <CustomerAgentPanel state={caseData.customerAgent} />
      </div>
    </div>
  )
}
