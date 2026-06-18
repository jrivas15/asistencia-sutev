import { contextBridge, ipcRenderer } from 'electron'
import type {
  AsistenciaRow,
  CreateEventInput,
  EventRow,
  ListOpts,
  ListResult,
  RegisterResult,
  Stats
} from '@shared/types'

const api = {
  events: {
    list: (): Promise<EventRow[]> => ipcRenderer.invoke('events:list'),
    create: (input: CreateEventInput): Promise<EventRow> =>
      ipcRenderer.invoke('events:create', input)
  },
  asistencia: {
    register: (eventId: number, nDoc: string): Promise<RegisterResult> =>
      ipcRenderer.invoke('asistencia:register', eventId, nDoc),
    lookup: (eventId: number, nDoc: string): Promise<AsistenciaRow | null> =>
      ipcRenderer.invoke('asistencia:lookup', eventId, nDoc),
    quorum: (eventId: number): Promise<number> =>
      ipcRenderer.invoke('asistencia:quorum', eventId),
    latest: (eventId: number, limit: number): Promise<AsistenciaRow[]> =>
      ipcRenderer.invoke('asistencia:latest', eventId, limit),
    list: (eventId: number, opts: ListOpts): Promise<ListResult> =>
      ipcRenderer.invoke('asistencia:list', eventId, opts),
    stats: (eventId: number): Promise<Stats> =>
      ipcRenderer.invoke('asistencia:stats', eventId),
    exportToFile: (
      eventId: number,
      eventName: string
    ): Promise<{ ok: boolean; path?: string; count?: number; canceled?: boolean }> =>
      ipcRenderer.invoke('asistencia:export', eventId, eventName)
  }
}

contextBridge.exposeInMainWorld('api', api)

export type Api = typeof api
