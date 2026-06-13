export const agentDisplayNames: Record<string, string> = {
  personal: 'Personal Agent',
  customer: 'Customer Agent',
  research: 'Research Agent',
  user: 'User',
  system: 'System',
}

export const urgencyLabels: Record<string, { label: string; className: string }> = {
  low: { label: 'Low', className: 'bg-stone-100 text-stone-600 border-stone-200' },
  medium: { label: 'Medium', className: 'bg-amber-50 text-amber-700 border-amber-200' },
  high: { label: 'High', className: 'bg-orange-50 text-orange-700 border-orange-200' },
  stranded: { label: 'Stranded', className: 'bg-red-50 text-red-700 border-red-200' },
}

export const confidenceLabels: Record<string, { label: string; className: string }> = {
  high: { label: 'High confidence', className: 'text-emerald-700 bg-emerald-50 border-emerald-200' },
  medium: { label: 'Medium confidence', className: 'text-amber-700 bg-amber-50 border-amber-200' },
  low: { label: 'Low confidence', className: 'text-red-700 bg-red-50 border-red-200' },
}
