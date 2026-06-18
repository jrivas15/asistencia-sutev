export interface EventRow {
  id: number
  name: string
  location: string | null
  eventDate: string
  createdAt: string
}

export interface AsistenciaRow {
  id: number
  nDoc: string
  createdAt: string
}

export type RegisterReason = 'duplicate' | 'invalid' | 'db'

export interface RegisterResult {
  ok: boolean
  reason?: RegisterReason
  row?: AsistenciaRow
}

export interface CreateEventInput {
  name: string
  location?: string
  eventDate: string
}

export interface ListOpts {
  search?: string
  limit: number
  offset: number
}

export interface ListResult {
  rows: AsistenciaRow[]
  total: number
}

export interface Stats {
  today: number
  allTime: number
}
