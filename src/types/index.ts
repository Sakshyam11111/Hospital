export type UserRole = 'admin' | 'doctor' | 'nurse' | 'receptionist' | 'lab_tech' | 'pharmacist' | 'patient';

export interface UserProfile {
  id: string;
  full_name: string;
  phone?: string;
  avatar_url?: string;
  role: UserRole;
  department_id?: string;
  license_number?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Department {
  id: string;
  name: string;
  description?: string;
  head_id?: string;
  budget?: number;
  created_at: string;
  updated_at: string;
}

export interface Patient {
  id: string;
  date_of_birth?: string;
  gender?: 'M' | 'F' | 'O' | 'Prefer not to say';
  blood_type?: string;
  allergies?: string;
  emergency_contact_name?: string;
  emergency_contact_phone?: string;
  address?: string;
  city?: string;
  state?: string;
  zip_code?: string;
  insurance_provider?: string;
  insurance_policy_number?: string;
  insurance_group_number?: string;
  created_at: string;
  updated_at: string;
}

export interface Appointment {
  id: string;
  patient_id: string;
  doctor_id: string;
  department_id: string;
  appointment_date: string;
  duration_minutes: number;
  status: 'scheduled' | 'completed' | 'no_show' | 'cancelled';
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface MedicalRecord {
  id: string;
  patient_id: string;
  visit_date: string;
  doctor_id: string;
  chief_complaint?: string;
  findings?: string;
  diagnosis?: string;
  treatment_plan?: string;
  vital_signs_bp?: string;
  vital_signs_hr?: number;
  vital_signs_temp?: number;
  vital_signs_rr?: number;
  version: number;
  created_at: string;
  updated_at: string;
}

export interface Diagnosis {
  id: string;
  medical_record_id: string;
  icd10_code: string;
  description?: string;
  created_at: string;
}

export interface Invoice {
  id: string;
  patient_id: string;
  appointment_id?: string;
  total_amount: number;
  paid_amount: number;
  status: 'draft' | 'pending' | 'paid' | 'overdue' | 'cancelled';
  due_date?: string;
  created_at: string;
  updated_at: string;
}

export interface InvoiceItem {
  id: string;
  invoice_id: string;
  description: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  created_at: string;
}

export interface Payment {
  id: string;
  invoice_id: string;
  amount: number;
  payment_method: 'cash' | 'credit_card' | 'insurance' | 'check';
  status: 'pending' | 'completed' | 'failed';
  transaction_id?: string;
  created_at: string;
}

export interface InsuranceClaim {
  id: string;
  invoice_id: string;
  claim_number?: string;
  status: 'submitted' | 'approved' | 'denied' | 'paid';
  approved_amount?: number;
  created_at: string;
  updated_at: string;
}

export interface Medication {
  id: string;
  name: string;
  dosage?: string;
  unit_price?: number;
  stock_quantity: number;
  reorder_level: number;
  manufacturer?: string;
  created_at: string;
  updated_at: string;
}

export interface Prescription {
  id: string;
  patient_id: string;
  doctor_id: string;
  medication_id: string;
  dosage: string;
  frequency: string;
  duration_days?: number;
  quantity: number;
  status: 'active' | 'completed' | 'cancelled';
  created_at: string;
  updated_at: string;
}

export interface PharmacyDispensing {
  id: string;
  prescription_id: string;
  dispensed_by: string;
  dispensed_date: string;
  quantity_dispensed: number;
  expiry_date?: string;
  batch_number?: string;
  created_at: string;
}

export interface LabTestType {
  id: string;
  name: string;
  description?: string;
  code: string;
  price?: number;
  reference_range?: string;
  turnaround_hours: number;
  created_at: string;
}

export interface LabOrder {
  id: string;
  patient_id: string;
  doctor_id: string;
  lab_test_id: string;
  order_date: string;
  sample_received_date?: string;
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  priority: 'routine' | 'urgent';
  created_at: string;
  updated_at: string;
}

export interface LabResult {
  id: string;
  lab_order_id: string;
  result_value: string;
  reference_range?: string;
  status: 'normal' | 'abnormal' | 'critical';
  notes?: string;
  result_date: string;
  created_at: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  category: 'equipment' | 'supplies' | 'surgical' | 'medications';
  quantity_on_hand: number;
  reorder_level: number;
  unit_price?: number;
  supplier?: string;
  last_restock_date?: string;
  created_at: string;
  updated_at: string;
}

export interface InventoryTransaction {
  id: string;
  inventory_item_id: string;
  transaction_type: 'in' | 'out' | 'adjustment';
  quantity_change: number;
  reason?: string;
  created_at: string;
}

export interface Room {
  id: string;
  room_number: string;
  floor: number;
  room_type: 'general' | 'icu' | 'isolation' | 'surgery';
  beds: number;
  available_beds: number;
  department_id: string;
  created_at: string;
}

export interface EmergencyAdmission {
  id: string;
  patient_id: string;
  admission_time: string;
  discharge_time?: string;
  triage_level: '1-critical' | '2-emergent' | '3-urgent' | '4-less_urgent' | '5-minor';
  chief_complaint: string;
  assigned_doctor_id?: string;
  assigned_nurse_id?: string;
  current_status: 'waiting' | 'in_treatment' | 'admitted' | 'discharged' | 'transferred';
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface AuditLog {
  id: string;
  user_id?: string;
  action: 'view' | 'create' | 'update' | 'delete';
  table_name: string;
  record_id?: string;
  old_values?: Record<string, any>;
  new_values?: Record<string, any>;
  created_at: string;
}

export interface AuthState {
  user: UserProfile | null;
  loading: boolean;
  error: string | null;
}
