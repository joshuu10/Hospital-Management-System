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
  code: z.string().min(1, 'Required'),
  name: z.string().min(1, 'Required'),
  category: z.string().optional(),
  price: z.coerce.number().min(0, 'Must be ≥ 0'),
  description: z.string().optional(),
})

type FormData = z.infer<typeof schema>

interface ServiceRow {
  id: number
  code: string
  name: string
  category?: string
  price: number
  description?: string
}

export default function Services() {
  const [rows, setRows] = useState<ServiceRow[]>([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [editId, setEditId] = useState<number | null>(null)
  const { enqueueSnackbar } = useSnackbar()

  const { control, handleSubmit, reset, setValue, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { code: '', name: '', category: '', price: 0, description: '' },
  })

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const res = await api.get('/services')
      const d = res.data?.data ?? res.data
      setRows(Array.isArray(d) ? d : [])
    } catch {
      enqueueSnackbar('Failed to fetch services', { variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const onSubmit = async (data: FormData) => {
    try {
      const payload = { ...data, category: data.category || undefined, description: data.description || undefined }
      if (editId) {
        await api.put(`/services/${editId}`, payload)
        enqueueSnackbar('Service updated', { variant: 'success' })
      } else {
        await api.post('/services', payload)
        enqueueSnackbar('Service created', { variant: 'success' })
      }
      setOpen(false)
      setEditId(null)
      reset()
      fetchData()
    } catch (err: any) {
      enqueueSnackbar(err.response?.data?.message || 'Failed to save', { variant: 'error' })
    }
  }

  const handleEdit = (row: ServiceRow) => {
    setEditId(row.id)
    setValue('code', row.code)
    setValue('name', row.name)
    setValue('category', row.category ?? '')
    setValue('price', row.price)
    setValue('description', row.description ?? '')
    setOpen(true)
  }

  const columns: GridColDef[] = [
    { field: 'code', headerName: 'Code', width: 120 },
    { field: 'name', headerName: 'Name', flex: 1 },
    { field: 'category', headerName: 'Category', width: 120 },
    { field: 'price', headerName: 'Price', width: 100, type: 'number', valueFormatter: (v) => Number(v).toFixed(2) },
    {
      field: 'actions',
      headerName: '',
      width: 70,
      sortable: false,
      renderCell: (params) => (
        <IconButton size="small" onClick={() => handleEdit(params.row)}>
          <Edit />
        </IconButton>
      ),
    },
  ]

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Typography variant="h4">Services</Typography>
        <Button variant="contained" startIcon={<Add />} onClick={() => { setEditId(null); reset(); setOpen(true); }}>
          Add Service
        </Button>
      </Box>
      <Box sx={{ height: 500, width: '100%' }}>
        <DataGrid rows={rows} columns={columns} loading={loading} pageSizeOptions={[10, 25, 50]} disableRowSelectionOnClick />
      </Box>
      <Dialog open={open} onClose={() => { setOpen(false); setEditId(null); }} maxWidth="sm" fullWidth>
        <DialogTitle>{editId ? 'Edit Service' : 'Add Service'}</DialogTitle>
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogContent>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <Controller
                  name="code"
                  control={control}
                  render={({ field }) => (
                    <TextField {...field} label="Code" fullWidth error={!!errors.code} helperText={errors.code?.message} />
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Controller
                  name="name"
                  control={control}
                  render={({ field }) => (
                    <TextField {...field} label="Name" fullWidth error={!!errors.name} helperText={errors.name?.message} />
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Controller
                  name="category"
                  control={control}
                  render={({ field }) => <TextField {...field} label="Category" fullWidth />}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Controller
                  name="price"
                  control={control}
                  render={({ field }) => (
                    <TextField {...field} type="number" inputProps={{ min: 0, step: 0.01 }} label="Price" fullWidth error={!!errors.price} helperText={errors.price?.message} />
                  )}
                />
              </Grid>
              <Grid item xs={12}>
                <Controller
                  name="description"
                  control={control}
                  render={({ field }) => <TextField {...field} label="Description" fullWidth multiline rows={2} />}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={isSubmitting}>Save</Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  )
}
