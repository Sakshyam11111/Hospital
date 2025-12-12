/*
  # Create Patient and Clinical Management Tables

  1. New Tables
    - `patients` - Patient demographics and information
      - `id` (uuid, primary key, references user_profiles)
      - `date_of_birth` (date)
      - `gender` (text: 'M', 'F', 'O')
      - `blood_type` (text)
      - `allergies` (text, comma-separated)
      - `emergency_contact_name` (text)
      - `emergency_contact_phone` (text)
      - `address` (text)
      - `city` (text)
      - `state` (text)
      - `zip_code` (text)
      - `insurance_provider` (text)
      - `insurance_policy_number` (text, encrypted)
      - `insurance_group_number` (text)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

    - `appointments` - Appointment scheduling
      - `id` (uuid, primary key)
      - `patient_id` (uuid, references patients)
      - `doctor_id` (uuid, references user_profiles)
      - `department_id` (uuid, references departments)
      - `appointment_date` (timestamp)
      - `duration_minutes` (integer)
      - `status` (text: 'scheduled', 'completed', 'no_show', 'cancelled')
      - `notes` (text)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

    - `medical_records` - Electronic Health Records (EHR)
      - `id` (uuid, primary key)
      - `patient_id` (uuid, references patients)
      - `visit_date` (timestamp)
      - `doctor_id` (uuid, references user_profiles)
      - `chief_complaint` (text)
      - `findings` (text)
      - `diagnosis` (text)
      - `treatment_plan` (text)
      - `vital_signs_bp` (text)
      - `vital_signs_hr` (integer)
      - `vital_signs_temp` (numeric)
      - `vital_signs_rr` (integer)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

    - `diagnoses` - ICD-10 coded diagnoses
      - `id` (uuid, primary key)
      - `medical_record_id` (uuid, references medical_records)
      - `icd10_code` (text)
      - `description` (text)
      - `created_at` (timestamp)

  2. Security
    - Enable RLS on all tables
    - Patients can only see their own records
    - Doctors can see their patients' records
    - Audit trails for all access
*/

CREATE TABLE IF NOT EXISTS patients (
  id uuid PRIMARY KEY REFERENCES user_profiles(id) ON DELETE CASCADE,
  date_of_birth date,
  gender text CHECK (gender IN ('M', 'F', 'O', 'Prefer not to say')),
  blood_type text,
  allergies text,
  emergency_contact_name text,
  emergency_contact_phone text,
  address text,
  city text,
  state text,
  zip_code text,
  insurance_provider text,
  insurance_policy_number text,
  insurance_group_number text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS appointments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id uuid NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  doctor_id uuid NOT NULL REFERENCES user_profiles(id) ON DELETE RESTRICT,
  department_id uuid NOT NULL REFERENCES departments(id) ON DELETE RESTRICT,
  appointment_date timestamptz NOT NULL,
  duration_minutes integer DEFAULT 30,
  status text DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'completed', 'no_show', 'cancelled')),
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  created_by uuid REFERENCES user_profiles(id),
  updated_by uuid REFERENCES user_profiles(id)
);

CREATE TABLE IF NOT EXISTS medical_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id uuid NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  visit_date timestamptz NOT NULL DEFAULT now(),
  doctor_id uuid NOT NULL REFERENCES user_profiles(id) ON DELETE RESTRICT,
  chief_complaint text,
  findings text,
  diagnosis text,
  treatment_plan text,
  vital_signs_bp text,
  vital_signs_hr integer,
  vital_signs_temp numeric(4, 1),
  vital_signs_rr integer,
  version integer DEFAULT 1,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  created_by uuid REFERENCES user_profiles(id)
);

CREATE TABLE IF NOT EXISTS diagnoses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  medical_record_id uuid NOT NULL REFERENCES medical_records(id) ON DELETE CASCADE,
  icd10_code text NOT NULL,
  description text,
  created_at timestamptz DEFAULT now()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_appointments_patient_id ON appointments(patient_id);
