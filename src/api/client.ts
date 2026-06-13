import type { DisruptionCase, DisruptionIntake } from '../types'

export async function fetchApiHealth(): Promise<{ status: string; aviationstack: boolean }> {
  const res = await fetch('/api/health')
  if (!res.ok) throw new Error('API unavailable')
  return res.json()
}

export async function analyzeDisruption(intake: DisruptionIntake): Promise<DisruptionCase> {
  const res = await fetch('/api/disruption-check', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(intake),
  })

  const data = (await res.json()) as DisruptionCase | { error: string }
  if (!res.ok) {
    throw new Error('error' in data ? data.error : 'Failed to analyze disruption')
  }
  return data as DisruptionCase
}
