-- Create payments table to track Razorpay transactions
CREATE TABLE public.payments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  razorpay_payment_id TEXT,
  razorpay_order_id TEXT,
  razorpay_subscription_id TEXT,
  amount INTEGER NOT NULL, -- Amount in paise
  currency TEXT NOT NULL DEFAULT 'INR',
  status TEXT NOT NULL DEFAULT 'pending',
  plan_type TEXT NOT NULL,
  credits_purchased INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Add new columns to subscriptions table for Razorpay integration
ALTER TABLE public.subscriptions 
ADD COLUMN razorpay_subscription_id TEXT,
ADD COLUMN credits_expire_at TIMESTAMP WITH TIME ZONE,
ADD COLUMN next_billing_date TIMESTAMP WITH TIME ZONE;

-- Add credit expiry tracking to profiles table
ALTER TABLE public.profiles 
ADD COLUMN credits_expire_at TIMESTAMP WITH TIME ZONE;

-- Enable RLS on payments table
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;

-- Create policies for payments table
CREATE POLICY "Users can view their own payments" 
ON public.payments 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own payments" 
ON public.payments 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Service role can update payments" 
ON public.payments 
FOR UPDATE 
USING (true);

-- Create function to handle credit expiry cleanup
CREATE OR REPLACE FUNCTION public.cleanup_expired_credits()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
BEGIN
  -- Reset credits to 0 for users whose credits have expired
  UPDATE public.profiles 
  SET credits = 0, credits_expire_at = NULL
  WHERE credits_expire_at IS NOT NULL 
    AND credits_expire_at < now()
    AND credits > 0;
END;
$$;

-- Create function to add credits with expiry
CREATE OR REPLACE FUNCTION public.add_credits_with_expiry(
  p_user_id UUID,
  p_credits INTEGER,
  p_plan_type TEXT
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
DECLARE
  v_expiry_date TIMESTAMP WITH TIME ZONE;
BEGIN
  -- Set expiry date to 30 days from now
  v_expiry_date := now() + INTERVAL '30 days';
  
  -- Update user's credits and expiry date
  UPDATE public.profiles 
  SET 
    credits = CASE 
      WHEN credits_expire_at IS NULL OR credits_expire_at < now() 
      THEN p_credits  -- Replace expired/no credits
      ELSE credits + p_credits  -- Add to existing credits
    END,
    credits_expire_at = v_expiry_date,
    plan = p_plan_type,
    updated_at = now()
  WHERE user_id = p_user_id;
  
  -- Update subscription record
  UPDATE public.subscriptions
  SET 
    plan_type = p_plan_type,
    credits_expire_at = v_expiry_date,
    updated_at = now()
  WHERE user_id = p_user_id;
END;
$$;

-- Create trigger for automatic timestamp updates on payments
CREATE TRIGGER update_payments_updated_at
BEFORE UPDATE ON public.payments
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();