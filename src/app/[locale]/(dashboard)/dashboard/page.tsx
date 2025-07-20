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

const Dashboard = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { toast } = useNotification();  
  // Get subscription state for debugging
  const subscriptionState = useSelector((state: RootState) => state.subscription);
  console.log("subscriptionState", subscriptionState);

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
      <div>
        <h2 className="text-lg font-semibold md:text-2xl mb-6">Dashboard</h2>
        
        {/* Subscription Status Display */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Icons.crown className="h-5 w-5" />
              Subscription Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold">{subscriptionStatus.title}</h3>
                  <p className="text-sm text-muted-foreground">{subscriptionStatus.message}</p>
                </div>
                <Badge 
                  variant={subscriptionStatus.type === 'active' ? 'default' : 
                          subscriptionStatus.type === 'pending_approval' ? 'destructive' : 'secondary'}
                >
                  {subscriptionStatus.type === 'pending_approval' ? 'Pending Approval' : 
                   subscriptionStatus.type === 'active' ? 'Active' : subscriptionStatus.type}
                </Badge>
              </div>
              
              {subscriptionStatus.action && (
                <Button variant="outline" size="sm">
                  {subscriptionStatus.action}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Debug Controls */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Debug Controls</CardTitle>
            <CardDescription>Test subscription data and account status</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              <Button onClick={handleTestManualSubscription} variant="outline" size="sm">
                Test Manual Subscription (Active)
              </Button>
              <Button onClick={handleTestPendingAccount} variant="outline" size="sm">
                Test Pending Account
              </Button>
              <Button onClick={handleFetchSubscription} variant="outline" size="sm">
                Fetch Real Subscription
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Subscription Data Debug */}
        <Card>
          <CardHeader>
            <CardTitle>Subscription Data (Debug)</CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="text-xs bg-muted p-2 rounded overflow-auto">
              {JSON.stringify(subscriptionState, null, 2)}
            </pre>
          </CardContent>
        </Card>
      </div>
    </DashLayout>
  );
}

export default Dashboard;