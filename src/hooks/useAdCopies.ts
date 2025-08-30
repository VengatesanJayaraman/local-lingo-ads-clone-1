import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';

interface AdCopy {
  id: string;
  user_id: string;
  business_name: string;
  business_type: string;
  service?: string;
  location?: string;
  language?: string;
  framework?: string;
  target_audience: string;
  platform: string;
  tone: string;
  special_offers: string | null;
  generated_copy: string;
  created_at: string;
}

export function useAdCopies() {
  const { user } = useAuth();
  const [adCopies, setAdCopies] = useState<AdCopy[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      fetchAdCopies();
    } else {
      setAdCopies([]);
      setLoading(false);
    }
  }, [user]);

  const fetchAdCopies = async () => {
    if (!user) return;

    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('ad_copies')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching ad copies:', error);
        setError('Failed to fetch ad copies');
      } else {
        setAdCopies(data || []);
        setError(null);
      }
    } catch (error) {
      console.error('Error fetching ad copies:', error);
      setError('Failed to fetch ad copies');
    } finally {
      setLoading(false);
    }
  };

  const getRecentAdCopies = (limit: number = 3) => {
    return adCopies.slice(0, limit);
  };

  const getAdCopiesCount = () => {
    return adCopies.length;
  };

  return {
    adCopies,
    loading,
    error,
    fetchAdCopies,
    getRecentAdCopies,
    getAdCopiesCount,
  };
}