-- ============================================================
-- SQL Migration: Add health_category to profiles table
-- Run this SQL query in your Supabase project's SQL Editor to
-- add the column and reload the schema cache.
-- ============================================================

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS health_category TEXT CHECK (health_category IN ('child', 'female', 'lifestyle', 'mental'));

-- Reload the PostgREST schema cache so the new column is visible to the API
NOTIFY pgrst, 'reload schema';
