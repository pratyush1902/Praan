-- ============================================================
-- PRAAN Healthcare Platform — Lifestyle Disease Monitoring SQL Migration
-- Run this SQL in your Supabase SQL Editor to support lifestyle logs & tracking!
-- ============================================================

-- ---- 1. LIFESTYLE LOGS TABLE ----
CREATE TABLE IF NOT EXISTS public.lifestyle_logs (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id           UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  blood_sugar       NUMERIC CHECK (blood_sugar > 20 AND blood_sugar < 600),
  blood_sugar_type  TEXT CHECK (blood_sugar_type IN ('Fasting', 'Post-Prandial')),
  systolic          INT CHECK (systolic > 50 AND systolic < 300),
  diastolic         INT CHECK (diastolic > 30 AND diastolic < 200),
  weight            NUMERIC CHECK (weight > 10 AND weight < 250),
  cholesterol       NUMERIC CHECK (cholesterol > 50 AND cholesterol < 500),
  recorded_at       TIMESTAMPTZ DEFAULT NOW()
);

-- ---- 2. ROW-LEVEL SECURITY (RLS) ----
ALTER TABLE public.lifestyle_logs ENABLE ROW LEVEL SECURITY;

-- Select policy (Users see only their own lifestyle logs)
CREATE POLICY "Users see own lifestyle logs"
  ON public.lifestyle_logs FOR SELECT
  USING (auth.uid() = user_id);

-- Insert policy (Users insert only their own lifestyle logs)
CREATE POLICY "Users insert own lifestyle logs"
  ON public.lifestyle_logs FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Update policy (Users update only their own lifestyle logs)
CREATE POLICY "Users update own lifestyle logs"
  ON public.lifestyle_logs FOR UPDATE
  USING (auth.uid() = user_id);

-- Delete policy (Users delete only their own lifestyle logs)
CREATE POLICY "Users delete own lifestyle logs"
  ON public.lifestyle_logs FOR DELETE
  USING (auth.uid() = user_id);

-- ---- 3. ADMINISTRATIVE POLICIES ----
CREATE POLICY "Admins manage all lifestyle logs"
  ON public.lifestyle_logs FOR ALL
  USING (public.get_my_role() = 'admin');
