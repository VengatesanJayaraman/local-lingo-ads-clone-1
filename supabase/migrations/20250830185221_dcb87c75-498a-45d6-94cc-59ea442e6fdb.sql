-- Add new columns to ad_copies table
ALTER TABLE public.ad_copies 
ADD COLUMN service text,
ADD COLUMN language text DEFAULT 'English',
ADD COLUMN location text;

-- Migrate existing data: copy business_type to service
UPDATE public.ad_copies SET service = business_type;

-- Migrate existing data: combine city and locality into location
UPDATE public.ad_copies 
SET location = CASE 
  WHEN city IS NOT NULL AND locality IS NOT NULL THEN city || ', ' || locality
  WHEN city IS NOT NULL THEN city
  WHEN locality IS NOT NULL THEN locality
  ELSE NULL
END;

-- Make service column not null after migration
ALTER TABLE public.ad_copies ALTER COLUMN service SET NOT NULL;