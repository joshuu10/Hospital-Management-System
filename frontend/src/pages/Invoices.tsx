import { useEffect, useState } from 'react'
import {
  Box,
  Button,
  Typography,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Grid,
} from '@mui/material'
import { DataGrid, GridColDef } from '@mui/x-data-grid'
import { PictureAsPdf, Payment as PaymentIcon, Add, Send } from '@mui/icons-material'
import { api } from '../services/api'
import { useSnackbar } from 'notistack'
import { Invoice } from '../types'

const PAYMENT_METHODS = [
  { value: 'cash', label: 'Cash' },
  { value: 'mobile_money', label: 'Mobile Money' },
  { value: 'card', label: 'Card' },
  { value: 'bank', label: 'Bank' },
  { value: 'insurance', label: 'Insurance' },
]

const ITEM_TYPES = ['service', 'lab', 'imaging', 'drug', 'other']

interface InvoiceLine {
  item_type: string
  description: string
  qty: number
  unit_price: number
}

interface PatientOption {
  id: number
  label: string
}

export default function Invoices() {
  const [rows, setRows] = useState<Invoice[]>([])
  const [loading, setLoading] = useState(true)
  const [paymentOpen, setPaymentOpen] = useState(false)
  const [createOpen, setCreateOpen] = useState(false)
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null)
  const [paymentAmount, setPaymentAmount] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('cash')
  const [paymentRef, setPaymentRef] = useState('')
  const [patients, setPatients] = useState<PatientOption[]>([])
  const [patientId, setPatientId] = useState(0)
  const [lines, setLines] = useState<InvoiceLine[]>([
    { item_type: 'service', description: '', qty: 1, unit_price: 0 },
  ])
  const { enqueueSnackbar } = useSnackbar()

  useEffect(() => {
    fetchData()
    fetchPatients()
  }, [])

  const fetchData = async () => {
    try {
      const res = await api.get('/invoices')
      const d = res.data?.data ?? res.data
      setRows(Array.isArray(d) ? d : [])
    } catch {
      enqueueSnackbar('Failed to fetch invoices', { variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const fetchPatients = async () => {
    try {
      const res = await api.get('/patients')
      const d = res.data?.data ?? res.data
      setPatients(
        (Array.isArray(d) ? d : []).map((p: { id: number; full_name?: string; first_name?: string; last_name?: string }) => ({
          id: p.id,
          label: p.full_name ?? [p.first_name, p.last_name].filter(Boolean).join(' '),
        }))
      )
    } catch {
      // ignore
    }
  }

  const handleDownloadReceipt = async (invoice: Invoice) => {
    try {
      const response = await api.get(`/invoices/${invoice.id}/receipt`, { responseType: 'blob' })
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `receipt-${invoice.invoice_no}.pdf`)
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(url)
      enqueueSnackbar('Receipt downloaded', { variant: 'success' })
    } catch (err: unknown) {
      const message = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed to download receipt'
      enqueueSnackbar(message, { variant: 'error' })
    }
  }

  const handleAddPayment = () => {
    if (!selectedInvoice) return
    const amount = parseFloat(paymentAmount)
    if (isNaN(amount) || amount <= 0) {
      enqueueSnackbar('Enter a valid amount', { variant: 'error' })
      return
    }
    api
      .post(`/invoices/${selectedInvoice.id}/payment`, {
        amount,
        method: paymentMethod,
        reference_no: paymentRef || undefined,
      })
      .then(() => {
        enqueueSnackbar('Payment recorded', { variant: 'success' })
        setPaymentOpen(false)
        setSelectedInvoice(null)
        setPaymentAmount('')
        setPaymentRef('')
        fetchData()
      })
      .catch((err: unknown) => {
        const message = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed to add payment'
        enqueueSnackbar(message, { variant: 'error' })
      })
  }

  const handleIssue = async (invoice: Invoice) => {
    try {
      await api.post(`/invoices/${invoice.id}/issue`)
      enqueueSnackbar('Invoice issued', { variant: 'success' })
      fetchData()
    } catch (err: unknown) {
      const message = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed to issue invoice'
      enqueueSnackbar(message, { variant: 'error' })
    }
  }

  const handleCreateInvoice = async () => {
    if (!patientId) {
      enqueueSnackbar('Select a patient', { variant: 'error' })
      return
    }
    const validLines = lines.filter((l) => l.description.trim() && l.qty > 0)
    if (validLines.length === 0) {
      enqueueSnackbar('Add at least one line item', { variant: 'error' })
      return
    }
    try {
      await api.post('/invoices', {
        patient_id: patientId,
        items: validLines,
      })
      enqueueSnackbar('Invoice created', { variant: 'success' })
      setCreateOpen(false)
      setPatientId(0)
      setLines([{ item_type: 'service', description: '', qty: 1, unit_price: 0 }])
      fetchData()
    } catch (err: unknown) {
      const message = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed to create invoice'
      enqueueSnackbar(message, { variant: 'error' })
    }
  }

  const columns: GridColDef[] = [
    { field: 'invoice_no', headerName: 'Invoice No', width: 140 },
    {
      field: 'patient',
      headerName: 'Patient',
      flex: 1,
      valueGetter: (params) => {
        const p = params.row.patient
        return (p?.full_name ?? [p?.first_name, p?.last_name].filter(Boolean).join(' ')) || '-'
      },
    },
    { field: 'status', headerName: 'Status', width: 110, renderCell: (params) => <Chip label={params.value} size="small" color={params.value === 'paid' ? 'success' : params.value === 'part_paid' ? 'warning' : 'default'} /> },
    { field: 'total', headerName: 'Total', width: 100, type: 'number', valueFormatter: (v) => Number(v.value).toFixed(2) },
    { field: 'patient_payable', headerName: 'Payable', width: 100, type: 'number', valueFormatter: (v) => Number(v.value).toFixed(2) },
    {
      field: 'actions',
      headerName: '',
      width: 180,
      sortable: false,
      renderCell: (params) => (
        <Box>
          {params.row.status === 'draft' && (
            <IconButton size="small" title="Issue invoice" onClick={() => handleIssue(params.row)}>
              <Send />
            </IconButton>
          )}
          {params.row.status !== 'paid' && params.row.status !== 'draft' && (
            <IconButton size="small" title="Add payment" onClick={() => { setSelectedInvoice(params.row); setPaymentAmount(String(params.row.patient_payable - (params.row.paid_amount ?? 0))); setPaymentOpen(true); }}>
              <PaymentIcon />
            </IconButton>
          )}
          <IconButton size="small" title="Download receipt" onClick={() => handleDownloadReceipt(params.row)}>
            <PictureAsPdf />
          </IconButton>
        </Box>
      ),
    },
  ]

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Typography variant="h4">Invoices</Typography>
        <Button variant="contained" startIcon={<Add />} onClick={() => setCreateOpen(true)}>
          New Invoice
        </Button>
      </Box>
      <Box sx={{ height: 500, width: '100%' }}>
        <DataGrid rows={rows} columns={columns} loading={loading} pageSizeOptions={[10, 25, 50]} disableRowSelectionOnClick />
      </Box>

      <Dialog open={paymentOpen} onClose={() => { setPaymentOpen(false); setSelectedInvoice(null); }} maxWidth="xs" fullWidth>
        <DialogTitle>Add Payment</DialogTitle>
        <DialogContent>
          {selectedInvoice && (
            <Box sx={{ pt: 1 }}>
              <Typography variant="body2" color="text.secondary">Invoice: {selectedInvoice.invoice_no} · Balance: {(selectedInvoice.patient_payable - (selectedInvoice.paid_amount ?? 0)).toFixed(2)}</Typography>
              <TextField label="Amount" type="number" fullWidth margin="normal" value={paymentAmount} onChange={(e) => setPaymentAmount(e.target.value)} inputProps={{ min: 0, step: 0.01 }} />
              <TextField select label="Method" fullWidth margin="normal" value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
                {PAYMENT_METHODS.map((m) => (
                  <MenuItem key={m.value} value={m.value}>{m.label}</MenuItem>
                ))}
              </TextField>
              <TextField label="Reference" fullWidth margin="normal" value={paymentRef} onChange={(e) => setPaymentRef(e.target.value)} />
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPaymentOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleAddPayment}>Record payment</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={createOpen} onClose={() => setCreateOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>New Invoice</DialogTitle>
        <DialogContent>
          <TextField select label="Patient" fullWidth margin="normal" value={patientId} onChange={(e) => setPatientId(Number(e.target.value))}>
            <MenuItem value={0} disabled>Select patient</MenuItem>
            {patients.map((p) => <MenuItem key={p.id} value={p.id}>{p.label}</MenuItem>)}
          </TextField>
          {lines.map((line, idx) => (
            <Grid container spacing={1} key={idx} sx={{ mb: 1 }}>
              <Grid item xs={12} sm={3}>
                <TextField select label="Type" fullWidth size="small" value={line.item_type} onChange={(e) => {
                  const next = [...lines]
                  next[idx] = { ...next[idx], item_type: e.target.value }
                  setLines(next)
                }}>
                  {ITEM_TYPES.map((t) => <MenuItem key={t} value={t}>{t}</MenuItem>)}
                </TextField>
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField label="Description" fullWidth size="small" value={line.description} onChange={(e) => {
                  const next = [...lines]
                  next[idx] = { ...next[idx], description: e.target.value }
                  setLines(next)
                }} />
              </Grid>
              <Grid item xs={6} sm={2}>
                <TextField label="Qty" type="number" fullWidth size="small" value={line.qty} onChange={(e) => {
                  const next = [...lines]
                  next[idx] = { ...next[idx], qty: Number(e.target.value) }
                  setLines(next)
                }} />
              </Grid>
              <Grid item xs={6} sm={3}>
                <TextField label="Unit price" type="number" fullWidth size="small" value={line.unit_price} onChange={(e) => {
                  const next = [...lines]
                  next[idx] = { ...next[idx], unit_price: Number(e.target.value) }
                  setLines(next)
                }} />
              </Grid>
            </Grid>
          ))}
          <Button size="small" onClick={() => setLines([...lines, { item_type: 'service', description: '', qty: 1, unit_price: 0 }])}>
            Add line
          </Button>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreateOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleCreateInvoice}>Create</Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}
