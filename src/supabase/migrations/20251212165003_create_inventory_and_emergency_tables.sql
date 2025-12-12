/*
  # Create Inventory and Emergency Department Tables

  1. New Tables
    - `inventory_items` - Medical equipment and supplies
      - `id` (uuid, primary key)
      - `name` (text)
      - `category` (text: 'equipment', 'supplies', 'surgical')
      - `quantity_on_hand` (integer)
      - `reorder_level` (integer)
      - `unit_price` (numeric)
      - `supplier` (text)
      - `last_restock_date` (date)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

    - `inventory_transactions` - Inventory movement tracking
      - `id` (uuid, primary key)
      - `inventory_item_id` (uuid, references inventory_items)
      - `transaction_type` (text: 'in', 'out', 'adjustment')
      - `quantity_change` (integer)
      - `reason` (text)
      - `created_at` (timestamp)
      - `created_by` (uuid, references user_profiles)

    - `rooms` - Hospital rooms and beds
      - `id` (uuid, primary key)
      - `room_number` (text, unique)
      - `floor` (integer)
      - `room_type` (text: 'general', 'icu', 'isolation', 'surgery')
      - `beds` (integer)
      - `available_beds` (integer)
      - `department_id` (uuid, references departments)
      - `created_at` (timestamp)

    - `emergency_admissions` - Emergency department admissions
      - `id` (uuid, primary key)
      - `patient_id` (uuid, references patients)
      - `admission_time` (timestamp)
      - `discharge_time` (timestamp, nullable)
      - `triage_level` (text: '1-critical', '2-emergent', '3-urgent', '4-less_urgent', '5-minor')
      - `chief_complaint` (text)
      - `assigned_doctor_id` (uuid, references user_profiles)
      - `assigned_nurse_id` (uuid, references user_profiles)
      - `current_status` (text: 'waiting', 'in_treatment', 'admitted', 'discharged')
      - `notes` (text)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

    - `audit_logs` - Comprehensive audit trail
      - `id` (uuid, primary key)
      - `user_id` (uuid, references user_profiles)
      - `action` (text: 'view', 'create', 'update', 'delete')
      - `table_name` (text)
      - `record_id` (uuid)
      - `old_values` (jsonb, nullable)
      - `new_values` (jsonb, nullable)
      - `ip_address` (inet)
      - `created_at` (timestamp)

  2. Security
    - Enable RLS on all tables
    - Audit logs are append-only (no updates/deletes)
    - Emergency staff can access ER data
*/

CREATE TABLE IF NOT EXISTS inventory_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  category text NOT NULL CHECK (category IN ('equipment', 'supplies', 'surgical', 'medications')),
  quantity_on_hand integer DEFAULT 0,
  reorder_level integer DEFAULT 20,
  unit_price numeric(12, 2),
  supplier text,
  last_restock_date date,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS inventory_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  inventory_item_id uuid NOT NULL REFERENCES inventory_items(id) ON DELETE CASCADE,
  transaction_type text NOT NULL CHECK (transaction_type IN ('in', 'out', 'adjustment')),
  quantity_change integer NOT NULL,
  reason text,
  created_at timestamptz DEFAULT now(),
  created_by uuid REFERENCES user_profiles(id)
);

CREATE TABLE IF NOT EXISTS rooms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  room_number text NOT NULL UNIQUE,
  floor integer NOT NULL,
  room_type text NOT NULL CHECK (room_type IN ('general', 'icu', 'isolation', 'surgery')),
  beds integer DEFAULT 1,
  available_beds integer DEFAULT 1,
  department_id uuid NOT NULL REFERENCES departments(id) ON DELETE RESTRICT,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS emergency_admissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id uuid NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  admission_time timestamptz DEFAULT now(),
  discharge_time timestamptz,
  triage_level text NOT NULL CHECK (triage_level IN ('1-critical', '2-emergent', '3-urgent', '4-less_urgent', '5-minor')),
  chief_complaint text NOT NULL,
  assigned_doctor_id uuid REFERENCES user_profiles(id) ON DELETE SET NULL,
  assigned_nurse_id uuid REFERENCES user_profiles(id) ON DELETE SET NULL,
  current_status text DEFAULT 'waiting' CHECK (current_status IN ('waiting', 'in_treatment', 'admitted', 'discharged', 'transferred')),
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  created_by uuid REFERENCES user_profiles(id)
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES user_profiles(id) ON DELETE SET NULL,
  action text NOT NULL CHECK (action IN ('view', 'create', 'update', 'delete')),
  table_name text NOT NULL,
  record_id uuid,
  old_values jsonb,
  new_values jsonb,
  ip_address inet,
  created_at timestamptz DEFAULT now()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_inventory_items_category ON inventory_items(category);
