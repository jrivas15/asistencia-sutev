import { useEffect, useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, Download, Search, Users } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useEventStore } from '@/state/eventStore'
import type { AsistenciaRow, Stats } from '@shared/types'

const PAGE_SIZE = 25

const fmtDateTime = (iso: string): string => {
  const d = new Date(iso.replace(' ', 'T'))
  return isNaN(d.getTime()) ? iso : d.toLocaleString('es-CO')
}

export function ReportePage() {
  const event = useEventStore((s) => s.current)!
  const [stats, setStats] = useState<Stats>({ today: 0, allTime: 0 })
  const [search, setSearch] = useState('')
  const [debounced, setDebounced] = useState('')
  const [page, setPage] = useState(0)
  const [rows, setRows] = useState<AsistenciaRow[]>([])
  const [total, setTotal] = useState(0)
  const [exporting, setExporting] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => {
      setDebounced(search)
      setPage(0)
    }, 250)
    return () => clearTimeout(t)
  }, [search])

  useEffect(() => {
    void window.api.asistencia.stats(event.id).then(setStats)
  }, [event.id])

  useEffect(() => {
    void window.api.asistencia
      .list(event.id, { search: debounced, limit: PAGE_SIZE, offset: page * PAGE_SIZE })
      .then((r) => {
        setRows(r.rows)
        setTotal(r.total)
      })
  }, [event.id, debounced, page])

  const totalPages = useMemo(() => Math.max(1, Math.ceil(total / PAGE_SIZE)), [total])

  const onExport = async (): Promise<void> => {
    setExporting(true)
    try {
      const res = await window.api.asistencia.exportToFile(event.id, event.name)
      if (res.ok) toast.success(`Exportado: ${res.count} registros`)
      else if (!res.canceled) toast.error('Error al exportar')
    } finally {
      setExporting(false)
    }
  }

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <Card className="border-l-4 border-l-sutev">
          <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground inline-flex items-center gap-2"><Users className="h-4 w-4" /> Hoy</CardTitle></CardHeader>
          <CardContent><div className="text-3xl font-bold text-sutev">{stats.today}</div></CardContent>
        </Card>
        <Card className="border-l-4 border-l-sutev-dark">
          <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground inline-flex items-center gap-2"><Users className="h-4 w-4" /> Total evento</CardTitle></CardHeader>
          <CardContent><div className="text-3xl font-bold text-sutev-dark">{stats.allTime}</div></CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2 flex-wrap">
            <div className="relative flex-1 min-w-[240px]">
              <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Buscar por cédula"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <Button onClick={() => void onExport()} disabled={exporting || total === 0}>
              <Download className="h-4 w-4" /> {exporting ? 'Exportando...' : 'Exportar Excel'}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Cédula</TableHead>
                <TableHead>Fecha y hora</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.length === 0 ? (
                <TableRow><TableCell colSpan={2} className="text-center text-muted-foreground">Sin resultados</TableCell></TableRow>
              ) : (
                rows.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell className="font-mono">{r.nDoc}</TableCell>
                    <TableCell>{fmtDateTime(r.createdAt)}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>

          <div className="flex items-center justify-between mt-4">
            <div className="text-sm text-muted-foreground">{total} registros · página {page + 1} de {totalPages}</div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" disabled={page === 0} onClick={() => setPage((p) => Math.max(0, p - 1))}>
                <ChevronLeft className="h-4 w-4" /> Anterior
              </Button>
              <Button variant="outline" size="sm" disabled={page >= totalPages - 1} onClick={() => setPage((p) => p + 1)}>
                Siguiente <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
