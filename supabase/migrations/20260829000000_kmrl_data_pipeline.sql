-- ==========================================
-- KMRL AI INDUCTION SCHEDULING SCHEMA
-- Migration: Data Pipeline Support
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

-- 2. FITNESS CERTIFICATES
CREATE TABLE IF NOT EXISTS fitness_certificates (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  train_id TEXT,
  rolling_stock_valid_until DATE,
  signalling_valid_until DATE,
  telecom_valid_until DATE,
  inspection_date DATE,
  overall_status TEXT DEFAULT 'valid',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(train_id) -- Ensures we can UPSERT based on train_id
);

-- 3. JOB CARDS
CREATE TABLE IF NOT EXISTS job_cards (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  train_id TEXT,
  job_card_id TEXT NOT NULL UNIQUE, -- Natural key for UPSERT
  issue TEXT NOT NULL,
  priority TEXT NOT NULL,
  status TEXT NOT NULL,
  due_date DATE,
  safety_critical BOOLEAN DEFAULT false,
  est_hours INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE job_cards DROP COLUMN IF EXISTS component;

-- Migrate open defects to job_cards safely
INSERT INTO job_cards (train_id, job_card_id, issue, priority, status, safety_critical)
SELECT 
  trainset_id, 
  id, 
  description, 
  CASE WHEN severity = 'critical' THEN 'high' ELSE severity END, 
  status, 
  CASE WHEN severity = 'critical' THEN true ELSE false END
FROM defects
WHERE trainset_id IN (SELECT train_id FROM train_master)
ON CONFLICT (job_card_id) DO NOTHING;

-- 4. BRANDING CONTRACTS
CREATE TABLE IF NOT EXISTS branding_contracts (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  train_id TEXT,
  advertiser TEXT,
  sla_deadline DATE,
  wrap_type TEXT,
  revenue_inr INTEGER,
  status TEXT DEFAULT 'active',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(train_id)
);
ALTER TABLE branding_contracts ADD COLUMN IF NOT EXISTS sla_deadline DATE;
ALTER TABLE branding_contracts ADD COLUMN IF NOT EXISTS wrap_type TEXT;
ALTER TABLE branding_contracts ADD COLUMN IF NOT EXISTS revenue_inr INTEGER;
ALTER TABLE branding_contracts ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'active';

-- 5. MILEAGE COMPONENT WEAR
CREATE TABLE IF NOT EXISTS mileage_component_wear (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  train_id TEXT,
  total_km INTEGER DEFAULT 0,
  bogie_wear_percent INTEGER DEFAULT 0,
  brake_pad_wear_percent INTEGER DEFAULT 0,
  hvac_wear_percent INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(train_id)
);

-- 6. FINAL SCHEDULE
CREATE TABLE IF NOT EXISTS final_schedule (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  train_id TEXT,
  final_decision TEXT NOT NULL,
  approved_by TEXT NOT NULL,
  timestamp TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(train_id)
);

-- 7. STABLING GEOMETRY
CREATE TABLE IF NOT EXISTS stabling_geometry (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  bay_id TEXT UNIQUE,
  depot TEXT,
  track TEXT,
  ibl_position TEXT,
  capacity INTEGER DEFAULT 1,
  train_id TEXT, -- Note: Can be null if empty, no foreign key enforce to allow arbitrary occupancy updates
  status TEXT DEFAULT 'occupied',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE stabling_geometry ADD COLUMN IF NOT EXISTS bay_id TEXT;
ALTER TABLE stabling_geometry ADD COLUMN IF NOT EXISTS depot TEXT;
ALTER TABLE stabling_geometry ADD COLUMN IF NOT EXISTS track TEXT;
ALTER TABLE stabling_geometry ADD COLUMN IF NOT EXISTS capacity INTEGER DEFAULT 1;
ALTER TABLE stabling_geometry ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'occupied';

-- 8. STATION OPERATIONS
CREATE TABLE IF NOT EXISTS station_operations (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  station_id TEXT NOT NULL UNIQUE,
  station_name TEXT,
  platform TEXT NOT NULL,
  status TEXT DEFAULT 'active',
  delays_mins INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE station_operations ADD COLUMN IF NOT EXISTS station_name TEXT;

-- 9. LIVE TRAIN MOVEMENT
CREATE TABLE IF NOT EXISTS live_train_movement (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  train_id TEXT,
  current_station TEXT,
  current_status TEXT,
  delay_mins INTEGER DEFAULT 0,
  headway_mins INTEGER,
  route TEXT,
  service_status TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(train_id)
);
ALTER TABLE live_train_movement ADD COLUMN IF NOT EXISTS current_status TEXT;
ALTER TABLE live_train_movement ADD COLUMN IF NOT EXISTS headway_mins INTEGER;
ALTER TABLE live_train_movement ADD COLUMN IF NOT EXISTS route TEXT;
ALTER TABLE live_train_movement ADD COLUMN IF NOT EXISTS service_status TEXT;

-- 10. DAILY SERVICE DEMAND
CREATE TABLE IF NOT EXISTS daily_service_demand (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  date DATE,
  route_id TEXT NOT NULL,
  required_trains INTEGER NOT NULL,
  peak_hours TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(date, route_id)
);

-- 11. INDUCTION RECOMMENDATIONS (AI Output)
CREATE TABLE IF NOT EXISTS induction_recommendations (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  train_id TEXT,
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
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(train_id, date)
);

-- Enable RLS
ALTER TABLE train_master ENABLE ROW LEVEL SECURITY;
ALTER TABLE fitness_certificates ENABLE ROW LEVEL SECURITY;
ALTER TABLE job_cards ENABLE ROW LEVEL SECURITY;
ALTER TABLE branding_contracts ENABLE ROW LEVEL SECURITY;
ALTER TABLE mileage_component_wear ENABLE ROW LEVEL SECURITY;
ALTER TABLE final_schedule ENABLE ROW LEVEL SECURITY;
ALTER TABLE stabling_geometry ENABLE ROW LEVEL SECURITY;
ALTER TABLE station_operations ENABLE ROW LEVEL SECURITY;
ALTER TABLE live_train_movement ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_service_demand ENABLE ROW LEVEL SECURITY;
ALTER TABLE induction_recommendations ENABLE ROW LEVEL SECURITY;

-- Safe Deduplication and Unique Index Creation
-- This ensures that ON CONFLICT constraints are fully backed by unique indexes, 
-- even if the tables were created in a previous schema iteration without them.

-- 1. train_master (Primary Key on train_id handles uniqueness, but we ensure it's safe)
-- (train_id is PRIMARY KEY, no separate index required)

-- 2. fitness_certificates (Unique per train_id)
DELETE FROM fitness_certificates
WHERE id NOT IN (
  SELECT id FROM (
    SELECT id, ROW_NUMBER() OVER (PARTITION BY train_id ORDER BY updated_at DESC NULLS LAST, created_at DESC NULLS LAST) as rn
    FROM fitness_certificates
  ) t WHERE t.rn = 1
);
CREATE UNIQUE INDEX IF NOT EXISTS fitness_certificates_train_id_key ON fitness_certificates(train_id);

-- 3. job_cards (Unique per job_card_id. Multiple job cards per train are ALLOWED)
DELETE FROM job_cards
WHERE id NOT IN (
  SELECT id FROM (
    SELECT id, ROW_NUMBER() OVER (PARTITION BY job_card_id ORDER BY updated_at DESC NULLS LAST, created_at DESC NULLS LAST) as rn
    FROM job_cards
  ) t WHERE t.rn = 1
);
CREATE UNIQUE INDEX IF NOT EXISTS job_cards_job_card_id_key ON job_cards(job_card_id);

-- 4. branding_contracts (Unique per train_id for this hackathon model)
DELETE FROM branding_contracts
WHERE id NOT IN (
  SELECT id FROM (
    SELECT id, ROW_NUMBER() OVER (PARTITION BY train_id ORDER BY updated_at DESC NULLS LAST, created_at DESC NULLS LAST) as rn
    FROM branding_contracts
  ) t WHERE t.rn = 1
);
CREATE UNIQUE INDEX IF NOT EXISTS branding_contracts_train_id_key ON branding_contracts(train_id);

-- 5. mileage_component_wear (Unique per train_id)
DELETE FROM mileage_component_wear
WHERE id NOT IN (
  SELECT id FROM (
    SELECT id, ROW_NUMBER() OVER (PARTITION BY train_id ORDER BY updated_at DESC NULLS LAST, created_at DESC NULLS LAST) as rn
    FROM mileage_component_wear
  ) t WHERE t.rn = 1
);
CREATE UNIQUE INDEX IF NOT EXISTS mileage_component_wear_train_id_key ON mileage_component_wear(train_id);

-- 6. final_schedule (Unique per train_id)
DELETE FROM final_schedule
WHERE id NOT IN (
  SELECT id FROM (
    SELECT id, ROW_NUMBER() OVER (PARTITION BY train_id ORDER BY updated_at DESC NULLS LAST, created_at DESC NULLS LAST) as rn
    FROM final_schedule
  ) t WHERE t.rn = 1
);
CREATE UNIQUE INDEX IF NOT EXISTS final_schedule_train_id_key ON final_schedule(train_id);

-- 7. stabling_geometry (Unique per bay_id)
DELETE FROM stabling_geometry
WHERE id NOT IN (
  SELECT id FROM (
    SELECT id, ROW_NUMBER() OVER (PARTITION BY bay_id ORDER BY updated_at DESC NULLS LAST, created_at DESC NULLS LAST) as rn
    FROM stabling_geometry
  ) t WHERE t.rn = 1
);
CREATE UNIQUE INDEX IF NOT EXISTS stabling_geometry_bay_id_key ON stabling_geometry(bay_id);

-- 8. station_operations (Unique per station_id)
DELETE FROM station_operations
WHERE id NOT IN (
  SELECT id FROM (
    SELECT id, ROW_NUMBER() OVER (PARTITION BY station_id ORDER BY updated_at DESC NULLS LAST, created_at DESC NULLS LAST) as rn
    FROM station_operations
  ) t WHERE t.rn = 1
);
CREATE UNIQUE INDEX IF NOT EXISTS station_operations_station_id_key ON station_operations(station_id);

-- 9. live_train_movement (Unique per train_id)
DELETE FROM live_train_movement
WHERE id NOT IN (
  SELECT id FROM (
    SELECT id, ROW_NUMBER() OVER (PARTITION BY train_id ORDER BY created_at DESC NULLS LAST) as rn
    FROM live_train_movement
  ) t WHERE t.rn = 1
);
CREATE UNIQUE INDEX IF NOT EXISTS live_train_movement_train_id_key ON live_train_movement(train_id);

-- 10. induction_recommendations (Unique per train_id + date)
DELETE FROM induction_recommendations
WHERE id NOT IN (
  SELECT id FROM (
    SELECT id, ROW_NUMBER() OVER (PARTITION BY train_id, date ORDER BY updated_at DESC NULLS LAST, created_at DESC NULLS LAST) as rn
-- Clean up any old policies
DROP POLICY IF EXISTS "Allow read access to all authenticated users" ON train_master;
DROP POLICY IF EXISTS "Allow read access to all authenticated users" ON fitness_certificates;
DROP POLICY IF EXISTS "Allow read access to all authenticated users" ON job_cards;
DROP POLICY IF EXISTS "Allow read access to all authenticated users" ON branding_contracts;
DROP POLICY IF EXISTS "Allow read access to all authenticated users" ON mileage_component_wear;
DROP POLICY IF EXISTS "Allow read access to all authenticated users" ON final_schedule;
DROP POLICY IF EXISTS "Allow read access to all authenticated users" ON stabling_geometry;
DROP POLICY IF EXISTS "Allow read access to all authenticated users" ON station_operations;
DROP POLICY IF EXISTS "Allow read access to all authenticated users" ON live_train_movement;
DROP POLICY IF EXISTS "Allow read access to all authenticated users" ON daily_service_demand;
DROP POLICY IF EXISTS "Allow read access to all authenticated users" ON induction_recommendations;

DROP POLICY IF EXISTS "Safety Officer Update Fitness" ON fitness_certificates;
DROP POLICY IF EXISTS "Maintenance Lead Update JobCards" ON job_cards;
DROP POLICY IF EXISTS "Maintenance Lead Update Mileage" ON mileage_component_wear;
DROP POLICY IF EXISTS "Control Operator Update Schedule" ON final_schedule;
DROP POLICY IF EXISTS "Maintenance Lead Update Stabling" ON stabling_geometry;
DROP POLICY IF EXISTS "Admin Update Branding" ON branding_contracts;
DROP POLICY IF EXISTS "Station Master Update Operations" ON station_operations;
DROP POLICY IF EXISTS "Control Operator Update Movement" ON live_train_movement;

-- SELECT POLICIES (All authenticated users can read operational data)
CREATE POLICY "Select All" ON train_master FOR SELECT TO authenticated USING (true);
CREATE POLICY "Select All" ON fitness_certificates FOR SELECT TO authenticated USING (true);
CREATE POLICY "Select All" ON job_cards FOR SELECT TO authenticated USING (true);
CREATE POLICY "Select All" ON branding_contracts FOR SELECT TO authenticated USING (true);
CREATE POLICY "Select All" ON mileage_component_wear FOR SELECT TO authenticated USING (true);
CREATE POLICY "Select All" ON final_schedule FOR SELECT TO authenticated USING (true);
CREATE POLICY "Select All" ON stabling_geometry FOR SELECT TO authenticated USING (true);
CREATE POLICY "Select All" ON station_operations FOR SELECT TO authenticated USING (true);
CREATE POLICY "Select All" ON live_train_movement FOR SELECT TO authenticated USING (true);
CREATE POLICY "Select All" ON daily_service_demand FOR SELECT TO authenticated USING (true);
CREATE POLICY "Select All" ON induction_recommendations FOR SELECT TO authenticated USING (true);

-- INSERT & UPDATE POLICIES (Role-based)

-- Fitness Certificates: control-operator, system-admin
CREATE POLICY "Insert Fitness" ON fitness_certificates FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('control-operator', 'system-admin')));
CREATE POLICY "Update Fitness" ON fitness_certificates FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('control-operator', 'system-admin'))) WITH CHECK (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('control-operator', 'system-admin')));

-- Live Train Movement: control-operator, system-admin
CREATE POLICY "Insert Movement" ON live_train_movement FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('control-operator', 'system-admin')));
CREATE POLICY "Update Movement" ON live_train_movement FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('control-operator', 'system-admin'))) WITH CHECK (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('control-operator', 'system-admin')));

