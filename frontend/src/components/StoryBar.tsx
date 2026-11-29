// Blocky explains each moment of the demo in plain words, at the top of the big screen.

import Blocky from './Blocky'
import { BEATS, storyStep } from '../lib/story'

export default function StoryBar({ done }: { done: string[] }) {
  const { index, beat } = storyStep(done)
  const caption = beat?.caption ?? "Hi, I'm Blocky! When something goes wrong in Block 123, I'll explain what Kampung Grid is doing."
  return (
    <section className="card mb-5 flex items-center gap-4 border-brand/30 bg-gradient-to-r from-brand-soft/70 to-panel p-4">
      <div className="shrink-0">
        <Blocky size={56} mood={beat?.mood ?? 'happy'} bob />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-bold tracking-wide text-brand-deep uppercase">
          {index >= 0 ? `Step ${index + 1} of ${BEATS.length} · Blocky explains` : 'Blocky'}
        </p>
        <p className="font-display text-xl leading-snug font-semibold">{caption}</p>
      </div>
      <div className="hidden shrink-0 gap-1 md:flex" aria-hidden="true">
        {BEATS.map((b, i) => (
          <span key={b.id} className={`h-2 w-5 rounded-full ${i <= index ? 'bg-brand' : 'bg-line'}`} />
        ))}
      </div>
    </section>
  )
}
