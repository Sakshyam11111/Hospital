/*
  # Create Billing, Pharmacy, and Laboratory Tables

  1. New Tables
    - `invoices` - Billing and invoices
      - `id` (uuid, primary key)
      - `patient_id` (uuid, references patients)
      - `appointment_id` (uuid, references appointments)
      - `total_amount` (numeric)
      - `paid_amount` (numeric)
      - `status` (text: 'draft', 'pending', 'paid', 'overdue', 'cancelled')
      - `due_date` (date)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

    - `invoice_items` - Line items for invoices
      - `id` (uuid, primary key)
      - `invoice_id` (uuid, references invoices)
      - `description` (text)
      - `quantity` (integer)
      - `unit_price` (numeric)
      - `total_price` (numeric)
      - `created_at` (timestamp)

    - `payments` - Payment records
      - `id` (uuid, primary key)
      - `invoice_id` (uuid, references invoices)
      - `amount` (numeric)
      - `payment_method` (text: 'cash', 'credit_card', 'insurance')
      - `status` (text: 'pending', 'completed', 'failed')
      - `transaction_id` (text)
      - `created_at` (timestamp)

    - `insurance_claims` - Insurance claim tracking
      - `id` (uuid, primary key)
      - `invoice_id` (uuid, references invoices)
      - `claim_number` (text)
      - `status` (text: 'submitted', 'approved', 'denied', 'paid')
      - `approved_amount` (numeric)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

    - `medications` - Drug formulary
      - `id` (uuid, primary key)
      - `name` (text, unique)
      - `dosage` (text)
      - `unit_price` (numeric)
      - `stock_quantity` (integer)
      - `reorder_level` (integer)
      - `manufacturer` (text)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

    - `prescriptions` - Patient prescriptions
      - `id` (uuid, primary key)
      - `patient_id` (uuid, references patients)
      - `doctor_id` (uuid, references user_profiles)
      - `medication_id` (uuid, references medications)
      - `dosage` (text)
      - `frequency` (text)
      - `duration_days` (integer)
      - `quantity` (integer)
      - `status` (text: 'active', 'completed', 'cancelled')
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

    - `pharmacy_dispensing` - Medication dispensing records
      - `id` (uuid, primary key)
      - `prescription_id` (uuid, references prescriptions)
      - `dispensed_by` (uuid, references user_profiles)
      - `dispensed_date` (timestamp)
      - `quantity_dispensed` (integer)
      - `expiry_date` (date)
      - `batch_number` (text)
      - `created_at` (timestamp)

    - `lab_test_types` - Available laboratory tests
      - `id` (uuid, primary key)
      - `name` (text, unique)
      - `description` (text)
      - `code` (text, unique)
      - `price` (numeric)
      - `reference_range` (text)
      - `turnaround_hours` (integer)
      - `created_at` (timestamp)

    - `lab_orders` - Laboratory test orders
      - `id` (uuid, primary key)
      - `patient_id` (uuid, references patients)
      - `doctor_id` (uuid, references user_profiles)
      - `lab_test_id` (uuid, references lab_test_types)
      - `order_date` (timestamp)
      - `sample_received_date` (timestamp, nullable)
      - `status` (text: 'pending', 'in_progress', 'completed', 'cancelled')
      - `priority` (text: 'routine', 'urgent')
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

    - `lab_results` - Laboratory test results
      - `id` (uuid, primary key)
      - `lab_order_id` (uuid, references lab_orders)
      - `result_value` (text)
      - `reference_range` (text)
      - `status` (text: 'normal', 'abnormal', 'critical')
      - `notes` (text)
      - `result_date` (timestamp)
      - `created_at` (timestamp)

  2. Security
    - Enable RLS on all tables
    - Patients see own billing and lab results
    - Doctors see their patients' data
*/

