const BASE_URL = process.env.AVIATIONSTACK_HTTPS === 'true'
  ? 'https://api.aviationstack.com/v1'
  : 'http://api.aviationstack.com/v1'

export interface AviationStackFlight {
  flight_date: string
  flight_status: string
  departure: {
    airport: string
    timezone: string
    iata: string
    icao: string
    terminal: string | null
    gate: string | null
    delay: number | null
    scheduled: string
    estimated: string | null
    actual: string | null
  }
  arrival: {
    airport: string
    timezone: string
    iata: string
    icao: string
    terminal: string | null
    gate: string | null
    scheduled: string
    estimated: string | null
    actual: string | null
  }
  airline: {
    name: string
    iata: string
    icao: string
  }
  flight: {
    number: string
    iata: string
    icao: string
  }
  aircraft: {
    registration: string | null
    iata: string | null
    icao: string | null
  } | null
  live: {
    updated: string
    latitude: number
    longitude: number
    altitude: number
    direction: number
    speed_horizontal: number
    speed_vertical: number
    is_ground: boolean
  } | null
}

export interface AviationStackAirline {
  airline_name: string
  iata_code: string
  icao_code: string
  country_name: string
  status: string
}

export function isAviationStackConfigured(): boolean {
  return Boolean(process.env.AVIATIONSTACK_API_KEY)
}

export async function lookupFlight(
  flightIata: string,
  flightDate?: string,
): Promise<AviationStackFlight | null> {
  const apiKey = process.env.AVIATIONSTACK_API_KEY
  if (!apiKey) return null

  const params = new URLSearchParams({
    access_key: apiKey,
    flight_iata: flightIata,
  })

  const res = await fetch(`${BASE_URL}/flights?${params}`)
  if (!res.ok) {
    const text = await res.text()
    throw new Error(`AviationStack ${res.status}: ${text.slice(0, 200)}`)
  }

  const data = (await res.json()) as { data: AviationStackFlight[]; error?: { message: string } }
  if (data.error) throw new Error(`AviationStack: ${data.error.message}`)

  const flights = data.data ?? []
  if (!flights.length) return null

  if (flightDate) {
    const target = flightDate.slice(0, 10)
    const match = flights.find((f) => f.flight_date === target)
    if (match) return match
  }

  return flights[0]
}

export async function lookupAirline(iataCode: string): Promise<AviationStackAirline | null> {
  const apiKey = process.env.AVIATIONSTACK_API_KEY
  if (!apiKey) return null

  const params = new URLSearchParams({
    access_key: apiKey,
    search: iataCode,
  })

  const res = await fetch(`${BASE_URL}/airlines?${params}`)
  if (!res.ok) return null

  const data = (await res.json()) as { data: AviationStackAirline[] }
  return data.data?.find((a) => a.iata_code === iataCode) ?? data.data?.[0] ?? null
}
