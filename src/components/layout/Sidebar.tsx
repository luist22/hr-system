import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  Users,
  CalendarX2,
  UtensilsCrossed,
  Building2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import { useState } from 'react'

const NAV = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/personas',  icon: Users,           label: 'Personas' },
  { to: '/faltas',    icon: CalendarX2,      label: 'Faltas y Permisos' },
  { to: '/comedor',   icon: UtensilsCrossed, label: 'Comedor' },
]

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false)

  return (
    <aside
      className={`
        relative flex flex-col bg-white border-r border-zinc-100 transition-all duration-200
        ${collapsed ? 'w-16' : 'w-64'}
      `}
    >
      {/* Logo */}
      <div className={`flex items-center gap-3 px-4 py-5 border-b border-zinc-100 ${collapsed ? 'justify-center' : ''}`}>
        <div className="flex-shrink-0 w-8 h-8 bg-brand-600 rounded-xl flex items-center justify-center">
          <Building2 className="w-4 h-4 text-white" />
        </div>
        {!collapsed && (
          <div>
            <p className="text-sm font-bold text-zinc-800 leading-none">RRHH System</p>
            <p className="text-xs text-zinc-400 mt-0.5">Control de Personal</p>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3 space-y-1">
        {NAV.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => `
              flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium
              transition-colors duration-150 group
              ${isActive
                ? 'bg-brand-50 text-brand-700'
                : 'text-zinc-500 hover:bg-surface-50 hover:text-zinc-800'
              }
              ${collapsed ? 'justify-center' : ''}
            `}
            title={collapsed ? label : undefined}
          >
            <Icon className="w-5 h-5 flex-shrink-0" />
            {!collapsed && <span>{label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* Collapse toggle */}
      <button
        onClick={() => setCollapsed(c => !c)}
        className="
          absolute -right-3 top-16 w-6 h-6 bg-white border border-zinc-200
          rounded-full flex items-center justify-center shadow-sm
          hover:bg-surface-50 transition-colors z-10
        "
        title={collapsed ? 'Expandir menú' : 'Colapsar menú'}
      >
        {collapsed
          ? <ChevronRight className="w-3 h-3 text-zinc-500" />
          : <ChevronLeft  className="w-3 h-3 text-zinc-500" />
        }
      </button>

      {/* Footer */}
      {!collapsed && (
        <div className="p-4 border-t border-zinc-100">
          <p className="text-xs text-zinc-400 text-center">© 2025 RRHH System</p>
        </div>
      )}
    </aside>
  )
}
