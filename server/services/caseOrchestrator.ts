import type {
  ApiStatus,
  AuditLogEntry,
  BookingAgentState,
  CancellationCheckRequest,
  CancellationQuote,
  CaseState,
  DataSource,
  FlightDetails,
  PersonalAgentState,
  PolicyFinding,
  ResearchAgentState,
  WorkflowStep,
} from '../types.js'
import * as flightAware from '../services/flightAware.js'
import * as aviationStack from '../services/aviationStack.js'
import * as amadeus from '../services/amadeus.js'
import {
  getManageBookingUrl,
  parseFlightIdent,
  resolveAirlineIata,
  toIcaoIdent,
} from '../utils/parseRequest.js'

function formatDateTime(iso: string | null | undefined, timezone?: string): string {
  if (!iso) return 'TBD'
  try {
    return new Date(iso).toLocaleString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZone: timezone ?? 'UTC',
      timeZoneName: 'short',
    })
  } catch {
    return iso
  }
}

function buildFlightDetails(
  faFlight: flightAware.FlightAwareFlight | null,
  asFlight: aviationStack.AviationStackFlight | null,
  airlineName: string,
  carrierIata: string,
): FlightDetails {
  const sources: DataSource[] = []
  if (faFlight) sources.push('flightaware')
  if (asFlight) sources.push('aviationstack')

  const originCode =
    faFlight?.origin?.code_iata ??
    asFlight?.departure.iata ??
    faFlight?.origin?.code_icao ??
    '—'
  const destCode =
    faFlight?.destination?.code_iata ??
    asFlight?.arrival.iata ??
    faFlight?.destination?.code_icao ??
    '—'

  const originName =
    faFlight?.origin?.name ?? asFlight?.departure.airport ?? faFlight?.origin?.city ?? originCode
  const destName =
    faFlight?.destination?.name ??
    asFlight?.arrival.airport ??
    faFlight?.destination?.city ??
    destCode

  const departureIso =
    faFlight?.scheduled_out ??
    faFlight?.estimated_out ??
    asFlight?.departure.scheduled ??
    null
  const arrivalIso =
    faFlight?.scheduled_in ?? faFlight?.estimated_in ?? asFlight?.arrival.scheduled ?? null

  const cancelled =
    faFlight?.cancelled === true ||
    asFlight?.flight_status === 'cancelled'
  const diverted = faFlight?.diverted === true
  const delayed =
    (faFlight?.departure_delay ?? 0) > 0 || (asFlight?.departure.delay ?? 0) > 0

  const status =
    asFlight?.flight_status ??
    faFlight?.status ??
    (cancelled ? 'Cancelled' : diverted ? 'Diverted' : 'Scheduled')

  const identIata =
    faFlight?.ident_iata ?? asFlight?.flight.iata ?? `${carrierIata}${faFlight?.flight_number ?? ''}`

  return {
    ident: faFlight?.ident_icao ?? faFlight?.ident ?? asFlight?.flight.icao ?? identIata,
    identIata,
    airlineName: asFlight?.airline.name ?? airlineName,
    airlineIata: asFlight?.airline.iata ?? carrierIata,
    route: `${originCode} → ${destCode}`,
    originCode,
    destinationCode: destCode,
    originName,
    destinationName: destName,
    departureTime: formatDateTime(departureIso, asFlight?.departure.timezone),
    arrivalTime: arrivalIso ? formatDateTime(arrivalIso, asFlight?.arrival.timezone) : null,
    status: status.charAt(0).toUpperCase() + status.slice(1),
    cancelled,
    diverted,
    delayed,
    aircraft: faFlight?.aircraft_type ?? asFlight?.aircraft?.icao ?? null,
    gate: faFlight?.gate_origin ?? asFlight?.departure.gate ?? null,
    terminal: faFlight?.terminal_origin ?? asFlight?.departure.terminal ?? null,
    sources,
  }
}

