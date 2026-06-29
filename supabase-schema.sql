-- ============================================================
-- AceTrack — Supabase Schema
-- Run this in the Supabase SQL Editor
-- ============================================================

-- Profiles table
CREATE TABLE IF NOT EXISTS public.profiles (
  id            uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email         text NOT NULL,
  full_name     text NOT NULL DEFAULT '',
  created_at    timestamptz DEFAULT now(),
  analyses_count integer DEFAULT 0
);

-- Analyses table
CREATE TABLE IF NOT EXISTS public.analyses (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id             uuid REFERENCES public.profiles(id) ON DELETE CASCADE,
  video_url           text,
  overall_rating      numeric(3,1),
  performance_summary text,
  scores              jsonb,   -- { smash, footwork, netPlay, serve, defense }
  strengths           text[],
  areas_to_improve    text[],
  drills              jsonb,   -- array of drill objects
  skill_level         text,
  dominant_hand       text,
  focus_area          text,
  created_at          timestamptz DEFAULT now()
);

-- ============================================================
-- Row Level Security
-- ============================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analyses ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

-- Analyses policies
CREATE POLICY "Users can view own analyses"
  ON public.analyses FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own analyses"
  ON public.analyses FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- ============================================================
-- Auto-create profile on signup
-- ============================================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', '')
  );
  RETURN NEW;
END;
$$;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================================
-- Optional: increment analyses_count helper (called from API)
-- ============================================================

CREATE OR REPLACE FUNCTION public.increment_analyses_count(uid uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE public.profiles
  SET analyses_count = analyses_count + 1
  WHERE id = uid;
END;
$$;

-- ============================================================
-- Storage bucket: "videos" (private)
-- Create via Supabase dashboard or CLI:
--   supabase storage create videos --private
-- ============================================================
