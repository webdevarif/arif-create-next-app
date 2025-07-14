'use client';

import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useSubscription } from '@/hooks/useSubscription';
import { formatLimit, isUnlimited } from '@/app/[locale]/lib/subscription-config';
import { 
  IconPackage, 
  IconUsers, 
  IconMessage, 
  IconCrown,
  IconCheck,
  IconX,
  IconAlertTriangle
} from '@tabler/icons-react';

export function SubscriptionDashboard() {
  const { subscription, usage, limits, loading, error, updateSubscription } = useSubscription();

  if (loading) {
    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <div className="h-6 bg-gray-200 rounded animate-pulse w-1/3"></div>
            <div className="h-4 bg-gray-200 rounded animate-pulse w-1/2"></div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
              <div className="h-4 bg-gray-200 rounded animate-pulse w-3/4"></div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center text-red-600">
            <IconAlertTriangle className="h-8 w-8 mx-auto mb-2" />
            <p>Error loading subscription data: {error}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!subscription) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center">
            <IconCrown className="h-12 w-12 mx-auto mb-4 text-gray-400" />
            <h3 className="text-lg font-semibold mb-2">No Active Subscription</h3>
            <p className="text-gray-600 mb-4">
              You don&apos;t have an active subscription. Please choose a plan to get started.
            </p>
            <Button>Choose Plan</Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'canceled':
        return 'bg-red-100 text-red-800';
      case 'past_due':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getUsageColor = (percentage: number) => {
    if (percentage >= 90) return 'bg-red-500';
    if (percentage >= 75) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  return (
    <div className="space-y-6">
      {/* Current Plan Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <IconCrown className="h-5 w-5" />
                {subscription.plan_name} Plan
              </CardTitle>
              <CardDescription>
                Current subscription status and details
              </CardDescription>
            </div>
            <Badge className={getStatusColor(subscription.status)}>
              {subscription.status.charAt(0).toUpperCase() + subscription.status.slice(1)}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <p className="text-sm text-gray-600">Billing Cycle</p>
              <p className="font-medium">{subscription.billing_cycle}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Next Billing</p>
              <p className="font-medium">
                {subscription.next_billing_at 
                  ? new Date(subscription.next_billing_at).toLocaleDateString()
                  : 'N/A'
                }
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Amount</p>
              <p className="font-medium">
                {subscription.amount 
                  ? `${subscription.currency} ${subscription.amount.toFixed(2)}`
                  : 'Free'
                }
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Usage Statistics */}
      {usage && (
        <Card>
          <CardHeader>
            <CardTitle>Usage This Month</CardTitle>
            <CardDescription>
              Track your current usage against plan limits
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {/* Orders Usage */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <IconPackage className="h-4 w-4" />
                    <span className="font-medium">Orders</span>
                  </div>
                  <span className="text-sm text-gray-600">
                    {usage.current_orders} / {formatLimit(usage.max_orders)}
                  </span>
                </div>
                {!isUnlimited(usage.max_orders) && (
                  <Progress 
                    value={usage.orders_percentage} 
                    className="h-2"
                    indicatorColor={getUsageColor(usage.orders_percentage)}
                  />
                )}  
              </div>

              {/* Customers Usage */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <IconUsers className="h-4 w-4" />
                    <span className="font-medium">Customers</span>
                  </div>
                  <span className="text-sm text-gray-600">
                    {usage.current_customers} / {formatLimit(usage.max_customers)}
                  </span>
                </div>
                {!isUnlimited(usage.max_customers) && (
                  <Progress 
                    value={usage.customers_percentage} 
                    className="h-2"
                    indicatorColor={getUsageColor(usage.customers_percentage)}
                  />
                )}
              </div>

              {/* OTPs Usage */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <IconMessage className="h-4 w-4" />
                    <span className="font-medium">OTPs</span>
                  </div>
                  <span className="text-sm text-gray-600">
                    {usage.current_otps} / {formatLimit(usage.max_otps)}
                  </span>
                </div>
                {!isUnlimited(usage.max_otps) && (
                  <Progress 
                    value={usage.otps_percentage} 
                    className="h-2"
                    indicatorColor={getUsageColor(usage.otps_percentage)}
                  />
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Feature Access */}
      <Card>
        <CardHeader>
          <CardTitle>Feature Access</CardTitle>
          <CardDescription>
            Features available with your current plan
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center gap-2">
              {subscription.ai_summary_enabled ? (
                <IconCheck className="h-4 w-4 text-green-600" />
              ) : (
                <IconX className="h-4 w-4 text-red-600" />
              )}
              <span>AI Risk Assessment</span>
            </div>
            <div className="flex items-center gap-2">
              {subscription.blacklist_enabled ? (
                <IconCheck className="h-4 w-4 text-green-600" />
              ) : (
                <IconX className="h-4 w-4 text-red-600" />
              )}
              <span>Customer Blacklist</span>
            </div>
            <div className="flex items-center gap-2">
              {subscription.abandoned_cart_enabled ? (
                <IconCheck className="h-4 w-4 text-green-600" />
              ) : (
                <IconX className="h-4 w-4 text-red-600" />
              )}
              <span>Abandoned Cart Recovery</span>
            </div>
            <div className="flex items-center gap-2">
              <IconCheck className="h-4 w-4 text-green-600" />
              <span>Courier Integrations: {subscription.courier_integrations}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Subscription Management</CardTitle>
          <CardDescription>
            Manage your subscription and billing
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <Button variant="outline">
              Change Plan
            </Button>
            <Button variant="outline">
              Billing History
            </Button>
            {subscription.status === 'active' && (
              <Button variant="destructive">
                Cancel Subscription
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
} 