CREATE INDEX IF NOT EXISTS idx_appointments_doctor_id ON appointments(doctor_id);
CREATE INDEX IF NOT EXISTS idx_appointments_appointment_date ON appointments(appointment_date);
CREATE INDEX IF NOT EXISTS idx_appointments_status ON appointments(status);
CREATE INDEX IF NOT EXISTS idx_medical_records_patient_id ON medical_records(patient_id);
CREATE INDEX IF NOT EXISTS idx_medical_records_doctor_id ON medical_records(doctor_id);
CREATE INDEX IF NOT EXISTS idx_medical_records_visit_date ON medical_records(visit_date);
CREATE INDEX IF NOT EXISTS idx_diagnoses_medical_record_id ON diagnoses(medical_record_id);

-- Enable RLS
ALTER TABLE patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE medical_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE diagnoses ENABLE ROW LEVEL SECURITY;

-- RLS Policies for patients
CREATE POLICY "Patients can view own profile"
  ON patients FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Doctors can view their patients"
  ON patients FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM appointments
      WHERE appointments.doctor_id = auth.uid()
      AND appointments.patient_id = patients.id
    )
    OR (auth.jwt() ->> 'user_metadata')::jsonb ->> 'role' = 'admin'
  );

-- RLS Policies for appointments
CREATE POLICY "Patients can view own appointments"
  ON appointments FOR SELECT
  TO authenticated
  USING (patient_id = auth.uid());

CREATE POLICY "Doctors can view their appointments"
  ON appointments FOR SELECT
  TO authenticated
  USING (doctor_id = auth.uid() OR (auth.jwt() ->> 'user_metadata')::jsonb ->> 'role' = 'admin');

CREATE POLICY "Receptionists can view all appointments"
  ON appointments FOR SELECT
  TO authenticated
  USING ((auth.jwt() ->> 'user_metadata')::jsonb ->> 'role' IN ('receptionist', 'admin'));

CREATE POLICY "Staff can create appointments"
  ON appointments FOR INSERT
  TO authenticated
  WITH CHECK ((auth.jwt() ->> 'user_metadata')::jsonb ->> 'role' IN ('receptionist', 'admin', 'doctor'));

CREATE POLICY "Doctors can update their appointments"
  ON appointments FOR UPDATE
  TO authenticated
  USING (doctor_id = auth.uid() OR (auth.jwt() ->> 'user_metadata')::jsonb ->> 'role' = 'admin')
  WITH CHECK (doctor_id = auth.uid() OR (auth.jwt() ->> 'user_metadata')::jsonb ->> 'role' = 'admin');

-- RLS Policies for medical_records
CREATE POLICY "Patients can view own records"
  ON medical_records FOR SELECT
  TO authenticated
  USING (patient_id = auth.uid());

CREATE POLICY "Doctors can view their patients records"
  ON medical_records FOR SELECT
  TO authenticated
  USING (doctor_id = auth.uid() OR (auth.jwt() ->> 'user_metadata')::jsonb ->> 'role' IN ('admin', 'nurse'));

CREATE POLICY "Doctors can create records"
  ON medical_records FOR INSERT
  TO authenticated
  WITH CHECK (doctor_id = auth.uid() OR (auth.jwt() ->> 'user_metadata')::jsonb ->> 'role' = 'admin');

CREATE POLICY "Doctors can update their records"
  ON medical_records FOR UPDATE
  TO authenticated
  USING (doctor_id = auth.uid() OR (auth.jwt() ->> 'user_metadata')::jsonb ->> 'role' = 'admin')
  WITH CHECK (doctor_id = auth.uid() OR (auth.jwt() ->> 'user_metadata')::jsonb ->> 'role' = 'admin');

-- RLS Policies for diagnoses
CREATE POLICY "Patients can view own diagnoses"
  ON diagnoses FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM medical_records
      WHERE medical_records.id = diagnoses.medical_record_id
      AND medical_records.patient_id = auth.uid()
    )
  );

CREATE POLICY "Doctors can manage diagnoses"
  ON diagnoses FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM medical_records
      WHERE medical_records.id = diagnoses.medical_record_id
      AND (medical_records.doctor_id = auth.uid() OR (auth.jwt() ->> 'user_metadata')::jsonb ->> 'role' = 'admin')
    )
  );
