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
  Grid,
  IconButton,
} from '@mui/material'
import { DataGrid, GridColDef } from '@mui/x-data-grid'
import { Add, Edit } from '@mui/icons-material'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { api } from '../services/api'
import { useSnackbar } from 'notistack'

const schema = z.object({
  name: z.string().min(1, 'Required'),
  code: z.string().min(1, 'Required'),
  address: z.string().optional(),
  region: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email().optional().or(z.literal('')),
})

type FormData = z.infer<typeof schema>

interface HospitalRow {
  id: number
  name: string
  code: string
  address?: string
  region?: string
  phone?: string
  email?: string
}

export default function Hospitals() {
  const [rows, setRows] = useState<HospitalRow[]>([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [editId, setEditId] = useState<number | null>(null)
  const { enqueueSnackbar } = useSnackbar()

  const { control, handleSubmit, reset, setValue, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: '',
      code: '',
      address: '',
      region: '',
      phone: '',
      email: '',
    },
  })

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const res = await api.get('/hospitals')
      const d = res.data?.data ?? res.data
      setRows(Array.isArray(d) ? d : [])
    } catch {
      enqueueSnackbar('Failed to fetch hospitals', { variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const openEdit = (row: HospitalRow) => {
    setEditId(row.id)
    setValue('name', row.name)
    setValue('code', row.code)
    setValue('address', row.address ?? '')
    setValue('region', row.region ?? '')
    setValue('phone', row.phone ?? '')
    setValue('email', row.email ?? '')
    setOpen(true)
  }

  const onSubmit = async (data: FormData) => {
    try {
      const payload = { ...data, email: data.email || undefined }
      if (editId) {
        await api.put(`/hospitals/${editId}`, payload)
        enqueueSnackbar('Hospital updated', { variant: 'success' })
      } else {
        await api.post('/hospitals', payload)
        enqueueSnackbar('Hospital created', { variant: 'success' })
      }
      setOpen(false)
      setEditId(null)
      reset()
      fetchData()
    } catch (err: unknown) {
      const message = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed to save'
      enqueueSnackbar(message, { variant: 'error' })
    }
  }

  const columns: GridColDef[] = [
    { field: 'code', headerName: 'Code', width: 100 },
    { field: 'name', headerName: 'Name', flex: 1 },
    { field: 'region', headerName: 'Region', width: 120 },
    { field: 'phone', headerName: 'Phone', width: 130 },
    { field: 'email', headerName: 'Email', width: 180 },
    {
      field: 'actions',
      headerName: '',
      width: 60,
      sortable: false,
      renderCell: (params) => (
        <IconButton size="small" onClick={() => openEdit(params.row)}>
          <Edit />
        </IconButton>
      ),
    },
  ]

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Typography variant="h4">Hospitals</Typography>
        <Button variant="contained" startIcon={<Add />} onClick={() => { setEditId(null); reset(); setOpen(true); }}>
          Add Hospital
        </Button>
      </Box>

      <Box sx={{ height: 500, width: '100%' }}>
        <DataGrid rows={rows} columns={columns} loading={loading} pageSizeOptions={[10, 25, 50]} disableRowSelectionOnClick />
      </Box>

      <Dialog open={open} onClose={() => { setOpen(false); setEditId(null); }} maxWidth="sm" fullWidth>
        <DialogTitle>{editId ? 'Edit Hospital' : 'Add Hospital'}</DialogTitle>
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogContent>
            <Grid container spacing={2} sx={{ mt: 0 }}>
              <Grid item xs={12} sm={8}>
                <Controller name="name" control={control} render={({ field }) => (
                  <TextField {...field} fullWidth label="Name" error={!!errors.name} helperText={errors.name?.message} required />
                )} />
              </Grid>
              <Grid item xs={12} sm={4}>
                <Controller name="code" control={control} render={({ field }) => (
                  <TextField {...field} fullWidth label="Code" error={!!errors.code} helperText={errors.code?.message} required disabled={!!editId} />
                )} />
              </Grid>
              <Grid item xs={12}>
                <Controller name="address" control={control} render={({ field }) => <TextField {...field} fullWidth label="Address" multiline rows={2} />} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Controller name="region" control={control} render={({ field }) => <TextField {...field} fullWidth label="Region" />} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Controller name="phone" control={control} render={({ field }) => <TextField {...field} fullWidth label="Phone" />} />
              </Grid>
              <Grid item xs={12}>
                <Controller name="email" control={control} render={({ field }) => (
                  <TextField {...field} fullWidth type="email" label="Email" error={!!errors.email} helperText={errors.email?.message} />
                )} />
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
    </Box>
  )
}
