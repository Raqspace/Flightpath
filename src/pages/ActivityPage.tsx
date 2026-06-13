import { ActivityTimeline } from '../components/activity/ActivityTimeline'
import { EvidenceSection } from '../components/evidence/EvidenceSection'
import type { AuditLogEntry, EvidenceItem } from '../types'

interface ActivityPageProps {
  auditLog: AuditLogEntry[]
  evidence: EvidenceItem[]
}

export function ActivityPage({ auditLog, evidence }: ActivityPageProps) {
  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-lg font-semibold text-stone-900">Activity & evidence</h2>
        <p className="mt-1 text-sm text-stone-500">
          Full audit trail and supporting documents for this disruption case.
        </p>
      </div>
      <ActivityTimeline entries={auditLog} />
      <EvidenceSection items={evidence} />
    </div>
  )
}
