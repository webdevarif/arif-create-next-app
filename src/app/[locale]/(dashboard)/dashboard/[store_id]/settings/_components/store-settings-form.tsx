'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Icons } from '@/components/icons';
import ReactSelect from 'react-select';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '@/store';
import { API_ROUTES } from '@/app/[locale]/lib/routes';
import { useSession } from 'next-auth/react';
import { Skeleton } from '@/components/ui/skeleton';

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

  // Get store info from Redux (pre-fetched by page wrapper)
  const storeInfo = useSelector((state: RootState) => state.storeSettings.storeInfo);
  const settings = useSelector((state: RootState) => state.storeSettings.wpSiteSettings);
  const loading = useSelector((state: RootState) => state.storeSettings.loading);
  const dispatch = useDispatch<AppDispatch>();
  const { data: session } = useSession();

  // Get store data
  const storeData = (storeInfo?.data?.store || storeInfo);

  // Fetch settings using the existing API route
  const fetchWPSettings = async () => {
    if (!storeId) {
      toast.error('Store ID not found');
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
      </form>
    </div>
  );
};

export default StoreSettingsForm; 