CREATE TABLE IF NOT EXISTS invoices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id uuid NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  appointment_id uuid REFERENCES appointments(id) ON DELETE SET NULL,
  total_amount numeric(12, 2) NOT NULL DEFAULT 0,
  paid_amount numeric(12, 2) DEFAULT 0,
  status text DEFAULT 'pending' CHECK (status IN ('draft', 'pending', 'paid', 'overdue', 'cancelled')),
  due_date date,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  created_by uuid REFERENCES user_profiles(id)
);

CREATE TABLE IF NOT EXISTS invoice_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id uuid NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
  description text NOT NULL,
  quantity integer DEFAULT 1,
  unit_price numeric(12, 2) NOT NULL,
  total_price numeric(12, 2) NOT NULL,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id uuid NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
  amount numeric(12, 2) NOT NULL,
  payment_method text CHECK (payment_method IN ('cash', 'credit_card', 'insurance', 'check')),
  status text DEFAULT 'completed' CHECK (status IN ('pending', 'completed', 'failed')),
  transaction_id text,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS insurance_claims (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id uuid NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
  claim_number text UNIQUE,
  status text DEFAULT 'submitted' CHECK (status IN ('submitted', 'approved', 'denied', 'paid')),
  approved_amount numeric(12, 2),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS medications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  dosage text,
  unit_price numeric(12, 2),
  stock_quantity integer DEFAULT 0,
  reorder_level integer DEFAULT 50,
  manufacturer text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS prescriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id uuid NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  doctor_id uuid NOT NULL REFERENCES user_profiles(id) ON DELETE RESTRICT,
  medication_id uuid NOT NULL REFERENCES medications(id) ON DELETE RESTRICT,
  dosage text NOT NULL,
  frequency text NOT NULL,
  duration_days integer,
  quantity integer DEFAULT 1,
  status text DEFAULT 'active' CHECK (status IN ('active', 'completed', 'cancelled')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  created_by uuid REFERENCES user_profiles(id)
);

CREATE TABLE IF NOT EXISTS pharmacy_dispensing (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  prescription_id uuid NOT NULL REFERENCES prescriptions(id) ON DELETE CASCADE,
  dispensed_by uuid NOT NULL REFERENCES user_profiles(id) ON DELETE RESTRICT,
  dispensed_date timestamptz DEFAULT now(),
  quantity_dispensed integer NOT NULL,
  expiry_date date,
  batch_number text,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS lab_test_types (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  description text,
  code text NOT NULL UNIQUE,
  price numeric(12, 2),
  reference_range text,
  turnaround_hours integer DEFAULT 24,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS lab_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id uuid NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  doctor_id uuid NOT NULL REFERENCES user_profiles(id) ON DELETE RESTRICT,
  lab_test_id uuid NOT NULL REFERENCES lab_test_types(id) ON DELETE RESTRICT,
  order_date timestamptz DEFAULT now(),
  sample_received_date timestamptz,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'cancelled')),
  priority text DEFAULT 'routine' CHECK (priority IN ('routine', 'urgent')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS lab_results (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lab_order_id uuid NOT NULL REFERENCES lab_orders(id) ON DELETE CASCADE,
  result_value text NOT NULL,
  reference_range text,
  status text DEFAULT 'normal' CHECK (status IN ('normal', 'abnormal', 'critical')),
  notes text,
  result_date timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_invoices_patient_id ON invoices(patient_id);
CREATE INDEX IF NOT EXISTS idx_invoices_status ON invoices(status);
CREATE INDEX IF NOT EXISTS idx_invoice_items_invoice_id ON invoice_items(invoice_id);
CREATE INDEX IF NOT EXISTS idx_payments_invoice_id ON payments(invoice_id);
CREATE INDEX IF NOT EXISTS idx_insurance_claims_invoice_id ON insurance_claims(invoice_id);
CREATE INDEX IF NOT EXISTS idx_prescriptions_patient_id ON prescriptions(patient_id);
CREATE INDEX IF NOT EXISTS idx_prescriptions_doctor_id ON prescriptions(doctor_id);
CREATE INDEX IF NOT EXISTS idx_prescriptions_medication_id ON prescriptions(medication_id);
CREATE INDEX IF NOT EXISTS idx_pharmacy_dispensing_prescription_id ON pharmacy_dispensing(prescription_id);
CREATE INDEX IF NOT EXISTS idx_lab_orders_patient_id ON lab_orders(patient_id);
CREATE INDEX IF NOT EXISTS idx_lab_orders_doctor_id ON lab_orders(doctor_id);
CREATE INDEX IF NOT EXISTS idx_lab_orders_status ON lab_orders(status);
CREATE INDEX IF NOT EXISTS idx_lab_results_lab_order_id ON lab_results(lab_order_id);

-- Enable RLS
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoice_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE insurance_claims ENABLE ROW LEVEL SECURITY;
ALTER TABLE medications ENABLE ROW LEVEL SECURITY;
ALTER TABLE prescriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE pharmacy_dispensing ENABLE ROW LEVEL SECURITY;
ALTER TABLE lab_test_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE lab_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE lab_results ENABLE ROW LEVEL SECURITY;

-- RLS Policies for invoices
CREATE POLICY "Patients can view own invoices"
  ON invoices FOR SELECT
  TO authenticated
  USING (patient_id = auth.uid());

CREATE POLICY "Staff can view invoices"
  ON invoices FOR SELECT
  TO authenticated
  USING ((auth.jwt() ->> 'user_metadata')::jsonb ->> 'role' IN ('admin', 'receptionist'));

CREATE POLICY "Staff can create invoices"
  ON invoices FOR INSERT
  TO authenticated
  WITH CHECK ((auth.jwt() ->> 'user_metadata')::jsonb ->> 'role' IN ('admin', 'receptionist'));

-- RLS Policies for prescriptions
CREATE POLICY "Patients can view own prescriptions"
  ON prescriptions FOR SELECT
  TO authenticated
  USING (patient_id = auth.uid());

CREATE POLICY "Doctors can view their prescriptions"
  ON prescriptions FOR SELECT
  TO authenticated
  USING (doctor_id = auth.uid() OR (auth.jwt() ->> 'user_metadata')::jsonb ->> 'role' IN ('admin', 'pharmacist', 'nurse'));

CREATE POLICY "Doctors can create prescriptions"
  ON prescriptions FOR INSERT
  TO authenticated
  WITH CHECK (doctor_id = auth.uid() OR (auth.jwt() ->> 'user_metadata')::jsonb ->> 'role' = 'admin');

-- RLS Policies for pharmacy_dispensing
CREATE POLICY "Patients can view dispensing history"
  ON pharmacy_dispensing FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM prescriptions
      WHERE prescriptions.id = pharmacy_dispensing.prescription_id
      AND prescriptions.patient_id = auth.uid()
    )
  );

CREATE POLICY "Pharmacists can dispense medications"
  ON pharmacy_dispensing FOR INSERT
  TO authenticated
  WITH CHECK ((auth.jwt() ->> 'user_metadata')::jsonb ->> 'role' IN ('pharmacist', 'admin'));

-- RLS Policies for lab_orders
CREATE POLICY "Patients can view own lab orders"
  ON lab_orders FOR SELECT
  TO authenticated
  USING (patient_id = auth.uid());

CREATE POLICY "Doctors can manage lab orders"
  ON lab_orders FOR ALL
  TO authenticated
  USING (doctor_id = auth.uid() OR (auth.jwt() ->> 'user_metadata')::jsonb ->> 'role' IN ('admin', 'lab_tech'));

-- RLS Policies for lab_results
CREATE POLICY "Patients can view own lab results"
  ON lab_results FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM lab_orders
      WHERE lab_orders.id = lab_results.lab_order_id
      AND lab_orders.patient_id = auth.uid()
    )
  );

CREATE POLICY "Lab techs can create results"
  ON lab_results FOR INSERT
  TO authenticated
  WITH CHECK ((auth.jwt() ->> 'user_metadata')::jsonb ->> 'role' IN ('lab_tech', 'admin'));