-- Job Cards: maintenance-lead, system-admin
CREATE POLICY "Insert JobCards" ON job_cards FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('maintenance-lead', 'system-admin')));
CREATE POLICY "Update JobCards" ON job_cards FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('maintenance-lead', 'system-admin'))) WITH CHECK (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('maintenance-lead', 'system-admin')));

-- Mileage Component Wear: maintenance-lead, system-admin
CREATE POLICY "Insert Mileage" ON mileage_component_wear FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('maintenance-lead', 'system-admin')));
CREATE POLICY "Update Mileage" ON mileage_component_wear FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('maintenance-lead', 'system-admin'))) WITH CHECK (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('maintenance-lead', 'system-admin')));

-- Final Schedule: maintenance-lead, system-admin
CREATE POLICY "Insert Schedule" ON final_schedule FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('maintenance-lead', 'system-admin')));
CREATE POLICY "Update Schedule" ON final_schedule FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('maintenance-lead', 'system-admin'))) WITH CHECK (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('maintenance-lead', 'system-admin')));

-- Stabling Geometry: maintenance-lead, system-admin
CREATE POLICY "Insert Stabling" ON stabling_geometry FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('maintenance-lead', 'system-admin')));
CREATE POLICY "Update Stabling" ON stabling_geometry FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('maintenance-lead', 'system-admin'))) WITH CHECK (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('maintenance-lead', 'system-admin')));

