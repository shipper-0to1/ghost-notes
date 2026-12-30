import type { Note } from '../lib/types'
import { computeVitality, statusFromVitality, statusLabel, statusColor } from '../lib/vitality'
import { formatDistanceToNow } from 'date-fns'

interface Props {
  note: Note
  active: boolean
  onClick: () => void
}

export function NoteCard({ note, active, onClick }: Props) {
  const vitality = computeVitality(note)
  const status = statusFromVitality(vitality)
  const opacity = Math.max(0.35, vitality / 100)

  return (
    <button
      onClick={onClick}
      className={`text-left w-full p-3 rounded-xl border transition group ${
        active
          ? 'bg-[var(--accent)]/10 border-[var(--accent)]/50'
          : 'bg-[var(--surface)] border-[var(--border)] hover:border-[var(--accent)]/30'
      }`}
      style={{ opacity }}
    >
      <div className="flex items-start justify-between gap-2 mb-1">
        <h3 className="font-medium text-sm truncate flex-1">
          {note.title || 'Untitled'}
        </h3>
        <span className={`text-[10px] uppercase tracking-wider font-semibold shrink-0 ${statusColor(status)}`}>
          {statusLabel(status)}
        </span>
      </div>
      <p className="text-xs text-[var(--text-muted)] line-clamp-2 mb-2">
        {note.body || 'Empty note…'}
      </p>
      <div className="flex items-center justify-between gap-2">
        <div className="flex gap-1 flex-wrap">
          {note.tags.slice(0, 3).map(t => (
            <span
              key={t}
              className="text-[10px] px-1.5 py-0.5 rounded bg-[var(--surface-2)] text-[var(--text-muted)]"
            >
              {t}
            </span>
          ))}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <VitalityBar value={vitality} />
          <span className="text-[10px] text-[var(--text-muted)]">
            {formatDistanceToNow(note.lastTouchedAt, { addSuffix: true })}
          </span>
        </div>
      </div>
    </button>
  )
}

function VitalityBar({ value }: { value: number }) {
  const color =
    value >= 60 ? 'bg-emerald-500' :
    value >= 25 ? 'bg-amber-500' :
    value > 0 ? 'bg-violet-500' : 'bg-zinc-600'
  return (
    <div className="w-12 h-1 rounded-full bg-[var(--surface-2)] overflow-hidden">
      <div
        className={`h-full rounded-full ${color} transition-all`}
        style={{ width: `${value}%` }}
      />
    </div>
  )
}
