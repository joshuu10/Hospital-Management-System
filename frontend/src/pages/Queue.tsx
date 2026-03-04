import { useEffect, useState } from 'react'
import { Box, Typography, Chip } from '@mui/material'
import { DataGrid, GridColDef, GridActionsCellItem } from '@mui/x-data-grid'
import { Call, CheckCircle } from '@mui/icons-material'
import { api } from '../services/api'
import { Queue as QueueType } from '../types'

export default function Queue() {
  const [queues, setQueues] = useState<QueueType[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchQueue()
    const interval = setInterval(fetchQueue, 5000) // Refresh every 5 seconds
    return () => clearInterval(interval)
  }, [])

  const fetchQueue = async () => {
    try {
      const response = await api.get('/queue')
      setQueues(response.data.data || response.data)
      setLoading(false)
    } catch (error) {
      console.error('Failed to fetch queue', error)
      setLoading(false)
    }
  }

  const handleCall = async (id: number) => {
    try {
      await api.post(`/queue/${id}/call`)
      fetchQueue()
    } catch (error) {
      console.error('Failed to call patient', error)
    }
  }

  const handleComplete = async (id: number) => {
    try {
      await api.post(`/queue/${id}/complete`)
      fetchQueue()
    } catch (error) {
      console.error('Failed to complete queue', error)
    }
  }

  const columns: GridColDef<QueueType>[] = [
    {
      field: 'patient',
      headerName: 'Patient',
      width: 200,
      valueGetter: (params) => params.row.patient?.full_name || '',
    },
    {
      field: 'priority',
      headerName: 'Priority',
      width: 120,
      renderCell: (params) => (
        <Chip
          label={params.value}
          color={params.value === 'urgent' ? 'error' : params.value === 'high' ? 'warning' : 'default'}
          size="small"
        />
      ),
    },
    {
      field: 'status',
      headerName: 'Status',
      width: 120,
      renderCell: (params) => (
        <Chip
          label={params.value}
          color={params.value === 'waiting' ? 'warning' : params.value === 'called' ? 'info' : 'success'}
          size="small"
        />
      ),
    },
    {
      field: 'actions',
      type: 'actions',
      headerName: 'Actions',
      width: 150,
      getActions: (params) => [
        <GridActionsCellItem
          icon={<Call />}
          label="Call"
          onClick={() => handleCall(params.id as number)}
          disabled={params.row.status !== 'waiting'}
        />,
        <GridActionsCellItem
          icon={<CheckCircle />}
          label="Complete"
          onClick={() => handleComplete(params.id as number)}
          disabled={params.row.status === 'completed'}
        />,
      ],
    },
  ]

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Patient Queue
      </Typography>
      <DataGrid
        rows={queues}
        columns={columns}
        loading={loading}
        pageSizeOptions={[10, 25, 50]}
        getRowId={(row) => row.id}
      />
    </Box>
  )
}
