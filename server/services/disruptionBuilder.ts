import type { AviationStackFlight } from './aviationStack.js'
import * as aviationStack from './aviationStack.js'
import { parseFlightIdent, resolveAirlineIata } from '../utils/parseRequest.js'

export interface DisruptionIntake {
  prompt: string
  airline?: string
  flightNumber?: string
  bookingReference?: string
  route?: string
  departureDate?: string
  passengerName?: string
}

export interface DisruptionCase {
  caseId: string
  disruption: {
    originalFlight: string
    route: string
    routeDetail: string
    scheduledDeparture: string
    scheduledArrival: string
    cancellationStatus: string
    cancellationReason: string | null
    passengerLocation: string
    urgency: 'low' | 'medium' | 'high' | 'stranded'
    airline: string
    airlineCode: string
    bookingReference: string
    passengerName: string
  }
  personalAgent: {
    status: 'idle' | 'working' | 'needs_input' | 'complete' | 'blocked'
    messages: Array<{ id: string; role: 'agent' | 'user' | 'system'; content: string; timestamp: string }>
    preferences: string[]
    urgency: 'low' | 'medium' | 'high' | 'stranded'
    approvalStatus: 'pending' | 'approved' | 'declined' | 'not_required'
  }
  customerAgent: {
    status: 'idle' | 'working' | 'needs_input' | 'complete' | 'blocked'
    portalStatus: string
    supportContactStatus: string
    refundRebookingStatus: string
    escalationStatus: string
  }
  researchAgent: {
    status: 'idle' | 'working' | 'needs_input' | 'complete' | 'blocked'
    passengerRights: string[]
    airlinePolicy: Array<{ id: string; title: string; detail: string; severity: 'info' | 'warning' | 'critical' }>
    compensationEligibility: string[]
    alternativeRoutes: string[]
    riskFlags: string[]
  }
  recoveryOptions: Array<{
    id: string
    title: string
    estimatedTime: string
    expectedOutcome: string
    confidence: 'high' | 'medium' | 'low'
    policyExplanation: string
    requiredAction: string
    riskWarning: string | null
    rank: number
  }>
  recommendedAction: {
    title: string
    summary: string
    whyRecommended: string[]
    airlineOwes: string[]
    agentNextSteps: string[]
    userMustApprove: string[]
  }
  approvalRequest: {
    action: string
    airlineContact: string
    messageToSend: string
    expectedOutcome: string
    risks: string[]
  }
  auditLog: Array<{
    id: string
    timestamp: string
    agent: 'personal' | 'customer' | 'research' | 'user' | 'system'
    action: string
    description: string
  }>
  evidence: Array<{
    id: string
    type: 'email' | 'policy' | 'screenshot' | 'compensation' | 'chat' | 'form'
    title: string
    detail: string
    timestamp: string
  }>
  dataSource: 'aviationstack' | 'mock'
}

function formatDateTime(iso: string | null | undefined, timezone?: string): string {
  if (!iso) return 'TBD'
  try {
    return new Date(iso).toLocaleString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZone: timezone || 'UTC',
      timeZoneName: 'short',
    })
  } catch {
    return iso
  }
}

function inferUrgency(status: string, prompt: string): DisruptionCase['disruption']['urgency'] {
  const lower = prompt.toLowerCase()
  if (lower.includes('stranded') || lower.includes('stuck at')) return 'stranded'
  if (status === 'cancelled' || status === 'canceled') return 'high'
  if (status === 'delayed' || status === 'diverted') return 'medium'
  return 'low'
}

function statusLabel(status: string): string {
  if (status === 'cancelled' || status === 'canceled') return 'Cancelled by airline'
  if (status === 'delayed') return 'Delayed'
  if (status === 'diverted') return 'Diverted'
  if (status === 'active') return 'Active / in flight'
  if (status === 'landed') return 'Landed'
  return status.charAt(0).toUpperCase() + status.slice(1)
}

