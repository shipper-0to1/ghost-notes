import { useState, useEffect } from 'react'
import type { Note } from '../lib/types'
import { computeVitality, statusFromVitality, statusLabel, statusColor } from '../lib/vitality'
import { format } from 'date-fns'
import { Trash2, RotateCcw } from 'lucide-react'

interface Props {
  note: Note
  onChange: (patch: Partial<Note>) => void
  onDelete: () => void
  isNew?: boolean
}

export function NoteEditor({ note, onChange, onDelete, isNew }: Props) {
  const [title, setTitle] = useState(note.title)
  const [body, setBody] = useState(note.body)
  const [tagInput, setTagInput] = useState(note.tags.join(', '))

  // Sync when switching notes
  useEffect(() => {
    setTitle(note.title)
    setBody(note.body)
    setTagInput(note.tags.join(', '))
  }, [note.id])

  const vitality = computeVitality(note)
  const status = statusFromVitality(vitality)

  const commit = () => {
    const tags = tagInput
      .split(',')
      .map(t => t.trim())
      .filter(Boolean)
    onChange({ title, body, tags })
  }

  return (
    <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-6 h-full flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className={`text-xs font-semibold uppercase tracking-wider ${statusColor(status)}`}>
            {statusLabel(status)}
          </span>
          <span className="text-xs text-[var(--text-muted)]">
            {Math.round(vitality)}% vitality
          </span>
          {note.resurrectedCount > 0 && (
            <span className="text-xs text-violet-400 flex items-center gap-1">
              <RotateCcw size={12} />
              resurrected {note.resurrectedCount}×
            </span>
          )}
        </div>
        <button
          onClick={onDelete}
          className="text-[var(--text-muted)] hover:text-[var(--danger)] transition p-1.5 rounded-lg hover:bg-red-500/10"
          title="Delete note"
        >
          <Trash2 size={16} />
        </button>
      </div>

      <input
        type="text"
        value={title}
        onChange={e => setTitle(e.target.value)}
        onBlur={commit}
        placeholder="Title"
        autoFocus={isNew}
        className="bg-transparent text-2xl font-semibold outline-none placeholder:text-[var(--text-muted)]/40 w-full"
      />

      <textarea
        value={body}
        onChange={e => setBody(e.target.value)}
        onBlur={commit}
        placeholder="Write something worth remembering…"
        className="bg-transparent flex-1 min-h-[200px] outline-none resize-none text-[var(--text)] placeholder:text-[var(--text-muted)]/40 leading-relaxed"
      />

      <div className="border-t border-[var(--border)] pt-4 space-y-3">
        <div>
          <label className="text-xs text-[var(--text-muted)] block mb-1">Tags (comma-separated)</label>
          <input
            type="text"
            value={tagInput}
            onChange={e => setTagInput(e.target.value)}
            onBlur={commit}
            placeholder="ideas, research, personal"
            className="w-full bg-[var(--surface-2)] border border-[var(--border)] rounded-lg px-3 py-2 text-sm outline-none focus:border-[var(--accent)]"
          />
        </div>
        <div className="flex gap-4 text-[10px] text-[var(--text-muted)]">
          <span>Created {format(note.createdAt, 'MMM d, yyyy')}</span>
          <span>Last touched {format(note.lastTouchedAt, 'MMM d, yyyy · HH:mm')}</span>
        </div>
      </div>
    </div>
  )
}
