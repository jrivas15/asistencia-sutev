import { getDb } from '../db'
import type { CreateEventInput, EventRow } from '@shared/types'

interface DbEvent {
  id: number
  name: string
  location: string | null
  event_date: string
  created_at: string
}

const toRow = (r: DbEvent): EventRow => ({
  id: r.id,
  name: r.name,
  location: r.location,
  eventDate: r.event_date,
  createdAt: r.created_at
})

export function listEvents(): EventRow[] {
  const rows = getDb()
    .prepare('SELECT id, name, location, event_date, created_at FROM events ORDER BY event_date DESC, id DESC')
    .all() as DbEvent[]
  return rows.map(toRow)
}

export function createEvent(input: CreateEventInput): EventRow {
  const info = getDb()
    .prepare('INSERT INTO events (name, location, event_date) VALUES (?, ?, ?)')
    .run(input.name, input.location ?? null, input.eventDate)
  const row = getDb()
    .prepare('SELECT id, name, location, event_date, created_at FROM events WHERE id = ?')
    .get(info.lastInsertRowid) as DbEvent
  return toRow(row)
}