CREATE INDEX IF NOT EXISTS idx_inventory_transactions_item_id ON inventory_transactions(inventory_item_id);
CREATE INDEX IF NOT EXISTS idx_rooms_floor ON rooms(floor);
CREATE INDEX IF NOT EXISTS idx_rooms_department_id ON rooms(department_id);
CREATE INDEX IF NOT EXISTS idx_emergency_admissions_patient_id ON emergency_admissions(patient_id);
CREATE INDEX IF NOT EXISTS idx_emergency_admissions_status ON emergency_admissions(current_status);
CREATE INDEX IF NOT EXISTS idx_emergency_admissions_triage ON emergency_admissions(triage_level);
CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON audit_logs(created_at);
CREATE INDEX IF NOT EXISTS idx_audit_logs_table_name ON audit_logs(table_name);

-- Enable RLS
ALTER TABLE inventory_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE emergency_admissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- RLS Policies for inventory_items
CREATE POLICY "Staff can view inventory"
  ON inventory_items FOR SELECT
  TO authenticated
  USING ((auth.jwt() ->> 'user_metadata')::jsonb ->> 'role' IN ('admin', 'receptionist', 'pharmacist', 'lab_tech'));

CREATE POLICY "Admins can manage inventory"
  ON inventory_items FOR ALL
  TO authenticated
  USING ((auth.jwt() ->> 'user_metadata')::jsonb ->> 'role' = 'admin');

-- RLS Policies for inventory_transactions
CREATE POLICY "Staff can view transactions"
  ON inventory_transactions FOR SELECT
  TO authenticated
  USING ((auth.jwt() ->> 'user_metadata')::jsonb ->> 'role' IN ('admin', 'receptionist', 'pharmacist', 'lab_tech'));

CREATE POLICY "Staff can create transactions"
  ON inventory_transactions FOR INSERT
  TO authenticated
  WITH CHECK ((auth.jwt() ->> 'user_metadata')::jsonb ->> 'role' IN ('admin', 'pharmacist', 'lab_tech'));

-- RLS Policies for rooms
CREATE POLICY "Staff can view rooms"
  ON rooms FOR SELECT
  TO authenticated
  USING ((auth.jwt() ->> 'user_metadata')::jsonb ->> 'role' IN ('admin', 'doctor', 'nurse', 'receptionist'));

CREATE POLICY "Admins can manage rooms"
  ON rooms FOR ALL
  TO authenticated
  USING ((auth.jwt() ->> 'user_metadata')::jsonb ->> 'role' = 'admin');

-- RLS Policies for emergency_admissions
CREATE POLICY "ER staff can view admissions"
  ON emergency_admissions FOR SELECT
  TO authenticated
  USING (
    (auth.jwt() ->> 'user_metadata')::jsonb ->> 'role' IN ('admin', 'doctor', 'nurse')
    OR assigned_doctor_id = auth.uid()
    OR assigned_nurse_id = auth.uid()
  );

CREATE POLICY "Patients can view own ER admission"
  ON emergency_admissions FOR SELECT
  TO authenticated
  USING (patient_id = auth.uid());

CREATE POLICY "ER staff can create admissions"
  ON emergency_admissions FOR INSERT
  TO authenticated
  WITH CHECK ((auth.jwt() ->> 'user_metadata')::jsonb ->> 'role' IN ('admin', 'receptionist', 'nurse'));

CREATE POLICY "ER staff can update admissions"
  ON emergency_admissions FOR UPDATE
  TO authenticated
  USING ((auth.jwt() ->> 'user_metadata')::jsonb ->> 'role' IN ('admin', 'doctor', 'nurse'))
  WITH CHECK ((auth.jwt() ->> 'user_metadata')::jsonb ->> 'role' IN ('admin', 'doctor', 'nurse'));

-- RLS Policies for audit_logs
CREATE POLICY "Admins can view audit logs"
  ON audit_logs FOR SELECT
  TO authenticated
  USING ((auth.jwt() ->> 'user_metadata')::jsonb ->> 'role' = 'admin');

CREATE POLICY "Audit logs are append-only"
  ON audit_logs FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());
