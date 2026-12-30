export type NoteStatus = 'alive' | 'fading' | 'ghost' | 'archived'

export interface Note {
  id: string
  title: string
  body: string
  tags: string[]
  createdAt: number
  updatedAt: number
  lastTouchedAt: number
  vitality: number // 0-100
  resurrectedCount: number
}

export interface AppState {
  notes: Note[]
  filter: 'all' | 'alive' | 'fading' | 'ghost' | 'archived'
  search: string
  selectedId: string | null
}
