'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { saveProfile } from '@/app/actions/profile'

type Place = {
  name: string
  admin1: string
  country: string
  countryCode: string
  lat: number
  lng: number
  timezone: string
}

export function BirthProfileForm({
  locale = 'en',
  initial,
}: {
  locale?: string
  initial?: {
    birthDate?: string | null
    birthTime?: string | null
    birthPlace?: string | null
    birthTz?: string | null
    lat?: number | null
    lng?: number | null
  }
}) {
  const router = useRouter()
  const [query, setQuery] = useState(initial?.birthPlace || '')
  const [places, setPlaces] = useState<Place[]>([])
  const [selected, setSelected] = useState<Place | null>(
    initial?.lat && initial?.lng
      ? {
          name: initial.birthPlace || '',
          admin1: '', country: '', countryCode: '',
          lat: initial.lat, lng: initial.lng, timezone: initial.birthTz || '',
        }
      : null
  )
  const [birthDate, setBirthDate] = useState(initial?.birthDate || '')
  const [birthTime, setBirthTime] = useState(initial?.birthTime || '')
  const [tzMode, setTzMode] = useState<'place' | 'manual'>(initial?.birthTz ? 'place' : 'place')
  const [manualTz, setManualTz] = useState(initial?.birthTz || '')
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const [saved, setSaved] = useState(false)
  const searchTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  // 浏览器时区兜底：用户没选地点时，先用自己的时区
  useEffect(() => {
    if (!selected && !manualTz) {
      try {
        setManualTz(Intl.DateTimeFormat().resolvedOptions().timeZone || '')
      } catch { /* ignore */ }
    }
  }, [selected, manualTz])

  function onQueryChange(value: string) {
    setQuery(value)
    setSelected(null)
    if (searchTimer.current) clearTimeout(searchTimer.current)
    if (value.trim().length < 2) {
      setPlaces([])
      return
    }
    searchTimer.current = setTimeout(async () => {
      try {
        const res = await fetch(`/api/geo?q=${encodeURIComponent(value)}`)
        const data = await res.json()
        setPlaces(data.results || [])
      } catch {
        setPlaces([])
      }
    }, 350)
  }

  function pickPlace(place: Place) {
    setSelected(place)
    setQuery([place.name, place.admin1, place.country].filter(Boolean).join(', '))
    setPlaces([])
    setTzMode('place')
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setPending(true)
    const formData = new FormData()
    formData.set('birthDate', birthDate)
    formData.set('birthTime', birthTime)
    formData.set('birthPlace', query)
    formData.set('birthTz', tzMode === 'place' ? selected?.timezone || manualTz : manualTz)
    formData.set('lat', String(selected?.lat ?? ''))
    formData.set('lng', String(selected?.lng ?? ''))
    formData.set('locale', locale)

    try {
      const result = await saveProfile(formData)
      if (result.error) setError(result.error)
      else {
        setSaved(true)
        router.push('/horoscope')
        router.refresh()
      }
    } catch {
      setError('Something went wrong. Please try again.')
    } finally {
      setPending(false)
    }
  }

  const effectiveTz = tzMode === 'place' ? selected?.timezone || manualTz : manualTz

  return (
    <form onSubmit={onSubmit} className="card-soft space-y-6 p-8">
      <div>
        <label className="mb-1 block text-sm font-medium text-ink">Birth date <span className="text-accent">*</span></label>
        <input
          type="date" required value={birthDate}
          onChange={(e) => setBirthDate(e.target.value)}
          className="w-full rounded-xl border border-brand-100 bg-canvas px-4 py-3 text-ink outline-none focus:border-brand-500"
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-ink">
          Birth time <span className="font-normal text-muted">(optional — needed for rising sign)</span>
        </label>
        <input
          type="time" value={birthTime}
          onChange={(e) => setBirthTime(e.target.value)}
          className="w-full rounded-xl border border-brand-100 bg-canvas px-4 py-3 text-ink outline-none focus:border-brand-500"
        />
      </div>

      <div className="relative">
        <label className="mb-1 block text-sm font-medium text-ink">Birth place <span className="text-accent">*</span></label>
        <input
          type="text" required value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="Start typing a city…"
          className="w-full rounded-xl border border-brand-100 bg-canvas px-4 py-3 text-ink outline-none focus:border-brand-500"
        />
        {places.length > 0 && (
          <ul className="absolute z-10 mt-1 max-h-56 w-full overflow-auto rounded-xl border border-brand-100 bg-white shadow-lift">
            {places.map((p, i) => (
              <li key={i}>
                <button
                  type="button" onClick={() => pickPlace(p)}
                  className="block w-full px-4 py-3 text-left text-sm hover:bg-brand-50"
                >
                  <span className="font-medium text-ink">{p.name}</span>
                  <span className="ml-2 text-muted">{[p.admin1, p.country].filter(Boolean).join(', ')}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div>
        <div className="mb-2 flex items-center gap-4 text-sm">
          <label className="flex items-center gap-2 text-ink">
            <input type="radio" checked={tzMode === 'place'} onChange={() => setTzMode('place')} disabled={!selected} />
            Use place time zone
          </label>
          <label className="flex items-center gap-2 text-ink">
            <input type="radio" checked={tzMode === 'manual'} onChange={() => setTzMode('manual')} />
            Enter manually
          </label>
        </div>
        {tzMode === 'manual' && (
          <input
            type="text" value={manualTz}
            onChange={(e) => setManualTz(e.target.value)}
            placeholder="e.g. Asia/Jakarta, Africa/Nairobi"
            className="w-full rounded-xl border border-brand-100 bg-canvas px-4 py-3 font-mono text-sm text-ink outline-none focus:border-brand-500"
          />
        )}
        <p className="mt-2 font-mono text-xs text-muted">
          {tzMode === 'place' && effectiveTz ? `Detected: ${effectiveTz}` : 'IANA time zone name'}
        </p>
      </div>

      {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}
      {saved && <p className="rounded-lg bg-brand-50 px-3 py-2 text-sm text-brand-700">Saved. Taking you to your daily guide…</p>}

      <button type="submit" disabled={pending} className="btn-gradient w-full disabled:opacity-60">
        {pending ? 'Saving…' : 'Save & continue'}
      </button>
    </form>
  )
}
