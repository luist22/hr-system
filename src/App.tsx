import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from '@/components/layout/Layout'
import DashboardPage from '@/pages/DashboardPage'
import PersonasPage from '@/pages/PersonasPage'
import FaltasPage from '@/pages/FaltasPage'
import ComedorPage from '@/pages/ComedorPage'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="personas"  element={<PersonasPage />} />
        <Route path="faltas"    element={<FaltasPage />} />
        <Route path="comedor"   element={<ComedorPage />} />
      </Route>
    </Routes>
  )
}
