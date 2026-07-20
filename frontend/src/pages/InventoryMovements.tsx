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
} from '@mui/material'
import { DataGrid, GridColDef } from '@mui/x-data-grid'
import { Add } from '@mui/icons-material'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { api } from '../services/api'
import { useSnackbar } from 'notistack'

const schema = z.object({
  item_id: z.coerce.number().min(1, 'Select a drug'),
  movement_type: z.enum(['IN', 'OUT', 'ADJUST']),
  qty: z.coerce.number().min(1, 'Min 1'),
  unit_cost: z.coerce.number().min(0).optional(),
  notes: z.string().optional(),
})

type FormData = z.infer<typeof schema>

interface MovementRow {
  id: number
  item_type: string
  item_id: number
  movement_type: string
  qty: number
  unit_cost?: number
  performed_by?: { name: string }
  performed_at?: string
  notes?: string
}

interface DrugOption {
  id: number
  name: string
  sku: string
}

export default function InventoryMovements() {
  const [rows, setRows] = useState<MovementRow[]>([])
  const [drugs, setDrugs] = useState<DrugOption[]>([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const { enqueueSnackbar } = useSnackbar()

  const drugMap = Object.fromEntries(drugs.map((d) => [d.id, `${d.name} (${d.sku})`]))

  const { control, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      item_id: 0,
      movement_type: 'IN',
      qty: 1,
      unit_cost: undefined,
      notes: '',
    },
  })

  useEffect(() => {
    fetchData()
    fetchDrugs()
  }, [])

  const fetchData = async () => {
    try {
      const res = await api.get('/inventory-movements')
      const d = res.data?.data ?? res.data
      setRows(Array.isArray(d) ? d : [])
    } catch {
      enqueueSnackbar('Failed to fetch inventory movements', { variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const fetchDrugs = async () => {
    try {
      const res = await api.get('/drugs')
      const d = res.data?.data ?? res.data
      setDrugs(Array.isArray(d) ? d : [])
    } catch {
      // ignore
    }
  }

  const onSubmit = async (data: FormData) => {
    try {
      await api.post('/inventory-movements', {
        item_type: 'drug',
        item_id: data.item_id,
        movement_type: data.movement_type,
        qty: data.qty,
        unit_cost: data.unit_cost || undefined,
        notes: data.notes || undefined,
      })
      enqueueSnackbar('Movement recorded', { variant: 'success' })
      setOpen(false)
      reset()
      fetchData()
    } catch (err: unknown) {
      const message = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed to record movement'
      enqueueSnackbar(message, { variant: 'error' })
    }
  }

  const movementColor = (type: string) => {
    if (type === 'IN') return 'success'
    if (type === 'OUT') return 'error'
    return 'warning'
  }

  const columns: GridColDef[] = [
    { field: 'id', headerName: 'ID', width: 70 },
    {
      field: 'item_id',
      headerName: 'Drug',
      flex: 1,
      valueGetter: (params) => drugMap[params.row.item_id] ?? `Drug #${params.row.item_id}`,
    },
    {
      field: 'movement_type',
      headerName: 'Type',
      width: 100,
      renderCell: (params) => (
        <Chip label={params.value} size="small" color={movementColor(params.value as string)} />
      ),
    },
    { field: 'qty', headerName: 'Qty', width: 80, type: 'number' },
    {
      field: 'unit_cost',
      headerName: 'Unit cost',
      width: 100,
      valueFormatter: (v) => (v.value != null ? Number(v.value).toFixed(2) : '-'),
    },
    {
      field: 'performed_by',
      headerName: 'By',
      width: 140,
      valueGetter: (params) => params.row.performed_by?.name ?? '-',
    },
    {
      field: 'performed_at',
      headerName: 'When',
      width: 170,
      valueFormatter: (v) => (v.value ? new Date(v.value as string).toLocaleString() : ''),
    },
  ]

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Typography variant="h4">Inventory Movements</Typography>
        <Button variant="contained" startIcon={<Add />} onClick={() => setOpen(true)}>
          Record Movement
        </Button>
      </Box>

      <Box sx={{ height: 500, width: '100%' }}>
        <DataGrid rows={rows} columns={columns} loading={loading} pageSizeOptions={[10, 25, 50]} disableRowSelectionOnClick />
      </Box>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Record Inventory Movement</DialogTitle>
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogContent>
            <Grid container spacing={2} sx={{ mt: 0 }}>
              <Grid item xs={12}>
                <Controller
                  name="item_id"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      select
                      fullWidth
                      label="Drug"
                      error={!!errors.item_id}
                      helperText={errors.item_id?.message}
                    >
                      <MenuItem value={0} disabled>Select drug</MenuItem>
                      {drugs.map((d) => (
                        <MenuItem key={d.id} value={d.id}>{d.name} ({d.sku})</MenuItem>
                      ))}
                    </TextField>
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Controller
                  name="movement_type"
                  control={control}
                  render={({ field }) => (
                    <TextField {...field} select fullWidth label="Movement type">
                      <MenuItem value="IN">IN (receive)</MenuItem>
                      <MenuItem value="OUT">OUT (dispense/use)</MenuItem>
                      <MenuItem value="ADJUST">ADJUST</MenuItem>
                    </TextField>
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Controller
                  name="qty"
                  control={control}
                  render={({ field }) => (
                    <TextField {...field} type="number" fullWidth label="Quantity" error={!!errors.qty} helperText={errors.qty?.message} />
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Controller
                  name="unit_cost"
                  control={control}
                  render={({ field }) => <TextField {...field} type="number" fullWidth label="Unit cost (optional)" inputProps={{ min: 0, step: 0.01 }} />}
                />
              </Grid>
              <Grid item xs={12}>
                <Controller name="notes" control={control} render={({ field }) => <TextField {...field} fullWidth label="Notes" multiline rows={2} />} />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : 'Record'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  )
}
