import { useState, useCallback, useEffect } from 'react'
import type { AppView, DisruptionCase, DisruptionIntake } from './types'
import { AppLayout } from './components/layout/AppLayout'
import { IntakePage } from './pages/IntakePage'
import { CommandCenterPage } from './pages/CommandCenterPage'
import { RecoveryPage } from './pages/RecoveryPage'
import { ApprovalPage } from './pages/ApprovalPage'
import { ActivityPage } from './pages/ActivityPage'
import { mockDisruptionCase } from './data/mockDisruptionCase'
import { analyzeDisruption, fetchApiHealth } from './api/client'

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('command')
  const [caseData, setCaseData] = useState<DisruptionCase | null>({
    ...mockDisruptionCase,
    dataSource: 'mock',
  })
  const [apiLive, setApiLive] = useState(false)
  const [approved, setApproved] = useState(false)
  const [declined, setDeclined] = useState(false)

  useEffect(() => {
    fetchApiHealth()
      .then((h) => setApiLive(h.aviationstack))
      .catch(() => setApiLive(false))
  }, [])

  const handleAnalyze = useCallback(async (intake: DisruptionIntake) => {
    const result = await analyzeDisruption(intake)
    setCaseData(result)
    setApproved(false)
    setDeclined(false)
    setActiveView('command')
  }, [])

  const handleLoadDemo = useCallback(() => {
    setCaseData({ ...mockDisruptionCase, dataSource: 'mock' })
    setApproved(false)
    setDeclined(false)
    setActiveView('command')
  }, [])

  const handleApprove = useCallback(() => {
    setApproved(true)
    setCaseData((prev) => {
      if (!prev) return prev
      const now = new Date().toISOString()
      const baseId = Date.now()
      return {
        ...prev,
        personalAgent: {
          ...prev.personalAgent,
          approvalStatus: 'approved',
          status: 'complete',
        },
        customerAgent: {
          ...prev.customerAgent,
          status: 'working',
          escalationStatus: 'Request submitted — awaiting airline response',
          refundRebookingStatus: 'Refund + rebooking request submitted',
        },
        auditLog: [
          ...prev.auditLog,
          {
            id: `a${baseId}-1`,
            timestamp: now,
            agent: 'user',
            action: 'User approved action',
            description: 'Explicit approval received',
          },
          {
            id: `a${baseId}-2`,
            timestamp: now,
            agent: 'customer',
            action: 'Customer Agent contacted airline',
            description: `Submitted request to ${prev.disruption.airline}`,
          },
        ],
      }
    })
    setActiveView('activity')
  }, [])

  const handleDecline = useCallback(() => {
    setDeclined(true)
    setCaseData((prev) =>
      prev ? { ...prev, personalAgent: { ...prev.personalAgent, approvalStatus: 'declined' } } : prev,
    )
    setActiveView('command')
  }, [])

  const caseLabel = caseData
    ? `${caseData.disruption.originalFlight} · ${caseData.disruption.route}`
    : undefined

  const viewMeta: Record<AppView, { title: string; subtitle?: string }> = {
    intake: { title: 'Disruption Intake', subtitle: 'Report what happened' },
    command: {
      title: 'Command Center',
      subtitle: caseLabel ?? 'Status, agents & disruption summary',
    },
    recovery: { title: 'Recovery Options', subtitle: 'Ranked paths to recover from cancellation' },
    approval: { title: 'Approval', subtitle: 'Authorize before airline contact' },
    activity: {
      title: 'Activity & Evidence',
      subtitle: caseData ? `${caseData.disruption.airline} · Full audit trail` : undefined,
    },
  }

  const meta = viewMeta[activeView]
  const needsAction = caseData?.personalAgent.approvalStatus === 'pending' && !approved && !declined
  const caseStatus = approved ? 'resolved' : needsAction ? 'action_required' : caseData ? 'in_progress' : 'none'

  return (
    <AppLayout
      activeView={activeView}
      onNavigate={setActiveView}
      title={meta.title}
      subtitle={meta.subtitle}
      caseLabel={caseLabel}
      caseStatus={caseStatus}
      immersive={activeView === 'command' && !!caseData}
      headerAction={
        needsAction ? (
          <span className="hidden rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800 sm:inline">
            Approval required
          </span>
        ) : caseData?.dataSource === 'aviationstack' ? (
          <span className="hidden rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-xs font-medium text-teal-800 sm:inline">
            Live · AviationStack
          </span>
        ) : undefined
      }
    >
      {activeView === 'intake' && (
        <IntakePage apiLive={apiLive} onAnalyze={handleAnalyze} onLoadDemo={handleLoadDemo} />
      )}
      {activeView === 'command' && caseData && (
        <CommandCenterPage
          caseData={{
            ...caseData,
            personalAgent: {
              ...caseData.personalAgent,
              approvalStatus: approved
                ? 'approved'
                : declined
                  ? 'declined'
                  : caseData.personalAgent.approvalStatus,
            },
          }}
          onNavigateToRecovery={() => setActiveView('recovery')}
          onNavigateToApproval={() => setActiveView('approval')}
        />
      )}
      {activeView === 'command' && !caseData && (
        <EmptyPrompt onNavigate={() => setActiveView('intake')} />
      )}
      {activeView === 'recovery' && caseData && (
        <RecoveryPage caseData={caseData} onNavigateToApproval={() => setActiveView('approval')} />
      )}
      {activeView === 'approval' && caseData && (
        <ApprovalPage
          request={caseData.approvalRequest}
          approved={approved}
          declined={declined}
          onApprove={handleApprove}
          onDecline={handleDecline}
        />
      )}
      {activeView === 'activity' && caseData && (
        <ActivityPage auditLog={caseData.auditLog} evidence={caseData.evidence} />
      )}
    </AppLayout>
  )
}

function EmptyPrompt({ onNavigate }: { onNavigate: () => void }) {
  return (
    <div className="mx-auto max-w-md text-center">
      <p className="text-sm text-stone-600">No active case. Look up a flight or load the demo case.</p>
      <button
        type="button"
        onClick={onNavigate}
        className="mt-4 rounded-lg bg-[#1e3a5f] px-4 py-2 text-sm font-medium text-white hover:bg-[#152a45]"
      >
        Report disruption
      </button>
    </div>
  )
}
