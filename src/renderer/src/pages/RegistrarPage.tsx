import { useCallback, useEffect, useRef, useState } from 'react'
import { BarcodeIcon, Users } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { getCCValue } from '@/lib/getCCValue'
import { useEventStore } from '@/state/eventStore'
import type { AsistenciaRow } from '@shared/types'

const fmtTime = (iso: string): string => {
  const d = new Date(iso.replace(' ', 'T'))
  return isNaN(d.getTime()) ? iso : d.toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
}

export function RegistrarPage() {
  const event = useEventStore((s) => s.current)!
  const [cedula, setCedula] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const [quorum, setQuorum] = useState(0)
  const [latest, setLatest] = useState<AsistenciaRow[]>([])
  const [busy, setBusy] = useState(false)

  const refresh = useCallback(async () => {
    const [q, rows] = await Promise.all([
      window.api.asistencia.quorum(event.id),
      window.api.asistencia.latest(event.id, 15)
    ])
    setQuorum(q)
    setLatest(rows)
  }, [event.id])

  useEffect(() => {
    void refresh()
    inputRef.current?.focus()
  }, [refresh])

  const handleScan = async (raw: string): Promise<void> => {
    if (busy) return
    const cc = getCCValue(raw)
    if (!cc) {
      toast.error('Cédula inválida, intente nuevamente')
      setCedula('')
      inputRef.current?.focus()
      return
    }
    setBusy(true)
    try {
      const res = await window.api.asistencia.register(event.id, cc)
      if (res.ok) {
        toast.success(`Registrado: ${cc}`)
      } else if (res.reason === 'duplicate') {
        toast.error(`Ya registrada hoy: ${cc}`)
      } else if (res.reason === 'invalid') {
        toast.error('Cédula inválida')
      } else {
        toast.error('Error al registrar')
      }
      await refresh()
    } finally {
      setBusy(false)
      setCedula('')
      inputRef.current?.focus()
    }
  }

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-4">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <BarcodeIcon className="h-5 w-5" /> Registro de asistencia
              </CardTitle>
              <CardDescription>Escanee la cédula o ingrésela manualmente y presione Enter</CardDescription>
            </div>
            <div className="text-right">
              <div className="text-xs text-muted-foreground inline-flex items-center gap-1">
                <Users className="h-3 w-3" /> Quórum hoy
              </div>
              <div className="text-4xl font-bold text-sutev">{quorum}</div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-1">
            <Label htmlFor="cc">Cédula</Label>
            <Input
              id="cc"
              ref={inputRef}
              value={cedula}
              disabled={busy}
              autoFocus
              placeholder="Escanear o digitar cédula"
              onChange={(e) => setCedula(e.target.value.replace(/\t/g, ' '))}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  void handleScan(cedula)
                } else if (e.key === 'Tab') {
                  e.preventDefault()
                }
              }}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Últimos 15 registros</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Cédula</TableHead>
                <TableHead>Hora</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {latest.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={2} className="text-center text-muted-foreground">Sin registros aún</TableCell>
                </TableRow>
              ) : (
                latest.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell className="font-mono">{r.nDoc}</TableCell>
                    <TableCell>{fmtTime(r.createdAt)}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
