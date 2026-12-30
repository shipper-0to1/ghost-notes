import type { Note } from './types'
import { computeVitality } from './vitality'

const KEY = 'ghost-notes:v1'

export function loadNotes(): Note[] {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return seedNotes()
    const notes: Note[] = JSON.parse(raw)
    // Recompute vitality on load
    return notes.map(n => ({ ...n, vitality: computeVitality(n) }))
  } catch {
    return seedNotes()
  }
}

export function saveNotes(notes: Note[]) {
  localStorage.setItem(KEY, JSON.stringify(notes))
}

function seedNotes(): Note[] {
  const now = Date.now()
  const day = 86_400_000
  return [
    {
      id: crypto.randomUUID(),
      title: 'Welcome to Ghost Notes',
      body: `Your notes decay unless you revisit them.\n\n• Alive (60–100): recent, strong\n• Fading (25–59): starting to slip\n• Ghost (1–24): nearly forgotten\n• Archived (0): dead unless you resurrect\n\nClick any note to strengthen it. Create new ones. Watch ideas live or die.`,
      tags: ['meta', 'start-here'],
      createdAt: now,
      updatedAt: now,
      lastTouchedAt: now,
      vitality: 100,
      resurrectedCount: 0,
    },
    {
      id: crypto.randomUUID(),
      title: 'A fading idea',
      body: 'This note was last touched a few days ago. Its vitality is decaying. Open it to bring it back to life.',
      tags: ['example'],
      createdAt: now - 4 * day,
      updatedAt: now - 4 * day,
      lastTouchedAt: now - 4 * day,
      vitality: 50,
      resurrectedCount: 0,
    },
    {
      id: crypto.randomUUID(),
      title: 'A ghost from the past',
      body: 'Almost forgotten. Resurrect it by opening, or let it fade into the archive.',
      tags: ['example', 'ghost'],
      createdAt: now - 18 * day,
      updatedAt: now - 18 * day,
      lastTouchedAt: now - 18 * day,
      vitality: 12,
      resurrectedCount: 1,
    },
  ]
}
