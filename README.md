# Sistema de Control de Personal — RRHH

Sistema completo de gestión de recursos humanos con React + TypeScript + Supabase, desplegado en Vercel.

## Módulos

- **Dashboard** — KPIs en tiempo real: empleados activos, faltas del día, consumo del comedor, gráficos.
- **Gestión de Personas** — CRUD completo de empleados con foto, filtros y búsqueda.
- **Faltas y Permisos** — Registro, aprobación y rechazo de ausencias con flujo de estados.
- **Comedor** — Registro diario de consumo por empleado con resumen por tipo de comida.

## Stack

| Capa       | Tecnología                        |
|------------|-----------------------------------|
| Frontend   | React 18 + TypeScript + Tailwind  |
| Backend    | Supabase (PostgreSQL + Auth + Storage + Realtime) |
| Deploy     | Vercel + GitHub CI/CD             |
| Charts     | Recharts                          |
| Icons      | Lucide React                      |

---

## Guía de instalación paso a paso

### 1. Supabase — crear proyecto

1. Ir a [supabase.com](https://supabase.com) → **New Project**
2. Elegir nombre, contraseña y región (preferir `us-east-1` o `sa-east-1` para Perú)
3. Ir a **SQL Editor** → pegar y ejecutar todo el contenido de `supabase/schema.sql`
4. Copiar de **Project Settings → API**:
   - `Project URL`
   - `anon public key`

### 2. Configuración local

```bash
# Clonar e instalar
git clone https://github.com/tu-usuario/hr-system.git
cd hr-system
npm install

# Crear archivo de variables de entorno
cp .env.example .env.local
# Editar .env.local con tus credenciales de Supabase

# Iniciar servidor de desarrollo
npm run dev
```

### 3. GitHub — subir el proyecto

```bash
git init
git add .
git commit -m "feat: sistema de control de personal RRHH"
git branch -M main
git remote add origin https://github.com/tu-usuario/hr-system.git
git push -u origin main
```

### 4. Vercel — deploy automático

1. Ir a [vercel.com](https://vercel.com) → **Add New Project**
2. Importar el repositorio de GitHub
3. En **Environment Variables** agregar:
   - `VITE_SUPABASE_URL` → URL de tu proyecto Supabase
   - `VITE_SUPABASE_ANON_KEY` → Anon key de Supabase
4. Click **Deploy** — Vercel detecta Vite automáticamente

A partir de ahí, cada `git push` a `main` despliega automáticamente.

---

## Estructura del proyecto

```
hr-system/
├── src/
│   ├── components/
│   │   ├── layout/          # Sidebar, Header, Layout
│   │   └── ui/              # Modal, StatCard, EmptyState, etc.
│   ├── hooks/
│   │   └── useData.ts       # useEmpleados, useFaltas, useComedor, useDashboard
│   ├── lib/
│   │   └── supabase.ts      # Cliente Supabase
│   ├── pages/               # DashboardPage, PersonasPage, FaltasPage, ComedorPage
│   ├── types/
│   │   └── database.ts      # Tipos TypeScript del esquema
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── supabase/
│   └── schema.sql           # Esquema completo + datos iniciales
├── .env.example
├── vercel.json
└── package.json
```

## Variables de entorno requeridas

```env
VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...
```

## Comandos

```bash
npm run dev      # Servidor de desarrollo en http://localhost:5173
npm run build    # Build de producción
npm run preview  # Preview del build local
```
