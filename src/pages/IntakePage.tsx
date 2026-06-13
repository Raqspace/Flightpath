import { useState } from 'react'
import { Card } from '../components/ui/Card'
import type { DisruptionIntake } from '../types'

interface IntakePageProps {
  apiLive: boolean
  onAnalyze: (intake: DisruptionIntake) => Promise<void>
  onLoadDemo: () => void
}

export function IntakePage({ apiLive, onAnalyze, onLoadDemo }: IntakePageProps) {
  const [prompt, setPrompt] = useState('')
  const [airline, setAirline] = useState('')
  const [flightNumber, setFlightNumber] = useState('')
  const [bookingRef, setBookingRef] = useState('')
  const [route, setRoute] = useState('')
  const [departureDate, setDepartureDate] = useState('')
  const [passengerName, setPassengerName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [uploadedFiles, setUploadedFiles] = useState<string[]>([])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      await onAnalyze({
        prompt,
        airline: airline || undefined,
        flightNumber: flightNumber || undefined,
        bookingReference: bookingRef || undefined,
        route: route || undefined,
        departureDate: departureDate || undefined,
        passengerName: passengerName || undefined,
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Lookup failed')
    } finally {
      setLoading(false)
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files) setUploadedFiles(Array.from(files).map((f) => f.name))
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-8">
        <h2 className="text-2xl font-semibold tracking-tight text-stone-900">
          Report a flight disruption
        </h2>
        <p className="mt-2 text-sm text-stone-500">
          Enter your flight details — we verify status via AviationStack before agents build
          recovery options.
        </p>
      </div>

      {apiLive ? (
        <div className="mb-4 rounded-lg border border-teal-200 bg-teal-50 px-4 py-3 text-xs text-teal-800">
          AviationStack connected — live flight schedule data enabled.
        </div>
      ) : (
        <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">
          Start the API server: <code className="font-mono">npm run dev</code> (needs{' '}
          <code className="font-mono">AVIATIONSTACK_API_KEY</code> in <code className="font-mono">.env</code>)
        </div>
      )}

      <Card padding="lg">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="prompt" className="mb-2 block text-sm font-medium text-stone-700">
              What happened to your flight?
            </label>
            <textarea
              id="prompt"
              rows={3}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="My BA flight from London to New York was cancelled"
              className="w-full resize-none rounded-lg border border-stone-300 px-4 py-3 text-sm text-stone-900 placeholder:text-stone-400 focus:border-[#1e3a5f] focus:outline-none focus:ring-2 focus:ring-[#1e3a5f]/20"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField id="flight" label="Flight number *" value={flightNumber} onChange={setFlightNumber} placeholder="BA117, AA100" required />
            <FormField id="date" label="Departure date *" type="date" value={departureDate} onChange={setDepartureDate} required />
            <FormField id="airline" label="Airline" value={airline} onChange={setAirline} placeholder="British Airways" />
            <FormField id="route" label="Route" value={route} onChange={setRoute} placeholder="LHR → JFK" />
            <FormField id="pnr" label="Booking reference" value={bookingRef} onChange={setBookingRef} placeholder="AB7X2K" />
            <FormField id="passenger" label="Passenger name" value={passengerName} onChange={setPassengerName} placeholder="Thompson" />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-stone-700">
              Upload evidence (optional)
            </label>
            <div className="rounded-lg border-2 border-dashed border-stone-200 bg-stone-50 px-6 py-8 text-center">
              <label className="inline-block cursor-pointer rounded-lg border border-stone-300 bg-white px-4 py-2 text-xs font-medium text-stone-700 hover:bg-stone-50">
                Choose files
                <input type="file" className="hidden" multiple accept="image/*,.pdf,.eml" onChange={handleFileChange} />
              </label>
              {uploadedFiles.length > 0 && (
                <p className="mt-2 text-xs text-emerald-600">{uploadedFiles.join(', ')} attached</p>
              )}
            </div>
          </div>

          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
              {error}
            </div>
          )}

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={loading || !flightNumber.trim() || !departureDate}
              className="flex items-center justify-center gap-2 rounded-lg bg-[#1e3a5f] px-5 py-3 text-sm font-semibold text-white hover:bg-[#152a45] disabled:cursor-not-allowed disabled:opacity-70"
            >
              {loading ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  Querying AviationStack…
                </>
              ) : (
                'Analyze My Options'
              )}
            </button>
            <button
              type="button"
              onClick={onLoadDemo}
              className="rounded-lg border border-stone-300 bg-white px-5 py-3 text-sm font-medium text-stone-700 hover:bg-stone-50"
            >
              Load demo case (BA117)
            </button>
          </div>
        </form>
      </Card>
    </div>
  )
}

function FormField({
  id,
  label,
  value,
  onChange,
  placeholder,
  type = 'text',
  required,
}: {
  id: string
  label: string
  value: string
  onChange: (v: string) => void
  placeholder?: string
  type?: string
  required?: boolean
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-xs font-medium text-stone-600">
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        required={required}
        className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:border-[#1e3a5f] focus:outline-none focus:ring-2 focus:ring-[#1e3a5f]/20"
      />
    </div>
  )
}
