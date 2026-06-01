-- ============================================================
-- PRAAN Healthcare Platform — Women's Health SQL Migration
-- Run this SQL in your Supabase SQL Editor to support cycle & symptom tracking!
-- ============================================================

-- ---- 1. MENSTRUAL CYCLES TABLE ----
CREATE TABLE IF NOT EXISTS public.menstrual_cycles (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id      UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  start_date      DATE NOT NULL,
  cycle_length    INT NOT NULL DEFAULT 28 CHECK (cycle_length >= 15 AND cycle_length <= 45),
  flow_intensity  TEXT NOT NULL CHECK (flow_intensity IN ('Light', 'Medium', 'Heavy')),
  recorded_at     TIMESTAMPTZ DEFAULT NOW()
);

-- ---- 2. MENSTRUAL SYMPTOMS TABLE ----
CREATE TABLE IF NOT EXISTS public.menstrual_symptoms (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id      UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  log_date        DATE NOT NULL DEFAULT CURRENT_DATE,
  pain            INT NOT NULL CHECK (pain >= 1 AND pain <= 5),
  mood            TEXT NOT NULL CHECK (mood IN ('Happy', 'Serene', 'Irritable', 'Anxious', 'Fatigued')),
  headache        TEXT NOT NULL CHECK (headache IN ('None', 'Mild', 'Severe')),
  fatigue         TEXT NOT NULL CHECK (fatigue IN ('Low', 'Moderate', 'High')),
  recorded_at     TIMESTAMPTZ DEFAULT NOW()
);

-- ---- 3. ROW-LEVEL SECURITY (RLS) ----
ALTER TABLE public.menstrual_cycles   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menstrual_symptoms ENABLE ROW LEVEL SECURITY;

-- Cycle Policies
CREATE POLICY "Patients see own cycle logs"
  ON public.menstrual_cycles FOR SELECT
  USING (auth.uid() = patient_id);

CREATE POLICY "Patients insert own cycle logs"
  ON public.menstrual_cycles FOR INSERT
  WITH CHECK (auth.uid() = patient_id);

CREATE POLICY "Patients delete own cycle logs"
  ON public.menstrual_cycles FOR DELETE
  USING (auth.uid() = patient_id);

-- Symptom Policies
CREATE POLICY "Patients see own symptom logs"
  ON public.menstrual_symptoms FOR SELECT
  USING (auth.uid() = patient_id);

CREATE POLICY "Patients insert own symptom logs"
  ON public.menstrual_symptoms FOR INSERT
  WITH CHECK (auth.uid() = patient_id);

CREATE POLICY "Patients delete own symptom logs"
  ON public.menstrual_symptoms FOR DELETE
  USING (auth.uid() = patient_id);

-- Admin Policies
CREATE POLICY "Admins manage all cycles"
  ON public.menstrual_cycles FOR ALL
  USING (public.get_my_role() = 'admin');

CREATE POLICY "Admins manage all symptoms"
  ON public.menstrual_symptoms FOR ALL
  USING (public.get_my_role() = 'admin');
