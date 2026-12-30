import { useCallback, useEffect, useMemo, useState } from 'react'
import { Ghost, Plus, Search, Archive, Sparkles, Flame, Moon } from 'lucide-react'
import type { Note } from './lib/types'
import { loadNotes, saveNotes } from './lib/storage'
import { computeVitality, statusFromVitality, statusLabel, statusColor, touchNote } from './lib/vitality'
import { NoteCard } from './components/NoteCard'
import { NoteEditor } from './components/NoteEditor'
import { StatsBar } from './components/StatsBar'

type Filter = 'all' | 'alive' | 'fading' | 'ghost' | 'archived'

export default function App() {
  const [notes, setNotes] = useState<Note[]>(() => loadNotes())
  const [filter, setFilter] = useState<Filter>('all')
  const [search, setSearch] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [creating, setCreating] = useState(false)

  // Persist
  useEffect(() => {
    saveNotes(notes)
  }, [notes])

  // Recompute vitality periodically
  useEffect(() => {
    const tick = () => {
      setNotes(prev =>
        prev.map(n => ({ ...n, vitality: computeVitality(n) }))
      )
    }
    const id = setInterval(tick, 60_000)
    return () => clearInterval(id)
  }, [])

  const selected = useMemo(
    () => notes.find(n => n.id === selectedId) ?? null,
    [notes, selectedId]
  )

  const filtered = useMemo(() => {
    let list = notes.map(n => ({ ...n, vitality: computeVitality(n) }))
    if (filter !== 'all') {
      list = list.filter(n => statusFromVitality(n.vitality) === filter)
    }
    if (search.trim()) {
      const q = search.toLowerCase()
      list = list.filter(
        n =>
          n.title.toLowerCase().includes(q) ||
          n.body.toLowerCase().includes(q) ||
          n.tags.some(t => t.toLowerCase().includes(q))
      )
    }
    return list.sort((a, b) => b.lastTouchedAt - a.lastTouchedAt)
  }, [notes, filter, search])

  const openNote = useCallback((id: string) => {
    setNotes(prev =>
      prev.map(n => (n.id === id ? touchNote(n) : n))
    )
    setSelectedId(id)
    setCreating(false)
  }, [])

  const createNote = useCallback(() => {
    const now = Date.now()
    const note: Note = {
      id: crypto.randomUUID(),
      title: '',
      body: '',
      tags: [],
      createdAt: now,
      updatedAt: now,
      lastTouchedAt: now,
      vitality: 100,
      resurrectedCount: 0,
    }
    setNotes(prev => [note, ...prev])
    setSelectedId(note.id)
    setCreating(true)
  }, [])

  const updateNote = useCallback((id: string, patch: Partial<Note>) => {
    setNotes(prev =>
      prev.map(n => {
        if (n.id !== id) return n
        const next = { ...n, ...patch, updatedAt: Date.now() }
        if (patch.title !== undefined || patch.body !== undefined || patch.tags !== undefined) {
          return touchNote(next)
        }
        return next
      })
    )
  }, [])

  const deleteNote = useCallback((id: string) => {
    setNotes(prev => prev.filter(n => n.id !== id))
    if (selectedId === id) setSelectedId(null)
  }, [selectedId])

  const filters: { key: Filter; label: string; icon: React.ReactNode }[] = [
    { key: 'all', label: 'All', icon: <Sparkles size={14} /> },
    { key: 'alive', label: 'Alive', icon: <Flame size={14} /> },
    { key: 'fading', label: 'Fading', icon: <Moon size={14} /> },
    { key: 'ghost', label: 'Ghosts', icon: <Ghost size={14} /> },
    { key: 'archived', label: 'Archived', icon: <Archive size={14} /> },
  ]

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-[var(--border)] bg-[var(--surface)]/80 backdrop-blur-md sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Ghost className="text-[var(--accent)]" size={22} />
            <h1 className="text-lg font-semibold tracking-tight">Ghost Notes</h1>
          </div>
          <div className="flex-1 max-w-md relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="text"
              placeholder="Search notes, tags\u2026"
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full bg-[var(--surface-2)] border border-[var(--border)] rounded-lg pl-9 pr-3 py-2 text-sm outline-none focus:border-[var(--accent)] transition"
            />
          </div>
          <button
            onClick={createNote}
            className="flex items-center gap-1.5 bg-[var(--accent)] hover:bg-[var(--accent-dim)] text-white text-sm font-medium px-3 py-2 rounded-lg transition"
          >
            <Plus size={16} />
            New note
          </button>
        </div>
      </header>

      <StatsBar notes={notes} />

      <div className="flex-1 max-w-6xl w-full mx-auto flex gap-0 md:gap-6 px-4 py-6">
        <aside className="w-full md:w-80 shrink-0 flex flex-col gap-4">
          <div className="flex flex-wrap gap-1.5">
            {filters.map(f => (
              <button
                key={f.key}
                onClick={() => setFilter(f.key)}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition ${
                  filter === f.key
                    ? 'bg-[var(--accent)]/20 text-[var(--accent)] border border-[var(--accent)]/40'
                    : 'bg-[var(--surface-2)] text-[var(--text-muted)] border border-transparent hover:border-[var(--border)]'
                }`}
              >
                {f.icon}
                {f.label}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-2 overflow-y-auto max-h-[calc(100vh-220px)] pr-1">
            {filtered.length === 0 ? (
              <p className="text-sm text-[var(--text-muted)] py-8 text-center">No notes match.</p>
            ) : (
              filtered.map(n => (
                <NoteCard
                  key={n.id}
                  note={n}
                  active={n.id === selectedId}
                  onClick={() => openNote(n.id)}
                />
              ))
            )}
          </div>
        </aside>

        <main className="flex-1 min-w-0 hidden md:block">
          {selected ? (
            <NoteEditor
              note={selected}
              onChange={patch => updateNote(selected.id, patch)}
              onDelete={() => deleteNote(selected.id)}
              isNew={creating}
            />
          ) : (
            <div className="h-full flex items-center justify-center text-[var(--text-muted)]">
              <div className="text-center space-y-3">
                <Ghost size={48} className="mx-auto opacity-30" />
                <p className="text-sm">Select a note or create a new one</p>
                <p className="text-xs opacity-60 max-w-xs mx-auto">
                  Notes decay over time. Revisit them to keep them alive.
                </p>
              </div>
            </div>
          )}
        </main>
      </div>

      {selected && (
        <div className="md:hidden fixed inset-0 z-30 bg-[var(--bg)] flex flex-col">
          <div className="p-3 border-b border-[var(--border)] flex justify-between items-center">
            <button onClick={() => setSelectedId(null)} className="text-sm text-[var(--accent)]">
              \u2190 Back
            </button>
            <span className={`text-xs ${statusColor(statusFromVitality(selected.vitality))}`}>
              {statusLabel(statusFromVitality(selected.vitality))} \u00b7 {Math.round(selected.vitality)}%
            </span>
          </div>
          <div className="flex-1 overflow-y-auto p-4">
            <NoteEditor
              note={selected}
              onChange={patch => updateNote(selected.id, patch)}
              onDelete={() => {
                deleteNote(selected.id)
                setSelectedId(null)
              }}
              isNew={creating}
            />
          </div>
        </div>
      )}
    </div>
  )
}
