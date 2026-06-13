const BASE_URL = 'https://aeroapi.flightaware.com/aeroapi'

export interface FlightAwareFlight {
  ident: string
  ident_icao: string | null
  ident_iata: string | null
  operator: string | null
  operator_icao: string | null
  operator_iata: string | null
  flight_number: string | null
  registration: string | null
  cancelled: boolean
  diverted: boolean
  blocked: boolean
  origin: {
    code_iata: string | null
    code_icao: string | null
    name: string | null
    city: string | null
  } | null
  destination: {
    code_iata: string | null
    code_icao: string | null
    name: string | null
    city: string | null
  } | null
  scheduled_out: string | null
  estimated_out: string | null
  actual_out: string | null
  scheduled_in: string | null
  estimated_in: string | null
  actual_in: string | null
  status: string | null
  aircraft_type: string | null
  gate_origin: string | null
  terminal_origin: string | null
  departure_delay: number | null
  fa_flight_id: string
}

export interface FlightAwareResponse {
  flights: FlightAwareFlight[]
}

export function isFlightAwareConfigured(): boolean {
  return Boolean(process.env.FLIGHTAWARE_API_KEY)
}

export async function lookupFlight(
  ident: string,
  departureDate?: string,
): Promise<FlightAwareFlight | null> {
  const apiKey = process.env.FLIGHTAWARE_API_KEY
  if (!apiKey) return null

  const params = new URLSearchParams({ ident_type: 'designator', max_pages: '1' })
  if (departureDate) {
    params.set('start', departureDate)
    const end = new Date(departureDate)
    end.setDate(end.getDate() + 1)
    params.set('end', end.toISOString().split('T')[0])
  }

  const url = `${BASE_URL}/flights/${encodeURIComponent(ident)}?${params}`
  const res = await fetch(url, {
    headers: { 'x-apikey': apiKey, Accept: 'application/json' },
  })

  if (!res.ok) {
    const text = await res.text()
    throw new Error(`FlightAware ${res.status}: ${text.slice(0, 200)}`)
  }

  const data = (await res.json()) as FlightAwareResponse
  if (!data.flights?.length) return null

  if (departureDate) {
    const target = departureDate.slice(0, 10)
    const match = data.flights.find((f) => {
      const out = f.scheduled_out ?? f.estimated_out
      return out?.startsWith(target)
    })
    return match ?? data.flights[0]
  }

  return data.flights[0]
}

export async function searchFlightsByRoute(
  origin: string,
  destination: string,
): Promise<FlightAwareFlight[]> {
  const apiKey = process.env.FLIGHTAWARE_API_KEY
  if (!apiKey) return []

  const query = `{= {orig_or_dest ${origin}} {= {orig_or_dest ${destination}}} {airline 1}}`
  const params = new URLSearchParams({ query, max_pages: '1' })
  const url = `${BASE_URL}/flights/search?${params}`

  const res = await fetch(url, {
    headers: { 'x-apikey': apiKey, Accept: 'application/json' },
  })

  if (!res.ok) return []

  const data = (await res.json()) as FlightAwareResponse
  return data.flights ?? []
}
