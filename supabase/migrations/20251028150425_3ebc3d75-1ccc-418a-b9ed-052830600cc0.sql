-- Enable realtime for profiles table (for leaderboard updates)
ALTER PUBLICATION supabase_realtime ADD TABLE public.profiles;