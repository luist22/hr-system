import { useState, useRef } from 'react'
import { Plus, Search, Pencil, Trash2, Camera, UserCircle2 } from 'lucide-react'
import { useEmpleados } from '@/hooks/useData'
import { Modal, EmptyState, Spinner, PageHeader, ConfirmDialog } from '@/components/ui'
import type { Empleado, EmpleadoInsert, EstadoEmpleado } from '@/types/database'

const DEPARTAMENTOS = ['Recursos Humanos', 'Tecnología', 'Finanzas', 'Operaciones', 'Comercial', 'Legal']
const ESTADOS: EstadoEmpleado[] = ['activo', 'inactivo', 'vacaciones', 'permiso']

const ESTADO_BADGE: Record<EstadoEmpleado, string> = {
  activo:     'badge-activo',
  inactivo:   'badge-inactivo',
  vacaciones: 'badge-vacaciones',
  permiso:    'badge-permiso',
}

const FORM_INICIAL: EmpleadoInsert = {
  codigo: '', nombres: '', apellidos: '', dni: '', cargo: '',
  departamento: 'Recursos Humanos', fecha_ingreso: '', salario: 0,
  estado: 'activo', correo: '', telefono: '', foto_url: null,
}

export default function PersonasPage() {
  const { empleados, loading, crear, actualizar, eliminar, subirFoto } = useEmpleados()
  const [busqueda, setBusqueda]       = useState('')
  const [filtroDepto, setFiltroDepto] = useState('')
  const [filtroEstado, setFiltroEstado] = useState('')
  const [modalOpen, setModalOpen]     = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [editando, setEditando]       = useState<Empleado | null>(null)
  const [form, setForm]               = useState<EmpleadoInsert>(FORM_INICIAL)
  const [saving, setSaving]           = useState(false)
  const [fotoFile, setFotoFile]       = useState<File | null>(null)
  const [fotoPreview, setFotoPreview] = useState<string | null>(null)
  const [deleteId, setDeleteId]       = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const empleadosFiltrados = empleados.filter(e => {
    const texto = `${e.nombres} ${e.apellidos} ${e.dni} ${e.cargo}`.toLowerCase()
    return (
      texto.includes(busqueda.toLowerCase()) &&
      (!filtroDepto  || e.departamento === filtroDepto) &&
      (!filtroEstado || e.estado === filtroEstado)
    )
  })

  const abrirCrear = () => {
    setEditando(null)
    setForm(FORM_INICIAL)
    setFotoFile(null)
    setFotoPreview(null)
    setModalOpen(true)
  }

  const abrirEditar = (emp: Empleado) => {
    setEditando(emp)
    setForm({
      codigo: emp.codigo, nombres: emp.nombres, apellidos: emp.apellidos,
      dni: emp.dni, cargo: emp.cargo, departamento: emp.departamento,
      fecha_ingreso: emp.fecha_ingreso, salario: emp.salario, estado: emp.estado,
      correo: emp.correo ?? '', telefono: emp.telefono ?? '', foto_url: emp.foto_url ?? null,
    })
    setFotoFile(null)
    setFotoPreview(emp.foto_url ?? null)
    setModalOpen(true)
  }

  const handleFoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setFotoFile(file)
    setFotoPreview(URL.createObjectURL(file))
  }

  const handleGuardar = async () => {
    if (!form.nombres || !form.apellidos || !form.codigo || !form.dni) return
    setSaving(true)

    let foto_url = form.foto_url

    if (editando) {
      if (fotoFile) {
        const url = await subirFoto(editando.id, fotoFile)
        if (url) foto_url = url
      }
      await actualizar(editando.id, { ...form, foto_url })
    } else {
      // Crear primero para obtener el id, luego subir foto
      const tempId = crypto.randomUUID()
      if (fotoFile) {
        const url = await subirFoto(tempId, fotoFile)
        if (url) foto_url = url
      }
      await crear({ ...form, foto_url })
    }

    setSaving(false)
    setModalOpen(false)
  }

  const handleEliminar = async () => {
    if (!deleteId) return
    await eliminar(deleteId)
    setDeleteId(null)
    setConfirmOpen(false)
  }

  const field = (k: keyof EmpleadoInsert) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }))

  return (
    <div>
      <PageHeader
        title="Empleados"
        description={`${empleados.length} personas registradas`}
        action={
          <button className="btn-primary" onClick={abrirCrear}>
            <Plus className="w-4 h-4" /> Nuevo empleado
          </button>
        }
      />

      {/* Filtros */}
      <div className="flex flex-wrap gap-3 mb-5">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
          <input className="input pl-9" placeholder="Buscar por nombre, DNI, cargo…"
            value={busqueda} onChange={e => setBusqueda(e.target.value)} />
        </div>
        <select className="select w-44" value={filtroDepto} onChange={e => setFiltroDepto(e.target.value)}>
          <option value="">Todos los dptos.</option>
          {DEPARTAMENTOS.map(d => <option key={d}>{d}</option>)}
        </select>
        <select className="select w-36" value={filtroEstado} onChange={e => setFiltroEstado(e.target.value)}>
          <option value="">Todos los estados</option>
          {ESTADOS.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
        </select>
      </div>

      {/* Tabla */}
      {loading ? (
        <div className="flex justify-center py-16"><Spinner className="w-7 h-7" /></div>
      ) : empleadosFiltrados.length === 0 ? (
        <EmptyState
          title="No hay empleados"
          description="Registra el primer empleado usando el botón de arriba."
          action={<button className="btn-primary" onClick={abrirCrear}><Plus className="w-4 h-4" /> Agregar</button>}
        />
      ) : (
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>Empleado</th>
                <th>DNI</th>
                <th>Cargo / Departamento</th>
                <th>Ingreso</th>
                <th>Salario</th>
                <th>Estado</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {empleadosFiltrados.map(emp => (
                <tr key={emp.id}>
                  <td>
                    <div className="flex items-center gap-3">
                      {emp.foto_url ? (
                        <img src={emp.foto_url} alt={emp.nombres}
                          className="w-9 h-9 rounded-full object-cover border border-zinc-100 flex-shrink-0" />
                      ) : (
                        <div className="w-9 h-9 rounded-full bg-brand-50 flex items-center justify-center flex-shrink-0">
                          <UserCircle2 className="w-5 h-5 text-brand-400" />
                        </div>
                      )}
                      <div>
                        <p className="font-semibold text-zinc-800 text-sm">{emp.apellidos}, {emp.nombres}</p>
                        <p className="text-xs text-zinc-400">{emp.codigo}</p>
                      </div>
                    </div>
                  </td>
                  <td className="font-mono text-xs">{emp.dni}</td>
                  <td>
                    <p className="text-sm">{emp.cargo}</p>
                    <p className="text-xs text-zinc-400">{emp.departamento}</p>
                  </td>
                  <td className="text-sm">{new Date(emp.fecha_ingreso + 'T00:00').toLocaleDateString('es-PE')}</td>
                  <td className="font-semibold text-sm">S/ {emp.salario.toLocaleString('es-PE')}</td>
                  <td><span className={ESTADO_BADGE[emp.estado]}>{emp.estado}</span></td>
                  <td>
                    <div className="flex gap-1">
                      <button onClick={() => abrirEditar(emp)}
                        className="w-7 h-7 flex items-center justify-center text-zinc-400 hover:text-brand-600 hover:bg-brand-50 rounded-lg transition-colors">
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => { setDeleteId(emp.id); setConfirmOpen(true) }}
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

      {/* Modal crear/editar */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)}
        title={editando ? 'Editar Empleado' : 'Nuevo Empleado'} size="lg">
        <div className="space-y-4">
          {/* Foto */}
          <div className="flex items-center gap-4">
            <div className="relative w-20 h-20 rounded-2xl bg-brand-50 overflow-hidden flex items-center justify-center border border-zinc-200 flex-shrink-0">
              {fotoPreview
                ? <img src={fotoPreview} alt="preview" className="w-full h-full object-cover" />
                : <UserCircle2 className="w-10 h-10 text-brand-200" />
              }
              <button onClick={() => fileRef.current?.click()}
                className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 hover:opacity-100 transition-opacity text-white">
                <Camera className="w-5 h-5" />
              </button>
            </div>
            <div>
              <p className="text-sm font-semibold text-zinc-700">Foto del empleado</p>
              <p className="text-xs text-zinc-400 mt-0.5">JPG o PNG, máx. 2MB</p>
              <button onClick={() => fileRef.current?.click()}
                className="btn-secondary mt-2 text-xs px-3 py-1.5">
                <Camera className="w-3.5 h-3.5" /> Seleccionar foto
              </button>
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFoto} />
            </div>
          </div>

          {/* Datos */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-zinc-600 mb-1">Código *</label>
              <input className="input" placeholder="EMP-001" value={form.codigo} onChange={field('codigo')} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-600 mb-1">DNI *</label>
              <input className="input" placeholder="12345678" value={form.dni} onChange={field('dni')} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-600 mb-1">Nombres *</label>
              <input className="input" placeholder="Ana Lucía" value={form.nombres} onChange={field('nombres')} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-600 mb-1">Apellidos *</label>
              <input className="input" placeholder="García Torres" value={form.apellidos} onChange={field('apellidos')} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-600 mb-1">Cargo *</label>
              <input className="input" placeholder="Analista RRHH" value={form.cargo} onChange={field('cargo')} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-600 mb-1">Departamento *</label>
              <select className="select" value={form.departamento} onChange={field('departamento')}>
                {DEPARTAMENTOS.map(d => <option key={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-600 mb-1">Fecha de Ingreso *</label>
              <input type="date" className="input" value={form.fecha_ingreso} onChange={field('fecha_ingreso')} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-600 mb-1">Salario (S/)</label>
              <input type="number" className="input" placeholder="3500" value={form.salario} onChange={field('salario')} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-600 mb-1">Correo</label>
              <input type="email" className="input" placeholder="correo@empresa.pe" value={form.correo ?? ''} onChange={field('correo')} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-600 mb-1">Teléfono</label>
              <input className="input" placeholder="999 888 777" value={form.telefono ?? ''} onChange={field('telefono')} />
            </div>
            <div className="col-span-2">
              <label className="block text-xs font-semibold text-zinc-600 mb-1">Estado</label>
              <select className="select" value={form.estado} onChange={field('estado')}>
                {ESTADOS.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
              </select>
            </div>
          </div>

          <div className="flex gap-3 justify-end pt-2 border-t border-zinc-100">
            <button className="btn-secondary" onClick={() => setModalOpen(false)}>Cancelar</button>
            <button className="btn-primary" onClick={handleGuardar} disabled={saving}>
              {saving ? <Spinner className="w-4 h-4" /> : null}
              {editando ? 'Guardar cambios' : 'Registrar empleado'}
            </button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={confirmOpen}
        title="Eliminar empleado"
        message="¿Estás seguro de que deseas eliminar este empleado? Esta acción no se puede deshacer."
        onConfirm={handleEliminar}
        onCancel={() => { setConfirmOpen(false); setDeleteId(null) }}
        danger
      />
    </div>
  )
}
