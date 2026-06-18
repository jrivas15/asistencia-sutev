import { app } from 'electron'
import Database from 'better-sqlite3'
import { join } from 'node:path'

let db: Database.Database | null = null

export function getDb(): Database.Database {
  if (db) return db
  const dbPath = join(app.getPath('userData'), 'sutev.sqlite')
  console.log('[db] path:', dbPath)
  db = new Database(dbPath)
  db.pragma('journal_mode = WAL')
  db.pragma('foreign_keys = ON')
  migrate(db)
  return db
}

function migrate(d: Database.Database): void {
  d.exec(`
    CREATE TABLE IF NOT EXISTS events (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      name        TEXT    NOT NULL,
      location    TEXT,
      event_date  TEXT    NOT NULL,
      created_at  TEXT    NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS asistencia (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      event_id    INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
      n_doc       TEXT    NOT NULL,
      created_at  TEXT    NOT NULL DEFAULT (datetime('now', 'localtime')),
      reg_date    TEXT    NOT NULL DEFAULT (date('now', 'localtime'))
    );

    CREATE UNIQUE INDEX IF NOT EXISTS ux_asist_event_doc_day
      ON asistencia(event_id, n_doc, reg_date);

    CREATE INDEX IF NOT EXISTS ix_asist_event_created
      ON asistencia(event_id, created_at DESC);
  `)
}
