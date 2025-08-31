-- Add image_url column to ad_copies table to store generated image URLs
ALTER TABLE public.ad_copies 
ADD COLUMN image_url TEXT;