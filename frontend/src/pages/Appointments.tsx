import { useEffect, useState } from 'react'
import {
  Box,
  Button,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Grid,
  Chip,
  IconButton,
} from '@mui/material'
import { DataGrid, GridColDef } from '@mui/x-data-grid'
import { Add, Login } from '@mui/icons-material'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { api } from '../services/api'
import { Appointment } from '../types'
import { useSnackbar } from 'notistack'
import { useAuth } from '../contexts/AuthContext'

const schema = z.object({
  patient_id: z.coerce.number().min(1, 'Select a patient'),
  doctor_id: z.coerce.number().min(1, 'Select a doctor'),
  department_id: z.coerce.number().min(1, 'Select a department'),
  scheduled_at: z.string().min(1, 'Required'),
  reason: z.string().optional(),
  notes: z.string().optional(),
})

type FormData = z.infer<typeof schema>

interface Option {
  id: number
  label: string
}

export default function Appointments() {
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [patients, setPatients] = useState<Option[]>([])
  const [doctors, setDoctors] = useState<Option[]>([])
  const [departments, setDepartments] = useState<Option[]>([])
  const { enqueueSnackbar } = useSnackbar()
  const { user } = useAuth()

  const { control, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      patient_id: 0,
      doctor_id: 0,
      department_id: 0,
      scheduled_at: '',
      reason: '',
      notes: '',
    },
  })

  useEffect(() => {
    fetchAppointments()
    fetchLookups()
  }, [])

  const fetchAppointments = async () => {
    try {
      const response = await api.get('/appointments')
      setAppointments(response.data.data || response.data)
    } catch {
      enqueueSnackbar('Failed to fetch appointments', { variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const fetchLookups = async () => {
    try {
      const [patientsRes, usersRes, deptRes] = await Promise.all([
        api.get('/patients'),
        api.get('/users'),
        api.get('/departments'),
      ])
      const pData = patientsRes.data?.data ?? patientsRes.data
      const uData = usersRes.data?.data ?? usersRes.data
      const dData = deptRes.data?.data ?? deptRes.data
      setPatients(
        (Array.isArray(pData) ? pData : []).map((p: { id: number; full_name?: string; first_name?: string; last_name?: string }) => ({
          id: p.id,
          label: p.full_name ?? [p.first_name, p.last_name].filter(Boolean).join(' '),
        }))
      )
      setDoctors(
        (Array.isArray(uData) ? uData : [])
          .filter((u: { roles?: { name: string }[] }) => u.roles?.some((r) => r.name === 'doctor'))
          .map((u: { id: number; name: string }) => ({ id: u.id, label: u.name }))
      )
      if (user?.roles?.some((r) => r.name === 'doctor') && user.id) {
        setDoctors((prev) => (prev.length ? prev : [{ id: user.id, label: user.name }]))
      }
      setDepartments(
        (Array.isArray(dData) ? dData : []).map((d: { id: number; name: string }) => ({ id: d.id, label: d.name }))
      )
    } catch {
      // lookups optional
    }
  }

  const onSubmit = async (data: FormData) => {
    try {
      await api.post('/appointments', data)
      enqueueSnackbar('Appointment created', { variant: 'success' })
      setOpen(false)
      reset()
      fetchAppointments()
    } catch (err: unknown) {
      const message = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed to create appointment'
      enqueueSnackbar(message, { variant: 'error' })
    }
  }

  const handleCheckIn = async (id: number) => {
    try {
      await api.post(`/appointments/${id}/check-in`)
      enqueueSnackbar('Patient checked in', { variant: 'success' })
      fetchAppointments()
    } catch (err: unknown) {
      const message = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Check-in failed'
      enqueueSnackbar(message, { variant: 'error' })
    }
  }

  const columns: GridColDef<Appointment>[] = [
    { field: 'id', headerName: 'ID', width: 80 },
    {
      field: 'patient',
      headerName: 'Patient',
      width: 200,
      valueGetter: (params) => params.row.patient?.full_name || '',
    },
    {
      field: 'doctor',
      headerName: 'Doctor',
      width: 150,
      valueGetter: (params) => params.row.doctor?.name || '',
    },
    {
      field: 'scheduled_at',
      headerName: 'Scheduled At',
      width: 200,
      valueGetter: (params) => (params.value ? new Date(params.value as string) : null),
      valueFormatter: (params) => {
        const d = params.value as Date | null
        return d ? d.toLocaleString() : ''
      },
    },
    {
      field: 'status',
      headerName: 'Status',
      width: 130,
      renderCell: (params) => (
        <Chip label={params.value} size="small" color={params.value === 'checked_in' ? 'success' : 'default'} />
      ),
    },
    {
      field: 'actions',
      headerName: '',
      width: 60,
      sortable: false,
      renderCell: (params) =>
        params.row.status === 'scheduled' ? (
          <IconButton size="small" title="Check in" onClick={() => handleCheckIn(params.row.id)}>
            <Login />
          </IconButton>
        ) : null,
    },
  ]

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Typography variant="h4">Appointments</Typography>
        <Button variant="contained" startIcon={<Add />} onClick={() => setOpen(true)}>
          New Appointment
        </Button>
      </Box>

      <DataGrid
        rows={appointments}
        columns={columns}
        loading={loading}
        pageSizeOptions={[10, 25, 50]}
        getRowId={(row) => row.id}
      />

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>New Appointment</DialogTitle>
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogContent>
            <Grid container spacing={2} sx={{ mt: 0 }}>
              <Grid item xs={12}>
                <Controller
                  name="patient_id"
                  control={control}
                  render={({ field }) => (
                    <TextField {...field} select fullWidth label="Patient" error={!!errors.patient_id} helperText={errors.patient_id?.message}>
                      <MenuItem value={0} disabled>Select patient</MenuItem>
                      {patients.map((p) => <MenuItem key={p.id} value={p.id}>{p.label}</MenuItem>)}
                    </TextField>
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Controller
                  name="doctor_id"
                  control={control}
                  render={({ field }) => (
                    <TextField {...field} select fullWidth label="Doctor" error={!!errors.doctor_id} helperText={errors.doctor_id?.message}>
                      <MenuItem value={0} disabled>Select doctor</MenuItem>
                      {doctors.map((d) => <MenuItem key={d.id} value={d.id}>{d.label}</MenuItem>)}
                    </TextField>
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Controller
                  name="department_id"
                  control={control}
                  render={({ field }) => (
                    <TextField {...field} select fullWidth label="Department" error={!!errors.department_id} helperText={errors.department_id?.message}>
                      <MenuItem value={0} disabled>Select department</MenuItem>
                      {departments.map((d) => <MenuItem key={d.id} value={d.id}>{d.label}</MenuItem>)}
                    </TextField>
                  )}
                />
              </Grid>
              <Grid item xs={12}>
                <Controller
                  name="scheduled_at"
                  control={control}
                  render={({ field }) => (
                    <TextField {...field} type="datetime-local" fullWidth label="Scheduled at" InputLabelProps={{ shrink: true }} error={!!errors.scheduled_at} helperText={errors.scheduled_at?.message} />
                  )}
                />
              </Grid>
              <Grid item xs={12}>
                <Controller name="reason" control={control} render={({ field }) => <TextField {...field} fullWidth label="Reason" />} />
              </Grid>
              <Grid item xs={12}>
                <Controller name="notes" control={control} render={({ field }) => <TextField {...field} fullWidth label="Notes" multiline rows={2} />} />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : 'Create'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  )
}
