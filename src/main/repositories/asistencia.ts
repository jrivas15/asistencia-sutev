import { getDb } from '../db'
import type {
  AsistenciaRow,
  ListOpts,
  ListResult,
  RegisterResult,
  Stats
} from '@shared/types'

interface DbAsist {
  id: number
  n_doc: string
  created_at: string
}

const toRow = (r: DbAsist): AsistenciaRow => ({
  id: r.id,
  nDoc: r.n_doc,
  createdAt: r.created_at
})

export function registerAsistencia(eventId: number, nDoc: string): RegisterResult {
  if (!nDoc || !/^\d+$/.test(nDoc)) return { ok: false, reason: 'invalid' }
  try {
    const info = getDb()
      .prepare('INSERT INTO asistencia (event_id, n_doc) VALUES (?, ?)')
      .run(eventId, nDoc)
    const row = getDb()
      .prepare('SELECT id, n_doc, created_at FROM asistencia WHERE id = ?')
      .get(info.lastInsertRowid) as DbAsist
    return { ok: true, row: toRow(row) }
  } catch (e) {
    const err = e as { code?: string; message?: string }
    if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return { ok: false, reason: 'duplicate' }
    }
    console.error('[asistencia.register]', err)
    return { ok: false, reason: 'db' }
  }
}

export function lookupAsistencia(eventId: number, nDoc: string): AsistenciaRow | null {
  const row = getDb()
    .prepare(
      'SELECT id, n_doc, created_at FROM asistencia WHERE event_id = ? AND n_doc = ? ORDER BY created_at DESC LIMIT 1'
    )
    .get(eventId, nDoc) as DbAsist | undefined
  return row ? toRow(row) : null
}

export function quorum(eventId: number): number {
  const row = getDb()
    .prepare(
      "SELECT COUNT(*) AS c FROM asistencia WHERE event_id = ? AND reg_date = date('now', 'localtime')"
    )
    .get(eventId) as { c: number }
  return row.c
}

export function latest(eventId: number, limit: number): AsistenciaRow[] {
  const rows = getDb()
    .prepare(
      'SELECT id, n_doc, created_at FROM asistencia WHERE event_id = ? ORDER BY created_at DESC LIMIT ?'
    )
    .all(eventId, limit) as DbAsist[]
  return rows.map(toRow)
}

export function listAsistencia(eventId: number, opts: ListOpts): ListResult {
  const search = opts.search?.trim() ?? ''
  const params: (string | number)[] = [eventId]
  let where = 'WHERE event_id = ?'
  if (search) {
    where += ' AND n_doc LIKE ?'
    params.push(`%${search}%`)
  }
  const total = (getDb()
    .prepare(`SELECT COUNT(*) AS c FROM asistencia ${where}`)
    .get(...params) as { c: number }).c
  const rows = getDb()
    .prepare(
      `SELECT id, n_doc, created_at FROM asistencia ${where} ORDER BY created_at DESC LIMIT ? OFFSET ?`
    )
    .all(...params, opts.limit, opts.offset) as DbAsist[]
  return { rows: rows.map(toRow), total }
}

export function stats(eventId: number): Stats {
  const today = (getDb()
    .prepare(
      "SELECT COUNT(*) AS c FROM asistencia WHERE event_id = ? AND reg_date = date('now', 'localtime')"
    )
    .get(eventId) as { c: number }).c
  const allTime = (getDb()
    .prepare('SELECT COUNT(*) AS c FROM asistencia WHERE event_id = ?')
    .get(eventId) as { c: number }).c
  return { today, allTime }
}

export function exportAll(eventId: number): AsistenciaRow[] {
  const rows = getDb()
    .prepare(
      'SELECT id, n_doc, created_at FROM asistencia WHERE event_id = ? ORDER BY created_at ASC'
    )
    .all(eventId) as DbAsist[]
  return rows.map(toRow)
}
