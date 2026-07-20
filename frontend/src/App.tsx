import { useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './contexts/AuthContext'
import { useTheme } from './contexts/ThemeContext'
import { RequireRole } from './components/guards/RequireRole'
import { RequirePermission } from './components/guards/RequirePermission'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Layout from './components/Layout/Layout'
import Patients from './pages/Patients'
import Appointments from './pages/Appointments'
import Queue from './pages/Queue'
import Encounters from './pages/Encounters'
import LabOrders from './pages/LabOrders'
import ImagingOrders from './pages/ImagingOrders'
import Prescriptions from './pages/Prescriptions'
import Drugs from './pages/Drugs'
import Invoices from './pages/Invoices'
import Users from './pages/Users'
import Departments from './pages/Departments'
import Services from './pages/Services'
import Settings from './pages/Settings'
import Reports from './pages/Reports'
import Admissions from './pages/Admissions'
import InventoryMovements from './pages/InventoryMovements'
import Payments from './pages/Payments'
import Hospitals from './pages/Hospitals'
import PatientPortal from './pages/portal/PatientPortal'
import AccessDenied from './pages/AccessDenied'

function App() {
  const { user, loading } = useAuth()
  const { hydrateFromUser } = useTheme()

  useEffect(() => {
    if (user?.theme_preferences) hydrateFromUser(user.theme_preferences as Record<string, unknown>)
  }, [user?.theme_preferences, hydrateFromUser])

  if (loading) {
    return <div>Loading...</div>
  }

  if (!user) {
    return (
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    )
  }

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/patients" element={<RequirePermission permissions={['view patients']}><Patients /></RequirePermission>} />
        <Route path="/appointments" element={<RequirePermission permissions={['view appointments']}><Appointments /></RequirePermission>} />
        <Route path="/queue" element={<RequirePermission permissions={['view queue']}><Queue /></RequirePermission>} />
        <Route path="/encounters" element={<RequirePermission permissions={['view encounters']}><Encounters /></RequirePermission>} />
        <Route path="/lab-orders" element={<RequirePermission permissions={['view lab orders']}><LabOrders /></RequirePermission>} />
        <Route path="/imaging-orders" element={<RequirePermission permissions={['view imaging orders']}><ImagingOrders /></RequirePermission>} />
        <Route path="/prescriptions" element={<RequirePermission permissions={['view prescriptions']}><Prescriptions /></RequirePermission>} />
        <Route path="/drugs" element={<RequirePermission permissions={['view drugs']}><Drugs /></RequirePermission>} />
        <Route path="/invoices" element={<RequirePermission permissions={['view invoices']}><Invoices /></RequirePermission>} />
        <Route path="/payments" element={<RequirePermission permissions={['view invoices', 'receive payments']}><Payments /></RequirePermission>} />
        <Route path="/admissions" element={<RequirePermission permissions={['view admissions']}><Admissions /></RequirePermission>} />
        <Route path="/inventory" element={<RequirePermission permissions={['manage inventory']}><InventoryMovements /></RequirePermission>} />
        <Route path="/hospitals" element={<RequireRole roles={['super_admin']}><Hospitals /></RequireRole>} />
        <Route path="/users" element={<RequireRole roles={['super_admin', 'hospital_admin']}><Users /></RequireRole>} />
        <Route path="/departments" element={<RequireRole roles={['super_admin', 'hospital_admin']}><Departments /></RequireRole>} />
        <Route path="/services" element={<RequireRole roles={['super_admin', 'hospital_admin']}><Services /></RequireRole>} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/portal" element={<PatientPortal />} />
        <Route path="/access-denied" element={<AccessDenied />} />
        <Route path="/login" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  )
}

export default App
