import { useEffect, useState } from 'react'
import {
  Box,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Grid,
  IconButton,
} from '@mui/material'
import { DataGrid, GridColDef } from '@mui/x-data-grid'
import { MonitorHeart } from '@mui/icons-material'
import { api } from '../services/api'
import { Encounter } from '../types'
import { useSnackbar } from 'notistack'

export default function Encounters() {
  const [encounters, setEncounters] = useState<Encounter[]>([])
  const [loading, setLoading] = useState(true)
  const [vitalsOpen, setVitalsOpen] = useState(false)
  const [selected, setSelected] = useState<Encounter | null>(null)
  const [vitals, setVitals] = useState({
    temp: '',
    bp_systolic: '',
    bp_diastolic: '',
    pulse: '',
    resp_rate: '',
    spo2: '',
    weight: '',
    height: '',
  })
  const { enqueueSnackbar } = useSnackbar()

  useEffect(() => {
    fetchEncounters()
  }, [])

  const fetchEncounters = async () => {
    try {
      const response = await api.get('/encounters')
      setEncounters(response.data.data || response.data)
    } catch {
      enqueueSnackbar('Failed to fetch encounters', { variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const openVitals = (encounter: Encounter) => {
    setSelected(encounter)
    setVitals({
      temp: '',
      bp_systolic: '',
      bp_diastolic: '',
      pulse: '',
      resp_rate: '',
      spo2: '',
      weight: '',
      height: '',
    })
    setVitalsOpen(true)
  }

  const submitVitals = async () => {
    if (!selected) return
    const payload: Record<string, number> = {}
    Object.entries(vitals).forEach(([key, val]) => {
      const num = parseFloat(val)
      if (!isNaN(num)) payload[key] = num
    })
    if (Object.keys(payload).length === 0) {
      enqueueSnackbar('Enter at least one vital', { variant: 'error' })
      return
    }
    try {
      await api.post(`/encounters/${selected.id}/vitals`, payload)
      enqueueSnackbar('Vitals recorded', { variant: 'success' })
      setVitalsOpen(false)
      setSelected(null)
      fetchEncounters()
    } catch (err: unknown) {
      const message = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed to record vitals'
      enqueueSnackbar(message, { variant: 'error' })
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
    {
      field: 'actions',
      headerName: '',
      width: 60,
      sortable: false,
      renderCell: (params) => (
        <IconButton size="small" title="Record vitals" onClick={() => openVitals(params.row)}>
          <MonitorHeart />
        </IconButton>
      ),
    },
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

      <Dialog open={vitalsOpen} onClose={() => setVitalsOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Record Vitals</DialogTitle>
        <DialogContent>
          {selected && (
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Patient: {selected.patient?.full_name}
            </Typography>
          )}
          <Grid container spacing={2}>
            {(['temp', 'bp_systolic', 'bp_diastolic', 'pulse', 'resp_rate', 'spo2', 'weight', 'height'] as const).map((field) => (
              <Grid item xs={6} key={field}>
                <TextField
                  label={field.replace('_', ' ')}
                  type="number"
                  fullWidth
                  value={vitals[field]}
                  onChange={(e) => setVitals((prev) => ({ ...prev, [field]: e.target.value }))}
                />
              </Grid>
            ))}
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setVitalsOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={submitVitals}>Save</Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}
