-- Update default credits to 20 for new users
ALTER TABLE public.profiles ALTER COLUMN credits SET DEFAULT 20;
ALTER TABLE public.subscriptions ALTER COLUMN credits_included SET DEFAULT 20;

-- Update the handle_new_user function to give 20 credits instead of 10
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  INSERT INTO public.profiles (user_id, full_name)
  VALUES (NEW.id, NEW.raw_user_meta_data ->> 'full_name');
  
  INSERT INTO public.subscriptions (user_id, plan_type, credits_included)
  VALUES (NEW.id, 'free', 20);
  
  RETURN NEW;
END;
$function$;