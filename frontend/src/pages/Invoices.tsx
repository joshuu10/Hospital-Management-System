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
} from '@mui/material'
import { DataGrid, GridColDef } from '@mui/x-data-grid'
import { PictureAsPdf, Payment as PaymentIcon } from '@mui/icons-material'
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

export default function Invoices() {
  const [rows, setRows] = useState<Invoice[]>([])
  const [loading, setLoading] = useState(true)
  const [paymentOpen, setPaymentOpen] = useState(false)
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null)
  const [paymentAmount, setPaymentAmount] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('cash')
  const [paymentRef, setPaymentRef] = useState('')
  const { enqueueSnackbar } = useSnackbar()

  useEffect(() => {
    fetchData()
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
    } catch (err: any) {
      enqueueSnackbar(err.response?.data?.message || 'Failed to download receipt', { variant: 'error' })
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
      .catch((err: any) => {
        enqueueSnackbar(err.response?.data?.message || 'Failed to add payment', { variant: 'error' })
      })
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
    { field: 'total', headerName: 'Total', width: 100, type: 'number', valueFormatter: (v) => Number(v).toFixed(2) },
    { field: 'patient_payable', headerName: 'Payable', width: 100, type: 'number', valueFormatter: (v) => Number(v).toFixed(2) },
    {
      field: 'actions',
      headerName: '',
      width: 140,
      sortable: false,
      renderCell: (params) => (
        <Box>
          {params.row.status !== 'paid' && (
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
      </Box>
      <Box sx={{ height: 500, width: '100%' }}>
        <DataGrid
          rows={rows}
          columns={columns}
          loading={loading}
          pageSizeOptions={[10, 25, 50]}
          disableRowSelectionOnClick
        />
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
    </Box>
  )
}