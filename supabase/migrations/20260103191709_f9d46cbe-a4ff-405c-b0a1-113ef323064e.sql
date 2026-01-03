-- Add character_study column to profiles for storing selected character
ALTER TABLE public.profiles 
ADD COLUMN character_study text DEFAULT NULL;