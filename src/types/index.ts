export type AgentStatus = 'idle' | 'working' | 'needs_input' | 'complete' | 'blocked'
export type AgentName = 'personal' | 'customer' | 'research'
export type UrgencyLevel = 'low' | 'medium' | 'high' | 'stranded'
export type ConfidenceLevel = 'high' | 'medium' | 'low'
export type ApprovalStatus = 'pending' | 'approved' | 'declined' | 'not_required'

export interface ChatMessage {
  id: string
  role: 'agent' | 'user' | 'system'
  content: string
  timestamp: string
}

export interface DisruptionSummary {
  originalFlight: string
  route: string
  routeDetail: string
  scheduledDeparture: string
  scheduledArrival: string
  cancellationStatus: string
  cancellationReason: string | null
  passengerLocation: string
  urgency: UrgencyLevel
  airline: string
  airlineCode: string
  bookingReference: string
  passengerName: string
}

export interface PersonalAgentState {
  status: AgentStatus
  messages: ChatMessage[]
  preferences: string[]
  urgency: UrgencyLevel
  approvalStatus: ApprovalStatus
}

export interface CustomerAgentState {
  status: AgentStatus
  portalStatus: string
  supportContactStatus: string
  refundRebookingStatus: string
  escalationStatus: string
}

export interface PolicyFinding {
  id: string
  title: string
  detail: string
  severity: 'info' | 'warning' | 'critical'
}

export interface ResearchAgentState {
  status: AgentStatus
  passengerRights: string[]
  airlinePolicy: PolicyFinding[]
  compensationEligibility: string[]
  alternativeRoutes: string[]
  riskFlags: string[]
}

export interface RecoveryOption {
  id: string
  title: string
  estimatedTime: string
  expectedOutcome: string
  confidence: ConfidenceLevel
  policyExplanation: string
  requiredAction: string
  riskWarning: string | null
  rank: number
}

export interface RecommendedAction {
  title: string
  summary: string
  whyRecommended: string[]
  airlineOwes: string[]
  agentNextSteps: string[]
  userMustApprove: string[]
}

export interface ApprovalRequest {
  action: string
  airlineContact: string
  messageToSend: string
  expectedOutcome: string
  risks: string[]
}

export interface AuditLogEntry {
  id: string
  timestamp: string
  agent: AgentName | 'user' | 'system'
  action: string
  description: string
}

export interface EvidenceItem {
  id: string
  type: 'email' | 'policy' | 'screenshot' | 'compensation' | 'chat' | 'form'
  title: string
  detail: string
  timestamp: string
}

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
  disruption: DisruptionSummary
  personalAgent: PersonalAgentState
  customerAgent: CustomerAgentState
  researchAgent: ResearchAgentState
  recoveryOptions: RecoveryOption[]
  recommendedAction: RecommendedAction
  approvalRequest: ApprovalRequest
  auditLog: AuditLogEntry[]
  evidence: EvidenceItem[]
  dataSource?: 'aviationstack' | 'mock'
}

export type AppView = 'intake' | 'command' | 'recovery' | 'approval' | 'activity'
