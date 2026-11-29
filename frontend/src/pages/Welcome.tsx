// The welcome page: what Kampung Grid is, in one screen, with Blocky and a sunny HDB estate.
// The estate drawing fills the whole first screen as the background (sky on top, blocks,
// MRT and trees along the bottom). The message sits in a frosted card in the middle.

import { Link } from 'react-router-dom'
import Blocky from '../components/Blocky'

const HIGHLIGHTS = [
  ['4 languages', 'bg-sun-soft text-warn'],
  ['Works with no mobile data', 'bg-sky-soft text-sky'],
  ['Medical details stay sealed', 'bg-lilac-soft text-lilac'],
]

const STEPS = [
  ['1', 'Find who’s most at risk', 'Oxygen on a battery comes before a walker. Every ranking shows why.', 'bg-coral-soft text-coral'],
  ['2', 'Send the nearest neighbour', 'Clear steps in Malay, Chinese, Tamil or English, by app, SMS or Telegram.', 'bg-sun-soft text-warn'],
  ['3', 'Keep private things private', 'Medical details stay sealed until two keys turn. Fake reports wait for a human.', 'bg-lilac-soft text-lilac'],
]

export default function Welcome() {
  return (
    <div className="min-h-full bg-canvas">
      {/* First screen: the estate drawing as the background */}
      <section
        className="relative flex min-h-screen flex-col"
        style={{ background: "url('/estate-day.svg') center bottom / 100% auto no-repeat, #38BDF8" }}
      >
        <nav className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-6 py-6 md:px-10">
          <span className="rounded-full bg-white/90 px-4 py-2 font-display text-2xl font-bold shadow-[var(--shadow-card)]">Kampung Grid</span>
          <div className="flex flex-wrap gap-2 text-sm font-semibold">
            <Link to="/dashboard" className="rounded-full bg-white px-4 py-2 shadow-[var(--shadow-card)] hover:ring-2 hover:ring-brand">
              For officials
            </Link>
            <Link to="/control" className="rounded-full bg-white px-4 py-2 shadow-[var(--shadow-card)] hover:ring-2 hover:ring-brand">
              Demo control
            </Link>
          </div>
        </nav>

        <div className="flex flex-1 items-start justify-center px-6 pt-0 pb-[30vw]">
          <div className="kg-pop w-full max-w-4xl rounded-[2rem] bg-white/90 px-6 py-7 text-center shadow-[0_24px_60px_rgba(15,23,42,.25)] ring-4 ring-white/70 backdrop-blur-md md:px-12 md:py-8">
            <span className="inline-block rounded-full bg-brand-soft px-3 py-1 text-sm font-semibold text-brand-deep">
              AI for safer, more resilient neighbourhoods
            </span>
            <h1 className="mt-3 text-4xl leading-[1.08] font-bold md:text-[3.4rem]">
              When the lights go out,<br className="hidden md:block" /> <span className="text-brand">no neighbour gets forgotten.</span>
            </h1>
            <p className="mx-auto mt-3 max-w-2xl text-base text-muted md:text-lg">
              In a blackout, Kampung Grid works out who needs a knock first, sends the nearest neighbour clear steps in their own language, and keeps
              working when mobile data, and then phones, fail.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 rounded-2xl bg-brand px-6 py-4 text-lg font-bold text-white shadow-[0_8px_20px_rgba(13,148,136,.35)] hover:brightness-110"
              >
                <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M4 2.5v11l9-5.5z" fill="currentColor" />
                </svg>
                Watch the live demo
              </Link>
              <Link to="/join" className="rounded-2xl bg-white px-6 py-4 text-lg font-bold ring-2 ring-line hover:ring-brand">
                Join as a helper
              </Link>
            </div>
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              {HIGHLIGHTS.map(([text, colour]) => (
                <span key={text} className={`rounded-full px-3 py-1 text-sm font-semibold ${colour}`}>
                  {text}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Blocky standing on the grass */}
        <div className="absolute bottom-[2vw] left-4 hidden items-end gap-3 sm:flex md:left-10">
          <Blocky size={84} bob />
          <p className="mb-10 max-w-xs rounded-2xl rounded-bl-sm bg-white px-4 py-3 text-sm font-medium shadow-[var(--shadow-card)]">
            Hi, I'm Blocky! I'll explain every step of the demo as it happens.
          </p>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-6xl px-6 py-12 md:px-10">
        <h2 className="text-center text-3xl font-bold">How it works</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {STEPS.map(([n, title, text, chip]) => (
            <div key={n} className="card p-6 text-center">
              <span className={`inline-flex h-11 w-11 items-center justify-center rounded-2xl font-display text-xl font-bold ${chip}`}>{n}</span>
              <h3 className="mt-3 text-lg font-semibold">{title}</h3>
              <p className="mt-1 text-sm text-muted">{text}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
