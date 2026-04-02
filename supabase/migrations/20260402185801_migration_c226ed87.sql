-- Function to automatically create profile and player_stats on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  -- Insert into profiles
  INSERT INTO public.profiles (id, email) 
  VALUES (NEW.id, NEW.email) 
  ON CONFLICT (id) DO NOTHING;
  
  -- Insert into player_stats
  INSERT INTO public.player_stats (user_id) 
  VALUES (NEW.id) 
  ON CONFLICT (user_id) DO NOTHING;
  
  RETURN NEW;
END;
$$;

-- Drop trigger if exists and recreate it
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created 
AFTER INSERT ON auth.users 
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Backfill any existing users that might be missing profiles or stats
INSERT INTO public.profiles (id, email) 
SELECT id, email FROM auth.users 
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.player_stats (user_id) 
SELECT id FROM auth.users 
ON CONFLICT (user_id) DO NOTHING;