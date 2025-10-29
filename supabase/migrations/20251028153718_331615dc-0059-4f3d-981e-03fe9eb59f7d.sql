-- Create storage buckets for avatars and task photos
INSERT INTO storage.buckets (id, name, public)
VALUES 
  ('avatars', 'avatars', true),
  ('task-photos', 'task-photos', false);

-- Storage policies for avatars
CREATE POLICY "Avatar images are publicly accessible"
ON storage.objects FOR SELECT
USING (bucket_id = 'avatars');

CREATE POLICY "Users can upload their own avatar"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'avatars' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can update their own avatar"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'avatars' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can delete their own avatar"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'avatars' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

-- Storage policies for task photos
CREATE POLICY "Users can view their own task photos"
ON storage.objects FOR SELECT
USING (
  bucket_id = 'task-photos' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can upload their own task photos"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'task-photos' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

-- Create health_logs table for tracking water, sleep, steps
CREATE TABLE public.health_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  log_date DATE NOT NULL DEFAULT CURRENT_DATE,
  water_glasses INTEGER DEFAULT 0 CHECK (water_glasses >= 0 AND water_glasses <= 20),
  sleep_hours NUMERIC(3,1) DEFAULT 0 CHECK (sleep_hours >= 0 AND sleep_hours <= 24),
  steps INTEGER DEFAULT 0 CHECK (steps >= 0),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, log_date)
);

ALTER TABLE public.health_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own health logs"
ON public.health_logs FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own health logs"
ON public.health_logs FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own health logs"
ON public.health_logs FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own health logs"
ON public.health_logs FOR DELETE
USING (auth.uid() = user_id);

CREATE TRIGGER update_health_logs_updated_at
BEFORE UPDATE ON public.health_logs
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Update badges with correct XP milestones
DELETE FROM public.badges;

INSERT INTO public.badges (name, icon, description, requirement_type, requirement_value)
VALUES
  ('Clean Starter', '🌟', 'Earned for reaching 100 XP', 'total_xp', 100),
  ('Hygiene Hero', '🦸', 'Earned for reaching 300 XP', 'total_xp', 300),
  ('Clean Champion', '🏆', 'Earned for reaching 600 XP', 'total_xp', 600),
  ('Ultimate Guardian', '👑', 'Earned for reaching 1000 XP', 'total_xp', 1000),
  ('Week Warrior', '🔥', 'Earned for maintaining a 7-day streak', 'current_streak', 7),
  ('Month Master', '💎', 'Earned for maintaining a 30-day streak', 'current_streak', 30);

-- Add photo_url to completed_tasks table
ALTER TABLE public.completed_tasks
ADD COLUMN IF NOT EXISTS photo_url TEXT,
ADD COLUMN IF NOT EXISTS verification_score NUMERIC(4,1);

-- Function to check and award badges
CREATE OR REPLACE FUNCTION public.check_and_award_badges()
RETURNS TRIGGER AS $$
DECLARE
  badge_record RECORD;
  user_value INTEGER;
BEGIN
  -- Check XP-based badges
  FOR badge_record IN 
    SELECT * FROM public.badges 
    WHERE requirement_type = 'total_xp' 
    AND requirement_value <= NEW.total_xp
  LOOP
    -- Insert badge if not already earned
    INSERT INTO public.user_badges (user_id, badge_id)
    VALUES (NEW.id, badge_record.id)
    ON CONFLICT DO NOTHING;
  END LOOP;

  -- Check streak-based badges
  FOR badge_record IN 
    SELECT * FROM public.badges 
    WHERE requirement_type = 'current_streak' 
    AND requirement_value <= NEW.current_streak
  LOOP
    INSERT INTO public.user_badges (user_id, badge_id)
    VALUES (NEW.id, badge_record.id)
    ON CONFLICT DO NOTHING;
  END LOOP;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Trigger to auto-award badges when profile updates
CREATE TRIGGER award_badges_on_profile_update
AFTER UPDATE OF total_xp, current_streak ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION public.check_and_award_badges();