import { useEffect, useState } from 'react'
import { CalendarDays, MapPin, Plus } from 'lucide-react'
import { Button } from './ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card'
import { Input } from './ui/input'
import { Label } from './ui/label'
import { useEventStore } from '@/state/eventStore'
import type { EventRow } from '@shared/types'
import logo from '@/assets/sutev-logo.png'

export function EventSelector() {
  const setCurrent = useEventStore((s) => s.setCurrent)
  const [events, setEvents] = useState<EventRow[]>([])
  const [showForm, setShowForm] = useState(false)
  const [name, setName] = useState('')
  const [location, setLocation] = useState('')
  const [eventDate, setEventDate] = useState(new Date().toISOString().split('T')[0])
  const [saving, setSaving] = useState(false)

  const load = async (): Promise<void> => {
    const rows = await window.api.events.list()
    setEvents(rows)
    if (rows.length === 0) setShowForm(true)
  }

  useEffect(() => {
    void load()
  }, [])

  const onCreate = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault()
    if (!name.trim() || !eventDate) return
    setSaving(true)
    try {
      const row = await window.api.events.create({
        name: name.trim(),
        location: location.trim() || undefined,
        eventDate
      })
      setCurrent(row)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-b from-secondary to-muted/30">
      <div className="w-full max-w-2xl space-y-4">
        <div className="flex flex-col items-center text-center mb-6">
          <img src={logo} alt="SUTEV" className="h-24 w-auto mb-3" />
          <h1 className="text-2xl font-bold text-sutev-dark">Asistencia SUTEV</h1>
          <p className="text-sm text-muted-foreground">Selecciona un evento o crea uno nuevo</p>
        </div>

        {events.length > 0 && !showForm && (
          <Card>
            <CardHeader>
              <CardTitle>Eventos guardados</CardTitle>
              <CardDescription>Selecciona el evento al que vas a registrar asistencia</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              {events.map((ev) => (
                <button
                  key={ev.id}
                  onClick={() => setCurrent(ev)}
                  className="w-full text-left p-3 rounded-md border border-border hover:bg-accent transition-colors"
                >
                  <div className="font-medium">{ev.name}</div>
                  <div className="text-xs text-muted-foreground flex gap-3 mt-1">
                    <span className="inline-flex items-center gap-1"><CalendarDays className="h-3 w-3" />{ev.eventDate}</span>
                    {ev.location && <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" />{ev.location}</span>}
                  </div>
                </button>
              ))}
              <Button variant="outline" className="w-full mt-2" onClick={() => setShowForm(true)}>
                <Plus className="h-4 w-4" /> Crear nuevo evento
              </Button>
            </CardContent>
          </Card>
        )}

        {showForm && (
          <Card>
            <CardHeader>
              <CardTitle>Nuevo evento</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={onCreate} className="space-y-3">
                <div className="space-y-1">
                  <Label htmlFor="name">Nombre</Label>
                  <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="location">Lugar (opcional)</Label>
                  <Input id="location" value={location} onChange={(e) => setLocation(e.target.value)} />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="date">Fecha</Label>
                  <Input id="date" type="date" value={eventDate} onChange={(e) => setEventDate(e.target.value)} required />
                </div>
                <div className="flex gap-2 pt-2">
                  <Button type="submit" disabled={saving}>{saving ? 'Guardando...' : 'Crear y continuar'}</Button>
                  {events.length > 0 && (
                    <Button type="button" variant="ghost" onClick={() => setShowForm(false)}>Cancelar</Button>
                  )}
                </div>
              </form>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
