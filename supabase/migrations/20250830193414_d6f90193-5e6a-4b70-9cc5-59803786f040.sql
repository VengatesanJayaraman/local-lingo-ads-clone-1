-- Update the default value for tone column to match the new form default
ALTER TABLE public.ad_copies 
ALTER COLUMN tone SET DEFAULT 'friendly';