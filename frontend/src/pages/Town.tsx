// The whole town: every block coloured by how many vulnerable residents are still waiting.
// Blocks 123 and 125 are live; the rest is sample data to show the scale.

import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api, useLive, type TownState } from '../lib/api'

export default function Town() {
  const [t, setT] = useState<TownState | null>(null)
  const [msg, setMsg] = useState<string | null>(null)
  const load = useCallback(() => api.town().then(setT).catch(() => {}), [])
  useEffect(() => {
    load()
  }, [load])
  useLive((m) => {
    if (['task_status', 'task_new', 'reset', 'incident', 'responders_moved'].includes(m.type)) load()
  })
  const send = async (blockId: number) => {
    const r = await api.copilotAct({ text: '', why: '', action: 'send_responders_to_block', block_id: blockId })
    setMsg(r.message)
  }
  const colour = (nr: number) => (nr >= 3 ? 'bg-danger' : nr > 0 ? 'bg-warn' : 'bg-safe')

  return (
    <div className="min-h-full p-6 md:p-8">
      <div className="mx-auto flex max-w-[1400px] flex-wrap gap-6">
        <section className="card relative h-[760px] min-w-0 flex-[999_1_640px] overflow-hidden bg-gradient-to-br from-sky-soft to-safe-soft/60">
          <div className="absolute inset-0 opacity-60 [background-image:linear-gradient(#ffffff_1px,transparent_1px),linear-gradient(90deg,#ffffff_1px,transparent_1px)] [background-size:48px_48px]" />
          <div className="absolute top-[48%] right-[8%] left-[4%] h-3 -rotate-6 rounded-full bg-[#cfe0f2]" />
          <div className="absolute top-[4%] bottom-[6%] left-[50%] w-3 rotate-12 rounded-full bg-[#cfe0f2]" />
          <div className="relative p-6">
            <p className="text-sm font-bold tracking-widest text-brand-deep uppercase">Ang Mo Kio · {t?.blocks.length ?? 0} blocks</p>
            <h1 className="text-4xl font-bold">The whole town at a glance</h1>
          </div>
          {t?.blocks.map((b) => (
            <div
              key={b.id}
              title={`${b.name}: ${b.not_reached} not reached`}
              className={`absolute rounded-md ${colour(b.not_reached)} ${b.live ? 'z-20 ring-4 ring-white' : 'opacity-85'} ${b.live && b.not_reached >= 3 ? 'kg-pulse' : ''}`}
              style={{ left: `${b.x}%`, top: `${b.y}%`, width: b.live ? 34 : 22, height: b.live ? 22 : 14 }}
            >
              {b.live && <span className="absolute top-6 left-0 rounded-md bg-white px-1.5 py-0.5 text-xs font-bold whitespace-nowrap shadow">{b.name}</span>}
            </div>
          ))}
          <div className="absolute bottom-4 left-6 flex flex-wrap gap-4 rounded-xl bg-white/90 px-3 py-2 text-xs">
            <span><span className="mr-1.5 inline-block h-2.5 w-2.5 rounded-sm bg-danger" />3+ waiting</span>
            <span><span className="mr-1.5 inline-block h-2.5 w-2.5 rounded-sm bg-warn" />Some waiting</span>
            <span><span className="mr-1.5 inline-block h-2.5 w-2.5 rounded-sm bg-safe" />Everyone safe</span>
          </div>
        </section>

        <aside className="flex min-w-0 flex-[1_1_340px] flex-col gap-4">
          <div className="card p-5">
            <p className="text-sm text-muted">Vulnerable residents across the town</p>
            <p className="font-display text-5xl font-bold text-safe">
              {t?.safe ?? 0}
              <span className="text-2xl text-muted"> / {t?.vulnerable ?? 0} safe</span>
            </p>
          </div>
          <div className="card p-5">
            <h2 className="mb-3 text-xl font-semibold">Send SCDF here first</h2>
            {t?.send_first.length ? (
              <ol className="flex flex-col gap-2">
                {t.send_first.map((b, i) => (
                  <li key={b.id} className={`flex items-center justify-between gap-3 rounded-xl p-3 ${b.not_reached >= 3 ? 'bg-danger-soft' : 'bg-warn-soft'}`}>
                    <span>
                      <b>
                        {i + 1} · {b.name}
                      </b>
                      {b.live && <span className="ml-1.5 rounded-full bg-brand px-1.5 text-xs font-bold text-white">live</span>}
                      <br />
                      <span className="text-sm text-muted">
                        {b.not_reached} not reached{b.note ? ` · ${b.note}` : ''}
                      </span>
                    </span>
                    <span className="font-display text-xl font-bold">{b.minutes} min</span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-muted">Everyone in the town is safe.</p>
            )}
            <p className="mt-2 text-xs text-muted">Minutes = time until everyone in that block is checked.</p>
            {t?.send_first[0]?.live && (
              <button onClick={() => send(t.send_first[0].id)} className="mt-3 w-full rounded-xl bg-brand py-3 font-bold text-white">
                Approve: SCDF to {t.send_first[0].name}
              </button>
            )}
            {msg && <p className="mt-2 font-semibold text-safe">{msg}</p>}
          </div>
          <p className="text-xs text-muted">{t?.note}</p>
          <Link to="/dashboard" className="font-semibold text-brand underline">
            Back to the command centre
          </Link>
        </aside>
      </div>
    </div>
  )
}
