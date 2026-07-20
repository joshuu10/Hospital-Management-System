export interface ReportDefinition {
  key: string
  title: string
  description: string
}

export interface ReportColumn {
  key: string
  label: string
}

export interface ReportSummary {
  label: string
  value: string | number
}

export interface ReportData {
  summary: ReportSummary[]
  chart: Record<string, string | number>[]
  chart_secondary?: Record<string, string | number>[]
  chart_type: 'line' | 'bar'
  chart_keys: string[]
  x_key?: string
  rows: Record<string, string | number>[]
  columns: ReportColumn[]
  low_stock?: Record<string, string | number>[]
}

export interface ReportFilters {
  start_date: string
  end_date: string
  status?: string
  department_id?: string
  movement_type?: string
  method?: string
  gender?: string
}

export const STATUS_OPTIONS: Record<string, { value: string; label: string }[]> = {
  appointments: [
    { value: '', label: 'All statuses' },
    { value: 'scheduled', label: 'Scheduled' },
    { value: 'checked_in', label: 'Checked in' },
    { value: 'completed', label: 'Completed' },
    { value: 'cancelled', label: 'Cancelled' },
    { value: 'no_show', label: 'No show' },
  ],
  admissions: [
    { value: '', label: 'All statuses' },
    { value: 'admitted', label: 'Admitted' },
    { value: 'discharged', label: 'Discharged' },
    { value: 'transferred', label: 'Transferred' },
  ],
  'lab-orders': [
    { value: '', label: 'All statuses' },
    { value: 'ordered', label: 'Ordered' },
    { value: 'collected', label: 'Collected' },
    { value: 'ready', label: 'Ready' },
    { value: 'released', label: 'Released' },
    { value: 'cancelled', label: 'Cancelled' },
  ],
  'imaging-orders': [
    { value: '', label: 'All statuses' },
    { value: 'ordered', label: 'Ordered' },
    { value: 'in_progress', label: 'In progress' },
    { value: 'completed', label: 'Completed' },
    { value: 'released', label: 'Released' },
  ],
  prescriptions: [
    { value: '', label: 'All statuses' },
    { value: 'active', label: 'Active' },
    { value: 'dispensed', label: 'Dispensed' },
    { value: 'cancelled', label: 'Cancelled' },
  ],
  invoices: [
    { value: '', label: 'All statuses' },
    { value: 'draft', label: 'Draft' },
    { value: 'issued', label: 'Issued' },
    { value: 'part_paid', label: 'Part paid' },
    { value: 'paid', label: 'Paid' },
    { value: 'void', label: 'Void' },
  ],
}

export const MOVEMENT_TYPES = [
  { value: '', label: 'All types' },
  { value: 'IN', label: 'IN' },
  { value: 'OUT', label: 'OUT' },
  { value: 'ADJUST', label: 'ADJUST' },
]

export const PAYMENT_METHODS = [
  { value: '', label: 'All methods' },
  { value: 'cash', label: 'Cash' },
  { value: 'mobile_money', label: 'Mobile Money' },
  { value: 'card', label: 'Card' },
  { value: 'bank', label: 'Bank' },
  { value: 'insurance', label: 'Insurance' },
]

export const GENDER_OPTIONS = [
  { value: '', label: 'All genders' },
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'other', label: 'Other' },
]

export function defaultDateRange(): Pick<ReportFilters, 'start_date' | 'end_date'> {
  const end = new Date()
  const start = new Date()
  start.setDate(end.getDate() - 30)
  return {
    start_date: start.toISOString().slice(0, 10),
    end_date: end.toISOString().slice(0, 10),
  }
}

export function getXAxisKey(data: ReportData): string {
  if (data.x_key) return data.x_key
  const first = data.chart[0]
  if (!first) return 'date'
  if ('date' in first) return 'date'
  if ('status' in first) return 'status'
  if ('description' in first) return 'description'
  return Object.keys(first)[0]
}