function buildFromFlight(intake: DisruptionIntake, flight: AviationStackFlight): DisruptionCase {
  const now = new Date().toISOString()
  const ident = flight.flight.iata || flight.flight.icao
  const origin = flight.departure.iata
  const dest = flight.arrival.iata
  const route = `${origin} → ${dest}`
  const routeDetail = `${flight.departure.airport} → ${flight.arrival.airport}`
  const status = flight.flight_status
  const urgency = inferUrgency(status, intake.prompt)
  const passengerName = intake.passengerName?.trim() || 'Passenger'
  const bookingRef = intake.bookingReference?.trim() || '—'
  const airlineName = flight.airline.name
  const airlineCode = flight.airline.iata

  const isCancelled = status === 'cancelled' || status === 'canceled'
  const isDelayed = (flight.departure.delay ?? 0) > 0

  const personalMessages = [
    {
      id: 'm1',
      role: 'user' as const,
      content: intake.prompt || `My ${ident} flight was disrupted`,
      timestamp: now,
    },
    {
      id: 'm2',
      role: 'agent' as const,
      content: `I've verified ${ident} (${airlineName}) ${route} via AviationStack. Current status: ${statusLabel(status)}. Departure scheduled ${formatDateTime(flight.departure.scheduled, flight.departure.timezone)}.`,
      timestamp: now,
    },
    {
      id: 'm3',
      role: 'system' as const,
      content: 'Flight data sourced from AviationStack API.',
      timestamp: now,
    },
  ]

  if (isCancelled) {
    personalMessages.push({
      id: 'm4',
      role: 'agent',
      content:
        'This flight shows as cancelled in live schedule data. I\'ve asked the Research Agent to check your rights and the Customer Agent to explore rebooking and refund paths. Review Recovery Options before approving any airline contact.',
      timestamp: now,
    })
  }

  const euAirports = ['LHR', 'LGW', 'STN', 'LCY', 'CDG', 'ORY', 'FRA', 'AMS', 'MAD', 'FCO', 'DUB']
  const euRoute = euAirports.includes(origin) || euAirports.includes(dest)

  const passengerRights = euRoute
    ? [
        'EU261: Right to re-routing or refund when flight cancelled',
        'EU261: Right to care (meals, hotel) during long delays',
        'Potential cash compensation for airline-initiated cancellations',
      ]
    : ['Check airline contract of carriage for refund and rebooking rights', 'US DOT: Refund required for airline-cancelled flights to/from US']

  return {
    caseId: `case_${Date.now().toString(36)}`,
    dataSource: 'aviationstack',
    disruption: {
      originalFlight: ident,
      route,
      routeDetail,
      scheduledDeparture: formatDateTime(flight.departure.scheduled, flight.departure.timezone),
      scheduledArrival: formatDateTime(flight.arrival.scheduled, flight.arrival.timezone),
      cancellationStatus: statusLabel(status),
      cancellationReason: isCancelled ? 'Reported via live schedule data — confirm with airline' : null,
      passengerLocation: intake.route?.includes(origin) ? `${flight.departure.airport} area` : 'Unknown — update if at airport',
      urgency,
      airline: airlineName,
      airlineCode,
      bookingReference: bookingRef,
      passengerName,
    },
    personalAgent: {
      status: isCancelled ? 'needs_input' : 'working',
      urgency,
      approvalStatus: 'pending',
      preferences: intake.prompt ? [intake.prompt.slice(0, 120)] : [],
      messages: personalMessages,
    },
    customerAgent: {
      status: 'working',
      portalStatus: `Ready — ${airlineName} manage-booking portal`,
      supportContactStatus: 'Monitoring airline support channels',
      refundRebookingStatus: isCancelled ? 'Evaluating rebooking and refund options' : 'Awaiting disruption confirmation',
      escalationStatus: 'Ready to submit on user approval',
    },
    researchAgent: {
      status: 'complete',
      passengerRights,
      airlinePolicy: [
        {
          id: 'p1',
          title: `${airlineName} schedule status`,
          detail: `AviationStack reports status "${status}" for ${ident} on ${flight.flight_date}.`,
          severity: isCancelled ? 'critical' : isDelayed ? 'warning' : 'info',
        },
      ],
      compensationEligibility: euRoute && isCancelled
        ? ['EU261 compensation may apply — verify cancellation reason with airline']
        : ['Eligibility depends on fare rules and cancellation cause'],
      alternativeRoutes: [`Contact ${airlineName} for same-day alternatives on ${origin} → ${dest}`],
      riskFlags: isCancelled
        ? ['Verify cancellation directly with airline — schedule data may lag']
        : [],
    },
    recoveryOptions: [
      {
        id: 'opt1',
        title: 'Request full cash refund',
        estimatedTime: '5–10 business days',
        expectedOutcome: 'Refund to original payment method per airline policy',
        confidence: 'high',
        policyExplanation: 'Standard remedy for airline-initiated cancellations.',
        requiredAction: 'Customer Agent submits refund request',
        riskWarning: null,
        rank: 1,
      },
      {
        id: 'opt2',
        title: 'Rebook on next available flight',
        estimatedTime: '1–3 hours',
        expectedOutcome: `Alternative ${origin} → ${dest} flight`,
        confidence: isCancelled ? 'medium' : 'low',
        policyExplanation: 'Airlines typically offer free rebooking when they cancel.',
        requiredAction: 'Customer Agent checks availability via airline portal',
        riskWarning: 'Seat availability not guaranteed',
        rank: 2,
      },
      {
        id: 'opt3',
        title: 'Claim compensation',
        estimatedTime: '2–6 weeks',
        expectedOutcome: euRoute ? 'Up to €600 under EU261 if eligible' : 'Varies by jurisdiction',
        confidence: 'medium',
        policyExplanation: 'Depends on cancellation cause and route.',
        requiredAction: 'Research Agent prepares claim; Customer Agent submits',
        riskWarning: 'Airline may dispute extraordinary circumstances',
        rank: 3,
      },
    ],
    recommendedAction: {
      title: isCancelled ? 'Verify cancellation and request rebooking or refund' : 'Confirm disruption status with airline',
      summary: isCancelled
        ? `Live data shows ${ident} cancelled. Recommended: confirm with ${airlineName}, then pursue rebooking or full refund based on your preference.`
        : `Flight status is "${status}". Confirm with the airline before submitting requests.`,
      whyRecommended: [
        'AviationStack live schedule used for initial verification',
        isCancelled ? 'Cancellation confirmed in schedule feed' : 'Status may change — confirm before acting',
      ],
      airlineOwes: isCancelled
        ? ['Rebooking or refund for airline-initiated cancellation', 'Care assistance if delayed at airport']
        : ['Resolution per airline policy once disruption confirmed'],
      agentNextSteps: [
        'Customer Agent opens airline manage-booking portal',
        'Research Agent validates compensation eligibility',
      ],
      userMustApprove: ['Authorize Customer Agent to contact airline', 'Confirm preferred recovery option'],
    },
    approvalRequest: {
      action: `Contact ${airlineName} regarding ${ident}`,
      airlineContact: `${airlineName} · PNR ${bookingRef} · Passenger ${passengerName}`,
      messageToSend: `Passenger reports disruption on ${ident} (${route}, ${flight.flight_date}). Live schedule status: ${status}. Request rebooking or refund per applicable policy.`,
      expectedOutcome: 'Airline confirmation of status and available remedies',
      risks: ['Schedule API may not reflect latest airline communications', 'Refund timing varies by fare type'],
    },
    auditLog: [
      {
        id: 'a1',
        timestamp: now,
        agent: 'user',
        action: 'Disruption reported',
        description: intake.prompt || `Report for ${ident}`,
      },
      {
        id: 'a2',
        timestamp: now,
        agent: 'system',
        action: 'AviationStack lookup',
        description: `${ident} ${route} — status: ${status}, dep ${formatDateTime(flight.departure.scheduled, flight.departure.timezone)}`,
      },
      {
        id: 'a3',
        timestamp: now,
        agent: 'research',
        action: 'Rights check initiated',
        description: `Research Agent reviewing ${euRoute ? 'EU261' : 'general'} passenger rights`,
      },
      {
        id: 'a4',
        timestamp: now,
        agent: 'personal',
        action: 'Awaiting approval',
        description: 'Recovery options generated — user approval required',
      },
    ],
    evidence: [
      {
        id: 'e1',
        type: 'screenshot',
        title: 'AviationStack — live schedule',
        detail: `${ident}: ${status} · ${route} · dep ${flight.departure.scheduled}`,
        timestamp: now,
      },
    ],
  }
}

export async function buildDisruptionCase(intake: DisruptionIntake): Promise<DisruptionCase> {
  if (!aviationStack.isAviationStackConfigured()) {
    throw new Error('AVIATIONSTACK_API_KEY not set in server .env')
  }

  const parsed = parseFlightIdent(intake.flightNumber, intake.airline, intake.prompt)
  if (!parsed) {
    throw new Error('Could not parse flight number. Enter e.g. BA117, AA100, UA123.')
  }

  const departureDate = intake.departureDate?.slice(0, 10)
  let flight = await aviationStack.lookupFlight(parsed.iataIdent, departureDate)

  if (!flight && resolveAirlineIata(intake.airline)) {
    flight = await aviationStack.lookupFlight(parsed.iataIdent)
  }

  if (!flight) {
    throw new Error(
      `No AviationStack result for ${parsed.iataIdent}${departureDate ? ` on ${departureDate}` : ''}. Check flight number and date.`,
    )
  }

  return buildFromFlight(intake, flight)
}