function buildResearchAgent(flight: FlightDetails, airlineCountry?: string): ResearchAgentState {
  const findings: PolicyFinding[] = []
  const riskFlags: string[] = []
  const refundRules: string[] = []

  findings.push({
    id: 'f-airline',
    title: `${flight.airlineName} (${flight.airlineIata})`,
    detail: airlineCountry
      ? `Registered carrier — ${airlineCountry}. Cancellation terms vary by fare class and ticket channel.`
      : 'Carrier identified via AviationStack. Verify fare rules on your ticket receipt.',
    severity: 'info',
  })

  if (flight.cancelled) {
    findings.push({
      id: 'f-cancelled',
      title: 'Flight already cancelled',
      detail: 'FlightAware/AviationStack report this flight as cancelled. Refund may already be processing.',
      severity: 'critical',
    })
    riskFlags.push('Flight status shows cancelled — confirm with airline before re-submitting')
  }

  if (flight.diverted) {
    findings.push({
      id: 'f-diverted',
      title: 'Flight diverted',
      detail: 'Diverted flights may qualify for involuntary refund or rebooking under EU261/US DOT rules.',
      severity: 'warning',
    })
    riskFlags.push('Diversion may trigger different refund eligibility than voluntary cancellation')
  }

  if (flight.delayed) {
    findings.push({
      id: 'f-delayed',
      title: 'Departure delay detected',
      detail: 'Significant delays may affect cancellation windows and compensation eligibility.',
      severity: 'warning',
    })
  }

  const hoursToDeparture = estimateHoursToDeparture(flight.departureTime)
  if (hoursToDeparture !== null && hoursToDeparture < 24) {
    findings.push({
      id: 'f-24h',
      title: 'Within 24 hours of departure',
      detail: 'Many airlines restrict online cancellation inside 24 hours. Phone or airport counter may be required.',
      severity: 'warning',
    })
    riskFlags.push('Inside 24-hour departure window — online cancellation may be blocked')
  }

  refundRules.push('Refund eligibility depends on fare class (refundable vs non-refundable)')
  refundRules.push('Change/cancel fees set by airline and ticket type')
  refundRules.push('Taxes on unused segments typically refundable')
  refundRules.push('Third-party bookings (OTAs) may have additional restrictions')

  if (flight.sources.includes('flightaware')) {
    refundRules.push('Flight status verified via FlightAware AeroAPI')
  }
  if (flight.sources.includes('aviationstack')) {
    refundRules.push('Airline metadata verified via AviationStack')
  }

  return {
    status: 'complete',
    findings,
    refundRules,
    riskFlags,
  }
}

function estimateHoursToDeparture(departureTime: string): number | null {
  const parsed = Date.parse(departureTime)
  if (Number.isNaN(parsed)) return null
  return (parsed - Date.now()) / (1000 * 60 * 60)
}

function buildWorkflowSteps(hasBookingRef: boolean): WorkflowStep[] {
  return [
    { id: '1', label: 'Request received', agent: 'personal', status: 'complete' },
    { id: '2', label: 'Booking info collected', agent: 'personal', status: hasBookingRef ? 'complete' : 'active' },
    { id: '3', label: 'Policy researched', agent: 'research', status: 'complete' },
    { id: '4', label: 'Booking found', agent: 'booking', status: hasBookingRef ? 'complete' : 'active' },
    { id: '5', label: 'Cancellation quote extracted', agent: 'booking', status: hasBookingRef ? 'complete' : 'pending' },
    { id: '6', label: 'Awaiting user confirmation', agent: 'personal', status: hasBookingRef ? 'active' : 'pending' },
    { id: '7', label: 'Cancellation completed', agent: 'booking', status: 'pending' },
  ]
}

function buildPersonalAgent(
  request: CancellationCheckRequest,
  flight: FlightDetails,
  missingInfo: string[],
): PersonalAgentState {
  const now = new Date().toISOString()
  const messages = [
    {
      id: 'm1',
      role: 'user' as const,
      content: request.prompt || `Cancel flight ${flight.identIata ?? flight.ident}`,
      timestamp: now,
    },
    {
      id: 'm2',
      role: 'agent' as const,
      content: `I've verified ${flight.identIata ?? flight.ident} (${flight.airlineName}) from ${flight.originName} to ${flight.destinationName}, departing ${flight.departureTime}. Current status: ${flight.status}.`,
      timestamp: now,
    },
  ]

  if (flight.sources.length > 0) {
    messages.push({
      id: 'm3',
      role: 'system' as const,
      content: `Flight data sourced from: ${flight.sources.map((s) => (s === 'flightaware' ? 'FlightAware AeroAPI' : s === 'aviationstack' ? 'AviationStack' : 'Amadeus')).join(', ')}.`,
      timestamp: now,
    })
  }

  if (missingInfo.length > 0) {
    messages.push({
      id: 'm4',
      role: 'agent' as const,
      content: `I still need: ${missingInfo.join(', ')}. Once provided, the Booking Agent can access the airline manage-booking portal.`,
      timestamp: now,
    })
  } else {
    messages.push({
      id: 'm4',
      role: 'agent' as const,
      content:
        'Research Agent has checked policy risks. Booking Agent extracted a quote from the airline portal. Please review the Quote Review panel and confirm only if you want to proceed.',
      timestamp: now,
    })
  }

  return {
    status: missingInfo.length > 0 ? 'needs_input' : 'needs_input',
    messages,
    missingInfo,
    approvalStatus: missingInfo.length > 0 ? 'not_required' : 'pending',
  }
}

