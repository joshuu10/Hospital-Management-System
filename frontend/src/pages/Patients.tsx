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
  IconButton,
} from '@mui/material'
import { DataGrid, GridColDef } from '@mui/x-data-grid'
import { Add, Edit, PersonAdd } from '@mui/icons-material'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { api } from '../services/api'
import { Patient } from '../types'
import { useSnackbar } from 'notistack'

const patientSchema = z.object({
  first_name: z.string().min(1, 'Required'),
  last_name: z.string().min(1, 'Required'),
  dob: z.string().min(1, 'Required'),
  gender: z.enum(['male', 'female', 'other']),
  phone: z.string().optional(),
  email: z.string().email().optional().or(z.literal('')),
  address: z.string().optional(),
  next_of_kin: z.string().optional(),
  insurance_provider: z.string().optional(),
  insurance_no: z.string().optional(),
})

type PatientFormData = z.infer<typeof patientSchema>

export default function Patients() {
  const [patients, setPatients] = useState<Patient[]>([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [editId, setEditId] = useState<number | null>(null)
  const [portalOpen, setPortalOpen] = useState(false)
  const [portalPatient, setPortalPatient] = useState<Patient | null>(null)
  const [portalEmail, setPortalEmail] = useState('')
  const { enqueueSnackbar } = useSnackbar()

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<PatientFormData>({
    resolver: zodResolver(patientSchema),
    defaultValues: {
      first_name: '',
      last_name: '',
      dob: '',
      gender: 'male',
      phone: '',
      email: '',
      address: '',
      next_of_kin: '',
      insurance_provider: '',
      insurance_no: '',
    },
  })

  useEffect(() => {
    fetchPatients()
  }, [])

  const fetchPatients = async () => {
    try {
      const response = await api.get('/patients')
      setPatients(response.data.data || response.data)
    } catch {
      enqueueSnackbar('Failed to fetch patients', { variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const openEdit = (patient: Patient) => {
    setEditId(patient.id)
    setValue('first_name', patient.first_name)
    setValue('last_name', patient.last_name)
    setValue('dob', patient.dob?.slice(0, 10) ?? '')
    setValue('gender', (patient.gender as 'male' | 'female' | 'other') ?? 'male')
    setValue('phone', patient.phone ?? '')
    setValue('email', patient.email ?? '')
    setValue('address', patient.address ?? '')
    setValue('next_of_kin', patient.next_of_kin ?? '')
    setValue('insurance_provider', patient.insurance_provider ?? '')
    setValue('insurance_no', patient.insurance_no ?? '')
    setOpen(true)
  }

  const openCreate = () => {
    setEditId(null)
    reset()
    setOpen(true)
  }

  const onSubmit = async (data: PatientFormData) => {
    try {
      const payload = { ...data, email: data.email || undefined }
      if (editId) {
        await api.put(`/patients/${editId}`, payload)
        enqueueSnackbar('Patient updated', { variant: 'success' })
      } else {
        await api.post('/patients', payload)
        enqueueSnackbar('Patient created successfully', { variant: 'success' })
      }
      setOpen(false)
      setEditId(null)
      reset()
      fetchPatients()
    } catch (err: unknown) {
      const message = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed to save patient'
      enqueueSnackbar(message, { variant: 'error' })
    }
  }

  const createPortalAccount = async () => {
    if (!portalPatient || !portalEmail) return
    try {
      await api.post(`/patients/${portalPatient.id}/portal-account`, { email: portalEmail })
      enqueueSnackbar('Portal account created', { variant: 'success' })
      setPortalOpen(false)
      setPortalPatient(null)
      setPortalEmail('')
      fetchPatients()
    } catch (err: unknown) {
      const message = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed to create portal account'
      enqueueSnackbar(message, { variant: 'error' })
    }
  }

  const columns: GridColDef[] = [
    { field: 'patient_no', headerName: 'Patient No', width: 150 },
    { field: 'full_name', headerName: 'Name', width: 200 },
    { field: 'dob', headerName: 'Date of Birth', width: 150 },
    { field: 'gender', headerName: 'Gender', width: 100 },
    { field: 'phone', headerName: 'Phone', width: 150 },
    { field: 'email', headerName: 'Email', width: 200 },
    {
      field: 'actions',
      headerName: '',
      width: 100,
      sortable: false,
      renderCell: (params) => (
        <Box>
          <IconButton size="small" title="Edit" onClick={() => openEdit(params.row)}>
            <Edit />
          </IconButton>
          {!params.row.user_id && (
            <IconButton
              size="small"
              title="Create portal account"
              onClick={() => {
                setPortalPatient(params.row)
                setPortalEmail(params.row.email ?? '')
                setPortalOpen(true)
              }}
            >
              <PersonAdd />
            </IconButton>
          )}
        </Box>
      ),
    },
  ]

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Typography variant="h4">Patients</Typography>
        <Button variant="contained" startIcon={<Add />} onClick={openCreate}>
          Add Patient
        </Button>
      </Box>

      <Dialog open={open} onClose={() => { setOpen(false); setEditId(null); }} maxWidth="sm" fullWidth>
        <DialogTitle>{editId ? 'Edit Patient' : 'Add Patient'}</DialogTitle>
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogContent>
            <Grid container spacing={2} sx={{ mt: 0 }}>
              <Grid item xs={12} sm={6}>
                <Controller name="first_name" control={control} render={({ field }) => (
                  <TextField {...field} fullWidth label="First name" error={!!errors.first_name} helperText={errors.first_name?.message} required />
                )} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Controller name="last_name" control={control} render={({ field }) => (
                  <TextField {...field} fullWidth label="Last name" error={!!errors.last_name} helperText={errors.last_name?.message} required />
                )} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Controller name="dob" control={control} render={({ field }) => (
                  <TextField {...field} fullWidth type="date" label="Date of birth" InputLabelProps={{ shrink: true }} error={!!errors.dob} helperText={errors.dob?.message} required />
                )} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Controller name="gender" control={control} render={({ field }) => (
                  <TextField {...field} fullWidth select label="Gender" required>
                    <MenuItem value="male">Male</MenuItem>
                    <MenuItem value="female">Female</MenuItem>
                    <MenuItem value="other">Other</MenuItem>
                  </TextField>
                )} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Controller name="phone" control={control} render={({ field }) => <TextField {...field} fullWidth label="Phone" />} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Controller name="email" control={control} render={({ field }) => (
                  <TextField {...field} fullWidth type="email" label="Email" error={!!errors.email} helperText={errors.email?.message} />
                )} />
              </Grid>
              <Grid item xs={12}>
                <Controller name="address" control={control} render={({ field }) => <TextField {...field} fullWidth label="Address" multiline rows={2} />} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Controller name="insurance_provider" control={control} render={({ field }) => <TextField {...field} fullWidth label="Insurance provider" />} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Controller name="insurance_no" control={control} render={({ field }) => <TextField {...field} fullWidth label="Insurance number" />} />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => { setOpen(false); setEditId(null); }}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : 'Save'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      <Dialog open={portalOpen} onClose={() => setPortalOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Create Portal Account</DialogTitle>
        <DialogContent>
          {portalPatient && (
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              {portalPatient.full_name ?? `${portalPatient.first_name} ${portalPatient.last_name}`}
            </Typography>
          )}
          <TextField label="Email" type="email" fullWidth value={portalEmail} onChange={(e) => setPortalEmail(e.target.value)} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPortalOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={createPortalAccount}>Create account</Button>
        </DialogActions>
      </Dialog>

      <DataGrid rows={patients} columns={columns} loading={loading} pageSizeOptions={[10, 25, 50]} getRowId={(row) => row.id} />
    </Box>
  )
}
