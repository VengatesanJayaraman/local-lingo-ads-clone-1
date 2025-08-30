import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface PlanConfig {
  id: string;
  name: string;
  amount: number; // in paise
  credits: number;
  interval: string;
}

const PLANS: Record<string, PlanConfig> = {
  basic: {
    id: 'basic',
    name: 'Basic Plan',
    amount: 19900, // ₹199 in paise
    credits: 100,
    interval: 'monthly'
  },
  premium: {
    id: 'premium', 
    name: 'Premium Plan',
    amount: 49900, // ₹499 in paise
    credits: 1000,
    interval: 'monthly'
  }
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Get environment variables
    const razorpayKeyId = Deno.env.get('RAZORPAY_KEY_ID');
    const razorpayKeySecret = Deno.env.get('RAZORPAY_KEY_SECRET');
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

    if (!razorpayKeyId || !razorpayKeySecret || !supabaseUrl || !supabaseServiceKey) {
      throw new Error('Missing required environment variables');
    }

    // Create Supabase client for user authentication
    const supabaseClient = createClient(
      supabaseUrl,
      Deno.env.get('SUPABASE_ANON_KEY') ?? ''
    );

    // Get user from auth header
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'No authorization header' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: authError } = await supabaseClient.auth.getUser(token);

    if (authError || !user) {
      return new Response(JSON.stringify({ error: 'Invalid authentication' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Parse request body
    const { planType } = await req.json();

    if (!planType || !PLANS[planType]) {
      return new Response(JSON.stringify({ error: 'Invalid plan type' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const plan = PLANS[planType];

    // Create Razorpay auth header
    const razorpayAuth = btoa(`${razorpayKeyId}:${razorpayKeySecret}`);
    
    // Generate short receipt (under 40 chars)
    const timestamp = Date.now().toString().slice(-8); // Last 8 digits
    const userIdShort = user.id.replace(/-/g, '').slice(-8); // Last 8 chars without dashes
    const receipt = `rcpt_${timestamp}_${userIdShort}`; // Format: rcpt_12345678_abcd1234
    
    console.log('Generated receipt:', receipt, 'Length:', receipt.length);

    // Create a simple Razorpay order (much more reliable than subscriptions)
    const orderResponse = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${razorpayAuth}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: plan.amount,
        currency: 'INR',
        receipt: receipt,
        notes: {
          user_id: user.id,
          plan_type: planType,
          credits: plan.credits.toString(),
          user_email: user.email
        }
      })
    });

    const order = await orderResponse.json();
    console.log('Razorpay order response:', order);

    if (!orderResponse.ok) {
      const errorMsg = order.error?.description || 'Unknown Razorpay error';
      console.error('Razorpay order creation failed:', errorMsg);
      throw new Error(`Payment setup failed: ${errorMsg}`);
    }

    // Store payment record in database
    const supabaseService = createClient(supabaseUrl, supabaseServiceKey);
    
    const { error: insertError } = await supabaseService
      .from('payments')
      .insert({
        user_id: user.id,
        razorpay_order_id: order.id,
        amount: plan.amount,
        currency: 'INR',
        status: 'pending',
        plan_type: planType,
        credits_purchased: plan.credits
      });

    if (insertError) {
      console.error('Error storing payment record:', insertError);
      // Don't fail the request if DB insert fails, payment can still proceed
    }

    return new Response(JSON.stringify({
      success: true,
      order_id: order.id,
      amount: order.amount,
      currency: order.currency,
      razorpay_key_id: razorpayKeyId,
      plan_type: planType,
      credits: plan.credits,
      receipt: receipt
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error in create-razorpay-subscription:', error);
    return new Response(JSON.stringify({ 
      error: error.message || 'Internal server error' 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});