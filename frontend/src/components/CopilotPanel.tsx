// Commander Copilot: an official asks about the live situation in plain words.
// It answers from live data and suggests one action. A person approves every action.

import { useState } from 'react'
import { api, type CopilotAnswer } from '../lib/api'

const STARTERS = ['Who on floors 10 to 14 hasn’t been reached?', 'Who should SCDF go to first?', 'Which block needs help most?']

export default function CopilotPanel() {
  const [question, setQuestion] = useState('')
  const [asked, setAsked] = useState<string | null>(null)
  const [answer, setAnswer] = useState<CopilotAnswer | null>(null)
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState<string | null>(null)

  const ask = async (q: string) => {
    if (!q.trim()) return
    setBusy(true)
    setAsked(q)
    setAnswer(null)
    setDone(null)
    setQuestion('')
    try {
      setAnswer(await api.askCopilot(q))
    } catch {
      setDone('Copilot is not reachable right now.')
    } finally {
      setBusy(false)
    }
  }

  const approve = async () => {
    if (!answer) return
    setBusy(true)
    try {
      setDone((await api.copilotAct(answer.suggestion)).message)
    } finally {
      setBusy(false)
    }
  }

  const tone = { danger: 'bg-danger-soft ring-danger/30', warn: 'bg-warn-soft ring-warn/30', safe: 'bg-safe-soft ring-safe/30' }

  return (
    <section className="card p-5">
      <div className="mb-3 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-lilac to-brand text-white">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
            <path d="M12 3v3M12 18v3M3 12h3M18 12h3M6 6l2 2M16 16l2 2M6 18l2-2M16 8l2-2" />
            <circle cx="12" cy="12" r="3" />
          </svg>
        </div>
        <div>
          <h2 className="text-xl font-semibold">Commander Copilot</h2>
          <p className="text-sm text-muted">Ask about the live situation. It suggests; you decide.</p>
        </div>
      </div>

      {asked && <p className="mb-2 ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-sm bg-brand px-4 py-2 text-white">{asked}</p>}
      {busy && !answer && <p className="text-sm text-muted">Thinking…</p>}
      {answer && (
        <div className="flex flex-col gap-3 rounded-2xl rounded-bl-sm bg-canvas p-4">
          <p>{answer.answer}</p>
          {answer.people.length > 0 && (
            <div className="grid gap-2 sm:grid-cols-2">
              {answer.people.map((p) => (
                <div key={p.unit} className={`rounded-xl p-3 ring-1 ${tone[p.tone]}`}>
                  <p className="font-semibold">
                    {p.name} · {p.unit}
                  </p>
                  <p className="text-sm text-muted">{p.note}</p>
                </div>
              ))}
            </div>
          )}
          {answer.suggestion.action !== 'none' && (
            <div className="rounded-xl bg-lilac-soft p-3 ring-1 ring-lilac/30">
              <p className="text-xs font-bold tracking-wide text-lilac uppercase">Suggestion</p>
              <p className="font-semibold">{answer.suggestion.text}</p>
              <p className="text-sm text-muted">Why: {answer.suggestion.why}</p>
              {done ? (
                <p className="mt-2 font-semibold text-safe">{done}</p>
              ) : (
                <div className="mt-2 flex gap-2">
                  <button onClick={approve} disabled={busy} className="rounded-xl bg-lilac px-4 py-2 font-semibold text-white">
                    Approve
                  </button>
                  <button onClick={() => setAnswer({ ...answer, suggestion: { ...answer.suggestion, action: 'none' } })} className="rounded-xl bg-panel px-4 py-2 font-semibold ring-1 ring-line">
                    Not now
                  </button>
                </div>
              )}
            </div>
          )}
          {answer.source !== 'claude' && <p className="text-xs text-muted">Backup answer (AI offline)</p>}
        </div>
      )}

      <div className="mt-3 flex flex-wrap gap-2">
        {STARTERS.map((q) => (
          <button key={q} onClick={() => ask(q)} disabled={busy} className="rounded-full bg-canvas px-3 py-1.5 text-sm ring-1 ring-line hover:ring-brand">
            {q}
          </button>
        ))}
      </div>
      <form
        className="mt-3 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          ask(question)
        }}
      >
        <label className="sr-only" htmlFor="copilot-q">
          Ask Copilot
        </label>
        <input
          id="copilot-q"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask anything about Block 123…"
          className="min-w-0 flex-1 rounded-xl bg-canvas px-4 py-3 ring-1 ring-line outline-none focus:ring-brand"
        />
        <button disabled={busy} className="rounded-xl bg-brand px-5 font-semibold text-white">
          Ask
        </button>
      </form>
    </section>
  )
}
