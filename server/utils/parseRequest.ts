const AIRLINE_ALIASES: Record<string, string> = {
  'british airways': 'BA',
  ba: 'BA',
  'american airlines': 'AA',
  aa: 'AA',
  'united airlines': 'UA',
  united: 'UA',
  ua: 'UA',
  'delta air lines': 'DL',
  delta: 'DL',
  dl: 'DL',
  lufthansa: 'LH',
  lh: 'LH',
  emirates: 'EK',
  ek: 'EK',
  qatar: 'QR',
  qr: 'QR',
  'air france': 'AF',
  af: 'AF',
  klm: 'KL',
  kl: 'KL',
  'turkish airlines': 'TK',
  tk: 'TK',
  singapore: 'SQ',
  sq: 'SQ',
  jetblue: 'B6',
  b6: 'B6',
  southwest: 'WN',
  wn: 'WN',
  ryanair: 'FR',
  fr: 'FR',
  easyjet: 'U2',
  u2: 'U2',
  'air canada': 'AC',
  ac: 'AC',
  qantas: 'QF',
  qf: 'QF',
}

const MANAGE_BOOKING_URLS: Record<string, string> = {
  BA: 'https://www.britishairways.com/travel/managebooking/public/en_gb',
  AA: 'https://www.aa.com/manage-reservation',
  UA: 'https://www.united.com/en/us/manageres/tripdetails',
  DL: 'https://www.delta.com/mytrips/findPnr.action',
  LH: 'https://www.lufthansa.com/us/en/manage-booking',
  EK: 'https://www.emirates.com/account/english/manage-booking/',
  QR: 'https://www.qatarairways.com/en/manage-booking.html',
  AF: 'https://wwws.airfrance.us/manage-booking',
  KL: 'https://www.klm.com/trip',
  TK: 'https://www.turkishairlines.com/en-int/flights/manage-booking/',
  SQ: 'https://www.singaporeair.com/en_UK/manage-booking/',
  B6: 'https://www.jetblue.com/manage-trips',
  WN: 'https://www.southwest.com/air/manage-reservation/',
  FR: 'https://www.ryanair.com/gb/en/trip/manage',
  U2: 'https://www.easyjet.com/en/manage/my-booking',
  AC: 'https://www.aircanada.com/aero/en/ca/aco/home/app.html#/retrievebooking',
  QF: 'https://www.qantas.com/au/en/manage-booking.html',
}

export interface ParsedFlightIdent {
  iataIdent: string
  carrierIata: string
  flightNum: string
}

export function parseFlightIdent(
  flightNumber?: string,
  airline?: string,
  prompt?: string,
): ParsedFlightIdent | null {
  if (flightNumber?.trim()) {
    const cleaned = flightNumber.trim().toUpperCase().replace(/\s+/g, '')
    const match = cleaned.match(/^([A-Z0-9]{2,3})(\d{1,4})$/)
    if (match) {
      return { iataIdent: `${match[1]}${match[2]}`, carrierIata: match[1], flightNum: match[2] }
    }
  }

  const text = [prompt, airline].filter(Boolean).join(' ')
  const flightMatch = text.match(/\b([A-Z]{2})\s*(\d{1,4})\b/i)
  if (flightMatch) {
    const carrier = flightMatch[1].toUpperCase()
    const num = flightMatch[2]
    return { iataIdent: `${carrier}${num}`, carrierIata: carrier, flightNum: num }
  }

  if (airline) {
    const alias = AIRLINE_ALIASES[airline.trim().toLowerCase()]
    const numMatch = text.match(/\b(\d{1,4})\b/)
    if (alias && numMatch) {
      return { iataIdent: `${alias}${numMatch[1]}`, carrierIata: alias, flightNum: numMatch[1] }
    }
  }

  return null
}

export function resolveAirlineIata(airline?: string): string | null {
  if (!airline?.trim()) return null
  const upper = airline.trim().toUpperCase()
  if (/^[A-Z0-9]{2}$/.test(upper)) return upper
  return AIRLINE_ALIASES[airline.trim().toLowerCase()] ?? null
}

const IATA_TO_ICAO: Record<string, string> = {
  BA: 'BAW',
  AA: 'AAL',
  UA: 'UAL',
  DL: 'DAL',
  LH: 'DLH',
  EK: 'UAE',
  QR: 'QTR',
  AF: 'AFR',
  KL: 'KLM',
  TK: 'THY',
  SQ: 'SIA',
  B6: 'JBU',
  WN: 'SWA',
  FR: 'RYR',
  U2: 'EZY',
  AC: 'ACA',
  QF: 'QFA',
  VS: 'VIR',
  EY: 'ETD',
  CX: 'CPA',
  NH: 'ANA',
  JL: 'JAL',
}

export function toIcaoIdent(iataIdent: string, carrierIata: string): string {
  const icao = IATA_TO_ICAO[carrierIata]
  if (!icao) return iataIdent
  const num = iataIdent.slice(carrierIata.length)
  return `${icao}${num}`
}

export function getManageBookingUrl(carrierIata: string): string | null {
  return MANAGE_BOOKING_URLS[carrierIata] ?? null
}

export function parseRouteFromPrompt(prompt: string): { origin?: string; destination?: string } {
  const airportCodes = prompt.match(/\b([A-Z]{3})\b/g)
  if (airportCodes && airportCodes.length >= 2) {
    return { origin: airportCodes[0], destination: airportCodes[1] }
  }
  return {}
}