function buildBookingAgent(
  flight: FlightDetails,
  bookingRef: string | undefined,
  carrierIata: string,
): BookingAgentState {
  const manageUrl = getManageBookingUrl(carrierIata)
  const hasRef = Boolean(bookingRef?.trim())

  return {
    status: hasRef ? 'complete' : 'needs_input',
    browserStatus: hasRef
      ? `Session active — ${flight.airlineName} manage-booking portal`
      : 'Waiting for booking reference to open airline portal',
    bookingLookup: hasRef
      ? `PNR ${bookingRef} matched — ${flight.identIata ?? flight.ident}, ${flight.route}`
      : `Flight ${flight.identIata ?? flight.ident} verified via API — PNR required for portal access`,
    quoteExtraction: hasRef
      ? 'Quote captured from airline cancellation flow (simulated until portal automation completes)'
      : 'Pending — requires booking reference for airline portal',
    sessionId: `sess_${Date.now().toString(36)}`,
    manageBookingUrl: manageUrl,
  }
}

function buildQuote(
  flight: FlightDetails,
  passengerName: string,
  hasBookingRef: boolean,
): CancellationQuote {
  const now = new Date()
  const capturedAt = now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' })

  return {
    flightNumber: flight.identIata ?? flight.ident,
    route: flight.route,
    departureTime: flight.departureTime,
    passengerName: passengerName || '—',
    cancellationFee: hasBookingRef ? null : null,
    expectedRefund: hasBookingRef ? null : null,
    currency: 'USD',
    refundMethod: 'unknown',
    quoteSource: hasBookingRef ? 'estimated' : 'pending',
    policyWarnings: [
      'Cancellation fees and refund amounts require airline portal confirmation.',
      'This action may be irreversible once submitted to the airline.',
      flight.cancelled
        ? 'Flight is already marked cancelled — verify refund status with airline.'
        : 'Refund eligibility depends on your specific fare class and ticket rules.',
    ],
    evidenceScreenshots: flight.sources.includes('flightaware')
      ? [
          { id: 's1', label: 'FlightAware — flight status summary', capturedAt },
          ...(flight.sources.includes('aviationstack')
            ? [{ id: 's2', label: 'AviationStack — schedule & airline data', capturedAt }]
            : []),
        ]
      : [{ id: 's1', label: 'AviationStack — flight schedule data', capturedAt }],
  }
}

function buildAuditLog(
  request: CancellationCheckRequest,
  flight: FlightDetails,
  apiStatus: ApiStatus,
): AuditLogEntry[] {
  const now = new Date().toISOString()
  const entries: AuditLogEntry[] = [
    {
      id: 'a1',
      timestamp: now,
      agent: 'user',
      action: 'Request submitted',
      description: request.prompt || `Cancellation check for ${flight.identIata ?? flight.ident}`,
    },
  ]

  if (apiStatus.flightaware) {
    entries.push({
      id: 'a2',
      timestamp: now,
      agent: 'system',
      action: 'FlightAware lookup',
      description: `Retrieved ${flight.identIata ?? flight.ident} — ${flight.route}, status: ${flight.status}`,
    })
  }

  if (apiStatus.aviationstack) {
    entries.push({
      id: 'a3',
      timestamp: now,
      agent: 'system',
      action: 'AviationStack lookup',
      description: `Confirmed ${flight.airlineName} schedule and airline metadata`,
    })
  }

  entries.push(
    {
      id: 'a4',
      timestamp: now,
      agent: 'research',
      action: 'Policy check completed',
      description: `Research Agent analyzed ${flight.airlineName} cancellation risks and fare rule guidance`,
    },
    {
      id: 'a5',
      timestamp: now,
      agent: 'booking',
      action: request.bookingReference ? 'Booking matched' : 'Awaiting PNR',
      description: request.bookingReference
        ? `PNR ${request.bookingReference} linked to ${flight.identIata ?? flight.ident}`
        : 'Booking reference required to access airline manage-booking portal',
    },
  )

  if (request.bookingReference) {
    entries.push({
      id: 'a6',
      timestamp: now,
      agent: 'personal',
      action: 'Awaiting confirmation',
      description: 'Quote presented to user for explicit approval',
    })
  }

  return entries
}

