import { ClipboardList, FileText, Search, LogOut } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useEventStore } from '@/state/eventStore'
import logo from '@/assets/sutev-logo.png'

export type View = 'registrar' | 'consultar' | 'reporte'

interface NavProps {
  view: View
  onChange: (v: View) => void
}

const items: { id: View; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'registrar', label: 'Registrar', icon: ClipboardList },
  { id: 'consultar', label: 'Consultar', icon: Search },
  { id: 'reporte', label: 'Reporte', icon: FileText }
]

export function Nav({ view, onChange }: NavProps) {
  const current = useEventStore((s) => s.current)
  const clear = useEventStore((s) => s.clear)
  return (
    <header className="border-b-4 border-sutev bg-card shadow-sm">
      <div className="px-6 py-3 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <img src={logo} alt="SUTEV" className="h-12 w-auto" />
          <div className="border-l border-border pl-4">
            <div className="font-semibold leading-tight text-sutev-dark">{current?.name}</div>
            <div className="text-xs text-muted-foreground">
              {current?.eventDate}{current?.location ? ` · ${current.location}` : ''}
            </div>
          </div>
          <nav className="flex gap-1 ml-6">
            {items.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => onChange(id)}
                className={cn(
                  'inline-flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors',
                  view === id ? 'bg-sutev text-white shadow' : 'hover:bg-accent text-sutev-dark'
                )}
              >
                <Icon className="h-4 w-4" /> {label}
              </button>
            ))}
          </nav>
        </div>
        <button
          onClick={clear}
          className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-sutev"
        >
          <LogOut className="h-3 w-3" /> Cambiar evento
        </button>
      </div>
    </header>
  )
}
