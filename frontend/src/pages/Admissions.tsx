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
import { Add, ExitToApp } from '@mui/icons-material'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { api } from '../services/api'
import { useSnackbar } from 'notistack'
import { useAuth } from '../contexts/AuthContext'

const schema = z.object({
  patient_id: z.coerce.number().min(1, 'Select a patient'),
  attending_doctor_id: z.coerce.number().min(1, 'Select a doctor'),
  ward: z.string().optional(),
  bed_no: z.string().optional(),
  admission_notes: z.string().optional(),
})

type FormData = z.infer<typeof schema>

interface AdmissionRow {
  id: number
  patient?: { id: number; full_name?: string; first_name?: string; last_name?: string }
  attending_doctor?: { id: number; name: string }
  ward?: string
  bed_no?: string
  status: string
  admitted_at?: string
  discharged_at?: string | null
}

interface Option {
  id: number
  label: string
}

export default function Admissions() {
  const [rows, setRows] = useState<AdmissionRow[]>([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [dischargeOpen, setDischargeOpen] = useState(false)
  const [selected, setSelected] = useState<AdmissionRow | null>(null)
  const [dischargeNotes, setDischargeNotes] = useState('')
  const [patients, setPatients] = useState<Option[]>([])
  const [doctors, setDoctors] = useState<Option[]>([])
  const { enqueueSnackbar } = useSnackbar()
  const { user } = useAuth()

  const { control, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      patient_id: 0,
      attending_doctor_id: 0,
      ward: '',
      bed_no: '',
      admission_notes: '',
    },
  })

  useEffect(() => {
    fetchData()
    fetchLookups()
  }, [])

  const fetchData = async () => {
    try {
      const res = await api.get('/admissions')
      const d = res.data?.data ?? res.data
      setRows(Array.isArray(d) ? d : [])
    } catch {
      enqueueSnackbar('Failed to fetch admissions', { variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const fetchLookups = async () => {
    try {
      const [patientsRes, usersRes] = await Promise.all([
        api.get('/patients'),
        api.get('/users'),
      ])
      const pData = patientsRes.data?.data ?? patientsRes.data
      const uData = usersRes.data?.data ?? usersRes.data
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
    } catch {
      // Lookups may fail if user lacks permission – admit form stays disabled
    }
  }

  const onSubmit = async (data: FormData) => {
    try {
      await api.post('/admissions', data)
      enqueueSnackbar('Patient admitted', { variant: 'success' })
      setOpen(false)
      reset()
      fetchData()
    } catch (err: unknown) {
      const message = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed to admit patient'
      enqueueSnackbar(message, { variant: 'error' })
    }
  }

  const handleDischarge = async () => {
    if (!selected) return
    try {
      await api.post(`/admissions/${selected.id}/discharge`, {
        discharge_notes: dischargeNotes || undefined,
      })
      enqueueSnackbar('Patient discharged', { variant: 'success' })
      setDischargeOpen(false)
      setSelected(null)
      setDischargeNotes('')
      fetchData()
    } catch (err: unknown) {
      const message = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed to discharge'
      enqueueSnackbar(message, { variant: 'error' })
    }
  }

  const patientName = (row: AdmissionRow) =>
    row.patient?.full_name ?? [row.patient?.first_name, row.patient?.last_name].filter(Boolean).join(' ') ?? '-'

  const columns: GridColDef[] = [
    { field: 'id', headerName: 'ID', width: 70 },
    {
      field: 'patient',
      headerName: 'Patient',
      flex: 1,
      valueGetter: (params) => patientName(params.row),
    },
    {
      field: 'attending_doctor',
      headerName: 'Doctor',
      width: 160,
      valueGetter: (params) => params.row.attending_doctor?.name ?? '-',
    },
    { field: 'ward', headerName: 'Ward', width: 120 },
    { field: 'bed_no', headerName: 'Bed', width: 80 },
    {
      field: 'status',
      headerName: 'Status',
      width: 120,
      renderCell: (params) => (
        <Chip
          label={params.value}
          size="small"
          color={params.value === 'discharged' ? 'default' : 'success'}
        />
      ),
    },
    {
      field: 'admitted_at',
      headerName: 'Admitted',
      width: 170,
      valueFormatter: (v) => (v.value ? new Date(v.value as string).toLocaleString() : ''),
    },
    {
      field: 'actions',
      headerName: '',
      width: 60,
      sortable: false,
      renderCell: (params) =>
        params.row.status !== 'discharged' ? (
          <IconButton
            size="small"
            title="Discharge"
            onClick={() => {
              setSelected(params.row)
              setDischargeOpen(true)
            }}
          >
            <ExitToApp />
          </IconButton>
        ) : null,
    },
  ]

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Typography variant="h4">Admissions</Typography>
        <Button variant="contained" startIcon={<Add />} onClick={() => setOpen(true)}>
          Admit Patient
        </Button>
      </Box>

      <Box sx={{ height: 500, width: '100%' }}>
        <DataGrid rows={rows} columns={columns} loading={loading} pageSizeOptions={[10, 25, 50]} disableRowSelectionOnClick />
      </Box>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Admit Patient</DialogTitle>
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogContent>
            <Grid container spacing={2} sx={{ mt: 0 }}>
              <Grid item xs={12}>
                <Controller
                  name="patient_id"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      select
                      fullWidth
                      label="Patient"
                      error={!!errors.patient_id}
                      helperText={errors.patient_id?.message}
                    >
                      <MenuItem value={0} disabled>Select patient</MenuItem>
                      {patients.map((p) => (
                        <MenuItem key={p.id} value={p.id}>{p.label}</MenuItem>
                      ))}
                    </TextField>
                  )}
                />
              </Grid>
              <Grid item xs={12}>
                <Controller
                  name="attending_doctor_id"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      select
                      fullWidth
                      label="Attending doctor"
                      error={!!errors.attending_doctor_id}
                      helperText={errors.attending_doctor_id?.message}
                    >
                      <MenuItem value={0} disabled>Select doctor</MenuItem>
                      {doctors.map((d) => (
                        <MenuItem key={d.id} value={d.id}>{d.label}</MenuItem>
                      ))}
                    </TextField>
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Controller name="ward" control={control} render={({ field }) => <TextField {...field} fullWidth label="Ward" />} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Controller name="bed_no" control={control} render={({ field }) => <TextField {...field} fullWidth label="Bed no" />} />
              </Grid>
              <Grid item xs={12}>
                <Controller
                  name="admission_notes"
                  control={control}
                  render={({ field }) => <TextField {...field} fullWidth label="Notes" multiline rows={2} />}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : 'Admit'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      <Dialog open={dischargeOpen} onClose={() => setDischargeOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Discharge Patient</DialogTitle>
        <DialogContent>
          {selected && (
            <Box sx={{ pt: 1 }}>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                {patientName(selected)}
              </Typography>
              <TextField
                label="Discharge notes"
                fullWidth
                multiline
                rows={3}
                value={dischargeNotes}
                onChange={(e) => setDischargeNotes(e.target.value)}
              />
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDischargeOpen(false)}>Cancel</Button>
          <Button variant="contained" color="warning" onClick={handleDischarge}>
            Discharge
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}
