// ============================================================
// Tipos TypeScript que coinciden con el esquema de Supabase
// ============================================================

export type EstadoEmpleado = 'activo' | 'inactivo' | 'vacaciones' | 'permiso'
export type TipoFalta      = 'falta' | 'permiso' | 'licencia' | 'vacaciones'
export type EstadoFalta    = 'pendiente' | 'aprobado' | 'rechazado'
export type TipoComida     = 'desayuno' | 'almuerzo' | 'cena' | 'snack'

export interface Empleado {
  id:            string
  codigo:        string
  nombres:       string
  apellidos:     string
  dni:           string
  cargo:         string
  departamento:  string
  area?:         string | null
  fecha_ingreso: string
  salario:       number
  estado:        EstadoEmpleado
  foto_url?:     string | null
  correo?:       string | null
  telefono?:     string | null
  direccion?:    string | null
  created_at:    string
  updated_at:    string
}

export type EmpleadoInsert = Omit<Empleado, 'id' | 'created_at' | 'updated_at'>
export type EmpleadoUpdate = Partial<EmpleadoInsert>

export interface FaltaPermiso {
  id:              string
  empleado_id:     string
  tipo:            TipoFalta
  subtipo?:        string | null
  fecha_inicio:    string
  fecha_fin:       string
  dias?:           number | null
  motivo?:         string | null
  estado:          EstadoFalta
  documento_url?:  string | null
  aprobado_por?:   string | null
  observaciones?:  string | null
  created_at:      string
  updated_at:      string
  // join
  empleado?:       Empleado
}

export type FaltaPermisoInsert = Omit<FaltaPermiso, 'id' | 'dias' | 'created_at' | 'updated_at' | 'empleado'>
export type FaltaPermisoUpdate = Partial<FaltaPermisoInsert>

export interface ComedorConsumo {
  id:              string
  empleado_id:     string
  fecha:           string
  tipo_comida:     TipoComida
  costo:           number
  observaciones?:  string | null
  registrado_por?: string | null
  created_at:      string
  // join
  empleado?:       Empleado
}

export type ComedorConsumoInsert = Omit<ComedorConsumo, 'id' | 'created_at' | 'empleado'>
export type ComedorConsumoUpdate = Partial<ComedorConsumoInsert>

export interface Departamento {
  id:     string
  nombre: string
  codigo: string
  jefe?:  string | null
  activo: boolean
}

// Dashboard KPIs
export interface DashboardKPIs {
  totalEmpleados:       number
  empleadosActivos:     number
  empleadosInactivos:   number
  empleadosVacaciones:  number
  faltasHoy:            number
  permisoPendiente:     number
  consumoMensualTotal:  number
  consumoHoy:           number
}

// Tipos para la DB generados manualmente (compatibles con Supabase client)
export interface Database {
  public: {
    Tables: {
      empleados: {
        Row:    Empleado
        Insert: EmpleadoInsert
        Update: EmpleadoUpdate
      }
      faltas_permisos: {
        Row:    FaltaPermiso
        Insert: FaltaPermisoInsert
        Update: FaltaPermisoUpdate
      }
      comedor_consumos: {
        Row:    ComedorConsumo
        Insert: ComedorConsumoInsert
        Update: ComedorConsumoUpdate
      }
      departamentos: {
        Row:    Departamento
        Insert: Omit<Departamento, 'id'>
        Update: Partial<Omit<Departamento, 'id'>>
      }
    }
  }
}
