import { useState } from 'react'
import { Plus, Search, Trash2, UtensilsCrossed, TrendingUp } from 'lucide-react'
import { useComedor, useEmpleados } from '@/hooks/useData'
import { Modal, EmptyState, Spinner, PageHeader, ConfirmDialog, StatCard } from '@/components/ui'
import type { ComedorConsumoInsert, TipoComida } from '@/types/database'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'

const TIPOS_COMIDA: { value: TipoComida; label: string; costo: number }[] = [
  { value: 'desayuno', label: 'Desayuno', costo: 5.00 },
  { value: 'almuerzo', label: 'Almuerzo', costo: 12.00 },
  { value: 'cena',     label: 'Cena',     costo: 10.00 },
  { value: 'snack',    label: 'Snack',    costo: 3.00 },
]

const TIPO_COLOR: Record<TipoComida, string> = {
  desayuno: 'bg-amber-100 text-amber-700',
  almuerzo: 'bg-brand-100 text-brand-700',
  cena:     'bg-purple-100 text-purple-700',
  snack:    'bg-emerald-100 text-emerald-700',
}

const HOY = format(new Date(), 'yyyy-MM-dd')

const FORM_INICIAL: ComedorConsumoInsert = {
  empleado_id: '', fecha: HOY, tipo_comida: 'almuerzo', costo: 12.00,
}

