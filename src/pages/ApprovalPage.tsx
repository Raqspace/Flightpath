import { ApprovalCard } from '../components/approval/ApprovalCard'
import type { ApprovalRequest } from '../types'

interface ApprovalPageProps {
  request: ApprovalRequest
  approved: boolean
  declined: boolean
  onApprove: () => void
  onDecline: () => void
}

export function ApprovalPage({ request, approved, declined, onApprove, onDecline }: ApprovalPageProps) {
  return (
    <div>
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-stone-900">Approve agent action</h2>
        <p className="mt-1 text-sm text-stone-500">
          Review exactly what the Customer Agent will submit to the airline. Nothing is sent without
          your explicit approval.
        </p>
      </div>
      <ApprovalCard
        request={request}
        approved={approved}
        declined={declined}
        onApprove={onApprove}
        onDecline={onDecline}
      />
    </div>
  )
}
