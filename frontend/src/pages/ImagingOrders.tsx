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
  IconButton,
} from '@mui/material'
import { DataGrid, GridColDef } from '@mui/x-data-grid'
import { Description } from '@mui/icons-material'
import { api } from '../services/api'
import { useSnackbar } from 'notistack'

interface ImagingRow {
  id: number
  modality: string
  body_part: string
  status: string
  encounter?: { patient?: { full_name?: string; first_name?: string; last_name?: string } }
}

export default function ImagingOrders() {
  const [rows, setRows] = useState<ImagingRow[]>([])
  const [loading, setLoading] = useState(true)
  const [reportOpen, setReportOpen] = useState(false)
  const [selected, setSelected] = useState<ImagingRow | null>(null)
  const [reportSummary, setReportSummary] = useState('')
  const { enqueueSnackbar } = useSnackbar()

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const res = await api.get('/imaging-orders')
      const d = res.data?.data ?? res.data
      setRows(Array.isArray(d) ? d : [])
    } catch {
      enqueueSnackbar('Failed to fetch imaging orders', { variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const submitReport = async () => {
    if (!selected || !reportSummary.trim()) {
      enqueueSnackbar('Enter a report summary', { variant: 'error' })
      return
    }
    try {
      await api.post(`/imaging-orders/${selected.id}/report`, { report_summary: reportSummary })
      enqueueSnackbar('Report submitted', { variant: 'success' })
      setReportOpen(false)
      setSelected(null)
      setReportSummary('')
      fetchData()
    } catch (err: unknown) {
      const message = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed to submit report'
      enqueueSnackbar(message, { variant: 'error' })
    }
  }

  const columns: GridColDef[] = [
    { field: 'id', headerName: 'ID', width: 70 },
    {
      field: 'patient',
      headerName: 'Patient',
      flex: 1,
      valueGetter: (params) =>
        params.row.encounter?.patient?.full_name ?? [params.row.encounter?.patient?.first_name, params.row.encounter?.patient?.last_name].filter(Boolean).join(' ') ?? '-',
    },
    { field: 'modality', headerName: 'Modality', width: 120 },
    { field: 'body_part', headerName: 'Body part', width: 120 },
    {
      field: 'status',
      headerName: 'Status',
      width: 110,
      renderCell: (params) => (
        <Chip label={params.value} size="small" color={params.value === 'released' ? 'success' : 'default'} />
      ),
    },
    {
      field: 'actions',
      headerName: '',
      width: 60,
      sortable: false,
      renderCell: (params) =>
        params.row.status !== 'released' ? (
          <IconButton
            size="small"
            title="Add report"
            onClick={() => {
              setSelected(params.row)
              setReportSummary('')
              setReportOpen(true)
            }}
          >
            <Description />
          </IconButton>
        ) : null,
    },
  ]

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Typography variant="h4">Imaging Orders</Typography>
      </Box>
      <Box sx={{ height: 500, width: '100%' }}>
        <DataGrid rows={rows} columns={columns} loading={loading} pageSizeOptions={[10, 25, 50]} disableRowSelectionOnClick />
      </Box>

      <Dialog open={reportOpen} onClose={() => setReportOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Imaging Report</DialogTitle>
        <DialogContent>
          <TextField
            label="Report summary"
            fullWidth
            multiline
            rows={6}
            margin="normal"
            value={reportSummary}
            onChange={(e) => setReportSummary(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setReportOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={submitReport}>Submit report</Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}
