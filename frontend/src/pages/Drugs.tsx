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
  Chip,
} from '@mui/material'
import { DataGrid, GridColDef } from '@mui/x-data-grid'
import { Add, Edit } from '@mui/icons-material'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { api } from '../services/api'
import { useSnackbar } from 'notistack'

const schema = z.object({
  sku: z.string().min(1, 'Required'),
  name: z.string().min(1, 'Required'),
  form: z.string().optional(),
  strength: z.string().optional(),
  unit: z.string().optional(),
  reorder_level: z.coerce.number().min(0),
})

type FormData = z.infer<typeof schema>

interface DrugRow {
  id: number
  sku: string
  name: string
  form?: string
  strength?: string
  unit?: string
  reorder_level: number
  stock?: number
}

export default function Drugs() {
  const [rows, setRows] = useState<DrugRow[]>([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [editId, setEditId] = useState<number | null>(null)
  const { enqueueSnackbar } = useSnackbar()

  const { control, handleSubmit, reset, setValue, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { sku: '', name: '', form: '', strength: '', unit: '', reorder_level: 10 },
  })

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const res = await api.get('/drugs')
      const d = res.data?.data ?? res.data
      setRows(Array.isArray(d) ? d : [])
    } catch {
      enqueueSnackbar('Failed to fetch drugs', { variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const onSubmit = async (data: FormData) => {
    try {
      const payload = {
        sku: data.sku,
        name: data.name,
        form: data.form || undefined,
        strength: data.strength || undefined,
        unit: data.unit || undefined,
        reorder_level: data.reorder_level,
      }
      if (editId) {
        await api.put(`/drugs/${editId}`, payload)
        enqueueSnackbar('Drug updated', { variant: 'success' })
      } else {
        await api.post('/drugs', payload)
        enqueueSnackbar('Drug created', { variant: 'success' })
      }
      setOpen(false)
      setEditId(null)
      reset()
      fetchData()
    } catch (err: any) {
      enqueueSnackbar(err.response?.data?.message || 'Failed to save', { variant: 'error' })
    }
  }

  const handleEdit = (row: DrugRow) => {
    setEditId(row.id)
    setValue('sku', row.sku)
    setValue('name', row.name)
    setValue('form', row.form ?? '')
    setValue('strength', row.strength ?? '')
    setValue('unit', row.unit ?? '')
    setValue('reorder_level', row.reorder_level ?? 10)
    setOpen(true)
  }

  const columns: GridColDef[] = [
    { field: 'sku', headerName: 'SKU', width: 120 },
    { field: 'name', headerName: 'Name', flex: 1 },
    { field: 'form', headerName: 'Form', width: 100 },
    { field: 'strength', headerName: 'Strength', width: 100 },
    { field: 'unit', headerName: 'Unit', width: 80 },
    {
      field: 'stock',
      headerName: 'Stock',
      width: 90,
      renderCell: (params) => {
        const stock = params.row.stock ?? 0
        const low = params.row.reorder_level != null && stock <= params.row.reorder_level
        return <Chip label={stock} size="small" color={low ? 'error' : 'default'} />
      },
    },
    { field: 'reorder_level', headerName: 'Reorder', width: 90 },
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
        <Typography variant="h4">Drugs</Typography>
        <Button variant="contained" startIcon={<Add />} onClick={() => { setEditId(null); reset(); setOpen(true); }}>
          Add Drug
        </Button>
      </Box>
      <Box sx={{ height: 500, width: '100%' }}>
        <DataGrid rows={rows} columns={columns} loading={loading} pageSizeOptions={[10, 25, 50]} disableRowSelectionOnClick />
      </Box>
      <Dialog open={open} onClose={() => { setOpen(false); setEditId(null); }} maxWidth="sm" fullWidth>
        <DialogTitle>{editId ? 'Edit Drug' : 'Add Drug'}</DialogTitle>
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogContent>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <Controller
                  name="sku"
                  control={control}
                  render={({ field }) => (
                    <TextField {...field} label="SKU" fullWidth disabled={!!editId} error={!!errors.sku} helperText={errors.sku?.message} />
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
              <Grid item xs={12} sm={4}>
                <Controller name="form" control={control} render={({ field }) => <TextField {...field} label="Form" fullWidth />} />
              </Grid>
              <Grid item xs={12} sm={4}>
                <Controller name="strength" control={control} render={({ field }) => <TextField {...field} label="Strength" fullWidth />} />
              </Grid>
              <Grid item xs={12} sm={4}>
                <Controller name="unit" control={control} render={({ field }) => <TextField {...field} label="Unit" fullWidth />} />
              </Grid>
              <Grid item xs={12}>
                <Controller
                  name="reorder_level"
                  control={control}
                  render={({ field }) => (
                    <TextField {...field} type="number" inputProps={{ min: 0 }} label="Reorder level" fullWidth error={!!errors.reorder_level} helperText={errors.reorder_level?.message} />
                  )}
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
