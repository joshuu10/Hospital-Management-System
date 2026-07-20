import { useEffect, useState } from 'react'
import {
  Box,
  Button,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
} from '@mui/material'
import { DataGrid, GridColDef } from '@mui/x-data-grid'
import { Add } from '@mui/icons-material'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { api } from '../services/api'
import { useSnackbar } from 'notistack'

const PAYMENT_METHODS = [
  { value: 'cash', label: 'Cash' },
  { value: 'mobile_money', label: 'Mobile Money' },
  { value: 'card', label: 'Card' },
  { value: 'bank', label: 'Bank' },
  { value: 'insurance', label: 'Insurance' },
]

const schema = z.object({
  invoice_id: z.coerce.number().min(1, 'Select an invoice'),
  amount: z.coerce.number().min(0.01, 'Enter amount'),
  method: z.string().min(1),
  reference_no: z.string().optional(),
})

type FormData = z.infer<typeof schema>

interface PaymentRow {
  id: number
  invoice_id: number
  amount: number
  method: string
  paid_at?: string
  reference_no?: string
  received_by?: { name: string }
}

interface InvoiceOption {
  id: number
  invoice_no: string
  patient_payable: number
  paid_amount?: number
  status: string
}

export default function Payments() {
  const [rows, setRows] = useState<PaymentRow[]>([])
  const [invoices, setInvoices] = useState<InvoiceOption[]>([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const { enqueueSnackbar } = useSnackbar()

  const invoiceMap = Object.fromEntries(invoices.map((i) => [i.id, i.invoice_no]))

  const { control, handleSubmit, reset, setValue, watch, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      invoice_id: 0,
      amount: 0,
      method: 'cash',
      reference_no: '',
    },
  })

  const selectedInvoiceId = watch('invoice_id')

  useEffect(() => {
    fetchData()
    fetchInvoices()
  }, [])

  useEffect(() => {
    const inv = invoices.find((i) => i.id === Number(selectedInvoiceId))
    if (inv) {
      const balance = inv.patient_payable - (inv.paid_amount ?? 0)
      if (balance > 0) setValue('amount', balance)
    }
  }, [selectedInvoiceId, invoices, setValue])

  const fetchData = async () => {
    try {
      const res = await api.get('/payments')
      const d = res.data?.data ?? res.data
      setRows(Array.isArray(d) ? d : [])
    } catch {
      enqueueSnackbar('Failed to fetch payments', { variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const fetchInvoices = async () => {
    try {
      const res = await api.get('/invoices')
      const d = res.data?.data ?? res.data
      setInvoices(
        (Array.isArray(d) ? d : []).filter((i: InvoiceOption) => i.status !== 'paid' && i.status !== 'void')
      )
    } catch {
      // ignore
    }
  }

  const onSubmit = async (data: FormData) => {
    try {
      await api.post('/payments', {
        invoice_id: data.invoice_id,
        amount: data.amount,
        method: data.method,
        reference_no: data.reference_no || undefined,
      })
      enqueueSnackbar('Payment recorded', { variant: 'success' })
      setOpen(false)
      reset()
      fetchData()
      fetchInvoices()
    } catch (err: unknown) {
      const message = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed to record payment'
      enqueueSnackbar(message, { variant: 'error' })
    }
  }

  const columns: GridColDef[] = [
    { field: 'id', headerName: 'ID', width: 70 },
    {
      field: 'invoice_id',
      headerName: 'Invoice',
      width: 140,
      valueGetter: (params) => invoiceMap[params.row.invoice_id] ?? `#${params.row.invoice_id}`,
    },
    {
      field: 'amount',
      headerName: 'Amount',
      width: 110,
      type: 'number',
      valueFormatter: (v) => Number(v.value).toFixed(2),
    },
    { field: 'method', headerName: 'Method', width: 120 },
    { field: 'reference_no', headerName: 'Reference', width: 140 },
    {
      field: 'received_by',
      headerName: 'Received by',
      width: 150,
      valueGetter: (params) => params.row.received_by?.name ?? '-',
    },
    {
      field: 'paid_at',
      headerName: 'Paid at',
      width: 170,
      valueFormatter: (v) => (v.value ? new Date(v.value as string).toLocaleString() : ''),
    },
  ]

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Typography variant="h4">Payments</Typography>
        <Button variant="contained" startIcon={<Add />} onClick={() => setOpen(true)}>
          Record Payment
        </Button>
      </Box>

      <Box sx={{ height: 500, width: '100%' }}>
        <DataGrid rows={rows} columns={columns} loading={loading} pageSizeOptions={[10, 25, 50]} disableRowSelectionOnClick />
      </Box>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Record Payment</DialogTitle>
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogContent>
            <Controller
              name="invoice_id"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  select
                  fullWidth
                  margin="normal"
                  label="Invoice"
                  error={!!errors.invoice_id}
                  helperText={errors.invoice_id?.message}
                >
                  <MenuItem value={0} disabled>Select invoice</MenuItem>
                  {invoices.map((i) => (
                    <MenuItem key={i.id} value={i.id}>
                      {i.invoice_no} · balance {(i.patient_payable - (i.paid_amount ?? 0)).toFixed(2)}
                    </MenuItem>
                  ))}
                </TextField>
              )}
            />
            <Controller
              name="amount"
              control={control}
              render={({ field }) => (
                <TextField {...field} type="number" fullWidth margin="normal" label="Amount" error={!!errors.amount} helperText={errors.amount?.message} inputProps={{ min: 0, step: 0.01 }} />
              )}
            />
            <Controller
              name="method"
              control={control}
              render={({ field }) => (
                <TextField {...field} select fullWidth margin="normal" label="Method">
                  {PAYMENT_METHODS.map((m) => (
                    <MenuItem key={m.value} value={m.value}>{m.label}</MenuItem>
                  ))}
                </TextField>
              )}
            />
            <Controller
              name="reference_no"
              control={control}
              render={({ field }) => <TextField {...field} fullWidth margin="normal" label="Reference (optional)" />}
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : 'Record'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  )
}
