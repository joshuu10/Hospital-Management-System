import { useEffect, useState } from 'react'
import { Grid, Card, CardContent, Typography, Box, Chip } from '@mui/material'
import {
  People,
  LocalHospital,
  AttachMoney,
  Inventory,
} from '@mui/icons-material'
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { api } from '../services/api'
import { useAuth } from '../contexts/AuthContext'

const ROLE_DASHBOARD_TITLES: Record<string, string> = {
  doctor: "Doctor Dashboard — Today's queue & appointments",
  nurse: 'Nurse Dashboard — Triage queue & vitals',
  receptionist: 'Reception — Check-in & appointments',
  lab_technician: 'Lab Dashboard — Orders pipeline',
  pharmacist: 'Pharmacy Dashboard — Pending prescriptions & stock',
  cashier: 'Billing Dashboard — Outstanding invoices',
  accountant: 'Finance Dashboard — Reports & exports',
  hospital_admin: 'Admin Dashboard — KPIs & overview',
  super_admin: 'Platform Admin — Multi-hospital',
}

export default function Dashboard() {
  const { user } = useAuth()
  const [stats, setStats] = useState<any>({})
  const [visits, setVisits] = useState<any[]>([])
  const [revenue, setRevenue] = useState<any[]>([])
  const [topServices, setTopServices] = useState<any[]>([])
  const primaryRole = user?.roles?.[0]?.name ?? ''

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      const [statsRes, visitsRes, revenueRes, topServicesRes] = await Promise.all([
        api.get('/reports/dashboard'),
        api.get('/reports/visits'),
        api.get('/reports/revenue'),
        api.get('/reports/top-services'),
      ])
      setStats(statsRes.data)
      setVisits(visitsRes.data)
      setRevenue(revenueRes.data)
      setTopServices(Array.isArray(topServicesRes.data) ? topServicesRes.data : [])
    } catch (error) {
      // User may lack "view reports" permission – show empty state
      setStats({})
      setVisits([])
      setRevenue([])
      setTopServices([])
    }
  }

  const statCards = [
    { title: 'Visits Today', value: stats.visits_today || 0, icon: <LocalHospital />, color: '#1976d2' },
    { title: 'Revenue Today', value: `$${stats.revenue_today || 0}`, icon: <AttachMoney />, color: '#2e7d32' },
    { title: 'Admissions Today', value: stats.admissions_today || 0, icon: <People />, color: '#ed6c02' },
    { title: 'Low Stock Items', value: stats.low_stock_count || 0, icon: <Inventory />, color: '#d32f2f' },
  ]

  return (
    <Box>
      <Box display="flex" alignItems="center" gap={2} flexWrap="wrap" sx={{ mb: 1 }}>
        <Typography variant="h4">
          Dashboard
        </Typography>
        {primaryRole && (
          <Chip
            label={ROLE_DASHBOARD_TITLES[primaryRole] || primaryRole}
            size="small"
            color="primary"
            variant="outlined"
          />
        )}
      </Box>
      <Typography variant="body2" color="text.secondary" gutterBottom>
        Welcome, {user?.name}. {primaryRole === 'doctor' && 'View your queue and start encounters.'}
        {primaryRole === 'nurse' && 'Record vitals and manage triage.'}
        {primaryRole === 'receptionist' && 'Check in patients and manage appointments.'}
      </Typography>
      <Grid container spacing={3} sx={{ mt: 2 }}>
        {statCards.map((card, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <Card>
              <CardContent>
                <Box display="flex" alignItems="center" justifyContent="space-between">
                  <Box>
                    <Typography color="textSecondary" gutterBottom variant="body2">
                      {card.title}
                    </Typography>
                    <Typography variant="h4">{card.value}</Typography>
                  </Box>
                  <Box sx={{ color: card.color, fontSize: 40 }}>
                    {card.icon}
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Visits (Last 30 Days)
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={visits}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="count" stroke="#1976d2" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Revenue (Last 30 Days)
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={revenue}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="revenue" fill="#2e7d32" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>
        {topServices.length > 0 && (
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Top Services (Last 30 Days)
                </Typography>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={topServices} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" />
                    <YAxis type="category" dataKey="description" width={180} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="total_revenue" fill="#ed6c02" name="Revenue" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </Grid>
        )}
      </Grid>
    </Box>
  )
}
