import { supabase } from '../lib/supabase';
import {
  Patient, Appointment, MedicalRecord, Diagnosis,
  Invoice, Payment, Prescription, LabOrder, LabResult,
  EmergencyAdmission, Medication, PharmacyDispensing,
  InventoryItem, Room, Department, UserProfile
} from '../types';

// ===== PATIENT SERVICES =====
export const patientService = {
  async getPatient(id: string): Promise<Patient | null> {
    const { data, error } = await supabase
      .from('patients')
      .select('*')
      .eq('id', id)
      .maybeSingle();
    if (error) throw error;
    return data;
  },

  async updatePatient(id: string, updates: Partial<Patient>) {
    const { error } = await supabase
      .from('patients')
      .update(updates)
      .eq('id', id);
    if (error) throw error;
  },

  async searchPatients(query: string) {
    const { data, error } = await supabase
      .from('user_profiles')
      .select('id, full_name, phone')
      .ilike('full_name', `%${query}%`)
      .eq('role', 'patient')
      .limit(10);
    if (error) throw error;
    return data;
  },
};

// ===== APPOINTMENT SERVICES =====
export const appointmentService = {
  async getAppointments(filters?: { doctorId?: string; patientId?: string; status?: string }) {
    let query = supabase.from('appointments').select('*');

    if (filters?.doctorId) query = query.eq('doctor_id', filters.doctorId);
    if (filters?.patientId) query = query.eq('patient_id', filters.patientId);
    if (filters?.status) query = query.eq('status', filters.status);

    const { data, error } = await query.order('appointment_date', { ascending: true });
    if (error) throw error;
    return data;
  },

  async getAppointment(id: string): Promise<Appointment | null> {
    const { data, error } = await supabase
      .from('appointments')
      .select('*')
      .eq('id', id)
      .maybeSingle();
    if (error) throw error;
    return data;
  },

  async createAppointment(appointment: Omit<Appointment, 'id' | 'created_at' | 'updated_at'>) {
    const { data, error } = await supabase
      .from('appointments')
      .insert(appointment)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async updateAppointment(id: string, updates: Partial<Appointment>) {
    const { data, error } = await supabase
      .from('appointments')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async cancelAppointment(id: string) {
    return this.updateAppointment(id, { status: 'cancelled' });
  },

  async getAvailableSlots(doctorId: string, date: string) {
    const { data, error } = await supabase
      .from('appointments')
      .select('appointment_date, duration_minutes')
      .eq('doctor_id', doctorId)
      .gte('appointment_date', `${date}T00:00:00`)
      .lt('appointment_date', `${date}T23:59:59`)
      .eq('status', 'scheduled');
    if (error) throw error;
    return data;
  },
};

// ===== MEDICAL RECORDS SERVICES =====
export const medicalRecordService = {
  async getRecords(patientId: string) {
    const { data, error } = await supabase
      .from('medical_records')
      .select('*')
      .eq('patient_id', patientId)
      .order('visit_date', { ascending: false });
    if (error) throw error;
    return data;
  },

  async getRecord(id: string): Promise<MedicalRecord | null> {
    const { data, error } = await supabase
      .from('medical_records')
      .select('*')
      .eq('id', id)
      .maybeSingle();
    if (error) throw error;
    return data;
  },

  async createRecord(record: Omit<MedicalRecord, 'id' | 'created_at' | 'updated_at' | 'version'>) {
    const { data, error } = await supabase
      .from('medical_records')
      .insert(record)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async updateRecord(id: string, updates: Partial<MedicalRecord>) {
    const { data, error } = await supabase
      .from('medical_records')
      .update({ ...updates, version: (updates.version || 1) + 1 })
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async getDiagnoses(medicalRecordId: string) {
    const { data, error } = await supabase
      .from('diagnoses')
      .select('*')
      .eq('medical_record_id', medicalRecordId);
    if (error) throw error;
    return data;
  },

  async addDiagnosis(diagnosis: Omit<Diagnosis, 'id' | 'created_at'>) {
    const { data, error } = await supabase
      .from('diagnoses')
      .insert(diagnosis)
      .select()
      .single();
    if (error) throw error;
    return data;
  },
};

// ===== BILLING SERVICES =====
export const billingService = {
  async getInvoices(patientId?: string) {
    let query = supabase.from('invoices').select('*');
    if (patientId) query = query.eq('patient_id', patientId);
    const { data, error } = await query.order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  },

  async getInvoice(id: string) {
    const { data, error } = await supabase
      .from('invoices')
      .select('*')
      .eq('id', id)
      .maybeSingle();
    if (error) throw error;
    return data;
  },

  async createInvoice(invoice: Omit<Invoice, 'id' | 'created_at' | 'updated_at'>) {
    const { data, error } = await supabase
      .from('invoices')
      .insert(invoice)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async addInvoiceItem(item: any) {
    const { data, error } = await supabase
      .from('invoice_items')
      .insert(item)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async recordPayment(payment: Omit<Payment, 'id' | 'created_at'>) {
    const { data, error } = await supabase
      .from('payments')
      .insert(payment)
      .select()
      .single();
    if (error) throw error;
    return data;
  },
};

// ===== PRESCRIPTION SERVICES =====
export const prescriptionService = {
  async getPrescriptions(patientId?: string) {
    let query = supabase.from('prescriptions').select('*');
    if (patientId) query = query.eq('patient_id', patientId);
    const { data, error } = await query.order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  },

  async createPrescription(prescription: Omit<Prescription, 'id' | 'created_at' | 'updated_at'>) {
    const { data, error } = await supabase
      .from('prescriptions')
      .insert(prescription)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async updatePrescription(id: string, updates: Partial<Prescription>) {
    const { data, error } = await supabase
      .from('prescriptions')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async getMedications() {
    const { data, error } = await supabase
      .from('medications')
      .select('*')
      .order('name', { ascending: true });
    if (error) throw error;
    return data;
  },

  async dispenseMedication(dispensing: Omit<PharmacyDispensing, 'id' | 'created_at'>) {
    const { data, error } = await supabase
      .from('pharmacy_dispensing')
      .insert(dispensing)
      .select()
      .single();
    if (error) throw error;

    const prescription = await supabase
      .from('prescriptions')
      .select('quantity')
      .eq('id', dispensing.prescription_id)
      .maybeSingle();

    if (prescription.data && prescription.data.quantity <= dispensing.quantity_dispensed) {
      await this.updatePrescription(dispensing.prescription_id, { status: 'completed' });
    }

    return data;
  },
};

// ===== LABORATORY SERVICES =====
export const labService = {
  async getLabOrders(patientId?: string) {
    let query = supabase.from('lab_orders').select('*');
    if (patientId) query = query.eq('patient_id', patientId);
    const { data, error } = await query.order('order_date', { ascending: false });
    if (error) throw error;
    return data;
  },

  async createLabOrder(order: Omit<LabOrder, 'id' | 'created_at' | 'updated_at'>) {
    const { data, error } = await supabase
      .from('lab_orders')
      .insert(order)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async getLabResults(orderId: string) {
    const { data, error } = await supabase
      .from('lab_results')
      .select('*')
      .eq('lab_order_id', orderId);
    if (error) throw error;
    return data;
  },

  async addLabResult(result: Omit<LabResult, 'id' | 'created_at'>) {
    const { data, error } = await supabase
      .from('lab_results')
      .insert(result)
      .select()
      .single();
    if (error) throw error;

    await supabase
      .from('lab_orders')
      .update({ status: 'completed' })
      .eq('id', result.lab_order_id);

    return data;
  },

  async getTestTypes() {
    const { data, error } = await supabase
      .from('lab_test_types')
      .select('*')
      .order('name', { ascending: true });
    if (error) throw error;
    return data;
  },
};

// ===== EMERGENCY SERVICES =====
export const emergencyService = {
  async getEmergencyQueue() {
    const { data, error } = await supabase
      .from('emergency_admissions')
      .select('*')
      .in('current_status', ['waiting', 'in_treatment'])
      .order('admission_time', { ascending: true });
    if (error) throw error;
    return data;
  },

  async admitEmergency(admission: Omit<EmergencyAdmission, 'id' | 'created_at' | 'updated_at'>) {
    const { data, error } = await supabase
      .from('emergency_admissions')
      .insert(admission)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async updateEmergencyStatus(id: string, updates: Partial<EmergencyAdmission>) {
    const { data, error } = await supabase
      .from('emergency_admissions')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },
};

// ===== INVENTORY SERVICES =====
export const inventoryService = {
  async getItems() {
    const { data, error } = await supabase
      .from('inventory_items')
      .select('*')
      .order('name', { ascending: true });
    if (error) throw error;
    return data;
  },

  async getLowStockItems() {
    const { data, error } = await supabase
      .from('inventory_items')
      .select('*')
      .filter('quantity_on_hand', 'lte', 'reorder_level');
    if (error) throw error;
    return data;
  },
};

// ===== STAFF SERVICES =====
export const staffService = {
  async getStaff(department?: string) {
    let query = supabase.from('user_profiles').select('*');
    if (department) query = query.eq('department_id', department);
    query = query.in('role', ['doctor', 'nurse', 'lab_tech', 'pharmacist']);
    const { data, error } = await query.order('full_name', { ascending: true });
    if (error) throw error;
    return data;
  },

  async getDoctors(department?: string) {
    let query = supabase.from('user_profiles').select('*').eq('role', 'doctor');
    if (department) query = query.eq('department_id', department);
    const { data, error } = await query.order('full_name', { ascending: true });
    if (error) throw error;
    return data;
  },
};

// ===== DEPARTMENT SERVICES =====
export const departmentService = {
  async getDepartments() {
    const { data, error } = await supabase
      .from('departments')
      .select('*')
      .order('name', { ascending: true });
    if (error) throw error;
    return data;
  },
};