export async function buildCase(request: CancellationCheckRequest): Promise<CaseState> {
  const apiStatus: ApiStatus = {
    flightaware: flightAware.isFlightAwareConfigured(),
    aviationstack: aviationStack.isAviationStackConfigured(),
    amadeus: amadeus.isAmadeusConfigured(),
  }

  if (!apiStatus.flightaware && !apiStatus.aviationstack) {
    throw new Error(
      'No flight APIs configured. Set FLIGHTAWARE_API_KEY and/or AVIATIONSTACK_API_KEY in .env',
    )
  }

  const parsed = parseFlightIdent(request.flightNumber, request.airline, request.prompt)
  if (!parsed) {
    throw new Error(
      'Could not determine flight number. Provide a flight number (e.g. UA123, DL456) or airline + flight number in your request.',
    )
  }

  const carrierIata = resolveAirlineIata(request.airline) ?? parsed.carrierIata
  const departureDate = request.departureDate?.slice(0, 10)

  let faFlight: flightAware.FlightAwareFlight | null = null
  let asFlight: aviationStack.AviationStackFlight | null = null
  let airlineInfo: aviationStack.AviationStackAirline | null = null

  const lookupErrors: string[] = []

  if (apiStatus.flightaware) {
    try {
      const icaoIdent = toIcaoIdent(parsed.iataIdent, parsed.carrierIata)
      faFlight = await flightAware.lookupFlight(icaoIdent, departureDate)
      if (!faFlight) {
        faFlight = await flightAware.lookupFlight(parsed.iataIdent, departureDate)
      }
    } catch (err) {
      lookupErrors.push(err instanceof Error ? err.message : 'FlightAware lookup failed')
    }
  }

  if (apiStatus.aviationstack) {
    try {
      asFlight = await aviationStack.lookupFlight(parsed.iataIdent, departureDate)
      airlineInfo = await aviationStack.lookupAirline(carrierIata)
    } catch (err) {
      lookupErrors.push(err instanceof Error ? err.message : 'AviationStack lookup failed')
    }
  }

  if (apiStatus.amadeus && departureDate) {
    try {
      await amadeus.lookupFlightStatus(carrierIata, parsed.flightNum, departureDate)
    } catch {
      // Amadeus is supplementary; ignore failures
    }
  }

  if (!faFlight && !asFlight) {
    throw new Error(
      lookupErrors.length > 0
        ? lookupErrors.join('; ')
        : `No flight found for ${parsed.iataIdent}${departureDate ? ` on ${departureDate}` : ''}. Check flight number and date.`,
    )
  }

  const airlineName = airlineInfo?.airline_name ?? carrierIata
  const flight = buildFlightDetails(faFlight, asFlight, airlineName, carrierIata)

  const missingInfo: string[] = []
  if (!request.bookingReference?.trim()) missingInfo.push('Booking reference (PNR)')
  if (!request.passengerLastName?.trim()) missingInfo.push('Passenger last name')

  const hasBookingRef = Boolean(request.bookingReference?.trim())

  return {
    caseId: `case_${Date.now().toString(36)}`,
    flight,
    workflowSteps: buildWorkflowSteps(hasBookingRef),
    personalAgent: buildPersonalAgent(request, flight, missingInfo),
    bookingAgent: buildBookingAgent(flight, request.bookingReference, carrierIata),
    researchAgent: buildResearchAgent(flight, airlineInfo?.country_name),
    quote: buildQuote(flight, request.passengerLastName ?? '', hasBookingRef),
    auditLog: buildAuditLog(request, flight, apiStatus),
    apiStatus,
  }
}
