import type { Note, NoteStatus } from './types'

/** Decay half-life in days. After this many days without touch, vitality halves. */
const HALF_LIFE_DAYS = 7
const MS_PER_DAY = 86_400_000

export function computeVitality(note: Note, now = Date.now()): number {
  const ageMs = now - note.lastTouchedAt
  const ageDays = ageMs / MS_PER_DAY
  // Exponential decay: V = 100 * 0.5^(t / halfLife)
  const decayed = 100 * Math.pow(0.5, ageDays / HALF_LIFE_DAYS)
  return Math.max(0, Math.min(100, Math.round(decayed * 10) / 10))
}

export function statusFromVitality(v: number): NoteStatus {
  if (v >= 60) return 'alive'
  if (v >= 25) return 'fading'
  if (v > 0) return 'ghost'
  return 'archived'
}

export function statusLabel(s: NoteStatus): string {
  switch (s) {
    case 'alive': return 'Alive'
    case 'fading': return 'Fading'
    case 'ghost': return 'Ghost'
    case 'archived': return 'Archived'
  }
}

export function statusColor(s: NoteStatus): string {
  switch (s) {
    case 'alive': return 'text-emerald-400'
    case 'fading': return 'text-amber-400'
    case 'ghost': return 'text-violet-400/70'
    case 'archived': return 'text-zinc-500'
  }
}

export function touchNote(note: Note): Note {
  const now = Date.now()
  return {
    ...note,
    lastTouchedAt: now,
    updatedAt: now,
    vitality: 100,
    resurrectedCount: note.vitality < 25 ? note.resurrectedCount + 1 : note.resurrectedCount,
  }
}
