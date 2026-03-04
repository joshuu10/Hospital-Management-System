import { Box, Typography } from '@mui/material'
import { DataGrid, GridColDef } from '@mui/x-data-grid'
import { api } from '../services/api'
import { Encounter } from '../types'
import { useEffect, useState } from 'react'

export default function Encounters() {
  const [encounters, setEncounters] = useState<Encounter[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchEncounters()
  }, [])

  const fetchEncounters = async () => {
    try {
      const response = await api.get('/encounters')
      setEncounters(response.data.data || response.data)
      setLoading(false)
    } catch (error) {
      console.error('Failed to fetch encounters', error)
      setLoading(false)
    }
  }

  const columns: GridColDef<Encounter>[] = [
    {
      field: 'patient',
      headerName: 'Patient',
      width: 200,
      valueGetter: (params) => params.row.patient?.full_name || '',
    },
    {
      field: 'doctor',
      headerName: 'Doctor',
      width: 150,
      valueGetter: (params) => params.row.doctor?.name || '',
    },
    {
      field: 'started_at',
      headerName: 'Started At',
      width: 200,
      valueGetter: (params) => (params.value ? new Date(params.value as string) : null),
      valueFormatter: (params) => {
        const d = params.value as Date | null
        return d ? d.toLocaleString() : ''
      },
    },
    { field: 'diagnosis_text', headerName: 'Diagnosis', width: 300 },
  ]

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Encounters
      </Typography>
      <DataGrid
        rows={encounters}
        columns={columns}
        loading={loading}
        pageSizeOptions={[10, 25, 50]}
        getRowId={(row) => row.id}
      />
    </Box>
  )
}
