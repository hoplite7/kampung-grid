// Blocky: Kampung Grid's guide, a friendly little HDB block.
// Original character, drawn here in SVG. Used in story captions, the welcome page and phones.

type Mood = 'happy' | 'worried' | 'cheer'

export default function Blocky({ size = 64, mood = 'happy', bob = false }: { size?: number; mood?: Mood; bob?: boolean }) {
  const mouth =
    mood === 'worried' ? 'M24 50 q8 -6 16 0' : mood === 'cheer' ? 'M22 45 q10 12 20 0 z' : 'M24 46 q8 7 16 0'
  return (
    <svg
      width={size}
      height={size * 1.125}
      viewBox="0 0 64 72"
      role="img"
      aria-label="Blocky, the Kampung Grid guide"
      className={bob ? 'kg-bob' : undefined}
    >
      <rect x="10" y="8" width="44" height="58" rx="10" fill="#2dd4bf" />
      <rect x="10" y="8" width="44" height="12" rx="6" fill="#14b8a6" />
      <rect x="24" y="2" width="8" height="8" rx="2" fill="#14b8a6" />
      <rect x="18" y="26" width="10" height="10" rx="3" fill="#1b2340" />
      <rect x="36" y="26" width="10" height="10" rx="3" fill="#1b2340" />
      <circle cx="25" cy="30" r="2" fill="#ffffff" />
      <circle cx="43" cy="30" r="2" fill="#ffffff" />
      {mood === 'worried' ? (
        <path d="M17 22 l10 3 M47 22 l-10 3" stroke="#1b2340" strokeWidth="2.5" strokeLinecap="round" />
      ) : null}
      <circle cx="16" cy="42" r="3.5" fill="#ff9fb0" opacity="0.7" />
      <circle cx="48" cy="42" r="3.5" fill="#ff9fb0" opacity="0.7" />
      <path
        d={mouth}
        stroke="#1b2340"
        strokeWidth="3"
        fill={mood === 'cheer' ? '#1b2340' : 'none'}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="26" y="56" width="12" height="10" rx="2" fill="#0f766e" />
    </svg>
  )
}