export default function ComedorPage() {
  const [fecha, setFecha]           = useState(HOY)
  const { consumos, loading, registrar, eliminar } = useComedor(fecha === '' ? undefined : fecha)
  const { empleados }               = useEmpleados()
  const [busqueda, setBusqueda]     = useState('')
  const [modalOpen, setModalOpen]   = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [deleteId, setDeleteId]     = useState<string | null>(null)
  const [form, setForm]             = useState<ComedorConsumoInsert>(FORM_INICIAL)
  const [saving, setSaving]         = useState(false)

  const consumosFiltrados = consumos.filter(c => {
    const nombre = `${c.empleado?.nombres ?? ''} ${c.empleado?.apellidos ?? ''}`.toLowerCase()
    return nombre.includes(busqueda.toLowerCase())
  })

  const totalDia   = consumosFiltrados.reduce((s, c) => s + c.costo, 0)
  const totalAlmuerzos = consumosFiltrados.filter(c => c.tipo_comida === 'almuerzo').length

  const handleGuardar = async () => {
    if (!form.empleado_id) return
    setSaving(true)
    await registrar(form)
    setSaving(false)
    setModalOpen(false)
    setForm({ ...FORM_INICIAL, fecha })
  }

  const handleEliminar = async () => {
    if (!deleteId) return
    await eliminar(deleteId)
    setDeleteId(null)
    setConfirmOpen(false)
  }

  const handleTipoChange = (tipo: TipoComida) => {
    const costoDefault = TIPOS_COMIDA.find(t => t.value === tipo)?.costo ?? 0
    setForm(f => ({ ...f, tipo_comida: tipo, costo: costoDefault }))
  }

  return (
    <div>
      <PageHeader
        title="Registro de Comedor"
        description={`Consumo del ${format(new Date(fecha + 'T00:00'), "EEEE d 'de' MMMM", { locale: es })}`}
        action={
          <button className="btn-primary" onClick={() => { setForm({ ...FORM_INICIAL, fecha }); setModalOpen(true) }}>
            <Plus className="w-4 h-4" /> Registrar consumo
          </button>
        }
      />

      {/* Resumen del día */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
        <StatCard
          label="Total consumido hoy"
          value={`S/ ${totalDia.toFixed(2)}`}
          icon={<TrendingUp className="w-5 h-5" />}
          color="brand"
        />
        <StatCard
          label="Registros del día"
          value={consumosFiltrados.length}
          icon={<UtensilsCrossed className="w-5 h-5" />}
          color="emerald"
        />
        <StatCard
          label="Almuerzos servidos"
          value={totalAlmuerzos}
          icon={<UtensilsCrossed className="w-5 h-5" />}
          color="amber"
        />
      </div>

      {/* Filtros */}
      <div className="flex flex-wrap gap-3 mb-5">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
          <input className="input pl-9" placeholder="Buscar empleado…"
            value={busqueda} onChange={e => setBusqueda(e.target.value)} />
        </div>
        <div>
          <input type="date" className="input w-44" value={fecha}
            onChange={e => setFecha(e.target.value)} />
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><Spinner className="w-7 h-7" /></div>
      ) : consumosFiltrados.length === 0 ? (
        <EmptyState
          title="Sin registros"
          description={`No hay consumos registrados para ${fecha === HOY ? 'hoy' : 'esta fecha'}.`}
          action={
            <button className="btn-primary" onClick={() => { setForm({ ...FORM_INICIAL, fecha }); setModalOpen(true) }}>
              <Plus className="w-4 h-4" /> Registrar
            </button>
          }
        />
      ) : (
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>Empleado</th>
                <th>Departamento</th>
                <th>Tipo</th>
                <th>Costo</th>
                <th>Hora</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {consumosFiltrados.map(c => (
                <tr key={c.id}>
                  <td>
                    <p className="font-semibold text-sm text-zinc-800">
                      {c.empleado?.apellidos}, {c.empleado?.nombres}
                    </p>
                    <p className="text-xs text-zinc-400">{c.empleado?.cargo}</p>
                  </td>
                  <td className="text-sm text-zinc-600">{c.empleado?.departamento}</td>
                  <td>
                    <span className={`badge ${TIPO_COLOR[c.tipo_comida]}`}>
                      {TIPOS_COMIDA.find(t => t.value === c.tipo_comida)?.label ?? c.tipo_comida}
                    </span>
                  </td>
                  <td className="font-semibold text-sm">S/ {c.costo.toFixed(2)}</td>
                  <td className="text-sm text-zinc-500 font-mono">
                    {format(new Date(c.created_at), 'HH:mm')}
                  </td>
                  <td>
                    <button
                      onClick={() => { setDeleteId(c.id); setConfirmOpen(true) }}
                      className="w-7 h-7 flex items-center justify-center text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Totales por tipo */}
      {consumosFiltrados.length > 0 && (
        <div className="mt-4 card">
          <h3 className="text-sm font-bold text-zinc-700 mb-3">Resumen por tipo de comida</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {TIPOS_COMIDA.map(tipo => {
              const items = consumosFiltrados.filter(c => c.tipo_comida === tipo.value)
              const total = items.reduce((s, c) => s + c.costo, 0)
              return (
                <div key={tipo.value} className="flex items-center gap-3 p-3 rounded-xl bg-surface-50 border border-zinc-100">
                  <div>
                    <p className="text-xs text-zinc-400">{tipo.label}</p>
                    <p className="font-bold text-zinc-800">S/ {total.toFixed(2)}</p>
                    <p className="text-xs text-zinc-400">{items.length} personas</p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Registrar Consumo">
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-zinc-600 mb-1">Empleado *</label>
            <select className="select" value={form.empleado_id}
              onChange={e => setForm(f => ({ ...f, empleado_id: e.target.value }))}>
              <option value="">Seleccionar empleado…</option>
              {empleados.filter(e => e.estado === 'activo').map(e => (
                <option key={e.id} value={e.id}>{e.apellidos}, {e.nombres} — {e.departamento}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-zinc-600 mb-1">Fecha</label>
              <input type="date" className="input" value={form.fecha}
                onChange={e => setForm(f => ({ ...f, fecha: e.target.value }))} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-600 mb-1">Costo (S/)</label>
              <input type="number" step="0.50" className="input" value={form.costo}
                onChange={e => setForm(f => ({ ...f, costo: parseFloat(e.target.value) }))} />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-600 mb-1">Tipo de comida</label>
            <div className="grid grid-cols-2 gap-2">
              {TIPOS_COMIDA.map(t => (
                <button key={t.value}
                  type="button"
                  onClick={() => handleTipoChange(t.value)}
                  className={`
                    px-3 py-2.5 rounded-xl text-sm font-semibold border transition-colors text-left
                    ${form.tipo_comida === t.value
                      ? 'bg-brand-600 text-white border-brand-600'
                      : 'bg-surface-50 text-zinc-700 border-zinc-200 hover:bg-surface-100'
                    }
                  `}
                >
                  <span>{t.label}</span>
                  <span className="block text-xs opacity-70 font-normal">S/ {t.costo.toFixed(2)}</span>
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-600 mb-1">Observaciones</label>
            <input className="input" placeholder="Opcional…" value={form.observaciones ?? ''}
              onChange={e => setForm(f => ({ ...f, observaciones: e.target.value }))} />
          </div>
          <div className="flex gap-3 justify-end pt-2 border-t border-zinc-100">
            <button className="btn-secondary" onClick={() => setModalOpen(false)}>Cancelar</button>
            <button className="btn-primary" onClick={handleGuardar} disabled={saving}>
              {saving && <Spinner className="w-4 h-4" />}
              Registrar
            </button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={confirmOpen} title="Eliminar consumo"
        message="¿Eliminar este registro de consumo?"
        onConfirm={handleEliminar}
        onCancel={() => { setConfirmOpen(false); setDeleteId(null) }}
        danger
      />
    </div>
  )
}
