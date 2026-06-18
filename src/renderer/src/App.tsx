import { useState } from 'react'
import { Toaster } from 'sonner'
import { EventSelector } from '@/components/EventSelector'
import { Nav, type View } from '@/components/Nav'
import { ConsultarPage } from '@/pages/ConsultarPage'
import { RegistrarPage } from '@/pages/RegistrarPage'
import { ReportePage } from '@/pages/ReportePage'
import { useEventStore } from '@/state/eventStore'

export default function App() {
  const current = useEventStore((s) => s.current)
  const [view, setView] = useState<View>('registrar')

  if (!current) {
    return (
      <>
        <EventSelector />
        <Toaster position="top-right" richColors />
      </>
    )
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Nav view={view} onChange={setView} />
      <main className="flex-1 bg-muted/20">
        {view === 'registrar' && <RegistrarPage />}
        {view === 'consultar' && <ConsultarPage />}
        {view === 'reporte' && <ReportePage />}
      </main>
      <Toaster position="top-right" richColors />
    </div>
  )
}
