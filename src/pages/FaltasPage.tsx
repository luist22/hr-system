import { useState } from 'react'
import { Plus, Search, CheckCircle, XCircle, Trash2, CalendarRange } from 'lucide-react'
import { useFaltas, useEmpleados } from '@/hooks/useData'
import { Modal, EmptyState, Spinner, PageHeader, ConfirmDialog } from '@/components/ui'
import type { FaltaPermiso, FaltaPermisoInsert, TipoFalta, EstadoFalta } from '@/types/database'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'

const TIPOS: TipoFalta[]  = ['falta', 'permiso', 'licencia', 'vacaciones']
const ESTADOS: EstadoFalta[] = ['pendiente', 'aprobado', 'rechazado']

const ESTADO_BADGE: Record<EstadoFalta, string> = {
  pendiente: 'badge-pendiente',
  aprobado:  'badge-aprobado',
  rechazado: 'badge-rechazado',
}

const TIPO_COLOR: Record<TipoFalta, string> = {
  falta:      'bg-red-100 text-red-700',
  permiso:    'bg-amber-100 text-amber-700',
  licencia:   'bg-blue-100 text-blue-700',
  vacaciones: 'bg-emerald-100 text-emerald-700',
}

const FORM_INICIAL: FaltaPermisoInsert = {
  empleado_id: '', tipo: 'permiso', fecha_inicio: '', fecha_fin: '',
  motivo: '', estado: 'pendiente',
}

export default function FaltasPage() {
  const { faltas, loading, crear, cambiarEstado, eliminar } = useFaltas()
  const { empleados } = useEmpleados()
  const [busqueda, setBusqueda]     = useState('')
  const [filtroTipo, setFiltroTipo] = useState('')
  const [filtroEstado, setFiltroEstado] = useState('')
  const [modalOpen, setModalOpen]   = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [deleteId, setDeleteId]     = useState<string | null>(null)
  const [form, setForm]             = useState<FaltaPermisoInsert>(FORM_INICIAL)
  const [saving, setSaving]         = useState(false)

  const faltasFiltradas = faltas.filter(f => {
    const nombre = `${f.empleado?.nombres ?? ''} ${f.empleado?.apellidos ?? ''}`.toLowerCase()
    return (
      nombre.includes(busqueda.toLowerCase()) &&
      (!filtroTipo   || f.tipo === filtroTipo) &&
      (!filtroEstado || f.estado === filtroEstado)
    )
  })

  const handleGuardar = async () => {
    if (!form.empleado_id || !form.fecha_inicio || !form.fecha_fin) return
    setSaving(true)
    await crear(form)
    setSaving(false)
    setModalOpen(false)
    setForm(FORM_INICIAL)
  }

  const handleEliminar = async () => {
    if (!deleteId) return
    await eliminar(deleteId)
    setDeleteId(null)
    setConfirmOpen(false)
  }

  const field = (k: keyof FaltaPermisoInsert) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setForm(f => ({ ...f, [k]: e.target.value }))

  return (
    <div>
      <PageHeader
        title="Faltas y Permisos"
        description={`${faltas.length} registros en total`}
        action={
          <button className="btn-primary" onClick={() => { setForm(FORM_INICIAL); setModalOpen(true) }}>
            <Plus className="w-4 h-4" /> Nueva solicitud
          </button>
        }
      />

      {/* Filtros */}
      <div className="flex flex-wrap gap-3 mb-5">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
          <input className="input pl-9" placeholder="Buscar empleado…"
            value={busqueda} onChange={e => setBusqueda(e.target.value)} />
        </div>
        <select className="select w-36" value={filtroTipo} onChange={e => setFiltroTipo(e.target.value)}>
          <option value="">Todos los tipos</option>
          {TIPOS.map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
        </select>
        <select className="select w-36" value={filtroEstado} onChange={e => setFiltroEstado(e.target.value)}>
          <option value="">Todos los estados</option>
          {ESTADOS.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><Spinner className="w-7 h-7" /></div>
      ) : faltasFiltradas.length === 0 ? (
        <EmptyState title="Sin registros" description="No hay faltas o permisos que mostrar." />
      ) : (
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>Empleado</th>
                <th>Tipo</th>
                <th>Período</th>
                <th>Días</th>
                <th>Motivo</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {faltasFiltradas.map(falta => (
                <tr key={falta.id}>
                  <td>
                    <p className="font-semibold text-sm text-zinc-800">
                      {falta.empleado?.apellidos}, {falta.empleado?.nombres}
                    </p>
                    <p className="text-xs text-zinc-400">{falta.empleado?.cargo}</p>
                  </td>
                  <td>
                    <span className={`badge ${TIPO_COLOR[falta.tipo]}`}>
                      {falta.tipo}
                    </span>
                  </td>
                  <td>
                    <div className="flex items-center gap-1.5 text-sm">
                      <CalendarRange className="w-3.5 h-3.5 text-zinc-400" />
                      <span>
                        {format(new Date(falta.fecha_inicio + 'T00:00'), 'dd MMM', { locale: es })}
                        {' → '}
                        {format(new Date(falta.fecha_fin + 'T00:00'), 'dd MMM yyyy', { locale: es })}
                      </span>
                    </div>
                  </td>
                  <td className="font-semibold text-sm">{falta.dias ?? '—'}</td>
                  <td className="max-w-[180px] truncate text-sm text-zinc-600">{falta.motivo ?? '—'}</td>
                  <td><span className={ESTADO_BADGE[falta.estado]}>{falta.estado}</span></td>
                  <td>
                    <div className="flex gap-1">
                      {falta.estado === 'pendiente' && (
                        <>
                          <button
                            onClick={() => cambiarEstado(falta.id, 'aprobado', 'Admin')}
                            className="w-7 h-7 flex items-center justify-center text-zinc-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                            title="Aprobar">
                            <CheckCircle className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => cambiarEstado(falta.id, 'rechazado', 'Admin')}
                            className="w-7 h-7 flex items-center justify-center text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Rechazar">
                            <XCircle className="w-3.5 h-3.5" />
                          </button>
                        </>
                      )}
                      <button
                        onClick={() => { setDeleteId(falta.id); setConfirmOpen(true) }}
                        className="w-7 h-7 flex items-center justify-center text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Nueva Solicitud">
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-zinc-600 mb-1">Empleado *</label>
            <select className="select" value={form.empleado_id} onChange={field('empleado_id')}>
              <option value="">Seleccionar empleado…</option>
              {empleados.map(e => (
                <option key={e.id} value={e.id}>{e.apellidos}, {e.nombres}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-zinc-600 mb-1">Tipo *</label>
              <select className="select" value={form.tipo} onChange={field('tipo')}>
                {TIPOS.map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-600 mb-1">Estado</label>
              <select className="select" value={form.estado} onChange={field('estado')}>
                {ESTADOS.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-600 mb-1">Fecha inicio *</label>
              <input type="date" className="input" value={form.fecha_inicio} onChange={field('fecha_inicio')} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-600 mb-1">Fecha fin *</label>
              <input type="date" className="input" value={form.fecha_fin} onChange={field('fecha_fin')} />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-600 mb-1">Motivo</label>
            <textarea className="input resize-none" rows={3} placeholder="Describa el motivo…"
              value={form.motivo ?? ''} onChange={field('motivo')} />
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
        open={confirmOpen} title="Eliminar registro"
        message="¿Eliminar este registro? Esta acción no se puede deshacer."
        onConfirm={handleEliminar}
        onCancel={() => { setConfirmOpen(false); setDeleteId(null) }}
        danger
      />
    </div>
  )
}
