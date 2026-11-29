// Attack mode: a judge tries to break it. The trust shield holds while real rescues continue.

import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api, useLive, type AttackSummary } from '../lib/api'

const VERDICT: Record<string, string> = {
  QUARANTINED: 'bg-danger-soft text-danger',
  'FAKE OFFICIAL': 'bg-lilac-soft text-lilac',
  RUMOUR: 'bg-sun-soft text-warn',
  TRUSTED: 'bg-safe-soft text-safe',
}

export default function Attack() {
  const [s, setS] = useState<AttackSummary | null>(null)
  const [busy, setBusy] = useState(false)
  const load = useCallback(() => api.attackSummary().then(setS).catch(() => {}), [])
  useEffect(() => {
    load()
  }, [load])
  useLive((msg) => {
    if (['report_new', 'report_updated', 'attack', 'reset', 'task_status', 'rumour_flagged', 'rumour_updated'].includes(msg.type)) load()
  })
  const launch = async () => {
    setBusy(true)
    try {
      await api.launchAttack()
    } finally {
      setTimeout(() => setBusy(false), 1500)
    }
  }
  const underAttack = s?.running || busy

  return (
    <div className={`min-h-full p-6 md:p-8 ${underAttack ? 'bg-gradient-to-b from-coral-soft to-canvas' : ''}`}>
      <div className="mx-auto flex max-w-[1400px] flex-col gap-6">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className={`text-sm font-bold tracking-widest uppercase ${underAttack ? 'kg-pulse text-danger' : 'text-muted'}`}>
              {underAttack ? 'Attack in progress' : s?.started ? 'Attack over' : 'Attack mode'}
            </p>
            <h1 className="text-4xl font-bold md:text-5xl">They cut the power. Now they're trying to cause panic.</h1>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className={`card flex items-center gap-3 px-5 py-3 ${s?.started ? 'ring-2 ring-safe' : ''}`}>
              <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="var(--color-safe)" strokeWidth="2" aria-hidden="true">
                <path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z" />
                <path d="m9 12 2 2 4-4" />
              </svg>
              <div>
                <p className="font-display text-2xl font-bold text-safe">Shield holding</p>
                <p className="text-sm text-muted">
                  Real rescues: {s?.rescues_reached ?? 0} of {s?.rescues_total ?? 0} safe
                </p>
              </div>
            </div>
            <button onClick={launch} disabled={underAttack} className="rounded-2xl bg-danger px-6 py-4 text-lg font-bold text-white shadow-[0_8px_20px_rgba(220,38,38,.3)] disabled:opacity-60">
              {underAttack ? 'Attacking…' : 'Launch attack'}
            </button>
          </div>
        </header>

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <Count label="Fake emergency reports" value={s?.fake_reports ?? 0} sub={`${s?.quarantined ?? 0} quarantined`} />
          <Count label="Fake “official” messages" value={s?.impersonation_blocked ?? 0} sub="blocked: not a verified sender" />
          <Count label="Rumour copies" value={s?.rumour_copies ?? 0} sub="flagged once for an official answer" />
          <Count label="Helpers sent the wrong way" value={s?.helpers_diverted ?? 0} sub="nobody pulled off a real rescue" good />
        </div>

        <div className="flex flex-wrap gap-6">
          <section className="card min-w-0 flex-[999_1_620px] p-5">
            <h2 className="mb-3 text-xl font-semibold">Incoming, live</h2>
            {!s?.feed.length ? (
              <p className="text-muted">Press “Launch attack” to flood Block 123 with fake messages.</p>
            ) : (
              <ul className="flex flex-col gap-2">
                {s.feed.map((f) => (
                  <li key={f.id} className="kg-pop flex items-start justify-between gap-3 rounded-xl bg-canvas px-3 py-2">
                    <span className="min-w-0 text-sm">
                      <span className="text-muted">{f.from} · </span>
                      {f.text}
                    </span>
                    <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${VERDICT[f.verdict] ?? ''}`}>{f.verdict}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
          <aside className="card min-w-0 flex-[1_1_340px] p-5">
            <h2 className="mb-3 text-xl font-semibold">Why each one was stopped</h2>
            <ul className="flex list-disc flex-col gap-2 pl-5 text-sm">
              <li>Unknown numbers, dozens of them in two minutes: a flood</li>
              <li>Several were about empty flats</li>
              <li>No neighbour confirmed any of them</li>
              <li>Official messages only come from a verified sender, never a stranger's message</li>
              <li>The same claim, copied again and again, gets one answer, sent once</li>
            </ul>
            <p className="mt-4 rounded-xl bg-canvas p-3 text-sm text-muted">A person reviews every quarantined report. Nothing is deleted.</p>
            <Link to="/dashboard" className="mt-4 inline-block font-semibold text-brand underline">
              Back to the command centre
            </Link>
          </aside>
        </div>
      </div>
    </div>
  )
}

function Count({ label, value, sub, good = false }: { label: string; value: number; sub: string; good?: boolean }) {
  return (
    <div className="card p-4">
      <p className="text-sm text-muted">{label}</p>
      <p className={`font-display text-5xl font-bold ${good ? 'text-safe' : ''}`}>{value}</p>
      <p className={`text-sm ${good ? 'text-safe' : 'text-muted'}`}>{sub}</p>
    </div>
  )
}
