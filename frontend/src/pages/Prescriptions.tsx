import { useEffect, useState } from 'react'
import { Box, Button, Typography, Chip } from '@mui/material'
import { DataGrid, GridColDef } from '@mui/x-data-grid'
import { Medication } from '@mui/icons-material'
import { api } from '../services/api'
import { useSnackbar } from 'notistack'

interface PrescriptionRow {
  id: number
  status: string
  encounter?: { patient?: { full_name?: string; first_name?: string; last_name?: string } }
  items?: { length: number }[]
}

export default function Prescriptions() {
  const [rows, setRows] = useState<PrescriptionRow[]>([])
  const [loading, setLoading] = useState(true)
  const { enqueueSnackbar } = useSnackbar()

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const res = await api.get('/prescriptions')
      const d = res.data?.data ?? res.data
      setRows(Array.isArray(d) ? d : [])
    } catch {
      enqueueSnackbar('Failed to fetch prescriptions', { variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const handleDispense = async (id: number) => {
    try {
      await api.post(`/prescriptions/${id}/dispense`)
      enqueueSnackbar('Prescription dispensed', { variant: 'success' })
      fetchData()
    } catch (err: any) {
      const msg = err.response?.data?.message || err.response?.data?.details?.join?.(', ') || 'Failed to dispense'
      enqueueSnackbar(msg, { variant: 'error' })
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
    {
      field: 'status',
      headerName: 'Status',
      width: 120,
      renderCell: (params) => (
        <Chip label={params.value} size="small" color={params.value === 'dispensed' ? 'success' : 'default'} />
      ),
    },
    { field: 'items_count', headerName: 'Items', width: 80, valueGetter: (params) => params.row.items?.length ?? 0 },
    {
      field: 'actions',
      headerName: '',
      width: 110,
      sortable: false,
      renderCell: (params) =>
        params.row.status !== 'dispensed' ? (
          <Button size="small" variant="outlined" startIcon={<Medication />} onClick={() => handleDispense(params.row.id)}>
            Dispense
          </Button>
        ) : null,
    },
  ]

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Typography variant="h4">Prescriptions</Typography>
      </Box>
      <Box sx={{ height: 500, width: '100%' }}>
        <DataGrid rows={rows} columns={columns} loading={loading} pageSizeOptions={[10, 25, 50]} disableRowSelectionOnClick />
      </Box>
    </Box>
  )
}