-- Branding Contracts: system-admin
CREATE POLICY "Insert Branding" ON branding_contracts FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'system-admin'));
CREATE POLICY "Update Branding" ON branding_contracts FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'system-admin')) WITH CHECK (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'system-admin'));

-- Station Operations: station-master, system-admin
CREATE POLICY "Insert Station Ops" ON station_operations FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('station-master', 'system-admin')));
CREATE POLICY "Update Station Ops" ON station_operations FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('station-master', 'system-admin'))) WITH CHECK (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('station-master', 'system-admin')));



-- AI Readiness Score Function
-- This function calculates the readiness score and generates recommendations dynamically based on the uploaded data.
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
    WITH all_trains AS (
      SELECT train_id FROM live_train_movement
      UNION
      SELECT train_id FROM fitness_certificates
      UNION
      SELECT train_id FROM job_cards
      UNION
      SELECT train_id FROM mileage_component_wear
      UNION
      SELECT train_id FROM final_schedule
      UNION
      SELECT train_id FROM branding_contracts
      WHERE train_id IS NOT NULL
    )
    SELECT 
      t.train_id, 
      f.overall_status as fitness_status, 
      (SELECT count(*) FROM job_cards j WHERE j.train_id = t.train_id AND j.safety_critical = true AND j.status != 'closed') as critical_jobs,
      (SELECT count(*) FROM job_cards j WHERE j.train_id = t.train_id AND j.status != 'closed') as total_jobs,
      b.status as branding_status,
      m.total_km,
      m.brake_pad_wear_percent
    FROM all_trains t
    LEFT JOIN fitness_certificates f ON f.train_id = t.train_id
    LEFT JOIN branding_contracts b ON b.train_id = t.train_id
    LEFT JOIN mileage_component_wear m ON m.train_id = t.train_id
  LOOP
    score := 100;
    hard_constraints := '';
    reasons_list := ARRAY[]::TEXT[];
    breakdown := '{}'::JSONB;

    -- 1. HARD CONSTRAINTS
    IF COALESCE(train.fitness_status, 'unknown') = 'expired' THEN
      hard_constraints := hard_constraints || 'Mandatory fitness certificate expired. ';
      reasons_list := array_append(reasons_list, '✕ Fitness certificate expired');
      score := 0;
    ELSIF COALESCE(train.fitness_status, 'unknown') = 'expiring' THEN
      score := score - 10;
      reasons_list := array_append(reasons_list, '⚠ Fitness certificate expiring soon');
    ELSE
      reasons_list := array_append(reasons_list, '✓ All mandatory certificates valid');
    END IF;

    IF COALESCE(train.critical_jobs, 0) > 0 THEN
      hard_constraints := hard_constraints || 'Safety-critical job card open. ';
      reasons_list := array_append(reasons_list, '✕ Safety-critical open job card');
      score := 0;
    ELSIF COALESCE(train.total_jobs, 0) > 0 THEN
      score := score - (COALESCE(train.total_jobs, 0) * 5);
      reasons_list := array_append(reasons_list, '⚠ Non-critical open job cards');
    ELSE
      reasons_list := array_append(reasons_list, '✓ No critical open job cards');
    END IF;

    -- 2. WEIGHTED SCORING
    IF score > 0 THEN
      -- Mileage
      IF COALESCE(train.total_km, 0) > 40000 THEN
        score := score - 15;
        reasons_list := array_append(reasons_list, '⚠ High total mileage');
      ELSE
        reasons_list := array_append(reasons_list, '✓ Moderate mileage');
      END IF;

      -- Wear
      IF COALESCE(train.brake_pad_wear_percent, 0) > 80 THEN
        score := score - 20;
        reasons_list := array_append(reasons_list, '✕ Brake-pad wear above warning threshold');
      END IF;

      -- Branding
      IF COALESCE(train.branding_status, 'unknown') = 'active' THEN
        score := score + 5;
        reasons_list := array_append(reasons_list, '✓ Branding SLA requires exposure');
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
    VALUES (train.train_id, CURRENT_DATE, rec, score, hard_constraints, breakdown, reasons_list)
    ON CONFLICT (train_id, date) DO UPDATE 
    SET recommendation = rec, readiness_score = score, hard_constraints_failed = hard_constraints, score_breakdown = breakdown, reasons = reasons_list;

  END LOOP;
END;
$$ LANGUAGE plpgsql;


