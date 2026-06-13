export type AgentStatus = 'idle' | 'working' | 'needs_input' | 'complete' | 'blocked'
export type AgentName = 'personal' | 'booking' | 'research'
export type WorkflowStepStatus = 'pending' | 'active' | 'complete' | 'blocked'
export type RefundMethod = 'cash' | 'voucher' | 'credit' | 'unknown'
export type DataSource = 'flightaware' | 'aviationstack' | 'amadeus'

export interface CancellationCheckRequest {
  prompt: string
  airline?: string
  flightNumber?: string
  bookingReference?: string
  passengerLastName?: string
  departureDate?: string
}

export interface FlightDetails {
  ident: string
  identIata: string | null
  airlineName: string
  airlineIata: string | null
  route: string
  originCode: string
  destinationCode: string
  originName: string
  destinationName: string
  departureTime: string
  arrivalTime: string | null
  status: string
  cancelled: boolean
  diverted: boolean
  delayed: boolean
  aircraft: string | null
  gate: string | null
  terminal: string | null
  sources: DataSource[]
}

export interface WorkflowStep {
  id: string
  label: string
  agent: AgentName
  status: WorkflowStepStatus
}

export interface ChatMessage {
  id: string
  role: 'agent' | 'user' | 'system'
  content: string
  timestamp: string
}

export interface PersonalAgentState {
  status: AgentStatus
  messages: ChatMessage[]
  missingInfo: string[]
  approvalStatus: 'pending' | 'approved' | 'declined' | 'not_required'
}

export interface BookingAgentState {
  status: AgentStatus
  browserStatus: string
  bookingLookup: string
  quoteExtraction: string
  sessionId: string
  manageBookingUrl: string | null
}

export interface PolicyFinding {
  id: string
  title: string
  detail: string
  severity: 'info' | 'warning' | 'critical'
}

export interface ResearchAgentState {
  status: AgentStatus
  findings: PolicyFinding[]
  refundRules: string[]
  riskFlags: string[]
}

export interface CancellationQuote {
  flightNumber: string
  route: string
  departureTime: string
  passengerName: string
  cancellationFee: number | null
  expectedRefund: number | null
  currency: string
  refundMethod: RefundMethod
  quoteSource: 'pending' | 'estimated' | 'airline_portal'
  policyWarnings: string[]
  evidenceScreenshots: { id: string; label: string; capturedAt: string }[]
}

export interface AuditLogEntry {
  id: string
  timestamp: string
  agent: AgentName | 'user' | 'system'
  action: string
  description: string
}

export interface ApiStatus {
  flightaware: boolean
  aviationstack: boolean
  amadeus: boolean
}

export interface CaseState {
  caseId: string
  flight: FlightDetails
  workflowSteps: WorkflowStep[]
  personalAgent: PersonalAgentState
  bookingAgent: BookingAgentState
  researchAgent: ResearchAgentState
  quote: CancellationQuote
  auditLog: AuditLogEntry[]
  apiStatus: ApiStatus
}
