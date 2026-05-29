import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import type {
  Empleado, EmpleadoInsert, EmpleadoUpdate,
  FaltaPermiso, FaltaPermisoInsert, FaltaPermisoUpdate,
  ComedorConsumo, ComedorConsumoInsert,
  DashboardKPIs,
} from '@/types/database'
import toast from 'react-hot-toast'
import { format } from 'date-fns'

// ============================================================
// useEmpleados
// ============================================================
export function useEmpleados() {
  const [empleados, setEmpleados] = useState<Empleado[]>([])
  const [loading, setLoading]     = useState(true)

  const fetch = useCallback(async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('empleados')
      .select('*')
      .order('apellidos')
    if (error) { toast.error('Error al cargar empleados'); console.error(error) }
    else        setEmpleados(data ?? [])
    setLoading(false)
  }, [])

  useEffect(() => { fetch() }, [fetch])




  const crear = async (payload: EmpleadoInsert): Promise<boolean> => {
  const { error } = await supabase
    .from('empleados')
    .insert(payload as any)  // ← agrega "as any"
  if (error) { toast.error(error.message); return false }
  toast.success('Empleado registrado correctamente')
  fetch()
  return true
}
  const actualizar = async (id: string, payload: EmpleadoUpdate): Promise<boolean> => {
    const { error } = await supabase.from('empleados').update(payload).eq('id', id)
    if (error) { toast.error(error.message); return false }
    toast.success('Empleado actualizado')
    fetch()
    return true
  }

  const eliminar = async (id: string): Promise<boolean> => {
    const { error } = await supabase.from('empleados').delete().eq('id', id)
    if (error) { toast.error(error.message); return false }
    toast.success('Empleado eliminado')
    fetch()
    return true
  }

  const subirFoto = async (id: string, file: File): Promise<string | null> => {
    const ext  = file.name.split('.').pop()
    const path = `${id}/foto.${ext}`
    const { error } = await supabase.storage
      .from('empleados-fotos')
      .upload(path, file, { upsert: true })
    if (error) { toast.error('Error al subir foto'); return null }
    const { data } = supabase.storage.from('empleados-fotos').getPublicUrl(path)
    return data.publicUrl
  }

  return { empleados, loading, fetch, crear, actualizar, eliminar, subirFoto }
}

// ============================================================
// useFaltas
// ============================================================
export function useFaltas() {
  const [faltas, setFaltas]   = useState<FaltaPermiso[]>([])
  const [loading, setLoading] = useState(true)

  const fetch = useCallback(async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('faltas_permisos')
      .select('*, empleado:empleados(id, nombres, apellidos, cargo, foto_url, departamento)')
      .order('fecha_inicio', { ascending: false })
    if (error) { toast.error('Error al cargar faltas'); console.error(error) }
    else        setFaltas(data ?? [])
    setLoading(false)
  }, [])

  useEffect(() => { fetch() }, [fetch])

  const crear = async (payload: FaltaPermisoInsert): Promise<boolean> => {
    const { error } = await supabase.from('faltas_permisos').insert(payload)
    if (error) { toast.error(error.message); return false }
    toast.success('Registro creado')
    fetch()
    return true
  }

  const actualizar = async (id: string, payload: FaltaPermisoUpdate): Promise<boolean> => {
    const { error } = await supabase.from('faltas_permisos').update(payload).eq('id', id)
    if (error) { toast.error(error.message); return false }
    toast.success('Registro actualizado')
    fetch()
    return true
  }

  const eliminar = async (id: string): Promise<boolean> => {
    const { error } = await supabase.from('faltas_permisos').delete().eq('id', id)
    if (error) { toast.error(error.message); return false }
    toast.success('Registro eliminado')
    fetch()
    return true
  }

  const cambiarEstado = async (id: string, estado: 'aprobado' | 'rechazado', aprobado_por?: string): Promise<boolean> => {
    return actualizar(id, { estado, aprobado_por })
  }

  return { faltas, loading, fetch, crear, actualizar, eliminar, cambiarEstado }
}

// ============================================================
// useComedor
// ============================================================
export function useComedor(fechaFiltro?: string) {
  const [consumos, setConsumos] = useState<ComedorConsumo[]>([])
  const [loading, setLoading]   = useState(true)

  const fetch = useCallback(async () => {
    setLoading(true)
    let query = supabase
      .from('comedor_consumos')
      .select('*, empleado:empleados(id, nombres, apellidos, cargo, foto_url, departamento)')
      .order('created_at', { ascending: false })

    if (fechaFiltro) query = query.eq('fecha', fechaFiltro)

    const { data, error } = await query
    if (error) { toast.error('Error al cargar consumos'); console.error(error) }
    else        setConsumos(data ?? [])
    setLoading(false)
  }, [fechaFiltro])

  useEffect(() => { fetch() }, [fetch])

  const registrar = async (payload: ComedorConsumoInsert): Promise<boolean> => {
    const { error } = await supabase.from('comedor_consumos').insert([payload])
    if (error) { toast.error(error.message); return false }
    toast.success('Consumo registrado')
    fetch()
    return true
  }

  const eliminar = async (id: string): Promise<boolean> => {
    const { error } = await supabase.from('comedor_consumos').delete().eq('id', id)
    if (error) { toast.error(error.message); return false }
    toast.success('Registro eliminado')
    fetch()
    return true
  }

  return { consumos, loading, fetch, registrar, eliminar }
}

// ============================================================
// useDashboard
// ============================================================
export function useDashboard() {
  const [kpis, setKpis]     = useState<DashboardKPIs | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      const hoy = format(new Date(), 'yyyy-MM-dd')
      const inicioMes = format(new Date(new Date().getFullYear(), new Date().getMonth(), 1), 'yyyy-MM-dd')

      const [emp, faltasHoy, pendientes, consumoMes, consumoHoy] = await Promise.all([
        supabase.from('empleados').select('estado'),
        supabase.from('faltas_permisos')
          .select('id', { count: 'exact' })
          .lte('fecha_inicio', hoy)
          .gte('fecha_fin', hoy)
          .eq('estado', 'aprobado'),
        supabase.from('faltas_permisos')
          .select('id', { count: 'exact' })
          .eq('estado', 'pendiente'),
        supabase.from('comedor_consumos')
          .select('costo')
          .gte('fecha', inicioMes),
        supabase.from('comedor_consumos')
          .select('costo')
          .eq('fecha', hoy),
      ])

      const empleados = emp.data ?? []
      const totalEmpleados      = empleados.length
      const empleadosActivos    = empleados.filter(e => e.estado === 'activo').length
      const empleadosInactivos  = empleados.filter(e => e.estado === 'inactivo').length
      const empleadosVacaciones = empleados.filter(e => e.estado === 'vacaciones').length
      const consumoMensualTotal = (consumoMes.data ?? []).reduce((s, c) => s + c.costo, 0)
      const consumoHoyTotal     = (consumoHoy.data ?? []).reduce((s, c) => s + c.costo, 0)

      setKpis({
        totalEmpleados,
        empleadosActivos,
        empleadosInactivos,
        empleadosVacaciones,
        faltasHoy:           faltasHoy.count ?? 0,
        permisoPendiente:    pendientes.count ?? 0,
        consumoMensualTotal,
        consumoHoy:          consumoHoyTotal,
      })
      setLoading(false)
    }

    load()
  }, [])

  return { kpis, loading }
}
