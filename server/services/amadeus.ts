const BASE_URL = 'https://test.api.amadeus.com'

interface AmadeusToken {
  access_token: string
  expires_at: number
}

let cachedToken: AmadeusToken | null = null

export interface AmadeusFlightStatus {
  carrierCode: string
  flightNumber: string
  scheduledDepartureDate: string
  departure: { iataCode: string; terminal?: { code: string } }
  arrival: { iataCode: string; terminal?: { code: string } }
  flightPoints: Array<{
    iataCode: string
    departure?: { timings: Array<{ value: string; qualifiers: string[] }> }
    arrival?: { timings: Array<{ value: string; qualifiers: string[] }> }
  }>
}

export function isAmadeusConfigured(): boolean {
  return Boolean(process.env.AMADEUS_CLIENT_ID && process.env.AMADEUS_CLIENT_SECRET)
}

async function getToken(): Promise<string | null> {
  const clientId = process.env.AMADEUS_CLIENT_ID
  const clientSecret = process.env.AMADEUS_CLIENT_SECRET
  if (!clientId || !clientSecret) return null

  if (cachedToken && Date.now() < cachedToken.expires_at) {
    return cachedToken.access_token
  }

  const body = new URLSearchParams({
    grant_type: 'client_credentials',
    client_id: clientId,
    client_secret: clientSecret,
  })

  const res = await fetch(`${BASE_URL}/v1/security/oauth2/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  })

  if (!res.ok) return null

  const data = (await res.json()) as { access_token: string; expires_in: number }
  cachedToken = {
    access_token: data.access_token,
    expires_at: Date.now() + (data.expires_in - 60) * 1000,
  }
  return cachedToken.access_token
}

export async function lookupFlightStatus(
  carrierCode: string,
  flightNumber: string,
  scheduledDepartureDate: string,
): Promise<AmadeusFlightStatus | null> {
  const token = await getToken()
  if (!token) return null

  const params = new URLSearchParams({
    carrierCode,
    flightNumber,
    scheduledDepartureDate: scheduledDepartureDate.slice(0, 10),
  })

  const res = await fetch(`${BASE_URL}/v2/schedule/flights?${params}`, {
    headers: { Authorization: `Bearer ${token}` },
  })

  if (!res.ok) return null

  const data = (await res.json()) as { data: AmadeusFlightStatus[] }
  return data.data?.[0] ?? null
}
