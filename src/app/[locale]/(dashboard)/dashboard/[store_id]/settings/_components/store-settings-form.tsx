'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import CustomCard from '@/components/common/custom-card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Icons } from '@/components/icons';
import ReactSelect from 'react-select';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { useStoreSettings } from '@/app/[locale]/hooks/useStoreSettings';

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

  // Get settings from Redux (pre-fetched by page wrapper)
  const settings = useSelector((state: RootState) => state.storeSettings.wpSiteSettings);
  const loading = useSelector((state: RootState) => state.storeSettings.loading);
  
  // Use the hook's updateSettings method
  const { updateSettings } = useStoreSettings(storeId);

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
    
    const success = await updateSettings({
      phone_otp: selectedOtps,
      order_limit: orderLimit,
    });

    if (success) {
      // Success message is handled by the hook
      // Redux state is automatically updated
    }
  };

  // Get selected options for react-select
  const selectedOtpOptions = OTP_OPTIONS.filter(option => selectedOtps.includes(option.value));

  if (loading) {
    return (
      <CustomCard>
        <CardContent className='p-4 xl:p-6'>
          <div className="flex items-center justify-center py-8">
            <Icons.loader className="h-6 w-6 animate-spin" />
            <span className="ml-2">Loading settings...</span>
          </div>
        </CardContent>
      </CustomCard>
    );
  }

  return (
    <CustomCard>
      <CardHeader className='p-4 xl:p-6'>
        <CardTitle className="text-xl font-medium uppercase text-success-foreground">
          WordPress Site Settings
        </CardTitle>
        <CardDescription className="text-success-foreground/80">Configure OTP and order limit settings</CardDescription>
      </CardHeader>
      <CardContent className='border-t border-white/10 p-4 xl:p-6'>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block mb-2 font-medium text-success-foreground">Enable OTP</label>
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
                  backgroundColor: 'hsl(var(--background))',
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
                    : 'transparent',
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
            <label className="block mb-2 font-medium text-success-foreground">Daily Order Limit</label>
            <Select value={String(orderLimit)} onValueChange={(v) => setOrderLimit(Number(v))} disabled={loading}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select Order Limit" />
              </SelectTrigger>
              <SelectContent>
                {ORDER_LIMIT_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={String(opt.value)}>{opt.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <Button type="submit" disabled={loading} className="w-full">
            {loading ? (
              <>
                <Icons.loader className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              'Save Settings'
            )}
          </Button>
        </form>
      </CardContent>
    </CustomCard>
  );
};

export default StoreSettingsForm; 