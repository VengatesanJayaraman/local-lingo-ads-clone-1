-- Add missing columns to ad_copies table for enhanced ad copy generation
ALTER TABLE public.ad_copies 
ADD COLUMN city text,
ADD COLUMN locality text,
ADD COLUMN festival_mode text DEFAULT 'normal',
ADD COLUMN framework text DEFAULT 'AIDA',
ADD COLUMN age text,
ADD COLUMN gender text,
ADD COLUMN painpoint text,
ADD COLUMN num_variants integer DEFAULT 3,
ADD COLUMN platforms text[] DEFAULT '{}';

-- Update existing records to have default values for new columns
UPDATE public.ad_copies 
SET 
  festival_mode = 'normal',
  framework = 'AIDA',
  num_variants = 3,
  platforms = '{}'
WHERE festival_mode IS NULL;