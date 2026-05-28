import { useLocation } from 'react-router-dom'
import { Bell, Search } from 'lucide-react'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'

const TITLES: Record<string, { title: string; subtitle: string }> = {
  '/dashboard': { title: 'Dashboard',         subtitle: 'Resumen general del área' },
  '/personas':  { title: 'Gestión de Personas', subtitle: 'Directorio de empleados' },
  '/faltas':    { title: 'Faltas y Permisos',  subtitle: 'Control de ausencias y autorizaciones' },
  '/comedor':   { title: 'Comedor',            subtitle: 'Registro de consumo diario' },
}

export default function Header() {
  const { pathname } = useLocation()
  const info = TITLES[pathname] ?? { title: 'RRHH', subtitle: '' }
  const hoy  = format(new Date(), "EEEE d 'de' MMMM, yyyy", { locale: es })

  return (
    <header className="h-16 flex items-center justify-between px-6 bg-white border-b border-zinc-100 flex-shrink-0">
      <div>
        <h1 className="text-base font-bold text-zinc-800">{info.title}</h1>
        <p className="text-xs text-zinc-400 capitalize">{hoy}</p>
      </div>

      <div className="flex items-center gap-3">
        {/* Search hint */}
        <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-surface-100 border border-zinc-200 rounded-lg text-xs text-zinc-400">
          <Search className="w-3.5 h-3.5" />
          <span>Buscar…</span>
          <kbd className="ml-2 px-1.5 py-0.5 bg-white border border-zinc-200 rounded text-[10px] font-mono">⌘K</kbd>
        </div>

        {/* Notifications */}
        <button className="relative w-8 h-8 flex items-center justify-center text-zinc-500 hover:text-zinc-800 hover:bg-surface-100 rounded-lg transition-colors">
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-brand-500 rounded-full" />
        </button>

        {/* Avatar */}
        <div className="w-8 h-8 rounded-full bg-brand-600 flex items-center justify-center">
          <span className="text-white text-xs font-bold">AD</span>
        </div>
      </div>
    </header>
  )
}
