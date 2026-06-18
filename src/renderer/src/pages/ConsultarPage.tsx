import { useRef, useState } from 'react'
import { BarcodeIcon, CheckCircle2, Loader2, XCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { getCCValue } from '@/lib/getCCValue'
import { useEventStore } from '@/state/eventStore'
import type { AsistenciaRow } from '@shared/types'

type Result = { state: 'idle' } | { state: 'loading' } | { state: 'found'; row: AsistenciaRow; cc: string } | { state: 'missing'; cc: string } | { state: 'invalid' }

const fmtDateTime = (iso: string): string => {
  const d = new Date(iso.replace(' ', 'T'))
  return isNaN(d.getTime()) ? iso : d.toLocaleString('es-CO')
}

export function ConsultarPage() {
  const event = useEventStore((s) => s.current)!
  const [cedula, setCedula] = useState('')
  const [result, setResult] = useState<Result>({ state: 'idle' })
  const inputRef = useRef<HTMLInputElement>(null)

  const onSubmit = async (): Promise<void> => {
    const cc = getCCValue(cedula)
    if (!cc) {
      setResult({ state: 'invalid' })
      setCedula('')
      inputRef.current?.focus()
      return
    }
    setResult({ state: 'loading' })
    const row = await window.api.asistencia.lookup(event.id, cc)
    setResult(row ? { state: 'found', row, cc } : { state: 'missing', cc })
    setCedula('')
    inputRef.current?.focus()
  }

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarcodeIcon className="h-5 w-5" /> Consultar asistencia
          </CardTitle>
          <CardDescription>Verifique si una cédula está registrada en este evento</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-1">
            <Label htmlFor="cc">Cédula</Label>
            <Input
              id="cc"
              ref={inputRef}
              value={cedula}
              autoFocus
              placeholder="Escanear o digitar cédula"
              onChange={(e) => setCedula(e.target.value.replace(/\t/g, ' '))}
              onKeyDown={(e) => {
                if (e.key === 'Enter') { e.preventDefault(); void onSubmit() }
                else if (e.key === 'Tab') e.preventDefault()
              }}
            />
          </div>
          <Button onClick={() => void onSubmit()}>Consultar</Button>
        </CardContent>
      </Card>

      {result.state === 'loading' && (
        <div className="flex items-center gap-2 text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /> Buscando...</div>
      )}
      {result.state === 'found' && (
        <div className="rounded-lg border border-green-300 bg-green-50 text-green-900 p-4 flex items-start gap-3">
          <CheckCircle2 className="h-6 w-6 text-green-600 shrink-0 mt-0.5" />
          <div>
            <div className="font-semibold">Asistencia encontrada</div>
            <div className="text-sm">Cédula <span className="font-mono">{result.cc}</span></div>
            <div className="text-sm">Registrado: {fmtDateTime(result.row.createdAt)}</div>
          </div>
        </div>
      )}
      {result.state === 'missing' && (
        <div className="rounded-lg border border-red-300 bg-red-50 text-red-900 p-4 flex items-start gap-3">
          <XCircle className="h-6 w-6 text-red-600 shrink-0 mt-0.5" />
          <div>
            <div className="font-semibold">No encontrado</div>
            <div className="text-sm">Cédula <span className="font-mono">{result.cc}</span> no registrada en este evento</div>
          </div>
        </div>
      )}
      {result.state === 'invalid' && (
        <div className="rounded-lg border border-amber-300 bg-amber-50 text-amber-900 p-4">
          Cédula inválida
        </div>
      )}
    </div>
  )
}
