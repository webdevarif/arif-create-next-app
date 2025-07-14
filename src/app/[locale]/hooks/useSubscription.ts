import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { 
  Subscription, 
  SubscriptionUsage, 
  SubscriptionLimits,
  SubscriptionPlan 
} from '@/app/[locale]/types/core';

interface SubscriptionData {
  subscription: Subscription | null;
  usage: SubscriptionUsage | null;
  limits: SubscriptionLimits | null;
  loading: boolean;
  error: string | null;
}

interface PlansData {
  plans: SubscriptionPlan[];
  loading: boolean;
  error: string | null;
}

export function useSubscription() {
  const { data: session } = useSession();
  const [data, setData] = useState<SubscriptionData>({
    subscription: null,
    usage: null,
    limits: null,
    loading: true,
    error: null
  });

  const fetchSubscription = async () => {
    if (!session?.user?.id) {
      setData(prev => ({ ...prev, loading: false }));
      return;
    }

    try {
      setData(prev => ({ ...prev, loading: true, error: null }));
      
      const response = await fetch('/api/subscription');
      const result = await response.json();

      if (result.success) {
        setData({
          subscription: result.data.subscription,
          usage: result.data.usage,
          limits: result.data.limits,
          loading: false,
          error: null
        });
      } else {
        setData(prev => ({
          ...prev,
          loading: false,
          error: result.message || 'Failed to fetch subscription'
        }));
      }
    } catch (error) {
      console.error('[useSubscription] Error:', error);
      setData(prev => ({
        ...prev,
        loading: false,
        error: 'Failed to fetch subscription data'
      }));
    }
  };

  const updateSubscription = async (planName: string, status: string = 'active') => {
    if (!session?.user?.id) {
      throw new Error('User not authenticated');
    }

    try {
      const response = await fetch('/api/subscription', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ planName, status }),
      });

      const result = await response.json();

      if (result.success) {
        // Refresh subscription data
        await fetchSubscription();
        return result.data;
      } else {
        throw new Error(result.message || 'Failed to update subscription');
      }
    } catch (error) {
      console.error('[useSubscription] Update error:', error);
      throw error;
    }
  };

  useEffect(() => {
    fetchSubscription();
  }, [session?.user?.id]);

  return {
    ...data,
    refetch: fetchSubscription,
    updateSubscription,
  };
}

export function useSubscriptionPlans() {
  const [data, setData] = useState<PlansData>({
    plans: [],
    loading: true,
    error: null
  });

  const fetchPlans = async () => {
    try {
      setData(prev => ({ ...prev, loading: true, error: null }));
      
      const response = await fetch('/api/subscription/plans');
      const result = await response.json();

      if (result.success) {
        setData({
          plans: result.data,
          loading: false,
          error: null
        });
      } else {
        setData(prev => ({
          ...prev,
          loading: false,
          error: result.message || 'Failed to fetch plans'
        }));
      }
    } catch (error) {
      console.error('[useSubscriptionPlans] Error:', error);
      setData(prev => ({
        ...prev,
        loading: false,
        error: 'Failed to fetch plans'
      }));
    }
  };

  useEffect(() => {
    fetchPlans();
  }, []);

  return {
    ...data,
    refetch: fetchPlans,
  };
} 