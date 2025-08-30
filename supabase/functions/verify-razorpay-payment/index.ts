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
    console.log('Starting payment verification...');
    
    // Get environment variables
    const razorpayKeySecret = Deno.env.get('RAZORPAY_KEY_SECRET');
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

    console.log('Environment check:', {
      razorpayKeySecret: !!razorpayKeySecret,
      supabaseUrl: !!supabaseUrl,
      supabaseServiceKey: !!supabaseServiceKey
    });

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
      console.error('No authorization header provided');
      return new Response(JSON.stringify({ error: 'No authorization header' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const token = authHeader.replace('Bearer ', '');
    console.log('Authenticating user...');
    
    const { data: { user }, error: authError } = await supabaseClient.auth.getUser(token);

    if (authError || !user) {
      console.error('Authentication failed:', authError);
      return new Response(JSON.stringify({ error: 'Invalid authentication' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    console.log('User authenticated:', user.id);

    // Parse request body
    let requestData;
    try {
      requestData = await req.json();
    } catch (parseError) {
      console.error('Failed to parse request body:', parseError);
      return new Response(JSON.stringify({ error: 'Invalid request body' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { 
      razorpay_payment_id, 
      razorpay_order_id, 
      razorpay_signature,
      razorpay_subscription_id 
    } = requestData;

    console.log('Verification request data:', {
      razorpay_payment_id: !!razorpay_payment_id,
      razorpay_order_id: !!razorpay_order_id,
      razorpay_subscription_id: !!razorpay_subscription_id,
      razorpay_signature: !!razorpay_signature,
      user_id: user.id
    });

    // Verify required fields
    if (!razorpay_payment_id || !razorpay_signature) {
      console.error('Missing required payment fields');
      return new Response(JSON.stringify({ error: 'Missing payment_id or signature' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (!razorpay_order_id && !razorpay_subscription_id) {
      console.error('Missing both order_id and subscription_id');
      return new Response(JSON.stringify({ error: 'Missing payment identifier' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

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

    try {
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

      console.log('Expected signature calculated successfully');
    } catch (cryptoError) {
      console.error('Crypto signature calculation failed:', cryptoError);
      return new Response(JSON.stringify({ error: 'Signature calculation failed' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (expectedSignature !== razorpay_signature) {
      console.error('Signature mismatch - verification failed');
      console.error('Expected:', expectedSignature);
      console.error('Received:', razorpay_signature);
      return new Response(JSON.stringify({ error: 'Invalid payment signature' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    console.log('Payment signature verified successfully');

    // Create Supabase service client
    const supabaseService = createClient(supabaseUrl, supabaseServiceKey);

    // Find the payment record
    console.log('Searching for payment record...');
    
    let queryBuilder = supabaseService
      .from('payments')
      .select('*')
      .eq('user_id', user.id);

    if (razorpay_order_id) {
      queryBuilder = queryBuilder.eq('razorpay_order_id', razorpay_order_id);
    } else if (razorpay_subscription_id) {
      queryBuilder = queryBuilder.eq('razorpay_subscription_id', razorpay_subscription_id);
    }

    const { data: paymentRecord, error: fetchError } = await queryBuilder.maybeSingle();

    console.log('Payment record query result:', { 
      paymentRecord: !!paymentRecord, 
      fetchError: fetchError?.message || null 
    });

    if (fetchError) {
      console.error('Database error fetching payment record:', fetchError);
      return new Response(JSON.stringify({ error: 'Database error: ' + fetchError.message }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (!paymentRecord) {
      console.error('Payment record not found for user:', user.id);
      console.error('Search criteria:', { razorpay_order_id, razorpay_subscription_id });
      return new Response(JSON.stringify({ error: 'Payment record not found' }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    console.log('Payment record found, updating...');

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
      return new Response(JSON.stringify({ error: 'Failed to update payment record: ' + updateError.message }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    console.log('Payment record updated successfully');

    // Add credits to user account with expiry
    console.log('Adding credits to user account...');
    const { error: creditsError } = await supabaseService.rpc('add_credits_with_expiry', {
      p_user_id: user.id,
      p_credits: paymentRecord.credits_purchased,
      p_plan_type: paymentRecord.plan_type
    });

    if (creditsError) {
      console.error('Error adding credits:', creditsError);
      return new Response(JSON.stringify({ error: 'Failed to add credits: ' + creditsError.message }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    console.log('Credits added successfully');

    // Update subscription record if applicable
    if (razorpay_subscription_id) {
      console.log('Updating subscription record...');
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
      } else {
        console.log('Subscription updated successfully');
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