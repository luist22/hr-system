-- ============================================================
-- SISTEMA DE CONTROL DE PERSONAL — Supabase Schema
-- Ejecutar en el SQL Editor de Supabase
-- ============================================================

-- Extensiones
create extension if not exists "uuid-ossp";

-- ============================================================
-- TABLA: empleados
-- ============================================================
create table if not exists public.empleados (
  id            uuid primary key default uuid_generate_v4(),
  codigo        text unique not null,
  nombres       text not null,
  apellidos     text not null,
  dni           text unique not null,
  cargo         text not null,
  departamento  text not null,
  area          text,
  fecha_ingreso date not null,
  salario       numeric(10,2) not null default 0,
  estado        text not null default 'activo' check (estado in ('activo','inactivo','vacaciones','permiso')),
  foto_url      text,
  correo        text unique,
  telefono      text,
  direccion     text,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- ============================================================
-- TABLA: faltas_permisos
-- ============================================================
create table if not exists public.faltas_permisos (
  id              uuid primary key default uuid_generate_v4(),
  empleado_id     uuid not null references public.empleados(id) on delete cascade,
  tipo            text not null check (tipo in ('falta','permiso','licencia','vacaciones')),
  subtipo         text,
  fecha_inicio    date not null,
  fecha_fin       date not null,
  dias            integer generated always as (fecha_fin - fecha_inicio + 1) stored,
  motivo          text,
  estado          text not null default 'pendiente' check (estado in ('pendiente','aprobado','rechazado')),
  documento_url   text,
  aprobado_por    text,
  observaciones   text,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

-- ============================================================
-- TABLA: comedor_consumos
-- ============================================================
create table if not exists public.comedor_consumos (
  id            uuid primary key default uuid_generate_v4(),
  empleado_id   uuid not null references public.empleados(id) on delete cascade,
  fecha         date not null default current_date,
  tipo_comida   text not null check (tipo_comida in ('desayuno','almuerzo','cena','snack')),
  costo         numeric(8,2) not null default 0,
  observaciones text,
  registrado_por text,
  created_at    timestamptz not null default now()
);

-- ============================================================
-- TABLA: departamentos (catálogo)
-- ============================================================
create table if not exists public.departamentos (
  id     uuid primary key default uuid_generate_v4(),
  nombre text unique not null,
  codigo text unique not null,
  jefe   text,
  activo boolean not null default true
);

-- ============================================================
-- ÍNDICES
-- ============================================================
create index if not exists idx_empleados_estado on public.empleados(estado);
create index if not exists idx_empleados_depto on public.empleados(departamento);
create index if not exists idx_faltas_empleado on public.faltas_permisos(empleado_id);
create index if not exists idx_faltas_fecha on public.faltas_permisos(fecha_inicio, fecha_fin);
create index if not exists idx_faltas_estado on public.faltas_permisos(estado);
create index if not exists idx_comedor_empleado on public.comedor_consumos(empleado_id);
create index if not exists idx_comedor_fecha on public.comedor_consumos(fecha);

-- ============================================================
-- TRIGGER: updated_at automático
-- ============================================================
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger trg_empleados_updated_at
  before update on public.empleados
  for each row execute function public.set_updated_at();

create trigger trg_faltas_updated_at
  before update on public.faltas_permisos
  for each row execute function public.set_updated_at();

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================
alter table public.empleados         enable row level security;
alter table public.faltas_permisos   enable row level security;
alter table public.comedor_consumos  enable row level security;
alter table public.departamentos     enable row level security;

-- Políticas: usuarios autenticados tienen acceso completo
create policy "auth_full_empleados"        on public.empleados        for all to authenticated using (true) with check (true);
create policy "auth_full_faltas"           on public.faltas_permisos  for all to authenticated using (true) with check (true);
create policy "auth_full_comedor"          on public.comedor_consumos for all to authenticated using (true) with check (true);
create policy "auth_full_departamentos"    on public.departamentos    for all to authenticated using (true) with check (true);

-- ============================================================
-- STORAGE BUCKET: fotos de empleados
-- ============================================================
insert into storage.buckets (id, name, public) 
values ('empleados-fotos', 'empleados-fotos', true)
on conflict do nothing;

create policy "public_read_fotos"
  on storage.objects for select using (bucket_id = 'empleados-fotos');

create policy "auth_upload_fotos"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'empleados-fotos');

create policy "auth_update_fotos"
  on storage.objects for update to authenticated
  using (bucket_id = 'empleados-fotos');

create policy "auth_delete_fotos"
  on storage.objects for delete to authenticated
  using (bucket_id = 'empleados-fotos');

-- ============================================================
-- DATOS INICIALES: departamentos
-- ============================================================
insert into public.departamentos (nombre, codigo) values
  ('Recursos Humanos',  'RRHH'),
  ('Tecnología',        'TI'),
  ('Finanzas',          'FIN'),
  ('Operaciones',       'OPS'),
  ('Comercial',         'COM'),
  ('Legal',             'LEG')
on conflict do nothing;

-- ============================================================
-- DATOS DE PRUEBA: empleados (opcional)
-- ============================================================
insert into public.empleados (codigo, nombres, apellidos, dni, cargo, departamento, fecha_ingreso, salario, correo, estado) values
  ('EMP-001', 'Ana Lucía',  'García Torres',   '45123456', 'Analista RRHH',          'Recursos Humanos', '2022-03-01', 3500, 'ana.garcia@empresa.pe',   'activo'),
  ('EMP-002', 'Carlos',     'Mendoza Ríos',    '47654321', 'Desarrollador Senior',   'Tecnología',       '2021-07-15', 5500, 'c.mendoza@empresa.pe',    'activo'),
  ('EMP-003', 'María Elena','Paredes Sánchez', '43210987', 'Contadora',              'Finanzas',         '2020-01-10', 4200, 'm.paredes@empresa.pe',    'activo'),
  ('EMP-004', 'Jorge Luis', 'Huanca Quispe',   '41987654', 'Jefe de Operaciones',    'Operaciones',      '2019-05-20', 6000, 'j.huanca@empresa.pe',     'activo'),
  ('EMP-005', 'Sofía',      'Vargas León',     '44321098', 'Ejecutiva Comercial',    'Comercial',        '2023-02-28', 3200, 's.vargas@empresa.pe',     'vacaciones'),
  ('EMP-006', 'Roberto',    'Castillo Vega',   '46543210', 'Abogado Corporativo',    'Legal',            '2021-11-01', 4800, 'r.castillo@empresa.pe',   'activo')
on conflict do nothing;
