import { Users, UserCheck, CalendarX2, UtensilsCrossed, Clock, TrendingUp } from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts'
import { useDashboard } from '@/hooks/useData'
import { StatCard, Spinner } from '@/components/ui'

const COLORES_ESTADO = ['#6366f1', '#10b981', '#f59e0b', '#ef4444']

export default function DashboardPage() {
  const { kpis, loading } = useDashboard()

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Spinner className="w-8 h-8" />
      </div>
    )
  }

  if (!kpis) return null

  const pieData = [
    { name: 'Activos',    value: kpis.empleadosActivos },
    { name: 'Vacaciones', value: kpis.empleadosVacaciones },
    { name: 'Permiso',    value: kpis.totalEmpleados - kpis.empleadosActivos - kpis.empleadosInactivos - kpis.empleadosVacaciones },
    { name: 'Inactivos',  value: kpis.empleadosInactivos },
  ].filter(d => d.value > 0)

  const barData = [
    { mes: 'Ene', consumo: 8500 },
    { mes: 'Feb', consumo: 9200 },
    { mes: 'Mar', consumo: 8800 },
    { mes: 'Abr', consumo: 10100 },
    { mes: 'May', consumo: 9600 },
    { mes: 'Jun', consumo: kpis.consumoMensualTotal },
  ]

  return (
    <div className="space-y-6">
      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          label="Total Empleados"
          value={kpis.totalEmpleados}
          icon={<Users className="w-5 h-5" />}
          color="brand"
        />
        <StatCard
          label="Empleados Activos"
          value={kpis.empleadosActivos}
          icon={<UserCheck className="w-5 h-5" />}
          color="emerald"
          trend={{ value: 2, label: 'vs mes anterior' }}
        />
        <StatCard
          label="Faltas hoy"
          value={kpis.faltasHoy}
          icon={<CalendarX2 className="w-5 h-5" />}
          color="amber"
        />
        <StatCard
          label="Permisos Pendientes"
          value={kpis.permisoPendiente}
          icon={<Clock className="w-5 h-5" />}
          color="red"
        />
      </div>

      {/* Second row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <StatCard
          label="Consumo Comedor Hoy"
          value={`S/ ${kpis.consumoHoy.toFixed(2)}`}
          icon={<UtensilsCrossed className="w-5 h-5" />}
          color="blue"
        />
        <StatCard
          label="Consumo Mensual"
          value={`S/ ${kpis.consumoMensualTotal.toFixed(2)}`}
          icon={<TrendingUp className="w-5 h-5" />}
          color="brand"
          trend={{ value: 5, label: 'vs mes anterior' }}
        />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Bar chart: consumo mensual */}
        <div className="card">
          <h3 className="text-sm font-bold text-zinc-800 mb-4">Consumo en Comedor — Últimos 6 meses (S/)</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={barData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f4f4f5" />
              <XAxis dataKey="mes" tick={{ fontSize: 12, fill: '#a1a1aa' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: '#a1a1aa' }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,.1)', fontSize: 13 }}
                formatter={(v: number) => [`S/ ${v.toFixed(2)}`, 'Consumo']}
              />
              <Bar dataKey="consumo" fill="#6366f1" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Pie: distribución de estados */}
        <div className="card">
          <h3 className="text-sm font-bold text-zinc-800 mb-4">Distribución de Empleados por Estado</h3>
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={90}
                paddingAngle={3}
                dataKey="value"
              >
                {pieData.map((_, i) => (
                  <Cell key={i} fill={COLORES_ESTADO[i % COLORES_ESTADO.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,.1)', fontSize: 13 }}
              />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
