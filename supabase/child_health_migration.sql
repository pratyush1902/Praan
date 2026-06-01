-- ============================================================
-- PRAAN Healthcare Platform — Child Health SQL Migration
-- Run this SQL in your Supabase SQL Editor to support child profiles & growth logs!
-- ============================================================

-- ---- 1. CHILD PROFILES TABLE ----
CREATE TABLE IF NOT EXISTS public.child_profiles (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_id       UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  name            TEXT NOT NULL,
  dob             DATE NOT NULL,
  gender          TEXT NOT NULL CHECK (gender IN ('Male', 'Female', 'Other')),
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ---- 2. CHILD GROWTH LOGS TABLE ----
CREATE TABLE IF NOT EXISTS public.child_growth_logs (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id        UUID NOT NULL REFERENCES public.child_profiles(id) ON DELETE CASCADE,
  height          NUMERIC NOT NULL CHECK (height > 30 AND height < 200),
  weight          NUMERIC NOT NULL CHECK (weight > 1 AND weight < 150),
  recorded_at     TIMESTAMPTZ DEFAULT NOW()
);

-- ---- 3. ROW-LEVEL SECURITY (RLS) ----
ALTER TABLE public.child_profiles    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.child_growth_logs ENABLE ROW LEVEL SECURITY;

-- Profile Policies (Parents manage only their children)
CREATE POLICY "Parents see own child profiles"
  ON public.child_profiles FOR SELECT
  USING (auth.uid() = parent_id);

CREATE POLICY "Parents insert own child profiles"
  ON public.child_profiles FOR INSERT
  WITH CHECK (auth.uid() = parent_id);

CREATE POLICY "Parents update own child profiles"
  ON public.child_profiles FOR UPDATE
  USING (auth.uid() = parent_id);

CREATE POLICY "Parents delete own child profiles"
  ON public.child_profiles FOR DELETE
  USING (auth.uid() = parent_id);

-- Growth Logs Policies
CREATE POLICY "Parents see own child growth logs"
  ON public.child_growth_logs FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.child_profiles
      WHERE id = child_growth_logs.child_id AND parent_id = auth.uid()
    )
  );

CREATE POLICY "Parents insert own child growth logs"
  ON public.child_growth_logs FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.child_profiles
      WHERE id = child_growth_logs.child_id AND parent_id = auth.uid()
    )
  );

-- Admin Policies
CREATE POLICY "Admins manage all child profiles"
  ON public.child_profiles FOR ALL
  USING (public.get_my_role() = 'admin');

CREATE POLICY "Admins manage all child growth logs"
  ON public.child_growth_logs FOR ALL
  USING (public.get_my_role() = 'admin');
