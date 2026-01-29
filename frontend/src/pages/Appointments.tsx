import { useEffect, useState } from 'react'
import { Box, Typography } from '@mui/material'
import { DataGrid, GridColDef } from '@mui/x-data-grid'
import { api } from '../services/api'
import { Appointment } from '../types'

export default function Appointments() {
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchAppointments()
  }, [])

  const fetchAppointments = async () => {
    try {
      const response = await api.get('/appointments')
      setAppointments(response.data.data || response.data)
      setLoading(false)
    } catch (error) {
      console.error('Failed to fetch appointments', error)
      setLoading(false)
    }
  }

  const columns: GridColDef[] = [
    { field: 'id', headerName: 'ID', width: 80 },
    {
      field: 'patient',
      headerName: 'Patient',
      width: 200,
      valueGetter: (value) => value?.full_name || '',
    },
    {
      field: 'doctor',
      headerName: 'Doctor',
      width: 150,
      valueGetter: (value) => value?.name || '',
    },
    {
      field: 'scheduled_at',
      headerName: 'Scheduled At',
      width: 200,
      valueGetter: (value) => new Date(value).toLocaleString(),
    },
    { field: 'status', headerName: 'Status', width: 150 },
  ]

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Appointments
      </Typography>
      <DataGrid
        rows={appointments}
        columns={columns}
        loading={loading}
        pageSizeOptions={[10, 25, 50]}
        getRowId={(row) => row.id}
      />
    </Box>
  )
}
