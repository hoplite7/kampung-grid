// Same blackout, without and with Kampung Grid. Numbers come from the simulation.

import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api, type Versus as V } from '../lib/api'

export default function Versus() {
  const [v, setV] = useState<V | null>(null)
  useEffect(() => {
    api.versus().then(setV).catch(() => {})
  }, [])
  const withPct = v ? Math.max(8, Math.round((v.with_minutes / v.without_minutes) * 100)) : 0
  return (
    <div className="relative min-h-full overflow-hidden">
      <div className="estate absolute inset-x-0 bottom-0 h-[55%] opacity-80" aria-hidden="true" />
      <div className="absolute inset-0 bg-gradient-to-b from-canvas via-canvas/80 to-canvas/40" aria-hidden="true" />
      <div className="relative mx-auto flex max-w-6xl flex-col gap-6 p-6 md:p-10">
        <header className="text-center">
          <p className="text-sm font-bold tracking-widest text-muted uppercase">Same block · same blackout · 9:12 pm</p>
          <h1 className="text-4xl font-bold md:text-5xl">How long until Mdm Tan gets a knock?</h1>
        </header>
        <div className="grid gap-6 md:grid-cols-2">
          <Side
            title="Without Kampung Grid"
            minutes={v ? `${v.without_minutes}` : '–'}
            suffix=" min+"
            pct={100}
            tone="danger"
            steps={[
              "Neighbours sense something's wrong, but don't know who is most at risk",
              'Someone calls 995. Every block in the town is calling too',
              'Responders arrive and start knocking floor by floor',
              'Her oxygen machine has about 1 hour of battery',
            ]}
          />
          <Side
            title="With Kampung Grid"
            minutes={v ? `${v.with_minutes}` : '–'}
            suffix=" min"
            pct={withPct}
            tone="brand"
            steps={[
              'Mdm Tan is ranked first: oxygen on a battery, lives alone',
              'Aziz, two floors down and CPR trained, gets the task in Malay',
              'Mobile data fails, so the task arrives by SMS',
              'Aziz reaches her. SCDF arrives to a brief, not a guessing game',
            ]}
          />
        </div>
        <p className="text-center text-sm text-muted">{v?.note} ({v?.runs ?? 500} simulated blackouts at 9pm.)</p>
        <Link to="/dashboard" className="mx-auto font-semibold text-brand underline">
          Back to the command centre
        </Link>
      </div>
    </div>
  )
}

function Side({ title, minutes, suffix, pct, tone, steps }: { title: string; minutes: string; suffix: string; pct: number; tone: 'danger' | 'brand'; steps: string[] }) {
  const text = tone === 'danger' ? 'text-danger' : 'text-brand'
  const fill = tone === 'danger' ? 'bg-danger' : 'bg-brand'
  return (
    <section className={`card flex flex-col gap-4 p-6 ${tone === 'brand' ? 'ring-2 ring-brand' : ''}`}>
      <p className={`text-sm font-bold tracking-wide uppercase ${text}`}>{title}</p>
      <p className={`font-display text-8xl leading-none font-bold ${text}`}>
        {minutes}
        <span className="text-3xl">{suffix}</span>
      </p>
      <div className="h-3 rounded-full bg-canvas">
        <div className={`h-3 rounded-full ${fill}`} style={{ width: `${pct}%` }} />
      </div>
      <ol className="flex list-decimal flex-col gap-2 pl-5">
        {steps.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ol>
    </section>
  )
}
