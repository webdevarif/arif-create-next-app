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

  return (
    <DashLayout
      pageTitle="Dashboard"
      sidebarFooter={<MenuCard />}
    >
      <div className='space-y-10 p-4 lg:p-5'>
        {/* Show Global Dashboard for all users (temporarily) */}
        <GlobalDashboard />
      </div>
    </DashLayout>
  );
}

export default Dashboard;