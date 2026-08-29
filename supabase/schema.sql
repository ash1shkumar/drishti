-- Drishti Canonical Schema

-- 00001_initial_schema.sql

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Enum for roles
CREATE TYPE user_role AS ENUM (
  'system-admin',
  'station-master',
  'control-operator',
  'maintenance-lead',
  'safety-officer'
);

-- PROFILES (Users)
CREATE TABLE profiles (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  employee_id TEXT UNIQUE NOT NULL,
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  role user_role NOT NULL,
  dept TEXT NOT NULL,
  status TEXT DEFAULT 'active',
  joined_date TEXT,
  shift TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- TRAINSETS
CREATE TABLE trainsets (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  status TEXT NOT NULL,
  line TEXT NOT NULL,
  cars INTEGER NOT NULL,
  cleaned BOOLEAN DEFAULT false,
  last_maint TEXT,
  km_today INTEGER DEFAULT 0,
  track TEXT,
  next_due TEXT,
  notes TEXT,
  manufacturer TEXT,
  model TEXT,
  commissioned TEXT,
  seats INTEGER,
  total_capacity INTEGER,
  max_speed TEXT,
  gauge TEXT,
  ownership TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- DEFECTS
CREATE TABLE defects (
  id TEXT PRIMARY KEY,
  trainset_id TEXT REFERENCES trainsets(id),
  component TEXT NOT NULL,
  car TEXT NOT NULL,
  severity TEXT NOT NULL,
  status TEXT NOT NULL,
  reported_time TEXT NOT NULL,
  reporter_id UUID REFERENCES profiles(id),
  description TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- INCIDENTS
CREATE TABLE incidents (
  id TEXT PRIMARY KEY,
  type TEXT NOT NULL,
  severity TEXT NOT NULL,
  station TEXT NOT NULL,
  time TEXT NOT NULL,
  description TEXT NOT NULL,
  status TEXT NOT NULL,
  officer_id UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- OPERATIONAL LOGS
CREATE TABLE ops_logs (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  time TEXT NOT NULL,
  event TEXT NOT NULL,
  details TEXT NOT NULL,
  type TEXT NOT NULL,
  operator_id UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- AI SCHEDULE (Pending/Approved schedules)
CREATE TABLE ai_schedules (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  slot INTEGER NOT NULL,
  time TEXT NOT NULL,
  trainset_id TEXT REFERENCES trainsets(id),
  priority TEXT NOT NULL,
  status TEXT NOT NULL,
  confidence INTEGER NOT NULL,
  reason TEXT,
  approved_by_id UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- PARKING SLOTS
CREATE TABLE parking_slots (
  slot TEXT PRIMARY KEY,
  trainset_id TEXT REFERENCES trainsets(id),
  status TEXT NOT NULL,
  cleaned BOOLEAN,
  driver_id UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- FINAL SCHEDULE
CREATE TABLE final_schedules (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  seq INTEGER NOT NULL,
  trainset_id TEXT REFERENCES trainsets(id),
  depart_time TEXT NOT NULL,
  from_station TEXT NOT NULL,
  route TEXT NOT NULL,
  driver_id UUID REFERENCES profiles(id),
  status TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- COMPLIANCE
CREATE TABLE compliance_checks (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  check_name TEXT NOT NULL,
  status TEXT NOT NULL,
  officer_id UUID REFERENCES profiles(id),
  time TEXT,
  station TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- SYSTEM SETTINGS
CREATE TABLE system_settings (
  category TEXT NOT NULL,
  key TEXT NOT NULL,
  value TEXT NOT NULL,
  editable BOOLEAN DEFAULT true,
  PRIMARY KEY (category, key)
);

-- RLS POLICIES

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE trainsets ENABLE ROW LEVEL SECURITY;
ALTER TABLE defects ENABLE ROW LEVEL SECURITY;
ALTER TABLE incidents ENABLE ROW LEVEL SECURITY;
ALTER TABLE ops_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE parking_slots ENABLE ROW LEVEL SECURITY;
ALTER TABLE final_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE compliance_checks ENABLE ROW LEVEL SECURITY;
ALTER TABLE system_settings ENABLE ROW LEVEL SECURITY;

-- Base policy: authenticated users can read all (simplification for prototype)
CREATE POLICY "Allow read access to all authenticated users" ON profiles FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow read access to all authenticated users" ON trainsets FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow read access to all authenticated users" ON defects FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow read access to all authenticated users" ON incidents FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow read access to all authenticated users" ON ops_logs FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow read access to all authenticated users" ON ai_schedules FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow read access to all authenticated users" ON parking_slots FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow read access to all authenticated users" ON final_schedules FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow read access to all authenticated users" ON compliance_checks FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow read access to all authenticated users" ON system_settings FOR SELECT TO authenticated USING (true);

-- System admins can do anything

CREATE POLICY "Admin All" ON trainsets TO authenticated USING ((EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'system-admin')));
CREATE POLICY "Admin All" ON system_settings TO authenticated USING ((EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'system-admin')));
-- Add specific policies later if needed for precise mutations.


-- Auth trigger for profiles
CREATE OR REPLACE FUNCTION public.handle_new_user() 
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, employee_id, email, name, role, dept, status)
  VALUES (
    new.id, 
    new.raw_user_meta_data->>'employee_id',
    new.email,
    new.raw_user_meta_data->>'name',
    (new.raw_user_meta_data->>'role')::public.user_role,
    new.raw_user_meta_data->>'dept',
    'active'
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- Admin Mutation Policies for Profiles
CREATE POLICY "Admin Update profiles" ON profiles 
FOR UPDATE TO authenticated 
USING (
  EXISTS (
    SELECT 1 FROM profiles p 
    WHERE p.id = auth.uid() AND p.role = 'system-admin'
  )
);

CREATE POLICY "Admin Delete profiles" ON profiles 
FOR DELETE TO authenticated 
USING (
  EXISTS (
    SELECT 1 FROM profiles p 
    WHERE p.id = auth.uid() AND p.role = 'system-admin'
  )
);

CREATE POLICY "Admin Insert profiles" ON profiles 
FOR INSERT TO authenticated 
WITH CHECK (
  EXISTS (
    SELECT 1 FROM profiles p 
    WHERE p.id = auth.uid() AND p.role = 'system-admin'
  )
);

-- ==========================================
-- DEMO OPERATIONAL DATA
-- ==========================================

-- TRAINSETS
INSERT INTO trainsets (id, name, status, line, cars, cleaned, last_maint, km_today, track, next_due, notes) VALUES ('TS-01', 'Periyar', 'in-service', 'Blue', 3, true, 'Jan 10', 148, 'T-1', 'Jan 25', '');
INSERT INTO trainsets (id, name, status, line, cars, cleaned, last_maint, km_today, track, next_due, notes) VALUES ('TS-02', 'Chalakudy', 'in-service', 'Blue', 3, true, 'Jan 08', 132, 'T-2', 'Jan 28', '');
INSERT INTO trainsets (id, name, status, line, cars, cleaned, last_maint, km_today, track, next_due, notes) VALUES ('TS-03', 'Bharathapuzha', 'standby', 'Blue', 3, true, 'Jan 12', 0, 'T-3', 'Feb 01', 'Peak-hour reserve');
INSERT INTO trainsets (id, name, status, line, cars, cleaned, last_maint, km_today, track, next_due, notes) VALUES ('TS-04', 'Kabani', 'in-service', 'Blue', 3, true, 'Jan 09', 156, 'T-4', 'Jan 30', '');
INSERT INTO trainsets (id, name, status, line, cars, cleaned, last_maint, km_today, track, next_due, notes) VALUES ('TS-05', 'Meenachil', 'maintenance', 'Blue', 3, false, 'Jan 14', 0, 'MBY-2', 'Jan 15', 'Bogie inspection');
INSERT INTO trainsets (id, name, status, line, cars, cleaned, last_maint, km_today, track, next_due, notes) VALUES ('TS-06', 'Pampa', 'in-service', 'Blue', 3, true, 'Jan 07', 144, 'T-5', 'Jan 29', '');
INSERT INTO trainsets (id, name, status, line, cars, cleaned, last_maint, km_today, track, next_due, notes) VALUES ('TS-07', 'Muvattupuzha', 'standby', 'Blue', 3, true, 'Jan 11', 0, 'T-6', 'Feb 03', 'Ready for deploy');
INSERT INTO trainsets (id, name, status, line, cars, cleaned, last_maint, km_today, track, next_due, notes) VALUES ('TS-08', 'Achankovil', 'cleaning', 'Blue', 3, false, 'Jan 13', 89, 'WB-1', 'Jan 31', 'Post-service wash');
INSERT INTO trainsets (id, name, status, line, cars, cleaned, last_maint, km_today, track, next_due, notes) VALUES ('TS-09', 'Siruvani', 'in-service', 'Blue', 3, true, 'Jan 06', 168, 'T-7', 'Jan 27', '');
INSERT INTO trainsets (id, name, status, line, cars, cleaned, last_maint, km_today, track, next_due, notes) VALUES ('TS-10', 'Neyyar', 'defective', 'Blue', 3, false, 'Jan 14', 0, 'MBY-1', 'URGENT', 'PSD fault — Car 2');
INSERT INTO trainsets (id, name, status, line, cars, cleaned, last_maint, km_today, track, next_due, notes) VALUES ('TS-11', 'Kallada', 'standby', 'Blue', 3, true, 'Jan 10', 0, 'T-8', 'Feb 05', 'Evening peak reserve');
INSERT INTO trainsets (id, name, status, line, cars, cleaned, last_maint, km_today, track, next_due, notes) VALUES ('TS-12', 'Vamanapuram', 'in-service', 'Blue', 3, true, 'Jan 09', 138, 'T-9', 'Jan 26', '');
INSERT INTO trainsets (id, name, status, line, cars, cleaned, last_maint, km_today, track, next_due, notes) VALUES ('TS-13', 'Ithikkara', 'maintenance', 'Blue', 3, false, 'Jan 14', 0, 'MBY-3', 'Jan 16', 'Wheel re-profiling');
INSERT INTO trainsets (id, name, status, line, cars, cleaned, last_maint, km_today, track, next_due, notes) VALUES ('TS-14', 'Pamba-II', 'in-service', 'Blue', 3, true, 'Jan 08', 151, 'T-10', 'Jan 28', '');
INSERT INTO trainsets (id, name, status, line, cars, cleaned, last_maint, km_today, track, next_due, notes) VALUES ('TS-15', 'Manjeswaram', 'standby', 'Blue', 3, true, 'Jan 12', 0, 'T-11', 'Feb 02', '');

-- DEFECTS
INSERT INTO defects (id, trainset_id, component, car, severity, status, reported_time, description) VALUES ('DEF-001', 'TS-10', 'Platform Screen Door', 'Car 2', 'critical', 'open', '06:42', 'Door panel 4L not closing properly — intermittent failure');
INSERT INTO defects (id, trainset_id, component, car, severity, status, reported_time, description) VALUES ('DEF-002', 'TS-05', 'Bogie Assembly', 'Car 1', 'high', 'in-progress', '04:15', 'Abnormal vibration at speeds above 60 km/h');
INSERT INTO defects (id, trainset_id, component, car, severity, status, reported_time, description) VALUES ('DEF-003', 'TS-13', 'Wheel Profile', 'All', 'medium', 'in-progress', '05:30', 'Wear exceeded threshold — re-profiling required');
INSERT INTO defects (id, trainset_id, component, car, severity, status, reported_time, description) VALUES ('DEF-004', 'TS-03', 'HVAC System', 'Car 3', 'low', 'open', '08:10', 'Reduced cooling capacity — filter replacement needed');
INSERT INTO defects (id, trainset_id, component, car, severity, status, reported_time, description) VALUES ('DEF-005', 'TS-08', 'Door Seal', 'Car 2', 'low', 'open', '09:22', 'Minor seal damage — replace during cleaning window');

-- INCIDENTS
INSERT INTO incidents (id, type, severity, station, time, description, status) VALUES ('INC-001', 'Passenger', 'medium', 'MG Road', '07:45', 'Passenger fell on platform stairs — first aid administered', 'closed');
INSERT INTO incidents (id, type, severity, station, time, description, status) VALUES ('INC-002', 'Equipment', 'high', 'Edapally', '06:15', 'PSD failure caused 4-min service disruption on Blue Line', 'investigating');
INSERT INTO incidents (id, type, severity, station, time, description, status) VALUES ('INC-003', 'Near-Miss', 'low', 'Kaloor', '09:30', 'Object on track detected by CCTV — removed by patrol', 'closed');
INSERT INTO incidents (id, type, severity, station, time, description, status) VALUES ('INC-004', 'Fire Alarm', 'medium', 'Kalamassery', '11:20', 'False fire alarm in station concourse — cause under review', 'investigating');

-- OPS LOGS
INSERT INTO ops_logs (time, event, details, type) VALUES ('06:00', 'First service departed', 'TS-01 (Periyar) departed Aluva → SN Junction', 'normal');
INSERT INTO ops_logs (time, event, details, type) VALUES ('06:18', 'TS-04 inducted', 'Kabani cleared by Station Master for service', 'normal');
INSERT INTO ops_logs (time, event, details, type) VALUES ('06:42', 'DEF-001 raised', 'PSD fault on TS-10 (Neyyar) — pulled from service', 'alert');
INSERT INTO ops_logs (time, event, details, type) VALUES ('07:15', 'Peak hour activated', 'Frequency increased to 6-min headways', 'normal');
INSERT INTO ops_logs (time, event, details, type) VALUES ('07:45', 'INC-001 recorded', 'Passenger incident at MG Road — first aid given', 'incident');
INSERT INTO ops_logs (time, event, details, type) VALUES ('08:30', 'TS-03 standby deployed', 'Bharathapuzha deployed to support Blue Line', 'normal');
INSERT INTO ops_logs (time, event, details, type) VALUES ('09:00', 'Maintenance window open', 'TS-05, TS-13 entered MBY for scheduled work', 'maintenance');
INSERT INTO ops_logs (time, event, details, type) VALUES ('09:30', 'INC-003 near-miss', 'Object on track at Kaloor — cleared by patrol', 'alert');
INSERT INTO ops_logs (time, event, details, type) VALUES ('10:15', 'TS-08 in wash bay', 'Achankovil completed service, entered WB-1', 'maintenance');
INSERT INTO ops_logs (time, event, details, type) VALUES ('11:20', 'INC-004 fire alarm', 'False alarm at Kalamassery — investigation open', 'incident');

-- AI SCHEDULES
INSERT INTO ai_schedules (slot, time, trainset_id, priority, status, confidence, reason) VALUES (1, '04:45', 'TS-01', 'high', 'approved', 98, 'Highest daily km reliability. No defects, maintenance clear for 11 days. First service ensures Blue Line schedule integrity.');
INSERT INTO ai_schedules (slot, time, trainset_id, priority, status, confidence, reason) VALUES (2, '05:00', 'TS-04', 'high', 'approved', 96, 'Clean, zero defects. Pantograph inspection passed this morning. Optimal for second peak-hour induction.');
INSERT INTO ai_schedules (slot, time, trainset_id, priority, status, confidence, reason) VALUES (3, '05:15', 'TS-06', 'high', 'pending', 94, 'Next scheduled maintenance due Jan 29. High ridership corridor requirement at 05:15 slot satisfies SLA.');
INSERT INTO ai_schedules (slot, time, trainset_id, priority, status, confidence, reason) VALUES (4, '05:30', 'TS-09', 'high', 'pending', 92, 'Highest km recorded today (168). Cleaning complete. HVAC inspection passed this morning.');
INSERT INTO ai_schedules (slot, time, trainset_id, priority, status, confidence, reason) VALUES (5, '05:45', 'TS-12', 'medium', 'pending', 88, 'Routine induction. No defects. Maintenance due Jan 26 — recommend priority scheduling before window closes.');
INSERT INTO ai_schedules (slot, time, trainset_id, priority, status, confidence, reason) VALUES (6, '06:00', 'TS-14', 'medium', 'pending', 91, 'Reliable trainset with 151 km today. Supports morning peak frequency requirement on Blue Line.');
INSERT INTO ai_schedules (slot, time, trainset_id, priority, status, confidence, reason) VALUES (7, 'CONFLICT', 'TS-10', 'low', 'blocked', 0, 'BLOCKED: Active PSD fault (DEF-001) on Car 2. Cannot be inducted until defect is cleared and post-repair test passed.');

-- PARKING SLOTS
INSERT INTO parking_slots (slot, trainset_id, status, cleaned) VALUES ('T-1', 'TS-01', 'departed', true);
INSERT INTO parking_slots (slot, trainset_id, status, cleaned) VALUES ('T-2', 'TS-02', 'departed', true);
INSERT INTO parking_slots (slot, trainset_id, status, cleaned) VALUES ('T-3', 'TS-03', 'stabled', true);
INSERT INTO parking_slots (slot, trainset_id, status, cleaned) VALUES ('T-4', 'TS-04', 'departed', true);
INSERT INTO parking_slots (slot, trainset_id, status, cleaned) VALUES ('T-5', 'TS-06', 'departed', true);
INSERT INTO parking_slots (slot, trainset_id, status, cleaned) VALUES ('T-6', 'TS-07', 'stabled', true);
INSERT INTO parking_slots (slot, trainset_id, status, cleaned) VALUES ('T-7', 'TS-09', 'departed', true);
INSERT INTO parking_slots (slot, trainset_id, status, cleaned) VALUES ('T-8', 'TS-11', 'stabled', true);
INSERT INTO parking_slots (slot, trainset_id, status, cleaned) VALUES ('T-9', 'TS-12', 'departed', true);
INSERT INTO parking_slots (slot, trainset_id, status, cleaned) VALUES ('T-10', 'TS-14', 'departed', true);
INSERT INTO parking_slots (slot, trainset_id, status, cleaned) VALUES ('T-11', 'TS-15', 'stabled', true);
INSERT INTO parking_slots (slot, trainset_id, status, cleaned) VALUES ('T-12', NULL, 'empty', null);
INSERT INTO parking_slots (slot, trainset_id, status, cleaned) VALUES ('MBY-1', 'TS-10', 'defective', false);
INSERT INTO parking_slots (slot, trainset_id, status, cleaned) VALUES ('MBY-2', 'TS-05', 'maintenance', false);
INSERT INTO parking_slots (slot, trainset_id, status, cleaned) VALUES ('MBY-3', 'TS-13', 'maintenance', false);
INSERT INTO parking_slots (slot, trainset_id, status, cleaned) VALUES ('WB-1', 'TS-08', 'cleaning', false);
INSERT INTO parking_slots (slot, trainset_id, status, cleaned) VALUES ('WB-2', NULL, 'empty', null);

-- FINAL SCHEDULES
INSERT INTO final_schedules (seq, trainset_id, depart_time, from_station, route, status) VALUES (1, 'TS-01', '04:45', 'Aluva', 'Aluva → SN Junction', 'departed');
INSERT INTO final_schedules (seq, trainset_id, depart_time, from_station, route, status) VALUES (2, 'TS-04', '05:00', 'Aluva', 'Aluva → SN Junction', 'departed');
INSERT INTO final_schedules (seq, trainset_id, depart_time, from_station, route, status) VALUES (3, 'TS-09', '05:00', 'SN Junction', 'SN Junction → Aluva', 'departed');
INSERT INTO final_schedules (seq, trainset_id, depart_time, from_station, route, status) VALUES (4, 'TS-02', '05:12', 'Aluva', 'Aluva → SN Junction', 'departed');
INSERT INTO final_schedules (seq, trainset_id, depart_time, from_station, route, status) VALUES (5, 'TS-06', '05:30', 'Aluva', 'Aluva → SN Junction', 'pending-approval');
INSERT INTO final_schedules (seq, trainset_id, depart_time, from_station, route, status) VALUES (6, 'TS-14', '06:00', 'SN Junction', 'SN Junction → Aluva', 'scheduled');
INSERT INTO final_schedules (seq, trainset_id, depart_time, from_station, route, status) VALUES (7, 'TS-12', '06:15', 'Aluva', 'Aluva → SN Junction', 'scheduled');
INSERT INTO final_schedules (seq, trainset_id, depart_time, from_station, route, status) VALUES (8, 'TS-03', '07:00', 'Aluva', 'Aluva → SN Junction', 'standby');
INSERT INTO final_schedules (seq, trainset_id, depart_time, from_station, route, status) VALUES (9, 'TS-07', '07:00', 'SN Junction', 'SN Junction → Aluva', 'standby');
INSERT INTO final_schedules (seq, trainset_id, depart_time, from_station, route, status) VALUES (10, 'TS-10', '—', '—', '—', 'blocked');

-- COMPLIANCE
INSERT INTO compliance_checks (check_name, status, time, station) VALUES ('PSD Visual Inspection', 'pass', '04:45', 'All');
INSERT INTO compliance_checks (check_name, status, time, station) VALUES ('Platform Safety Walk', 'pass', '05:30', 'All');
INSERT INTO compliance_checks (check_name, status, time, station) VALUES ('Emergency Lighting Test', 'pass', '04:30', 'All');
INSERT INTO compliance_checks (check_name, status, time, station) VALUES ('CCTV System Operational', 'pass', '04:30', 'Control Room');
INSERT INTO compliance_checks (check_name, status, time, station) VALUES ('Fire Suppression Check', 'fail', '07:15', 'Kalamassery');
INSERT INTO compliance_checks (check_name, status, time, station) VALUES ('OHE Patrol Completed', 'pass', '06:30', 'All');
INSERT INTO compliance_checks (check_name, status, time, station) VALUES ('Evacuation Route Verify', 'pending', '—', '—');
INSERT INTO compliance_checks (check_name, status, time, station) VALUES ('ATC System Check', 'pass', '04:15', 'Control Room');
INSERT INTO compliance_checks (check_name, status, time, station) VALUES ('Tunnel Ventilation', 'pass', '05:00', 'All');
INSERT INTO compliance_checks (check_name, status, time, station) VALUES ('Passenger Help Points', 'pending', '—', '—');


-- ==========================================
-- DATA UPLOADS (Data & Operations)
-- ==========================================
CREATE TABLE IF NOT EXISTS data_uploads (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  filename TEXT NOT NULL,
  original_name TEXT NOT NULL,
  size INTEGER NOT NULL,
  type TEXT NOT NULL,
  status TEXT NOT NULL,
  error_message TEXT,
  storage_path TEXT,
  uploaded_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE data_uploads ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow read access to all authenticated users" ON data_uploads FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow insert for authenticated users" ON data_uploads FOR INSERT TO authenticated WITH CHECK (auth.uid() = uploaded_by);

-- STORAGE BUCKET FOR DATA UPLOADS
INSERT INTO storage.buckets (id, name, public) 
VALUES ('data-uploads', 'data-uploads', false)
ON CONFLICT (id) DO NOTHING;

-- STORAGE POLICIES
CREATE POLICY "Allow authenticated users to upload files" 
ON storage.objects FOR INSERT TO authenticated 
WITH CHECK (bucket_id = 'data-uploads' AND auth.uid() = owner);

CREATE POLICY "Allow authenticated users to read files" 
ON storage.objects FOR SELECT TO authenticated 
USING (bucket_id = 'data-uploads');

-- ==========================================
-- KMRL AI INDUCTION SCHEDULING SCHEMA
-- ==========================================

-- 1. TRAIN MASTER
CREATE TABLE IF NOT EXISTS train_master (
  train_id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  line TEXT NOT NULL,
  cars INTEGER NOT NULL,
  manufacturer TEXT,
  model TEXT,
  commissioned TEXT,
  seats INTEGER,
  total_capacity INTEGER,
  max_speed TEXT,
  gauge TEXT,
  ownership TEXT,
  status TEXT DEFAULT 'active',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Safely migrate existing trainsets data to train_master
INSERT INTO train_master (train_id, name, line, cars, manufacturer, model, commissioned, seats, total_capacity, max_speed, gauge, ownership, status)
SELECT 
  id, name, line, cars, manufacturer, model, commissioned, seats, total_capacity, max_speed, gauge, ownership, 'active'
FROM trainsets
ON CONFLICT (train_id) DO NOTHING;

-- Generate remaining demo trains to reach 25 (TM016 to TM025 if TS-15 is last)
DO $$
BEGIN
  FOR i IN 1..25 LOOP
    INSERT INTO train_master (train_id, name, line, cars)
    VALUES (
      'TM' || LPAD(i::text, 3, '0'), 
      'Train ' || LPAD(i::text, 3, '0'), 
      'Blue', 
      3
    ) ON CONFLICT (train_id) DO NOTHING;
  END LOOP;
END;
$$;

-- 2. FITNESS CERTIFICATES
CREATE TABLE IF NOT EXISTS fitness_certificates (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  train_id TEXT REFERENCES train_master(train_id),
  rolling_stock_valid_until DATE,
  signalling_valid_until DATE,
  telecom_valid_until DATE,
  inspection_date DATE,
  overall_status TEXT DEFAULT 'valid',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insert demo data for fitness certificates
INSERT INTO fitness_certificates (train_id, rolling_stock_valid_until, signalling_valid_until, telecom_valid_until, overall_status)
SELECT train_id, CURRENT_DATE + INTERVAL '6 months', CURRENT_DATE + INTERVAL '6 months', CURRENT_DATE + INTERVAL '6 months', 'valid'
FROM train_master;

-- Make a few certificates expired or expiring for demo purposes
UPDATE fitness_certificates SET signalling_valid_until = CURRENT_DATE - INTERVAL '2 days', overall_status = 'expired' WHERE train_id = 'TM010';
UPDATE fitness_certificates SET rolling_stock_valid_until = CURRENT_DATE + INTERVAL '1 day', overall_status = 'expiring' WHERE train_id = 'TM008';


-- 3. JOB CARDS
CREATE TABLE IF NOT EXISTS job_cards (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  train_id TEXT REFERENCES train_master(train_id),
  job_card_id TEXT NOT NULL,
  issue TEXT NOT NULL,
  component TEXT NOT NULL,
  priority TEXT NOT NULL,
  status TEXT NOT NULL,
  due_date DATE,
  safety_critical BOOLEAN DEFAULT false,
  est_hours INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Migrate open defects to job_cards
INSERT INTO job_cards (train_id, job_card_id, issue, component, priority, status, safety_critical)
SELECT 
  trainset_id, id, description, component, 
  CASE WHEN severity = 'critical' THEN 'high' ELSE severity END, 
  status, 
  CASE WHEN severity = 'critical' THEN true ELSE false END
FROM defects
WHERE trainset_id IN (SELECT train_id FROM train_master)
ON CONFLICT DO NOTHING;

-- 4. BRANDING CONTRACTS
CREATE TABLE IF NOT EXISTS branding_contracts (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  train_id TEXT REFERENCES train_master(train_id),
  advertiser TEXT NOT NULL,
  contract_priority TEXT NOT NULL,
  required_exposure_hours INTEGER NOT NULL,
  completed_exposure_hours INTEGER DEFAULT 0,
  sla_deadline DATE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insert some demo branding contracts
INSERT INTO branding_contracts (train_id, advertiser, contract_priority, required_exposure_hours, completed_exposure_hours, sla_deadline)
SELECT train_id, 'Brand A', 'high', 100, 20, CURRENT_DATE + INTERVAL '10 days' FROM train_master WHERE train_id IN ('TM001', 'TM002', 'TM003');

-- 5. MILEAGE COMPONENT WEAR
CREATE TABLE IF NOT EXISTS mileage_component_wear (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  train_id TEXT REFERENCES train_master(train_id),
  total_km INTEGER DEFAULT 0,
  km_since_last_service INTEGER DEFAULT 0,
  bogie_wear_percent INTEGER DEFAULT 0,
  brake_pad_wear_percent INTEGER DEFAULT 0,
  hvac_wear_percent INTEGER DEFAULT 0,
  component_health TEXT DEFAULT 'good',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO mileage_component_wear (train_id, total_km, km_since_last_service, bogie_wear_percent, brake_pad_wear_percent)
SELECT train_id, (random() * 50000)::int, (random() * 5000)::int, (random() * 40)::int, (random() * 60)::int
FROM train_master;

UPDATE mileage_component_wear SET brake_pad_wear_percent = 90, component_health = 'warning' WHERE train_id = 'TM005';

-- 6. CLEANING SCHEDULE
CREATE TABLE IF NOT EXISTS cleaning_schedule (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  train_id TEXT REFERENCES train_master(train_id),
  last_deep_clean DATE,
  days_since_cleaning INTEGER DEFAULT 0,
  cleaning_due DATE,
  cleaning_priority TEXT DEFAULT 'low',
  cleaning_slot TEXT,
  available_workers INTEGER DEFAULT 2,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO cleaning_schedule (train_id, last_deep_clean, cleaning_due)
SELECT train_id, CURRENT_DATE - (random() * 10)::int, CURRENT_DATE + (random() * 5)::int
FROM train_master;

-- 7. STABLING GEOMETRY
CREATE TABLE IF NOT EXISTS stabling_geometry (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  train_id TEXT REFERENCES train_master(train_id),
  current_bay TEXT,
  current_track TEXT,
  required_position TEXT,
  shunting_time_mins INTEGER DEFAULT 10,
  shunting_distance_m INTEGER DEFAULT 200,
  track_conflict BOOLEAN DEFAULT false,
  ibl_position TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO stabling_geometry (train_id, current_bay, current_track)
SELECT train_id, 'Depot A', 'T-' || (row_number() over ())
FROM train_master LIMIT 15;

-- 8. STATION OPERATIONS
CREATE TABLE IF NOT EXISTS station_operations (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  station_id TEXT NOT NULL,
  platform TEXT NOT NULL,
  status TEXT DEFAULT 'active',
  delays_mins INTEGER DEFAULT 0,
  station_alerts TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. LIVE TRAIN MOVEMENT
CREATE TABLE IF NOT EXISTS live_train_movement (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  train_id TEXT REFERENCES train_master(train_id),
  current_station TEXT,
  next_station TEXT,
  speed_kmh INTEGER,
  delay_mins INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. DAILY SERVICE DEMAND
CREATE TABLE IF NOT EXISTS daily_service_demand (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  date DATE,
  route_id TEXT NOT NULL,
  required_trains INTEGER NOT NULL,
  peak_hours TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 11. INDUCTION RECOMMENDATIONS (AI Output)
CREATE TABLE IF NOT EXISTS induction_recommendations (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  train_id TEXT REFERENCES train_master(train_id),
  date DATE DEFAULT CURRENT_DATE,
  recommendation TEXT NOT NULL, -- SERVICE, STANDBY, MAINTENANCE
  readiness_score INTEGER NOT NULL,
  hard_constraints_failed TEXT,
  score_breakdown JSONB,
  reasons TEXT[],
  status TEXT DEFAULT 'pending', -- pending, approved, overridden
  overridden_to TEXT,
  approved_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE train_master ENABLE ROW LEVEL SECURITY;
ALTER TABLE fitness_certificates ENABLE ROW LEVEL SECURITY;
ALTER TABLE job_cards ENABLE ROW LEVEL SECURITY;
ALTER TABLE branding_contracts ENABLE ROW LEVEL SECURITY;
ALTER TABLE mileage_component_wear ENABLE ROW LEVEL SECURITY;
ALTER TABLE cleaning_schedule ENABLE ROW LEVEL SECURITY;
ALTER TABLE stabling_geometry ENABLE ROW LEVEL SECURITY;
ALTER TABLE station_operations ENABLE ROW LEVEL SECURITY;
ALTER TABLE live_train_movement ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_service_demand ENABLE ROW LEVEL SECURITY;
ALTER TABLE induction_recommendations ENABLE ROW LEVEL SECURITY;

-- Base Policies
CREATE POLICY "Allow read access to all authenticated users" ON train_master FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow read access to all authenticated users" ON fitness_certificates FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow read access to all authenticated users" ON job_cards FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow read access to all authenticated users" ON branding_contracts FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow read access to all authenticated users" ON mileage_component_wear FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow read access to all authenticated users" ON cleaning_schedule FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow read access to all authenticated users" ON stabling_geometry FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow read access to all authenticated users" ON station_operations FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow read access to all authenticated users" ON live_train_movement FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow read access to all authenticated users" ON daily_service_demand FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow read access to all authenticated users" ON induction_recommendations FOR SELECT TO authenticated USING (true);

-- Allow updates based on Roles
CREATE POLICY "Safety Officer Update Fitness" ON fitness_certificates FOR ALL TO authenticated USING (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND (p.role = 'safety-officer' OR p.role = 'system-admin')));
CREATE POLICY "Maintenance Lead Update JobCards" ON job_cards FOR ALL TO authenticated USING (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND (p.role = 'maintenance-lead' OR p.role = 'system-admin')));
CREATE POLICY "Maintenance Lead Update Mileage" ON mileage_component_wear FOR ALL TO authenticated USING (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND (p.role = 'maintenance-lead' OR p.role = 'system-admin')));
CREATE POLICY "Maintenance Lead Update Cleaning" ON cleaning_schedule FOR ALL TO authenticated USING (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND (p.role = 'maintenance-lead' OR p.role = 'system-admin')));
CREATE POLICY "Maintenance Lead Update Stabling" ON stabling_geometry FOR ALL TO authenticated USING (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND (p.role = 'maintenance-lead' OR p.role = 'system-admin')));

-- AI Readiness Score Function
-- This function calculates the readiness score and generates recommendations based on the 6 variables.
CREATE OR REPLACE FUNCTION generate_ai_induction_recommendations()
RETURNS void AS $$
DECLARE
  train RECORD;
  score INTEGER;
  rec TEXT;
  hard_constraints TEXT;
  reasons_list TEXT[];
  breakdown JSONB;
BEGIN
  -- Clear existing recommendations for today
  DELETE FROM induction_recommendations WHERE date = CURRENT_DATE;

  FOR train IN 
    SELECT 
      t.train_id, 
      f.overall_status as fitness_status, 
      (SELECT count(*) FROM job_cards j WHERE j.train_id = t.train_id AND j.safety_critical = true AND j.status != 'closed') as critical_jobs,
      (SELECT count(*) FROM job_cards j WHERE j.train_id = t.train_id AND j.status != 'closed') as total_jobs,
      COALESCE(b.required_exposure_hours - b.completed_exposure_hours, 0) as branding_deficit,
      m.km_since_last_service,
      m.brake_pad_wear_percent,
      c.cleaning_due,
      s.shunting_time_mins
    FROM train_master t
    LEFT JOIN fitness_certificates f ON f.train_id = t.train_id
    LEFT JOIN branding_contracts b ON b.train_id = t.train_id
    LEFT JOIN mileage_component_wear m ON m.train_id = t.train_id
    LEFT JOIN cleaning_schedule c ON c.train_id = t.train_id
    LEFT JOIN stabling_geometry s ON s.train_id = t.train_id
  LOOP
    score := 100;
    hard_constraints := '';
    reasons_list := ARRAY[]::TEXT[];
    breakdown := '{}'::JSONB;

    -- 1. HARD CONSTRAINTS
    IF train.fitness_status = 'expired' THEN
      hard_constraints := hard_constraints || 'Mandatory fitness certificate expired. ';
      reasons_list := array_append(reasons_list, '✕ Fitness certificate expired');
      score := 0;
    ELSIF train.fitness_status = 'expiring' THEN
      score := score - 10;
      reasons_list := array_append(reasons_list, '⚠ Fitness certificate expiring soon');
    ELSE
      reasons_list := array_append(reasons_list, '✓ All mandatory certificates valid');
    END IF;

    IF train.critical_jobs > 0 THEN
      hard_constraints := hard_constraints || 'Safety-critical job card open. ';
      reasons_list := array_append(reasons_list, '✕ Safety-critical open job card');
      score := 0;
    ELSIF train.total_jobs > 0 THEN
      score := score - (train.total_jobs * 5);
      reasons_list := array_append(reasons_list, '⚠ Non-critical open job cards');
    ELSE
      reasons_list := array_append(reasons_list, '✓ No critical open job cards');
    END IF;

    -- 2. WEIGHTED SCORING
    IF score > 0 THEN
      -- Mileage
      IF COALESCE(train.km_since_last_service, 0) > 4000 THEN
        score := score - 15;
        reasons_list := array_append(reasons_list, '⚠ High mileage since service');
      ELSE
        reasons_list := array_append(reasons_list, '✓ Moderate mileage');
      END IF;

      -- Wear
      IF COALESCE(train.brake_pad_wear_percent, 0) > 80 THEN
        score := score - 20;
        reasons_list := array_append(reasons_list, '✕ Brake-pad wear above warning threshold');
      END IF;

      -- Branding
      IF train.branding_deficit > 0 THEN
        score := score + 5;
        reasons_list := array_append(reasons_list, '✓ Branding SLA requires exposure');
      END IF;

      -- Cleaning
      IF COALESCE(train.cleaning_due, CURRENT_DATE) < CURRENT_DATE THEN
        score := score - 10;
        reasons_list := array_append(reasons_list, '⚠ Cleaning overdue');
      ELSE
        reasons_list := array_append(reasons_list, '✓ Cleaning completed');
      END IF;

      -- Stabling
      IF COALESCE(train.shunting_time_mins, 0) < 15 THEN
        reasons_list := array_append(reasons_list, '✓ Low shunting cost');
      ELSE
        score := score - 5;
      END IF;
    END IF;

    -- Ensure score is clamped
    IF score < 0 THEN score := 0; END IF;
    IF score > 100 THEN score := 100; END IF;

    -- Decision Logic
    IF hard_constraints != '' OR score < 60 THEN
      rec := 'MAINTENANCE';
    ELSIF score >= 85 THEN
      rec := 'SERVICE';
    ELSE
      rec := 'STANDBY';
    END IF;

    breakdown := jsonb_build_object('score', score, 'hard_constraints_failed', hard_constraints != '');

    INSERT INTO induction_recommendations (train_id, date, recommendation, readiness_score, hard_constraints_failed, score_breakdown, reasons)
    VALUES (train.train_id, CURRENT_DATE, rec, score, hard_constraints, breakdown, reasons_list);

  END LOOP;
END;
$$ LANGUAGE plpgsql;

-- Run the function to generate initial demo data
SELECT generate_ai_induction_recommendations();

