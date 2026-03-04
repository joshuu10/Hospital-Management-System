import { useEffect, useState } from 'react'
import { Box, Typography, Chip } from '@mui/material'
import { DataGrid, GridColDef } from '@mui/x-data-grid'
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
  ]

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Typography variant="h4">Imaging Orders</Typography>
      </Box>
      <Box sx={{ height: 500, width: '100%' }}>
        <DataGrid rows={rows} columns={columns} loading={loading} pageSizeOptions={[10, 25, 50]} disableRowSelectionOnClick />
      </Box>
    </Box>
  )
}
