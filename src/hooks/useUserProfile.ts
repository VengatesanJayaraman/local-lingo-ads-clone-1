import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';

interface UserProfile {
  id: string;
  user_id: string;
  full_name: string | null;
  avatar_url: string | null;
  credits: number;
  plan: string;
  credits_expire_at: string | null;
  business_name: string | null;
  business_type: string | null;
  city: string | null;
  locality: string | null;
  created_at: string;
  updated_at: string;
}

export function useUserProfile() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchProfile();
    } else {
      setProfile(null);
      setLoading(false);
    }
  }, [user]);

  const fetchProfile = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (error) {
        console.error('Error fetching profile:', error);
      } else {
        // Check if credits have expired
        const profileData = data as UserProfile;
        if (profileData.credits_expire_at) {
          const expiryDate = new Date(profileData.credits_expire_at);
          const now = new Date();
          
          if (now > expiryDate && profileData.credits > 0) {
            // Credits have expired, reset to 0
            const { error: updateError } = await supabase
              .from('profiles')
              .update({ 
                credits: 0, 
                credits_expire_at: null,
                plan: 'free',
                updated_at: new Date().toISOString()
              })
              .eq('user_id', user.id);

            if (!updateError) {
              profileData.credits = 0;
              profileData.credits_expire_at = null;
              profileData.plan = 'free';
            }
          }
        }
        
        setProfile(profileData);
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateCredits = async (newCredits: number) => {
    if (!user || !profile) return;

    try {
      const { error } = await supabase
        .from('profiles')
        .update({ credits: newCredits })
        .eq('user_id', user.id);

      if (!error) {
        setProfile({ ...profile, credits: newCredits });
      }
    } catch (error) {
      console.error('Error updating credits:', error);
    }
  };

  const updateProfile = async (updates: Partial<UserProfile>) => {
    if (!user || !profile) return false;

    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          ...updates,
          updated_at: new Date().toISOString()
        })
        .eq('user_id', user.id);

      if (!error) {
        setProfile({ ...profile, ...updates });
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error updating profile:', error);
      return false;
    }
  };

  return {
    profile,
    loading,
    fetchProfile,
    updateCredits,
    updateProfile,
  };
}