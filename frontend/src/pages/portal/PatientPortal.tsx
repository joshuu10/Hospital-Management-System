import { useEffect, useState } from 'react'
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  CardActionArea,
  List,
  ListItem,
  ListItemText,
  Tabs,
  Tab,
  Skeleton,
} from '@mui/material'
import {
  CalendarToday,
  Receipt,
  Science,
  Medication,
  Person,
} from '@mui/icons-material'
import { api } from '../../services/api'
import { useAuth } from '../../contexts/AuthContext'

interface TabPanelProps {
  children?: React.ReactNode
  index: number
  value: number
}

function TabPanel({ children, value, index }: TabPanelProps) {
  return (
    <div role="tabpanel" hidden={value !== index}>
      {value === index && <Box sx={{ py: 2 }}>{children}</Box>}
    </div>
  )
}

export default function PatientPortal() {
  const { user } = useAuth()
  const [tab, setTab] = useState(0)
  const [appointments, setAppointments] = useState<any[]>([])
  const [invoices, setInvoices] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetch = async () => {
      try {
        const [aptRes, invRes] = await Promise.all([
          api.get('/appointments').catch(() => ({ data: { data: [] } })),
          api.get('/invoices').catch(() => ({ data: { data: [] } })),
        ])
        setAppointments(aptRes.data?.data || aptRes.data || [])
        setInvoices(invRes.data?.data || invRes.data || [])
      } catch (e) {
        console.error(e)
      } finally {
        setLoading(false)
      }
    }
    fetch()
  }, [])

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Patient Portal
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
        {user?.name && `Welcome, ${user.name}. `}
        View your appointments, invoices, results, and prescriptions.
      </Typography>

      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardActionArea onClick={() => setTab(0)}>
              <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <CalendarToday color="primary" sx={{ fontSize: 40 }} />
                <Box>
                  <Typography variant="h6">Appointments</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {loading ? '...' : appointments.length} record(s)
                  </Typography>
                </Box>
              </CardContent>
            </CardActionArea>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardActionArea onClick={() => setTab(1)}>
              <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Receipt color="primary" sx={{ fontSize: 40 }} />
                <Box>
                  <Typography variant="h6">Invoices</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {loading ? '...' : invoices.length} record(s)
                  </Typography>
                </Box>
              </CardContent>
            </CardActionArea>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardActionArea onClick={() => setTab(2)}>
              <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Science color="primary" sx={{ fontSize: 40 }} />
                <Box>
                  <Typography variant="h6">Results</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Lab & imaging
                  </Typography>
                </Box>
              </CardContent>
            </CardActionArea>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardActionArea onClick={() => setTab(3)}>
              <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Medication color="primary" sx={{ fontSize: 40 }} />
                <Box>
                  <Typography variant="h6">Prescriptions</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Medication history
                  </Typography>
                </Box>
              </CardContent>
            </CardActionArea>
          </Card>
        </Grid>
      </Grid>

      <Card>
        <Tabs value={tab} onChange={(_, v) => setTab(v)}>
          <Tab label="Appointments" icon={<CalendarToday />} iconPosition="start" />
          <Tab label="Invoices" icon={<Receipt />} iconPosition="start" />
          <Tab label="Results" icon={<Science />} iconPosition="start" />
          <Tab label="Prescriptions" icon={<Medication />} iconPosition="start" />
        </Tabs>
        <CardContent>
          <TabPanel value={tab} index={0}>
            {loading ? (
              <Skeleton variant="rectangular" height={120} />
            ) : appointments.length === 0 ? (
              <Typography color="text.secondary">No appointments found.</Typography>
            ) : (
              <List>
                {appointments.slice(0, 10).map((apt: any) => (
                  <ListItem key={apt.id}>
                    <ListItemText
                      primary={apt.patient?.full_name || 'Appointment'}
                      secondary={`${new Date(apt.scheduled_at).toLocaleString()} — ${apt.status}`}
                    />
                  </ListItem>
                ))}
              </List>
            )}
          </TabPanel>
          <TabPanel value={tab} index={1}>
            {loading ? (
              <Skeleton variant="rectangular" height={120} />
            ) : invoices.length === 0 ? (
              <Typography color="text.secondary">No invoices found.</Typography>
            ) : (
              <List>
                {invoices.slice(0, 10).map((inv: any) => (
                  <ListItem key={inv.id}>
                    <ListItemText
                      primary={inv.invoice_no}
                      secondary={`${inv.status} — $${inv.patient_payable ?? inv.total}`}
                    />
                  </ListItem>
                ))}
              </List>
            )}
          </TabPanel>
          <TabPanel value={tab} index={2}>
            <Typography color="text.secondary">
              Lab and imaging results will appear here when released by the facility.
            </Typography>
          </TabPanel>
          <TabPanel value={tab} index={3}>
            <Typography color="text.secondary">
              Your prescription history will appear here.
            </Typography>
          </TabPanel>
        </CardContent>
      </Card>
    </Box>
  )
}
