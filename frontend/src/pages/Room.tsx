// The live room: the big screen while the audience plays Block 123 on their own phones.

import { QRCodeSVG } from 'qrcode.react'
import { useCallback, useEffect, useState } from 'react'
import Blocky from '../components/Blocky'
import { api, useLive, type RoomPerson, type RoomState } from '../lib/api'

const LOOK: Record<string, [string, string, string]> = {
  reached: ['bg-safe-soft', 'ring-safe/40', 'Safe'],
  on_the_way: ['bg-sun-soft', 'ring-warn/40', 'Help on the way'],
  sent: ['bg-coral-soft', 'ring-coral/40', 'Helper asked'],
  escalated: ['bg-danger-soft', 'ring-danger/50', 'Needs SCDF'],
  responder_en_route: ['bg-sky-soft', 'ring-sky/40', 'SCDF on the way'],
  waiting: ['bg-panel', 'ring-line', 'Waiting'],
  need_help: ['bg-danger-soft', 'ring-danger/50', 'Needs help'],
  reassigned: ['bg-coral-soft', 'ring-coral/40', 'Finding another helper'],
}

function describe(p: RoomPerson) {
  if (p.kind === 'helper') {
    if (p.status === 'ready') return 'Helper · ready'
    if (p.status === 'reached') return `Reached ${p.with}`
    if (p.status === 'on_the_way') return `On the way to ${p.with}`
    if (p.status === 'sent') return `Asked to check ${p.with}`
    return `Helper · ${p.status.replace('_', ' ')}`
  }
  const [, , label] = LOOK[p.status] ?? LOOK.waiting
  return p.with && p.status !== 'waiting' ? `${label} · ${p.with}` : label
}

export default function Room() {
  const [room, setRoom] = useState<RoomState | null>(null)
  const [feed, setFeed] = useState<string[]>([])
  const load = useCallback(() => api.room().then(setRoom).catch(() => {}), [])
  useEffect(() => {
    load()
  }, [load])
  useLive((msg) => {
    if (['task_new', 'task_status', 'task_updated', 'joined', 'left', 'reset', 'scene', 'resident_okay'].includes(msg.type)) load()
    if (msg.type === 'reset') setFeed([])
    if (msg.type === 'task_status') {
      const t = msg.task as { helper_name: string | null; resident_name: string; status: string; via?: string | null }
      const who = t.helper_name ?? 'A responder'
      const real = t.via === 'telegram' || t.via === 'web' ? ' (a real person!)' : ''
      const line =
        t.status === 'reached' ? `${who}${real} reached ${t.resident_name}` : t.status === 'on_the_way' ? `${who}${real} is on the way to ${t.resident_name}` : null
      if (line) setFeed((f) => [line, ...f].slice(0, 6))
    }
    if (msg.type === 'resident_okay') setFeed((f) => [`${msg.name} tapped “I'm okay, I'll wait”`, ...f].slice(0, 6))
    if (msg.type === 'joined') setFeed((f) => ['Someone just joined the block', ...f].slice(0, 6))
  })

  const joinUrl = `${location.origin}/join`
  return (
    <div className="relative min-h-full overflow-hidden">
      <div className="estate absolute inset-x-0 bottom-0 h-[60%] opacity-90" aria-hidden="true" />
      <div className="absolute inset-0 bg-gradient-to-b from-canvas via-canvas/70 to-canvas/40" aria-hidden="true" />
      <div className="relative mx-auto flex max-w-[1500px] flex-col gap-6 p-6 md:p-8">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-bold tracking-widest text-danger uppercase">Live · this room is Block 123</p>
            <h1 className="text-5xl font-bold">The power is out. Look at your phone.</h1>
          </div>
          <div className="flex gap-3">
            <Stat value={`${room?.joined ?? 0}`} label="people joined" />
            <Stat value={`${room?.safe ?? 0}/${room?.vulnerable ?? 0}`} label="neighbours safe" tone="text-safe" />
          </div>
        </header>

        <div className="flex flex-wrap gap-6">
          <section className="card min-w-0 flex-[999_1_640px] p-5">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {room?.people.map((p) => {
                const [bg, ring] = p.kind === 'helper' ? (p.status === 'reached' ? LOOK.reached : p.status === 'on_the_way' ? LOOK.on_the_way : ['bg-panel', 'ring-line']) : LOOK[p.status] ?? LOOK.waiting
                return (
                  <div key={p.id} className={`kg-pop rounded-2xl p-3 ring-1 ${bg} ${ring} ${p.joined ? 'ring-2 ring-brand' : ''}`}>
                    <div className="flex items-center justify-between gap-2 text-xs text-muted">
                      <span>{p.unit}</span>
                      {p.joined && <span className="rounded-full bg-brand px-2 py-0.5 font-bold text-white">real person</span>}
                    </div>
                    <p className="font-display text-lg leading-tight font-semibold">{p.name}</p>
                    <p className="text-sm text-muted">{describe(p)}</p>
                  </div>
                )
              })}
            </div>
          </section>

          <aside className="flex min-w-0 flex-[1_1_320px] flex-col gap-4">
            <div className="card flex flex-col items-center gap-3 p-6 text-center">
              <div className="rounded-2xl bg-white p-3 ring-1 ring-line">
                <QRCodeSVG value={joinUrl} size={200} />
              </div>
              <p className="font-display text-2xl font-bold">Scan to join the block</p>
              <p className="text-sm text-muted">You'll play a helper, or a neighbour who needs help.</p>
            </div>
            <div className="card p-5">
              <div className="mb-2 flex items-center gap-2">
                <Blocky size={32} />
                <p className="font-semibold">Just now</p>
              </div>
              {feed.length === 0 ? (
                <p className="text-sm text-muted">Waiting for the first neighbour to move…</p>
              ) : (
                <ul className="flex flex-col gap-2 text-sm">
                  {feed.map((f, i) => (
                    <li key={i} className="kg-pop">
                      {f}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}

function Stat({ value, label, tone = '' }: { value: string; label: string; tone?: string }) {
  return (
    <div className="card px-5 py-3 text-center">
      <p className={`font-display text-4xl font-bold ${tone}`}>{value}</p>
      <p className="text-xs text-muted">{label}</p>
    </div>
  )
}
