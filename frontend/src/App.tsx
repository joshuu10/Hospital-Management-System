import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './contexts/AuthContext'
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
import PatientPortal from './pages/portal/PatientPortal'

function App() {
  const { user, loading } = useAuth()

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
        <Route path="/patients" element={<Patients />} />
        <Route path="/appointments" element={<Appointments />} />
        <Route path="/queue" element={<Queue />} />
        <Route path="/encounters" element={<Encounters />} />
        <Route path="/lab-orders" element={<LabOrders />} />
        <Route path="/imaging-orders" element={<ImagingOrders />} />
        <Route path="/prescriptions" element={<Prescriptions />} />
        <Route path="/drugs" element={<Drugs />} />
        <Route path="/invoices" element={<Invoices />} />
        <Route path="/users" element={<Users />} />
        <Route path="/departments" element={<Departments />} />
        <Route path="/services" element={<Services />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/portal" element={<PatientPortal />} />
        <Route path="/login" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  )
}

export default App
