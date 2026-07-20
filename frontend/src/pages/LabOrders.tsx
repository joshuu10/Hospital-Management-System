import { useEffect, useState } from 'react'
import {
  Box,
  Typography,
  Chip,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Stack,
} from '@mui/material'
import { DataGrid, GridColDef } from '@mui/x-data-grid'
import { api } from '../services/api'
import { LabOrder } from '../types'
import { useSnackbar } from 'notistack'

interface LabItem {
  id: number
  test_name: string
  result_value?: string
  result_unit?: string
  reference_range?: string
  remarks?: string
}

export default function LabOrders() {
  const [orders, setOrders] = useState<LabOrder[]>([])
  const [loading, setLoading] = useState(true)
  const [resultsOpen, setResultsOpen] = useState(false)
  const [selectedOrder, setSelectedOrder] = useState<LabOrder | null>(null)
  const [itemResults, setItemResults] = useState<Record<number, Partial<LabItem>>>({})
  const { enqueueSnackbar } = useSnackbar()

  useEffect(() => {
    fetchOrders()
  }, [])

  const fetchOrders = async () => {
    try {
      const response = await api.get('/lab-orders')
      setOrders(response.data.data || response.data)
    } catch {
      enqueueSnackbar('Failed to fetch lab orders', { variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const runAction = async (id: number, action: string, body?: object) => {
    try {
      await api.post(`/lab-orders/${id}/${action}`, body)
      enqueueSnackbar(`Lab order ${action.replace('-', ' ')}`, { variant: 'success' })
      fetchOrders()
    } catch (err: unknown) {
      const message = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Action failed'
      enqueueSnackbar(message, { variant: 'error' })
    }
  }

  const openResults = (order: LabOrder) => {
    setSelectedOrder(order)
    const initial: Record<number, Partial<LabItem>> = {}
    ;(order.items ?? []).forEach((item: LabItem) => {
      initial[item.id] = {
        result_value: item.result_value ?? '',
        result_unit: item.result_unit ?? '',
        reference_range: item.reference_range ?? '',
        remarks: item.remarks ?? '',
      }
    })
    setItemResults(initial)
    setResultsOpen(true)
  }

  const submitResults = async () => {
    if (!selectedOrder) return
    const items = (selectedOrder.items ?? []).map((item: LabItem) => ({
      id: item.id,
      result_value: itemResults[item.id]?.result_value ?? '',
      result_unit: itemResults[item.id]?.result_unit || undefined,
      reference_range: itemResults[item.id]?.reference_range || undefined,
      remarks: itemResults[item.id]?.remarks || undefined,
    }))
    await runAction(selectedOrder.id, 'results', { items })
    setResultsOpen(false)
    setSelectedOrder(null)
  }

  const columns: GridColDef[] = [
    { field: 'id', headerName: 'ID', width: 80 },
    {
      field: 'patient',
      headerName: 'Patient',
      flex: 1,
      valueGetter: (params) => params.row.encounter?.patient?.full_name ?? '-',
    },
    { field: 'priority', headerName: 'Priority', width: 100 },
    {
      field: 'status',
      headerName: 'Status',
      width: 120,
      renderCell: (params) => (
        <Chip label={params.value} size="small" color={params.value === 'released' ? 'success' : 'default'} />
      ),
    },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 320,
      sortable: false,
      renderCell: (params) => {
        const status = params.row.status as string
        return (
          <Stack direction="row" spacing={0.5}>
            {status === 'pending' && (
              <Button size="small" onClick={() => runAction(params.row.id, 'collect')}>Collect</Button>
            )}
            {(status === 'collected' || status === 'pending') && (
              <Button size="small" onClick={() => openResults(params.row)}>Results</Button>
            )}
            {status === 'ready' && (
              <>
                <Button size="small" onClick={() => runAction(params.row.id, 'verify')}>Verify</Button>
                <Button size="small" onClick={() => runAction(params.row.id, 'release')}>Release</Button>
              </>
            )}
          </Stack>
        )
      },
    },
  ]

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Lab Orders
      </Typography>
      <DataGrid
        rows={orders}
        columns={columns}
        loading={loading}
        pageSizeOptions={[10, 25, 50]}
        getRowId={(row) => row.id}
        autoHeight
      />

      <Dialog open={resultsOpen} onClose={() => setResultsOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>Enter Lab Results</DialogTitle>
        <DialogContent>
          {(selectedOrder?.items ?? []).map((item: LabItem) => (
            <Box key={item.id} sx={{ mb: 2, p: 2, border: 1, borderColor: 'divider', borderRadius: 1 }}>
              <Typography variant="subtitle2" gutterBottom>{item.test_name}</Typography>
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                <TextField
                  label="Result"
                  size="small"
                  value={itemResults[item.id]?.result_value ?? ''}
                  onChange={(e) => setItemResults((prev) => ({ ...prev, [item.id]: { ...prev[item.id], result_value: e.target.value } }))}
                />
                <TextField
                  label="Unit"
                  size="small"
                  value={itemResults[item.id]?.result_unit ?? ''}
                  onChange={(e) => setItemResults((prev) => ({ ...prev, [item.id]: { ...prev[item.id], result_unit: e.target.value } }))}
                />
                <TextField
                  label="Reference range"
                  size="small"
                  value={itemResults[item.id]?.reference_range ?? ''}
                  onChange={(e) => setItemResults((prev) => ({ ...prev, [item.id]: { ...prev[item.id], reference_range: e.target.value } }))}
                />
                <TextField
                  label="Remarks"
                  size="small"
                  value={itemResults[item.id]?.remarks ?? ''}
                  onChange={(e) => setItemResults((prev) => ({ ...prev, [item.id]: { ...prev[item.id], remarks: e.target.value } }))}
                />
              </Stack>
            </Box>
          ))}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setResultsOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={submitResults}>Save results</Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}
