export interface User {
  id: number
  name: string
  email: string
  phone?: string
  hospital_id?: number
  status: string
  roles?: Role[]
  permissions?: string[]
  hospital?: Hospital
  theme_preferences?: Record<string, unknown>
}

export interface Role {
  id: number
  name: string
}

export interface Permission {
  id: number
  name: string
}

export interface Hospital {
  id: number
  name: string
  code: string
  logo_path?: string
  address?: string
  phone?: string
  email?: string
}

export interface Patient {
  id: number
  patient_no: string
  first_name: string
  last_name: string
  full_name: string
  dob: string
  gender: 'male' | 'female' | 'other'
  phone?: string
  email?: string
  address?: string
  next_of_kin?: string
  insurance_provider?: string
  insurance_no?: string
  user_id?: number | null
}

export interface Appointment {
  id: number
  patient: Patient
  doctor: { id: number; name: string }
  department: { id: number; name: string }
  scheduled_at: string
  status: string
  reason?: string
}

export interface Queue {
  id: number
  patient: Patient
  department: { id: number; name: string }
  priority: string
  status: string
  checked_in_at?: string
  called_at?: string
}

export interface Encounter {
  id: number
  patient: Patient
  doctor: { id: number; name: string }
  started_at: string
  ended_at?: string
  notes?: string
  diagnosis_text?: string
}

export interface LabOrder {
  id: number
  encounter_id: number
  encounter?: Encounter
  status: string
  priority: string
  items: LabOrderItem[]
}

export interface LabOrderItem {
  id: number
  test_code: string
  test_name: string
  status: string
  result_value?: string
  result_unit?: string
  reference_range?: string
}

export interface Prescription {
  id: number
  encounter_id: number
  status: string
  items: PrescriptionItem[]
}

export interface PrescriptionItem {
  id: number
  drug_id: number
  drug?: Drug
  dose: string
  frequency: string
  duration_days: number
  qty: number
}

export interface Drug {
  id: number
  sku: string
  name: string
  form?: string
  strength?: string
  unit?: string
  reorder_level: number
  stock?: number
}

export interface Invoice {
  id: number
  invoice_no: string
  patient: Patient
  status: string
  total: number
  discount: number
  patient_payable: number
  paid_amount?: number
  items: InvoiceItem[]
  payments: Payment[]
}

export interface InvoiceItem {
  id: number
  description: string
  qty: number
  unit_price: number
  line_total: number
}

export interface Payment {
  id: number
  amount: number
  method: string
  paid_at: string
}

export interface Department {
  id: number
  name: string
  code: string
}

export interface Service {
  id: number
  code: string
  name: string
  category?: string
  price: number
}
