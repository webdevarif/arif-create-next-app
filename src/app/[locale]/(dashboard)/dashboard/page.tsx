'use client';

import DashLayout from '@/components/layouts/DashLayout';
import MenuCard from '@/components/app-sidebar/menu-card';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '@/store';
import { fetchSubscriptionData, setSubscriptionManually } from '@/store/subscriptionSlice';
import { useNotification } from '@/app/[locale]/hooks/useNotification';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Icons } from '@/components/icons';
import { cn } from '@/app/[locale]/lib/utils';
import { getSubscriptionStatusMessage } from '@/app/[locale]/lib/subscription-utils';
import { useEffect } from 'react';
import PageContent from './page-content';
import GlobalDashboard from './global-dashboard';

const Dashboard = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { toast } = useNotification();  
  // Get subscription state for debugging
  const subscriptionState = useSelector((state: RootState) => state.subscription);
  const authState = useSelector((state: RootState) => state.auth);
  console.log("subscriptionState", subscriptionState);
  console.log("authState", authState);
  console.log("User is superuser:", authState.user?.is_superuser);
  console.log("User role:", authState.user?.role);

  // Fetch subscription data on component mount
  useEffect(() => {
    console.log('[Dashboard] Fetching subscription data on mount...');
    dispatch(fetchSubscriptionData())
      .then((result) => {
        console.log('[Dashboard] fetchSubscriptionData result:', result);
      })
      .catch((error) => {
        console.error('[Dashboard] fetchSubscriptionData error:', error);
      });
  }, [dispatch]);

  // Get subscription status message
  const subscriptionStatus = getSubscriptionStatusMessage(
    {
      plan: subscriptionState.plan,
      planLimits: subscriptionState.planLimits,
      paymentStatus: subscriptionState.paymentStatus,
      endDate: subscriptionState.endDate,
    },
    subscriptionState.userAccountStatus ?? undefined
  );

  const handleTestManualSubscription = () => {
    dispatch(setSubscriptionManually({
      plan: 'FREE',
      planLimits: {
        stores: { current: 0, limit: 1 },
        orders: { current: 0, limit: 10 },
        customers: { current: 0, limit: 50 },
        otps: { current: 0, limit: 100 },
        limits: {
          can_create_store: true,
          can_create_order: true,
          can_create_customer: true,
          can_send_otp: true,
          can_use_ai_summary: false,
          can_use_blacklist: false,
          can_use_abandoned_cart: false,
        }
      },
      paymentStatus: 'active',
      endDate: null,
      userAccountStatus: true, // Set to true to test active account
    }));
    toast.success('Manual subscription data set!');
  };

  const handleTestPendingAccount = () => {
    dispatch(setSubscriptionManually({
      plan: 'FREE',
      planLimits: {
        stores: { current: 0, limit: 1 },
        orders: { current: 0, limit: 10 },
        customers: { current: 0, limit: 50 },
        otps: { current: 0, limit: 100 },
        limits: {
          can_create_store: true,
          can_create_order: true,
          can_create_customer: true,
          can_send_otp: true,
          can_use_ai_summary: false,
          can_use_blacklist: false,
          can_use_abandoned_cart: false,
        }
      },
      paymentStatus: 'active',
      endDate: null,
      userAccountStatus: false, // Set to false to test pending account
    }));
    toast.success('Pending account status set!');
  };

  const handleFetchSubscription = async () => {
    try {
      await dispatch(fetchSubscriptionData()).unwrap();
      toast.success('Subscription data fetched successfully!');
    } catch (error) {
      toast.error('Failed to fetch subscription data');
    }
  };

  return (
    <DashLayout
      sidebarFooter={<MenuCard />}
    >
      <div className='space-y-10'>
        {/* Show Global Dashboard for all users (temporarily) */}
        <GlobalDashboard />
        
        {/* Show regular dashboard content */}
        <PageContent />
      </div>
    </DashLayout>
  );
}

export default Dashboard;