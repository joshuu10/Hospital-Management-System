import { useEffect, useState } from 'react'
import { Box, Button, Typography } from '@mui/material'
import { DataGrid, GridColDef } from '@mui/x-data-grid'
import { useNavigate } from 'react-router-dom'
import AddIcon from '@mui/icons-material/Add'
import { api } from '../../services/api'
import { Patient } from '../../types'

export default function PatientListPage() {
  const [patients, setPatients] = useState<Patient[]>([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    api.get('/patients').then((res) => {
      setPatients(res.data.data)
      setLoading(false)
    })
  }, [])

  const columns: GridColDef[] = [
    { field: 'patient_no', headerName: 'Patient No', width: 150 },
    { field: 'full_name', headerName: 'Name', width: 200 },
    { field: 'dob', headerName: 'Date of Birth', width: 150 },
    { field: 'gender', headerName: 'Gender', width: 100 },
    { field: 'phone', headerName: 'Phone', width: 150 },
  ]

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
        <Typography variant="h4">Patients</Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => navigate('/patients/new')}
        >
          New Patient
        </Button>
      </Box>
      <DataGrid
        rows={patients}
        columns={columns}
        loading={loading}
        pageSizeOptions={[10, 25, 50]}
        onRowClick={(params) => navigate(`/patients/${params.id}/edit`)}
      />
    </Box>
  )
}
