import type { Note } from '../lib/types'
import { computeVitality, statusFromVitality } from '../lib/vitality'
import { useMemo } from 'react'

export function StatsBar({ notes }: { notes: Note[] }) {
  const stats = useMemo(() => {
    const counts = { alive: 0, fading: 0, ghost: 0, archived: 0 }
    let totalV = 0
    for (const n of notes) {
      const v = computeVitality(n)
      totalV += v
      counts[statusFromVitality(v)]++
    }
    const avg = notes.length ? Math.round(totalV / notes.length) : 0
    return { ...counts, avg, total: notes.length }
  }, [notes])

  return (
    <div className="border-b border-[var(--border)] bg-[var(--surface)]/50">
      <div className="max-w-6xl mx-auto px-4 py-2 flex items-center gap-6 text-xs text-[var(--text-muted)] overflow-x-auto">
        <span>
          <strong className="text-[var(--text)]">{stats.total}</strong> notes
        </span>
        <span className="text-emerald-400/80">
          {stats.alive} alive
        </span>
        <span className="text-amber-400/80">
          {stats.fading} fading
        </span>
        <span className="text-violet-400/70">
          {stats.ghost} ghosts
        </span>
        <span className="text-zinc-500">
          {stats.archived} archived
        </span>
        <span className="ml-auto">
          avg vitality <strong className="text-[var(--text)]">{stats.avg}%</strong>
        </span>
      </div>
    </div>
  )
}
