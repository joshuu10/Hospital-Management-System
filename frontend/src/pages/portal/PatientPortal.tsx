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
  Alert,
} from '@mui/material'
import {
  CalendarToday,
  Receipt,
  Science,
  Medication,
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
  const [profile, setProfile] = useState<any>(null)
  const [appointments, setAppointments] = useState<any[]>([])
  const [invoices, setInvoices] = useState<any[]>([])
  const [results, setResults] = useState<{ lab_orders: any[]; imaging_orders: any[] } | null>(null)
  const [prescriptions, setPrescriptions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [portalError, setPortalError] = useState<string | null>(null)

  useEffect(() => {
    const fetch = async () => {
      setPortalError(null)
      try {
        const meRes = await api.get('/portal/me').catch((err) => {
          if (err.response?.status === 403) setPortalError('No patient account linked to your user.')
          else if (err.response?.status === 500) setPortalError('Unable to load patient data.')
          return null
        })
        if (!meRes) {
          setLoading(false)
          return
        }
        setProfile(meRes.data)

        const [aptRes, invRes, resRes, rxRes] = await Promise.all([
          api.get('/portal/appointments').catch(() => ({ data: { data: [] } })),
          api.get('/portal/invoices').catch(() => ({ data: { data: [] } })),
          api.get('/portal/results').catch(() => ({ data: { lab_orders: [], imaging_orders: [] } })),
          api.get('/portal/prescriptions').catch(() => ({ data: { data: [] } })),
        ])
        setAppointments(aptRes.data?.data ?? aptRes.data ?? [])
        setInvoices(invRes.data?.data ?? invRes.data ?? [])
        setResults(resRes.data ? { lab_orders: resRes.data.lab_orders ?? [], imaging_orders: resRes.data.imaging_orders ?? [] } : null)
        setPrescriptions(rxRes.data?.data ?? rxRes.data ?? [])
      } catch (e) {
        console.error(e)
        setPortalError('Unable to load portal data.')
      } finally {
        setLoading(false)
      }
    }
    fetch()
  }, [])

  if (portalError) {
    return (
      <Box>
        <Typography variant="h4" gutterBottom>Patient Portal</Typography>
        <Alert severity="info">{portalError} Use this page only if you have a patient account.</Alert>
      </Box>
    )
  }

  const labResults = results?.lab_orders ?? []
  const imagingResults = results?.imaging_orders ?? []

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Patient Portal
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
        {profile ? `Welcome, ${profile.first_name} ${profile.last_name}. ` : user?.name ? `Welcome, ${user.name}. ` : ''}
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
                    {loading ? '...' : (labResults.length + imagingResults.length)} released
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
                    {loading ? '...' : prescriptions.length} record(s)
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
                {appointments.map((apt: any) => (
                  <ListItem key={apt.id}>
                    <ListItemText
                      primary={new Date(apt.scheduled_at).toLocaleString()}
                      secondary={`${apt.status}${apt.reason ? ` — ${apt.reason}` : ''}`}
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
                {invoices.map((inv: any) => (
                  <ListItem key={inv.id}>
                    <ListItemText
                      primary={inv.invoice_no}
                      secondary={`${inv.status} — ${Number(inv.patient_payable ?? inv.total).toFixed(2)}`}
                    />
                  </ListItem>
                ))}
              </List>
            )}
          </TabPanel>
          <TabPanel value={tab} index={2}>
            {loading ? (
              <Skeleton variant="rectangular" height={120} />
            ) : (labResults.length === 0 && imagingResults.length === 0) ? (
              <Typography color="text.secondary">No released results yet. Lab and imaging results appear here when released by the facility.</Typography>
            ) : (
              <Box>
                {labResults.length > 0 && (
                  <>
                    <Typography variant="subtitle2" gutterBottom>Lab</Typography>
                    <List dense>
                      {labResults.map((o: any) => (
                        <ListItem key={o.id}>
                          <ListItemText primary={o.id} secondary={o.items?.map((i: any) => `${i.test_name}: ${i.result_value}`).join(' · ')} />
                        </ListItem>
                      ))}
                    </List>
                  </>
                )}
                {imagingResults.length > 0 && (
                  <>
                    <Typography variant="subtitle2" gutterBottom sx={{ mt: 2 }}>Imaging</Typography>
                    <List dense>
                      {imagingResults.map((o: any) => (
                        <ListItem key={o.id}>
                          <ListItemText primary={`${o.modality} — ${o.body_part}`} secondary={o.report_summary} />
                        </ListItem>
                      ))}
                    </List>
                  </>
                )}
              </Box>
            )}
          </TabPanel>
          <TabPanel value={tab} index={3}>
            {loading ? (
              <Skeleton variant="rectangular" height={120} />
            ) : prescriptions.length === 0 ? (
              <Typography color="text.secondary">No prescriptions found.</Typography>
            ) : (
              <List>
                {prescriptions.map((rx: any) => (
                  <ListItem key={rx.id}>
                    <ListItemText
                      primary={rx.items?.map((i: any) => i.drug?.name || 'Item').join(', ')}
                      secondary={`${rx.status} · ${rx.created_at ? new Date(rx.created_at).toLocaleDateString() : ''}`}
                    />
                  </ListItem>
                ))}
              </List>
            )}
          </TabPanel>
        </CardContent>
      </Card>
    </Box>
  )
}
