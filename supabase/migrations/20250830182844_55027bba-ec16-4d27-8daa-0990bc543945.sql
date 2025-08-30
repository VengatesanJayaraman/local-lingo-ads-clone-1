-- Add business and location fields to profiles table
ALTER TABLE public.profiles 
ADD COLUMN business_name TEXT,
ADD COLUMN business_type TEXT,
ADD COLUMN city TEXT,
ADD COLUMN locality TEXT;