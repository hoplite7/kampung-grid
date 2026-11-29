// A 3D view of the live block: a CSS box whose windows are the real units.
// Red = needs a knock, amber = helper on the way, green = reached, teal dot = helper.

import { useState } from 'react'
import type { Block } from '../lib/api'
import type { HelperLink } from './BlockView'

const CELL_W = 34
const CELL_H = 26
const DEPTH = 120

export default function Block3D({ block, links = [] }: { block: Block; links?: HelperLink[] }) {
  const [angle, setAngle] = useState(-30)
  const cols = block.units_per_floor
  const width = cols * CELL_W + 24
  const height = block.floors * CELL_H + 40
  const byLabel = new Map(block.units.map((u) => [u.label, u]))
  const people = new Map<string, { vulnerable: boolean; helper: boolean }>()
  for (const r of block.residents) {
    const p = people.get(r.unit) ?? { vulnerable: false, helper: false }
    people.set(r.unit, { vulnerable: p.vulnerable || r.is_vulnerable, helper: p.helper || r.is_helper })
  }
  const climbing = new Set(links.filter((l) => l.status === 'on_the_way' || l.status === 'sent').map((l) => l.to))

  const rows = []
  for (let f = block.floors; f >= 1; f--) {
    const cells = []
    for (let n = 1; n <= cols; n++) {
      const label = `#${String(f).padStart(2, '0')}-${String(n).padStart(2, '0')}`
      const unit = byLabel.get(label)
      const who = people.get(label)
      let bg = '#cfe6fb'
      let extra = ''
      if (unit && !unit.occupied) bg = 'transparent'
      if (who?.vulnerable) bg = '#fca5a5'
      if (unit?.status === 'task_sent') bg = '#fbbf24'
      if (unit?.status === 'escalated') {
        bg = '#dc2626'
        extra = 'kg-pulse'
      }
      if (unit?.status === 'reached') bg = '#34d399'
      cells.push(
        <div
          key={label}
          title={label}
          className={`relative rounded-[3px] ${extra}`}
          style={{ background: bg, border: unit && !unit.occupied ? '1px dashed #b6c6dc' : 'none' }}
        >
          {who?.helper && <span className="absolute inset-0 m-auto h-2 w-2 rounded-full bg-brand-deep" />}
          {climbing.has(label) && (
            <span className="kg-bob absolute -top-1 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full bg-brand shadow-[0_0_10px_3px_rgba(13,148,136,.6)]" />
          )}
        </div>,
      )
    }
    rows.push(...cells)
  }

  const face = 'absolute left-0 top-0 rounded-md border border-[#c9d8ea]'
  return (
    <div>
      <div className="flex h-[480px] items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-b from-sky-soft to-canvas" style={{ perspective: 1600 }}>
        <div
          style={{
            width,
            height,
            position: 'relative',
            transformStyle: 'preserve-3d',
            transform: `rotateX(-14deg) rotateY(${angle}deg)`,
            transition: 'transform 1.2s ease',
          }}
        >
          <div
            className={face}
            style={{
              width,
              height,
              background: '#ffffff',
              transform: `translateZ(${DEPTH / 2}px)`,
              display: 'grid',
              gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
              gap: 4,
              padding: '28px 12px 12px',
              boxSizing: 'border-box',
            }}
          >
            <div className="absolute top-0 right-0 left-0 flex h-5 items-center justify-end rounded-t-md bg-brand px-2 text-[11px] font-bold text-white">
              {block.name.toUpperCase()}
            </div>
            {rows}
          </div>
          <div className={face} style={{ width: DEPTH, height, left: (width - DEPTH) / 2, background: '#e6eef8', transform: `rotateY(90deg) translateZ(${width / 2}px)` }} />
          <div className={face} style={{ width: DEPTH, height, left: (width - DEPTH) / 2, background: '#e6eef8', transform: `rotateY(-90deg) translateZ(${width / 2}px)` }} />
          <div className={face} style={{ width, height: DEPTH, top: (height - DEPTH) / 2, background: '#d7e6f5', transform: `rotateX(90deg) translateZ(${height / 2}px)` }} />
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-sm">
        <div className="flex flex-wrap gap-3 text-muted">
          <span><span className="mr-1.5 inline-block h-3 w-3 rounded-sm bg-[#fca5a5] align-middle" />Needs a knock</span>
          <span><span className="mr-1.5 inline-block h-3 w-3 rounded-sm bg-[#fbbf24] align-middle" />Helper on the way</span>
          <span><span className="mr-1.5 inline-block h-3 w-3 rounded-sm bg-[#34d399] align-middle" />Reached</span>
          <span><span className="mr-1.5 inline-block h-3 w-3 rounded-full bg-brand-deep align-middle" />Helper</span>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setAngle((a) => a - 30)} className="rounded-full bg-panel px-3 py-1.5 font-semibold ring-1 ring-line">Turn left</button>
          <button onClick={() => setAngle((a) => a + 30)} className="rounded-full bg-panel px-3 py-1.5 font-semibold ring-1 ring-line">Turn right</button>
        </div>
      </div>
    </div>
  )
}
