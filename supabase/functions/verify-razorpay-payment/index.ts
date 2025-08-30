import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Get environment variables
    const razorpayKeySecret = Deno.env.get('RAZORPAY_KEY_SECRET');
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

    if (!razorpayKeySecret || !supabaseUrl || !supabaseServiceKey) {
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
    const { 
      razorpay_payment_id, 
      razorpay_order_id, 
      razorpay_signature,
      razorpay_subscription_id 
    } = await req.json();

    console.log('Verification request data:', {
      razorpay_payment_id,
      razorpay_order_id,
      razorpay_subscription_id,
      user_id: user.id
    });

    // Verify signature
    let expectedSignature: string;
    let signatureBody: string;

    if (razorpay_subscription_id) {
      // For subscription payments
      signatureBody = `${razorpay_payment_id}|${razorpay_subscription_id}`;
    } else {
      // For one-time payments
      signatureBody = `${razorpay_order_id}|${razorpay_payment_id}`;
    }

    console.log('Signature body for verification:', signatureBody);

    // Verify signature using Web Crypto API
    const key = await crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(razorpayKeySecret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign']
    );
    
    const signature_bytes = await crypto.subtle.sign(
      'HMAC',
      key,
      new TextEncoder().encode(signatureBody)
    );
    
    expectedSignature = Array.from(new Uint8Array(signature_bytes))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');

    console.log('Expected signature:', expectedSignature);
    console.log('Received signature:', razorpay_signature);

    if (expectedSignature !== razorpay_signature) {
      console.error('Signature mismatch - verification failed');
      return new Response(JSON.stringify({ error: 'Invalid payment signature' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    console.log('Payment signature verified successfully');

    // Create Supabase service client
    const supabaseService = createClient(supabaseUrl, supabaseServiceKey);

    // Find the payment record - use maybeSingle() to avoid errors
    let queryBuilder = supabaseService
      .from('payments')
      .select('*')
      .eq('user_id', user.id);

    if (razorpay_order_id) {
      queryBuilder = queryBuilder.eq('razorpay_order_id', razorpay_order_id);
    } else if (razorpay_subscription_id) {
      queryBuilder = queryBuilder.eq('razorpay_subscription_id', razorpay_subscription_id);
    } else {
      console.error('Neither order_id nor subscription_id provided');
      return new Response(JSON.stringify({ error: 'Missing payment identifier' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { data: paymentRecord, error: fetchError } = await queryBuilder.maybeSingle();

    console.log('Payment record query result:', { paymentRecord, fetchError });

    if (fetchError) {
      console.error('Database error fetching payment record:', fetchError);
      return new Response(JSON.stringify({ error: 'Database error' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (!paymentRecord) {
      console.error('Payment record not found for user:', user.id);
      return new Response(JSON.stringify({ error: 'Payment record not found' }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Update payment record
    const { error: updateError } = await supabaseService
      .from('payments')
      .update({
        razorpay_payment_id,
        status: 'completed',
        updated_at: new Date().toISOString()
      })
      .eq('id', paymentRecord.id);

    if (updateError) {
      console.error('Error updating payment record:', updateError);
      return new Response(JSON.stringify({ error: 'Failed to update payment record' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Add credits to user account with expiry
    const { error: creditsError } = await supabaseService.rpc('add_credits_with_expiry', {
      p_user_id: user.id,
      p_credits: paymentRecord.credits_purchased,
      p_plan_type: paymentRecord.plan_type
    });

    if (creditsError) {
      console.error('Error adding credits:', creditsError);
      return new Response(JSON.stringify({ error: 'Failed to add credits' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Update subscription record if applicable
    if (razorpay_subscription_id) {
      const { error: subscriptionError } = await supabaseService
        .from('subscriptions')
        .update({
          razorpay_subscription_id,
          plan_type: paymentRecord.plan_type,
          status: 'active',
          next_billing_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
          updated_at: new Date().toISOString()
        })
        .eq('user_id', user.id);

      if (subscriptionError) {
        console.error('Error updating subscription:', subscriptionError);
      }
    }

    console.log(`Payment verified and credits added for user ${user.id}`);

    return new Response(JSON.stringify({
      success: true,
      message: 'Payment verified and credits added successfully',
      credits_added: paymentRecord.credits_purchased,
      plan_type: paymentRecord.plan_type
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error in verify-razorpay-payment:', error);
    return new Response(JSON.stringify({ 
      error: error.message || 'Internal server error' 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});