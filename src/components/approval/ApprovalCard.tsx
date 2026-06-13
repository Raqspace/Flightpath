import { useState } from 'react'
import type { ApprovalRequest } from '../../types'
import { Card } from '../ui/Card'

interface ApprovalCardProps {
  request: ApprovalRequest
  approved: boolean
  declined: boolean
  onApprove: () => void
  onDecline: () => void
  onEdit?: () => void
}

export function ApprovalCard({
  request,
  approved,
  declined,
  onApprove,
  onDecline,
  onEdit,
}: ApprovalCardProps) {
  const [modalOpen, setModalOpen] = useState(false)
  const [acknowledged, setAcknowledged] = useState(false)

  const handleApprove = () => {
    if (!acknowledged) return
    setModalOpen(false)
    setAcknowledged(false)
    onApprove()
  }

  if (approved) {
    return (
      <Card padding="lg" className="max-w-2xl">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100">
            <svg className="h-5 w-5 text-emerald-700" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
            </svg>
          </div>
          <div>
            <p className="text-sm font-semibold text-stone-900">Action approved</p>
            <p className="text-xs text-stone-500">Customer Agent is contacting the airline on your behalf.</p>
          </div>
        </div>
      </Card>
    )
  }

  if (declined) {
    return (
      <Card padding="lg" className="max-w-2xl">
        <p className="text-sm font-semibold text-stone-900">No action taken</p>
        <p className="mt-1 text-xs text-stone-500">You declined the recommended action. Agents are standing by.</p>
      </Card>
    )
  }

  return (
    <>
      <Card padding="lg" className="max-w-2xl">
        <p className="text-xs font-medium uppercase tracking-wide text-stone-500">Approval required</p>
        <h2 className="mt-1 text-lg font-semibold text-stone-900">{request.action}</h2>

        <div className="mt-6 space-y-4">
          <DetailBlock label="Airline / account" value={request.airlineContact} />
          <DetailBlock label="Message to be sent" value={request.messageToSend} mono />
          <DetailBlock label="Expected outcome" value={request.expectedOutcome} />
        </div>

        {request.risks.length > 0 && (
          <div className="mt-6 rounded-lg border border-amber-200 bg-amber-50 p-4">
            <p className="text-xs font-semibold text-amber-900">Possible risks</p>
            <ul className="mt-2 space-y-1">
              {request.risks.map((risk) => (
                <li key={risk} className="flex items-start gap-2 text-xs text-amber-800">
                  <svg className="mt-0.5 h-3.5 w-3.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9-.75a9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
                  </svg>
                  {risk}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-6 rounded-lg border-2 border-stone-200 bg-stone-50 p-4">
          <p className="text-xs text-stone-600">
            The Customer Agent will contact the airline only after you approve. You can review or edit the request before submission.
          </p>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onDecline}
            className="rounded-lg border border-stone-300 bg-white px-5 py-2.5 text-sm font-medium text-stone-700 hover:bg-stone-50"
          >
            Do Nothing
          </button>
          {onEdit && (
            <button
              type="button"
              onClick={onEdit}
              className="rounded-lg border border-stone-300 bg-white px-5 py-2.5 text-sm font-medium text-stone-700 hover:bg-stone-50"
            >
              Edit Request
            </button>
          )}
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="rounded-lg bg-[#1e3a5f] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#152a45]"
          >
            Approve Agent Action
          </button>
        </div>
      </Card>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-stone-900/60 backdrop-blur-sm" onClick={() => setModalOpen(false)} aria-hidden />
          <div className="relative w-full max-w-md rounded-xl border border-stone-200 bg-white p-6 shadow-xl">
            <h3 className="text-base font-semibold text-stone-900">Confirm agent action</h3>
            <p className="mt-2 text-xs leading-relaxed text-stone-600">
              You are authorizing the Customer Agent to contact British Airways and submit the refund and rebooking request on your behalf.
            </p>
            <label className="mt-4 flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                checked={acknowledged}
                onChange={(e) => setAcknowledged(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-stone-300 text-[#1e3a5f] focus:ring-[#1e3a5f]"
              />
              <span className="text-xs leading-relaxed text-stone-700">
                I understand the Customer Agent will submit this request to the airline and I have reviewed the expected outcome and risks.
              </span>
            </label>
            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg border border-stone-300 px-4 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50"
              >
                Go back
              </button>
              <button
                type="button"
                onClick={handleApprove}
                disabled={!acknowledged}
                className="rounded-lg bg-[#1e3a5f] px-4 py-2 text-sm font-semibold text-white hover:bg-[#152a45] disabled:cursor-not-allowed disabled:bg-stone-300"
              >
                Confirm approval
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

function DetailBlock({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="rounded-lg bg-stone-50 px-4 py-3">
      <p className="text-[10px] font-medium uppercase tracking-wide text-stone-400">{label}</p>
      <p className={`mt-1 text-sm text-stone-800 ${mono ? 'font-mono text-xs leading-relaxed' : ''}`}>{value}</p>
    </div>
  )
}
