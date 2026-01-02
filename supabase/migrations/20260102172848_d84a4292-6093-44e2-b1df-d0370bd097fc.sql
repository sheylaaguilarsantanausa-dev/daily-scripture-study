-- Add reading_plan_type column to profiles table
ALTER TABLE public.profiles 
ADD COLUMN reading_plan_type TEXT NOT NULL DEFAULT 'straight';

-- Add constraint to ensure valid values
ALTER TABLE public.profiles 
ADD CONSTRAINT profiles_reading_plan_type_check 
CHECK (reading_plan_type IN ('straight', 'chronological'));