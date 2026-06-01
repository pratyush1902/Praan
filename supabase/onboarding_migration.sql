-- ============================================================
-- PRAAN Healthcare Platform — Onboarding SQL Migration
-- Run this SQL in your Supabase SQL Editor to support the onboarding flow!
-- ============================================================

-- 1. Add onboarding columns to public.profiles table
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS age INT,
  ADD COLUMN IF NOT EXISTS gender TEXT CHECK (gender IN ('Male', 'Female', 'Non-binary', 'Prefer not to say')),
  ADD COLUMN IF NOT EXISTS occupation TEXT,
  ADD COLUMN IF NOT EXISTS height NUMERIC,
  ADD COLUMN IF NOT EXISTS weight NUMERIC,
  ADD COLUMN IF NOT EXISTS blood_group TEXT CHECK (blood_group IN ('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-')),
  ADD COLUMN IF NOT EXISTS medical_conditions TEXT[] DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS current_medications TEXT[] DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS smoking TEXT CHECK (smoking IN ('Never', 'Former', 'Current')),
  ADD COLUMN IF NOT EXISTS alcohol TEXT CHECK (alcohol IN ('Never', 'Occasional', 'Regular')),
  ADD COLUMN IF NOT EXISTS sleep_hours NUMERIC,
  ADD COLUMN IF NOT EXISTS activity_level TEXT CHECK (activity_level IN ('Sedentary', 'Light', 'Moderate', 'Active', 'Very Active')),
  ADD COLUMN IF NOT EXISTS health_goals TEXT[] DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS onboarding_completed BOOLEAN DEFAULT FALSE;

-- 2. Update trigger to explicitly set onboarding_completed to false on new signup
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

-- 3. Update existing profiles (if any) to have onboarding_completed = FALSE
UPDATE public.profiles SET onboarding_completed = FALSE WHERE onboarding_completed IS NULL;
