import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useUserProfile } from "@/hooks/useUserProfile";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useState, useEffect } from "react";
import { Calendar, CreditCard, Zap } from "lucide-react";

interface Subscription {
  id: string;
  plan_type: string;
  status: string;
  credits_expire_at: string | null;
  next_billing_date: string | null;
  razorpay_subscription_id: string | null;
}

export function SubscriptionManagement() {
  const { profile, fetchProfile } = useUserProfile();
  const { toast } = useToast();
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (profile) {
      fetchSubscription();
    }
  }, [profile]);

  const fetchSubscription = async () => {
    if (!profile) return;

    try {
      const { data, error } = await supabase
        .from('subscriptions')
        .select('*')
        .eq('user_id', profile.user_id)
        .single();

      if (error && error.code !== 'PGRST116') {
        console.error('Error fetching subscription:', error);
      } else {
        setSubscription(data);
      }
    } catch (error) {
      console.error('Error fetching subscription:', error);
    }
  };

  const handleUpgrade = async (planType: string) => {
    try {
      setLoading(true);
      
      const { data, error } = await supabase.functions.invoke('create-razorpay-subscription', {
        body: { planType }
      });

      if (error) {
        throw error;
      }

      if (data.success) {
        if (data.short_url) {
          window.open(data.short_url, '_blank');
        } else if (data.order_id) {
          // Initialize Razorpay checkout
          const options = {
            key: data.razorpay_key_id,
            amount: data.amount,
            currency: data.currency,
            name: 'Local Lingo Ads',
            description: `${planType.charAt(0).toUpperCase() + planType.slice(1)} Plan - ${data.credits} credits`,
            order_id: data.order_id,
            handler: async function(response: any) {
              try {
                const { error: verifyError } = await supabase.functions.invoke('verify-razorpay-payment', {
                  body: {
                    razorpay_payment_id: response.razorpay_payment_id,
                    razorpay_order_id: response.razorpay_order_id,
                    razorpay_signature: response.razorpay_signature
                  }
                });

                if (verifyError) {
                  throw verifyError;
                }

                toast({
                  title: "Payment Successful!",
                  description: `${data.credits} credits added to your account.`,
                });

                // Refresh profile and subscription data
                await fetchProfile();
                await fetchSubscription();
              } catch (verifyError) {
                console.error('Payment verification failed:', verifyError);
                toast({
                  title: "Payment Verification Failed",
                  description: "Please contact support if the issue persists.",
                  variant: "destructive",
                });
              }
            },
            prefill: {
              email: profile?.user_id ? '' : '', // Will be populated by Razorpay
            },
            theme: {
              color: '#3B82F6'
            }
          };

          const script = document.createElement('script');
          script.src = 'https://checkout.razorpay.com/v1/checkout.js';
          script.onload = () => {
            const razorpay = new (window as any).Razorpay(options);
            razorpay.open();
          };
          document.body.appendChild(script);
        }
      }
    } catch (error) {
      console.error('Error upgrading plan:', error);
      toast({
        title: "Upgrade Error",
        description: "Failed to initiate upgrade. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getStatusBadge = (status: string) => {
    const statusColors = {
      active: 'bg-green-100 text-green-800 border-green-200',
      cancelled: 'bg-red-100 text-red-800 border-red-200',
      expired: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      free: 'bg-gray-100 text-gray-800 border-gray-200'
    };

    return (
      <Badge className={statusColors[status as keyof typeof statusColors] || statusColors.free}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const isCreditsExpired = () => {
    if (!profile?.credits_expire_at) return false;
    return new Date() > new Date(profile.credits_expire_at);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CreditCard className="w-5 h-5" />
          Subscription & Credits
        </CardTitle>
        <CardDescription>
          Manage your subscription and track your credit usage
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Current Plan */}
        <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h3 className="font-medium">Current Plan</h3>
              {getStatusBadge(profile?.plan || 'free')}
            </div>
            <p className="text-sm text-muted-foreground">
              {profile?.plan === 'free' ? 'Free Plan' : 
               profile?.plan === 'basic' ? 'Basic Plan - ₹199/month' :
               profile?.plan === 'premium' ? 'Premium Plan - ₹499/month' : 'Unknown Plan'}
            </p>
          </div>
        </div>

        {/* Credits Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 border rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <Zap className="w-4 h-4 text-primary" />
              <span className="font-medium">Available Credits</span>
            </div>
            <div className="text-2xl font-bold text-primary">
              {profile?.credits || 0}
            </div>
            {profile?.credits_expire_at && !isCreditsExpired() && (
              <p className="text-xs text-muted-foreground mt-1">
                Expires: {formatDate(profile.credits_expire_at)}
              </p>
            )}
            {isCreditsExpired() && (
              <p className="text-xs text-red-600 mt-1">
                Credits expired
              </p>
            )}
          </div>

          {subscription?.next_billing_date && (
            <div className="p-4 border rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Calendar className="w-4 h-4 text-primary" />
                <span className="font-medium">Next Billing</span>
              </div>
              <div className="text-lg font-semibold">
                {formatDate(subscription.next_billing_date)}
              </div>
            </div>
          )}
        </div>

        {/* Subscription Status */}
        {subscription && (
          <div className="p-4 border rounded-lg">
            <h4 className="font-medium mb-2">Subscription Status</h4>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Status:</span>
                {getStatusBadge(subscription.status)}
              </div>
              {subscription.razorpay_subscription_id && (
                <div className="flex justify-between text-sm">
                  <span>Subscription ID:</span>
                  <span className="font-mono text-xs">
                    {subscription.razorpay_subscription_id.slice(0, 20)}...
                  </span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Upgrade Options */}
        {profile?.plan === 'free' && (
          <div className="space-y-3">
            <h4 className="font-medium">Upgrade Your Plan</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <Button
                variant="outline"
                onClick={() => handleUpgrade('basic')}
                disabled={loading}
                className="h-auto p-4 flex flex-col items-start"
              >
                <div className="font-medium">Basic Plan</div>
                <div className="text-sm text-muted-foreground">₹199/month • 100 credits</div>
              </Button>
              <Button
                variant="default"
                onClick={() => handleUpgrade('premium')}
                disabled={loading}
                className="h-auto p-4 flex flex-col items-start bg-gradient-primary"
              >
                <div className="font-medium">Premium Plan</div>
                <div className="text-sm opacity-90">₹499/month • 1000 credits</div>
              </Button>
            </div>
          </div>
        )}

        {profile?.plan === 'basic' && (
          <div className="space-y-3">
            <h4 className="font-medium">Upgrade to Premium</h4>
            <Button
              variant="default"
              onClick={() => handleUpgrade('premium')}
              disabled={loading}
              className="w-full bg-gradient-primary"
            >
              {loading ? 'Processing...' : 'Upgrade to Premium - ₹499/month'}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}