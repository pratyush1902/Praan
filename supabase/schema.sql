-- ============================================================
-- PRAAN Healthcare Platform — Database Schema
-- Run this SQL in your Supabase SQL Editor
-- ============================================================

-- ---- 1. PROFILES TABLE ----
-- Extends auth.users with role and personal info
CREATE TABLE IF NOT EXISTS public.profiles (
  id                    UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name             TEXT,
  avatar_url            TEXT,
  role                  TEXT NOT NULL DEFAULT 'user'
                          CHECK (role IN ('user', 'doctor', 'admin')),
  phone                 TEXT,
  date_of_birth         DATE,
  age                   INT,
  gender                TEXT CHECK (gender IN ('Male', 'Female', 'Non-binary', 'Prefer not to say')),
  occupation            TEXT,
  height                NUMERIC,
  weight                NUMERIC,
  blood_group           TEXT CHECK (blood_group IN ('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-')),
  medical_conditions    TEXT[] DEFAULT '{}',
  current_medications   TEXT[] DEFAULT '{}',
  smoking               TEXT CHECK (smoking IN ('Never', 'Former', 'Current')),
  alcohol               TEXT CHECK (alcohol IN ('Never', 'Occasional', 'Regular')),
  sleep_hours           NUMERIC,
  activity_level        TEXT CHECK (activity_level IN ('Sedentary', 'Light', 'Moderate', 'Active', 'Very Active')),
  health_goals          TEXT[] DEFAULT '{}',
  onboarding_completed  BOOLEAN DEFAULT FALSE,
  created_at            TIMESTAMPTZ DEFAULT NOW(),
  updated_at            TIMESTAMPTZ DEFAULT NOW()
);

-- ---- 2. DOCTOR PROFILES TABLE ----
CREATE TABLE IF NOT EXISTS public.doctor_profiles (
  id                UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  specialty         TEXT,
  license_number    TEXT UNIQUE,
  bio               TEXT,
  years_exp         INT,
  verified          BOOLEAN DEFAULT FALSE,
  consultation_fee  DECIMAL(10,2),
  created_at        TIMESTAMPTZ DEFAULT NOW()
);

-- ---- 3. APPOINTMENTS TABLE ----
CREATE TABLE IF NOT EXISTS public.appointments (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id    UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  doctor_id     UUID NOT NULL REFERENCES public.doctor_profiles(id) ON DELETE CASCADE,
  scheduled_at  TIMESTAMPTZ NOT NULL,
  status        TEXT NOT NULL DEFAULT 'pending'
                  CHECK (status IN ('pending', 'confirmed', 'completed', 'cancelled')),
  notes         TEXT,
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ---- 4. MEDICAL RECORDS TABLE ----
CREATE TABLE IF NOT EXISTS public.medical_records (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id  UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  doctor_id   UUID REFERENCES public.doctor_profiles(id),
  title       TEXT NOT NULL,
  description TEXT,
  file_url    TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ---- 5. HEALTH METRICS TABLE ----
CREATE TABLE IF NOT EXISTS public.health_metrics (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id   UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  metric_type  TEXT NOT NULL,  -- 'blood_pressure', 'heart_rate', 'blood_glucose', 'bmi', etc.
  value        DECIMAL NOT NULL,
  unit         TEXT NOT NULL,
  recorded_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- TRIGGERS
-- ============================================================

-- Auto-create profile on new user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, role, onboarding_completed)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    'user',
    FALSE
  );
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

CREATE TRIGGER profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER appointments_updated_at
  BEFORE UPDATE ON public.appointments
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

-- ============================================================
-- ROW-LEVEL SECURITY (RLS)
-- ============================================================

ALTER TABLE public.profiles        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.doctor_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.appointments    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medical_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.health_metrics  ENABLE ROW LEVEL SECURITY;

-- Helper: get current user role
CREATE OR REPLACE FUNCTION public.get_my_role()
RETURNS TEXT
LANGUAGE sql
SECURITY DEFINER
AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$;

-- ---- PROFILES POLICIES ----
CREATE POLICY "Users can read own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Admins can read all profiles"
  ON public.profiles FOR SELECT
  USING (public.get_my_role() = 'admin');

CREATE POLICY "Admins can update all profiles"
  ON public.profiles FOR UPDATE
  USING (public.get_my_role() = 'admin');

-- ---- DOCTOR PROFILES POLICIES ----
CREATE POLICY "Anyone can read verified doctor profiles"
  ON public.doctor_profiles FOR SELECT
  USING (verified = TRUE OR public.get_my_role() = 'admin');

CREATE POLICY "Doctors can update own profile"
  ON public.doctor_profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Admins can manage all doctor profiles"
  ON public.doctor_profiles FOR ALL
  USING (public.get_my_role() = 'admin');

-- ---- APPOINTMENTS POLICIES ----
CREATE POLICY "Patients see own appointments"
  ON public.appointments FOR SELECT
  USING (auth.uid() = patient_id);

CREATE POLICY "Doctors see their appointments"
  ON public.appointments FOR SELECT
  USING (auth.uid() = doctor_id);

CREATE POLICY "Patients can create appointments"
  ON public.appointments FOR INSERT
  WITH CHECK (auth.uid() = patient_id);

CREATE POLICY "Patients can cancel own appointments"
  ON public.appointments FOR UPDATE
  USING (auth.uid() = patient_id);

CREATE POLICY "Doctors can confirm/complete appointments"
  ON public.appointments FOR UPDATE
  USING (auth.uid() = doctor_id);

CREATE POLICY "Admins manage all appointments"
  ON public.appointments FOR ALL
  USING (public.get_my_role() = 'admin');

-- ---- MEDICAL RECORDS POLICIES ----
CREATE POLICY "Patients see own medical records"
  ON public.medical_records FOR SELECT
  USING (auth.uid() = patient_id);

CREATE POLICY "Doctors see their patients records"
  ON public.medical_records FOR SELECT
  USING (auth.uid() = doctor_id);

CREATE POLICY "Doctors can create records"
  ON public.medical_records FOR INSERT
  WITH CHECK (auth.uid() = doctor_id);

CREATE POLICY "Admins manage all records"
  ON public.medical_records FOR ALL
  USING (public.get_my_role() = 'admin');

-- ---- HEALTH METRICS POLICIES ----
CREATE POLICY "Patients see own metrics"
  ON public.health_metrics FOR SELECT
  USING (auth.uid() = patient_id);

CREATE POLICY "Patients can insert own metrics"
  ON public.health_metrics FOR INSERT
  WITH CHECK (auth.uid() = patient_id);

-- ============================================================
-- STORAGE BUCKETS (run after enabling Storage in Supabase dashboard)
-- ============================================================

-- INSERT INTO storage.buckets (id, name, public) VALUES ('avatars', 'avatars', TRUE);
-- INSERT INTO storage.buckets (id, name, public) VALUES ('medical-records', 'medical-records', FALSE);

-- ============================================================
-- PROMOTE A USER TO ADMIN (replace with real user UUID)
-- ============================================================
-- UPDATE public.profiles SET role = 'admin' WHERE id = 'YOUR-USER-UUID-HERE';
-- UPDATE public.profiles SET role = 'doctor' WHERE id = 'DOCTOR-USER-UUID-HERE';
-- INSERT INTO public.doctor_profiles (id, specialty, license_number, verified) 
--   VALUES ('DOCTOR-USER-UUID-HERE', 'Cardiology', 'LIC-12345', TRUE);
