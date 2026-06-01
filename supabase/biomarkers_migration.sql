-- ============================================================
-- PRAAN Healthcare Platform — Biomarker Management SQL Migration
-- Run this SQL in your Supabase SQL Editor to support the biomarker systems!
-- ============================================================

-- ---- 1. BIOMARKER REPORTS TABLE ----
CREATE TABLE IF NOT EXISTS public.biomarker_reports (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id   UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  file_name    TEXT NOT NULL,
  file_url     TEXT NOT NULL,
  uploaded_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ---- 2. BIOMARKER ENTRIES TABLE ----
CREATE TABLE IF NOT EXISTS public.biomarker_entries (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id   UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  report_id    UUID REFERENCES public.biomarker_reports(id) ON DELETE SET NULL,
  marker_name  TEXT NOT NULL CHECK (marker_name IN ('vitamin_d', 'vitamin_b12', 'hba1c', 'cholesterol', 'iron', 'thyroid')),
  value        DECIMAL NOT NULL,
  unit         TEXT NOT NULL,
  status       TEXT NOT NULL CHECK (status IN ('Normal', 'Borderline', 'Abnormal')),
  recorded_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ---- 3. ROW-LEVEL SECURITY (RLS) ----
ALTER TABLE public.biomarker_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.biomarker_entries ENABLE ROW LEVEL SECURITY;

-- Reports Policies
CREATE POLICY "Patients see own reports"
  ON public.biomarker_reports FOR SELECT
  USING (auth.uid() = patient_id);

CREATE POLICY "Patients insert own reports"
  ON public.biomarker_reports FOR INSERT
  WITH CHECK (auth.uid() = patient_id);

CREATE POLICY "Patients delete own reports"
  ON public.biomarker_reports FOR DELETE
  USING (auth.uid() = patient_id);

-- Entries Policies
CREATE POLICY "Patients see own entries"
  ON public.biomarker_entries FOR SELECT
  USING (auth.uid() = patient_id);

CREATE POLICY "Patients insert own entries"
  ON public.biomarker_entries FOR INSERT
  WITH CHECK (auth.uid() = patient_id);

CREATE POLICY "Patients update own entries"
  ON public.biomarker_entries FOR UPDATE
  USING (auth.uid() = patient_id);

CREATE POLICY "Patients delete own entries"
  ON public.biomarker_entries FOR DELETE
  USING (auth.uid() = patient_id);

-- Admin Policies for Reports & Entries
CREATE POLICY "Admins manage all reports"
  ON public.biomarker_reports FOR ALL
  USING (public.get_my_role() = 'admin');

CREATE POLICY "Admins manage all entries"
  ON public.biomarker_entries FOR ALL
  USING (public.get_my_role() = 'admin');
