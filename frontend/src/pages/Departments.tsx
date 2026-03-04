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
})

type FormData = z.infer<typeof schema>

interface DepartmentRow {
  id: number
  name: string
  code: string
}

export default function Departments() {
  const [rows, setRows] = useState<DepartmentRow[]>([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [editId, setEditId] = useState<number | null>(null)
  const { enqueueSnackbar } = useSnackbar()

  const { control, handleSubmit, reset, setValue, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', code: '' },
  })

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const res = await api.get('/departments')
      const d = res.data?.data ?? res.data
      setRows(Array.isArray(d) ? d : [])
    } catch {
      enqueueSnackbar('Failed to fetch departments', { variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const onSubmit = async (data: FormData) => {
    try {
      if (editId) {
        await api.put(`/departments/${editId}`, data)
        enqueueSnackbar('Department updated', { variant: 'success' })
      } else {
        await api.post('/departments', data)
        enqueueSnackbar('Department created', { variant: 'success' })
      }
      setOpen(false)
      setEditId(null)
      reset()
      fetchData()
    } catch (err: any) {
      enqueueSnackbar(err.response?.data?.message || 'Failed to save', { variant: 'error' })
    }
  }

  const handleEdit = (row: DepartmentRow) => {
    setEditId(row.id)
    setValue('name', row.name)
    setValue('code', row.code)
    setOpen(true)
  }

  const columns: GridColDef[] = [
    { field: 'name', headerName: 'Name', flex: 1 },
    { field: 'code', headerName: 'Code', width: 120 },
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
        <Typography variant="h4">Departments</Typography>
        <Button variant="contained" startIcon={<Add />} onClick={() => { setEditId(null); reset(); setOpen(true); }}>
          Add Department
        </Button>
      </Box>
      <Box sx={{ height: 500, width: '100%' }}>
        <DataGrid rows={rows} columns={columns} loading={loading} pageSizeOptions={[10, 25, 50]} disableRowSelectionOnClick />
      </Box>
      <Dialog open={open} onClose={() => { setOpen(false); setEditId(null); }} maxWidth="sm" fullWidth>
        <DialogTitle>{editId ? 'Edit Department' : 'Add Department'}</DialogTitle>
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogContent>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <Controller
                  name="name"
                  control={control}
                  render={({ field }) => (
                    <TextField {...field} label="Name" fullWidth error={!!errors.name} helperText={errors.name?.message} />
                  )}
                />
              </Grid>
              <Grid item xs={12}>
                <Controller
                  name="code"
                  control={control}
                  render={({ field }) => (
                    <TextField {...field} label="Code" fullWidth error={!!errors.code} helperText={errors.code?.message} />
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
