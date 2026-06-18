import { dialog, ipcMain, BrowserWindow } from 'electron'
import { writeFileSync } from 'node:fs'
import * as XLSX from 'xlsx'
import { createEvent, listEvents } from './repositories/events'
import {
  exportAll,
  latest,
  listAsistencia,
  lookupAsistencia,
  quorum,
  registerAsistencia,
  stats
} from './repositories/asistencia'
import type { CreateEventInput, ListOpts } from '@shared/types'

export function registerIpc(): void {
  ipcMain.handle('events:list', () => listEvents())
  ipcMain.handle('events:create', (_e, input: CreateEventInput) => createEvent(input))

  ipcMain.handle('asistencia:register', (_e, eventId: number, nDoc: string) =>
    registerAsistencia(eventId, nDoc)
  )
  ipcMain.handle('asistencia:lookup', (_e, eventId: number, nDoc: string) =>
    lookupAsistencia(eventId, nDoc)
  )
  ipcMain.handle('asistencia:quorum', (_e, eventId: number) => quorum(eventId))
  ipcMain.handle('asistencia:latest', (_e, eventId: number, limit: number) =>
    latest(eventId, limit)
  )
  ipcMain.handle('asistencia:list', (_e, eventId: number, opts: ListOpts) =>
    listAsistencia(eventId, opts)
  )
  ipcMain.handle('asistencia:stats', (_e, eventId: number) => stats(eventId))

  ipcMain.handle('asistencia:export', async (e, eventId: number, eventName: string) => {
    const rows = exportAll(eventId)
    const win = BrowserWindow.fromWebContents(e.sender)
    const safeName = eventName.replace(/[^a-z0-9\-_]+/gi, '_')
    const defaultPath = `asistencia_${safeName}_${new Date().toISOString().split('T')[0]}.xlsx`
    const result = win
      ? await dialog.showSaveDialog(win, { defaultPath, filters: [{ name: 'Excel', extensions: ['xlsx'] }] })
      : await dialog.showSaveDialog({ defaultPath, filters: [{ name: 'Excel', extensions: ['xlsx'] }] })
    if (result.canceled || !result.filePath) return { ok: false, canceled: true }
    const sheet = XLSX.utils.json_to_sheet(
      rows.map((r) => ({ Cedula: r.nDoc, 'Fecha y hora': r.createdAt }))
    )
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, sheet, 'Asistencia')
    const buf = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' }) as Buffer
    writeFileSync(result.filePath, buf)
    return { ok: true, path: result.filePath, count: rows.length }
  })
}
