import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-razorpay-signature',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Get environment variables
    const razorpayWebhookSecret = Deno.env.get('RAZORPAY_WEBHOOK_SECRET') || Deno.env.get('RAZORPAY_KEY_SECRET');
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

    if (!razorpayWebhookSecret || !supabaseUrl || !supabaseServiceKey) {
      throw new Error('Missing required environment variables');
    }

    // Get the raw body as text for signature verification
    const body = await req.text();
    const signature = req.headers.get('x-razorpay-signature');

    if (!signature) {
      return new Response(JSON.stringify({ error: 'Missing webhook signature' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Verify webhook signature using Web Crypto API
    const key = await crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(razorpayWebhookSecret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign']
    );
    
    const signature_bytes = await crypto.subtle.sign(
      'HMAC',
      key,
      new TextEncoder().encode(body)
    );
    
    const expectedSignature = Array.from(new Uint8Array(signature_bytes))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');

    if (expectedSignature !== signature) {
      console.error('Invalid webhook signature');
      return new Response(JSON.stringify({ error: 'Invalid webhook signature' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    console.log('Webhook signature verified successfully');

    // Parse the webhook payload
    const payload = JSON.parse(body);
    const { event, payload: eventPayload } = payload;

    console.log('Received webhook event:', event);

    // Create Supabase service client
    const supabaseService = createClient(supabaseUrl, supabaseServiceKey);

    switch (event) {
      case 'payment.captured':
        await handlePaymentCaptured(eventPayload, supabaseService);
        break;
        
      case 'payment.failed':
        await handlePaymentFailed(eventPayload, supabaseService);
        break;
        
      case 'subscription.activated':
        await handleSubscriptionActivated(eventPayload, supabaseService);
        break;
        
      case 'subscription.charged':
        await handleSubscriptionCharged(eventPayload, supabaseService);
        break;
        
      case 'subscription.cancelled':
        await handleSubscriptionCancelled(eventPayload, supabaseService);
        break;
        
      case 'subscription.completed':
        await handleSubscriptionCompleted(eventPayload, supabaseService);
        break;
        
      default:
        console.log('Unhandled webhook event:', event);
    }

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error in razorpay-webhook:', error);
    return new Response(JSON.stringify({ 
      error: error.message || 'Internal server error' 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});

async function handlePaymentCaptured(payment: any, supabaseService: any) {
  console.log('Handling payment captured:', payment.id);
  
  try {
    // Find payment record by Razorpay payment ID or order ID
    const { data: paymentRecord, error } = await supabaseService
      .from('payments')
      .select('*')
      .or(`razorpay_payment_id.eq.${payment.id},razorpay_order_id.eq.${payment.order_id}`)
      .single();

    if (error || !paymentRecord) {
      console.error('Payment record not found for captured payment:', payment.id);
      return;
    }

    // Update payment status
    await supabaseService
      .from('payments')
      .update({ 
        status: 'completed',
        razorpay_payment_id: payment.id,
        updated_at: new Date().toISOString() 
      })
      .eq('id', paymentRecord.id);

    // Add credits to user account
    await supabaseService.rpc('add_credits_with_expiry', {
      p_user_id: paymentRecord.user_id,
      p_credits: paymentRecord.credits_purchased,
      p_plan_type: paymentRecord.plan_type
    });

    console.log(`Credits added for user ${paymentRecord.user_id} via webhook`);
  } catch (error) {
    console.error('Error handling payment captured:', error);
  }
}

async function handlePaymentFailed(payment: any, supabaseService: any) {
  console.log('Handling payment failed:', payment.id);
  
  try {
    // Update payment status to failed
    await supabaseService
      .from('payments')
      .update({ 
        status: 'failed',
        updated_at: new Date().toISOString() 
      })
      .or(`razorpay_payment_id.eq.${payment.id},razorpay_order_id.eq.${payment.order_id}`);

    console.log(`Payment failed for payment ID: ${payment.id}`);
  } catch (error) {
    console.error('Error handling payment failed:', error);
  }
}

async function handleSubscriptionActivated(subscription: any, supabaseService: any) {
  console.log('Handling subscription activated:', subscription.id);
  
  try {
    // Update subscription status
    await supabaseService
      .from('subscriptions')
      .update({ 
        status: 'active',
        razorpay_subscription_id: subscription.id,
        updated_at: new Date().toISOString() 
      })
      .eq('razorpay_subscription_id', subscription.id);

    console.log(`Subscription activated: ${subscription.id}`);
  } catch (error) {
    console.error('Error handling subscription activated:', error);
  }
}

async function handleSubscriptionCharged(subscription: any, supabaseService: any) {
  console.log('Handling subscription charged:', subscription.id);
  
  try {
    // Find the subscription record
    const { data: subscriptionRecord, error } = await supabaseService
      .from('subscriptions')
      .select('*')
      .eq('razorpay_subscription_id', subscription.id)
      .single();

    if (error || !subscriptionRecord) {
      console.error('Subscription record not found:', subscription.id);
      return;
    }

    // Get plan details from payment notes or subscription metadata
    const planType = subscription.notes?.plan_type || subscriptionRecord.plan_type;
    const credits = parseInt(subscription.notes?.credits) || subscriptionRecord.credits_included;

    // Add credits for the new billing cycle
    await supabaseService.rpc('add_credits_with_expiry', {
      p_user_id: subscriptionRecord.user_id,
      p_credits: credits,
      p_plan_type: planType
    });

    // Update next billing date
    const nextBilling = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    await supabaseService
      .from('subscriptions')
      .update({ 
        next_billing_date: nextBilling.toISOString(),
        updated_at: new Date().toISOString() 
      })
      .eq('id', subscriptionRecord.id);

    console.log(`Subscription charged and credits renewed for user ${subscriptionRecord.user_id}`);
  } catch (error) {
    console.error('Error handling subscription charged:', error);
  }
}

async function handleSubscriptionCancelled(subscription: any, supabaseService: any) {
  console.log('Handling subscription cancelled:', subscription.id);
  
  try {
    // Update subscription status
    await supabaseService
      .from('subscriptions')
      .update({ 
        status: 'cancelled',
        updated_at: new Date().toISOString() 
      })
      .eq('razorpay_subscription_id', subscription.id);

    // Update user plan to free
    const { data: subscriptionRecord } = await supabaseService
      .from('subscriptions')
      .select('user_id')
      .eq('razorpay_subscription_id', subscription.id)
      .single();

    if (subscriptionRecord) {
      await supabaseService
        .from('profiles')
        .update({ plan: 'free' })
        .eq('user_id', subscriptionRecord.user_id);
    }

    console.log(`Subscription cancelled: ${subscription.id}`);
  } catch (error) {
    console.error('Error handling subscription cancelled:', error);
  }
}

async function handleSubscriptionCompleted(subscription: any, supabaseService: any) {
  console.log('Handling subscription completed:', subscription.id);
  
  try {
    // Update subscription status
    await supabaseService
      .from('subscriptions')
      .update({ 
        status: 'completed',
        updated_at: new Date().toISOString() 
      })
      .eq('razorpay_subscription_id', subscription.id);

    console.log(`Subscription completed: ${subscription.id}`);
  } catch (error) {
    console.error('Error handling subscription completed:', error);
  }
}