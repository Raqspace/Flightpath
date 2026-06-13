import type { DisruptionSummary, UrgencyLevel } from '../../types'
import { urgencyLabels } from '../../constants/agents'
import { Card } from '../ui/Card'

interface DisruptionStatusCardProps {
  disruption: DisruptionSummary
}

export function DisruptionStatusCard({ disruption }: DisruptionStatusCardProps) {
  const urgency = urgencyLabels[disruption.urgency]

  return (
    <Card padding="lg">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-stone-500">
            Disruption summary
          </p>
          <h2 className="mt-1 text-xl font-semibold text-stone-900">
            {disruption.originalFlight} · {disruption.route}
          </h2>
          <p className="text-sm text-stone-500">{disruption.routeDetail}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <span className="rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-semibold text-red-700">
            {disruption.cancellationStatus}
          </span>
          <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${urgency.className}`}>
            Urgency: {urgency.label}
          </span>
        </div>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <Field label="Scheduled departure" value={disruption.scheduledDeparture} />
        <Field label="Scheduled arrival" value={disruption.scheduledArrival} />
        <Field label="Airline" value={disruption.airline} />
        <Field label="Booking reference" value={disruption.bookingReference} />
        <Field label="Passenger" value={disruption.passengerName} />
        <Field label="Passenger location" value={disruption.passengerLocation} />
        <Field
          label="Cancellation reason"
          value={disruption.cancellationReason ?? 'Not provided by airline'}
          className="sm:col-span-2 lg:col-span-3"
        />
      </div>
    </Card>
  )
}

function Field({ label, value, className = '' }: { label: string; value: string; className?: string }) {
  return (
    <div className={`rounded-lg bg-stone-50 px-4 py-3 ${className}`}>
      <p className="text-[10px] font-medium uppercase tracking-wide text-stone-400">{label}</p>
      <p className="mt-0.5 text-sm font-medium text-stone-900">{value}</p>
    </div>
  )
}

export function UrgencyIndicator({ level }: { level: UrgencyLevel }) {
  const config = urgencyLabels[level]
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${config.className}`}>
      <span className={`h-2 w-2 rounded-full ${level === 'stranded' ? 'bg-red-500 animate-pulse' : level === 'high' ? 'bg-orange-500' : level === 'medium' ? 'bg-amber-500' : 'bg-stone-400'}`} />
      {config.label}
    </span>
  )
}
