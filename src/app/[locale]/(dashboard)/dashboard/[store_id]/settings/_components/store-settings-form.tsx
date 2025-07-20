'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Icons } from '@/components/icons';
import { API_ROUTES } from '@/app/[locale]/lib/routes';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '@/store';
import { useNotification } from '@/app/[locale]/hooks/useNotification';
import { useSession } from 'next-auth/react';
import ReactSelect from 'react-select';
import { fetchSubscriptionData, setSubscriptionManually } from '@/store/subscriptionSlice';

interface OTPOption {
  value: string;
  label: string;
}

const OTP_OPTIONS: OTPOption[] = [
  { value: "ALL_USER", label: "For All Users" },
  { value: "NEW_CUSTOMER", label: "For New Customers Only" },
  { value: "HIGH_RISK", label: "For High Risk Orders" },
  { value: "AI_ASSESSMENT", label: "For AI Risk Assessment" },
];

const ORDER_LIMIT_OPTIONS = [
  { value: 0, label: "No Limit" },
  { value: 21600, label: "6 Hours" },
  { value: 43200, label: "12 Hours" },
  { value: 86400, label: "1 Day" },
  { value: 172800, label: "2 Days" },
];

interface StoreSettingsFormProps {
  storeId: number;
}

const StoreSettingsForm = ({ storeId }: StoreSettingsFormProps) => {
  const [selectedOtps, setSelectedOtps] = useState<string[]>([]);
  const [orderLimit, setOrderLimit] = useState<number>(86400);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useNotification();
  const dispatch = useDispatch<AppDispatch>();

  // Get store info from Redux (pre-fetched by page wrapper)
  const storeInfo = useSelector((state: RootState) => state.storeSettings.storeInfo);
  const settings = useSelector((state: RootState) => state.storeSettings.wpSiteSettings);
  const loading = useSelector((state: RootState) => state.storeSettings.loading);

  // Get subscription state for debugging
  const subscriptionState = useSelector((state: RootState) => state.subscription);
  console.log('[StoreSettingsForm] Current subscription state:', subscriptionState);

  const { data: session } = useSession();

  // Test function to manually fetch subscription data
  const testFetchSubscription = async () => {
    console.log('[StoreSettingsForm] Manually triggering subscription fetch...');
    try {
      const result = await dispatch(fetchSubscriptionData());
      console.log('[StoreSettingsForm] Manual fetch result:', result);
      toast.success('Subscription data fetched manually');
    } catch (error) {
      console.error('[StoreSettingsForm] Manual fetch error:', error);
      toast.error('Failed to fetch subscription data');
    }
  };

  // Direct test function that bypasses Redux
  const testDirectSubscription = async () => {
    console.log('[StoreSettingsForm] Testing direct subscription fetch...');
    try {
      // Import the action directly
      const { getSubscriptionData } = await import('@/app/[locale]/actions/subscriptionActions');
      console.log('[StoreSettingsForm] getSubscriptionData function:', getSubscriptionData);
      
      const result = await getSubscriptionData();
      console.log('[StoreSettingsForm] Direct fetch result:', result);
      
      // Manually update Redux state
      dispatch({
        type: 'subscription/fetchSubscriptionData/fulfilled',
        payload: result
      });
      
      toast.success('Direct subscription fetch completed');
    } catch (error) {
      console.error('[StoreSettingsForm] Direct fetch error:', error);
      toast.error('Direct fetch failed');
    }
  };

  // Test function that manually sets subscription data
  const testManualSubscription = () => {
    console.log('[StoreSettingsForm] Testing manual subscription set...');
    const testData = {
      plan: 'FREE',
      planLimits: {
        stores: { current: 0, limit: 1 },
        orders: { current: 0, limit: 50 },
        customers: { current: 0, limit: 100 },
        otps: { current: 0, limit: 100 },
        limits: {
          can_create_store: true,
          can_create_order: true,
          can_create_customer: true,
          can_send_otp: true,
          can_use_ai_summary: false,
          can_use_facebook_pixels: false,
          can_use_duplicate_order_stop: false,
          can_use_blacklist: false,
          can_use_abandoned_cart: false,
          can_use_incomplete_order: false,
          can_use_fraud_check: false,
          can_use_ai_chat: false,
          can_use_ai_recommendations: false,
          can_use_ai_risk_assessment: false,
        }
      },
      paymentStatus: 'active',
      endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days from now
    };
    
    dispatch(setSubscriptionManually(testData));
    toast.success('Manual subscription data set');
  };

  // Test function to check server action import
  const testServerActionImport = async () => {
    console.log('[StoreSettingsForm] Testing server action import...');
    try {
      const module = await import('@/app/[locale]/actions/subscriptionActions');
      console.log('[StoreSettingsForm] Module imported:', module);
      console.log('[StoreSettingsForm] getSubscriptionData function:', module.getSubscriptionData);
      
      if (typeof module.getSubscriptionData === 'function') {
        console.log('[StoreSettingsForm] Function is callable, attempting to call...');
        const result = await module.getSubscriptionData();
        console.log('[StoreSettingsForm] Direct call result:', result);
        toast.success('Server action import and call successful');
      } else {
        console.error('[StoreSettingsForm] getSubscriptionData is not a function');
        toast.error('getSubscriptionData is not a function');
      }
    } catch (error) {
      console.error('[StoreSettingsForm] Server action import error:', error);
      toast.error('Server action import failed');
    }
  };

  // Test function to call API route
  const testApiRoute = async () => {
    console.log('[StoreSettingsForm] Testing API route...');
    try {
      const response = await fetch('/api/subscription/test');
      const result = await response.json();
      console.log('[StoreSettingsForm] API route result:', result);
      
      if (result.success) {
        // Update Redux state with the result
        dispatch({
          type: 'subscription/fetchSubscriptionData/fulfilled',
          payload: result.data
        });
        toast.success('API route test successful');
      } else {
        toast.error('API route test failed: ' + result.error);
      }
    } catch (error) {
      console.error('[StoreSettingsForm] API route error:', error);
      toast.error('API route test failed');
    }
  };

  // Get store data
  const storeData = (storeInfo?.data?.store || storeInfo);

  // Check WordPress connection before making API calls
  const checkWordPressConnection = async (): Promise<boolean> => {
    if (!storeId) {
      toast.error('Store ID not found');
      return false;
    }

    try {
      const response = await fetch(API_ROUTES.STORES.CHECK_CONNECTION(storeId), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const result = await response.json();
      
      if (response.ok && result.success && result.data?.connected) {
        return true;
      } else {
        toast.error('WordPress site is not connected. Please check your connection and try again.');
        return false;
      }
    } catch (error) {
      console.error('Error checking WordPress connection:', error);
      toast.error('Failed to check WordPress connection');
      return false;
    }
  };

  // Fetch settings using the existing API route
  const fetchWPSettings = async () => {
    if (!storeId) {
      toast.error('Store ID not found');
      return;
    }

    // Check connection first
    const isConnected = await checkWordPressConnection();
    if (!isConnected) {
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(API_ROUTES.STORES.SETTINGS(storeId), {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const result = await response.json();
      
      if (response.ok && result.success && result.data) {
        // Update local state with WordPress data
        setSelectedOtps(result.data.phone_otp || []);
        setOrderLimit(result.data.order_limit || 86400);
        
        console.log('[StoreSettingsForm] Successfully fetched settings from WordPress');
      } else {
        const errorMessage = result.error || 'Failed to fetch settings';
        console.error('[StoreSettingsForm] Failed to fetch settings:', errorMessage);
        toast.error(errorMessage);
      }
    } catch (error) {
      console.error('Error fetching WordPress settings:', error);
      toast.error('Failed to fetch settings from WordPress');
    } finally {
      setIsLoading(false);
    }
  };

  // Auto-fetch WordPress settings on component mount
  useEffect(() => {
    if (storeId) {
      fetchWPSettings();
    }
  }, [storeId]);

  // Auto-fetch subscription data on component mount
  useEffect(() => {
    console.log('[StoreSettingsForm] Component mounted, fetching subscription data...');
    dispatch(fetchSubscriptionData())
      .then((result) => {
        console.log('[StoreSettingsForm] Initial subscription fetch result:', result);
      })
      .catch((error) => {
        console.error('[StoreSettingsForm] Initial subscription fetch error:', error);
      });
  }, [dispatch]);

  // Sync local state with settings from Redux
  useEffect(() => {
    if (settings) {
      setSelectedOtps(settings.phone_otp || []);
      setOrderLimit(settings.order_limit || 86400);
    }
  }, [settings]);

  const handleOtpChange = (selectedOptions: readonly OTPOption[] | null) => {
    const values = selectedOptions ? selectedOptions.map((option) => option.value) : [];
    setSelectedOtps(values);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Check connection first
    const isConnected = await checkWordPressConnection();
    if (!isConnected) {
      return;
    }
    
    setIsLoading(true);
    try {
      const response = await fetch(API_ROUTES.STORES.SETTINGS(storeId), {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          phone_otp: selectedOtps,
          order_limit: orderLimit,
        }),
      });

      const result = await response.json();
      
      if (response.ok && result.success) {
        toast.success('Settings updated successfully');
        // Refresh the settings after update
        await fetchWPSettings();
      } else {
        toast.error(result.error || 'Failed to update settings');
      }
    } catch (error) {
      console.error('Error updating settings:', error);
      toast.error('Failed to update settings');
    } finally {
      setIsLoading(false);
    }
  };

  // Get selected options for react-select
  const selectedOtpOptions = OTP_OPTIONS.filter(option => selectedOtps.includes(option.value));

  if (loading || isLoading) {
    return (
      <div className="space-y-6">
        <div className="space-y-4">
          <Skeleton className="h-4 w-32 bg-gray-200 dark:bg-gray-700" />
          <Skeleton className="h-10 w-full bg-gray-100 dark:bg-gray-800" />
        </div>
        <div className="space-y-4">
          <Skeleton className="h-4 w-40 bg-gray-200 dark:bg-gray-700" />
          <Skeleton className="h-10 w-full bg-gray-100 dark:bg-gray-800" />
        </div>
        <Skeleton className="h-10 w-32 bg-gray-200 dark:bg-gray-700" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Debug section - remove after testing */}
      <div className="p-4 bg-gray-100 dark:bg-gray-800 rounded-lg">
        <h3 className="font-medium mb-2">Debug: Subscription State</h3>
        <pre className="text-xs overflow-auto">
          {JSON.stringify(subscriptionState, null, 2)}
        </pre>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block mb-2 font-medium">Enable OTP</label>
                      <ReactSelect<OTPOption, true>
              isMulti
              options={OTP_OPTIONS}
              value={selectedOtpOptions}
              onChange={handleOtpChange}
              isDisabled={loading}
              placeholder="Select OTP options..."
              className="text-sm"
              classNamePrefix="react-select"
              styles={{
                control: (provided: any) => ({
                  ...provided,
                  minHeight: '40px',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '6px',
                  backgroundColor: 'hsl(var(--card))',
                  '&:hover': {
                    borderColor: 'hsl(var(--border))',
                  },
                }),
                              option: (provided: any, state: any) => ({
                  ...provided,
                  backgroundColor: state.isSelected 
                    ? 'hsl(var(--primary))' 
                    : state.isFocused 
                    ? 'hsl(var(--accent))' 
                    : 'hsl(var(--card))',
                  color: state.isSelected 
                    ? 'hsl(var(--primary-foreground))' 
                    : 'hsl(var(--foreground))',
                  '&:hover': {
                    backgroundColor: state.isSelected 
                      ? 'hsl(var(--primary))' 
                      : 'hsl(var(--accent))',
                  },
                }),
              multiValue: (provided: any) => ({
                ...provided,
                backgroundColor: 'hsl(var(--primary))',
                color: 'hsl(var(--primary-foreground))',
              }),
              multiValueLabel: (provided: any) => ({
                ...provided,
                color: 'hsl(var(--primary-foreground))',
              }),
              multiValueRemove: (provided: any) => ({
                ...provided,
                color: 'hsl(var(--primary-foreground))',
                '&:hover': {
                  backgroundColor: 'hsl(var(--primary))',
                  color: 'hsl(var(--primary-foreground))',
                },
              }),
            }}
          />
        </div>
        
        <div>
          <label className="block mb-2 font-medium">Daily Order Limit</label>
          <Select value={String(orderLimit)} onValueChange={(v) => setOrderLimit(Number(v))} disabled={loading}>
            <SelectTrigger className="w-full bg-card">
              <SelectValue placeholder="Select Order Limit" />
            </SelectTrigger>
            <SelectContent>
              {ORDER_LIMIT_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={String(opt.value)}>{opt.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        
                  <Button type="submit" disabled={loading || isLoading} className="w-auto">
            {loading || isLoading ? (
              <>
                <Icons.loader className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              'Save Settings'
            )}
          </Button>
          
          {/* Debug button - remove after testing */}
          <Button 
            type="button" 
            variant="outline" 
            onClick={testFetchSubscription}
            className="ml-2"
          >
            Test Fetch Subscription
          </Button>
          
          {/* Direct test button - remove after testing */}
          <Button 
            type="button" 
            variant="outline" 
            onClick={testDirectSubscription}
            className="ml-2"
          >
            Direct Test
          </Button>

          {/* Manual subscription test button - remove after testing */}
          <Button 
            type="button" 
            variant="outline" 
            onClick={testManualSubscription}
            className="ml-2"
          >
            Test Manual Subscription
          </Button>

          {/* Server action import test button - remove after testing */}
          <Button 
            type="button" 
            variant="outline" 
            onClick={testServerActionImport}
            className="ml-2"
          >
            Test Server Action Import
          </Button>

          {/* API route test button - remove after testing */}
          <Button 
            type="button" 
            variant="outline" 
            onClick={testApiRoute}
            className="ml-2"
          >
            Test API Route
          </Button>
        </form>
    </div>
  );
};

export default StoreSettingsForm; 