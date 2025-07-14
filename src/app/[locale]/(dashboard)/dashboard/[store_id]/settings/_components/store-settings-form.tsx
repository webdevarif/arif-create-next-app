'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import CustomCard from '@/components/common/custom-card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Icons } from '@/components/icons';
import ReactSelect from 'react-select';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '@/store';
import { updateStoreSettings } from '@/app/[locale]/actions/storeSettingsActions';
import { useSession } from 'next-auth/react';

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

  // Fetch settings directly from WordPress
  const fetchWPSettings = async () => {
    if (!storeData?.url || !storeData?.api_key) {
      toast.error('Store URL or API key not found');
      return;
    }

    setIsLoading(true);
    try {
      // Extract base domain using the same pattern as StoreService
      const baseDomain = storeData.url.replace(/^https?:\/\//, '');
      
      // Check if it's a local domain and prioritize HTTP for local domains
      const isLocalDomain = baseDomain.includes('localhost') || 
                           baseDomain.includes('.local') || 
                           baseDomain.includes('127.0.0.1') ||
                           baseDomain.startsWith('192.168.') ||
                           baseDomain.startsWith('10.') ||
                           baseDomain.startsWith('172.');
      
      console.log(`[StoreSettingsForm] Domain: ${baseDomain}, isLocalDomain: ${isLocalDomain}`);
      
      // For local domains, try HTTP first, then HTTPS
      // For production domains, try HTTPS first, then HTTP
      const apiUrls = isLocalDomain 
        ? [
            `http://${baseDomain}/wp-json/fast-courier/v1/settings`,
            `https://${baseDomain}/wp-json/fast-courier/v1/settings`
          ]
        : [
            `https://${baseDomain}/wp-json/fast-courier/v1/settings`,
            `http://${baseDomain}/wp-json/fast-courier/v1/settings`
          ];
      
      console.log(`[StoreSettingsForm] Will try URLs in order:`, apiUrls);
      
      for (const apiUrl of apiUrls) {
        try {
          console.log(`[StoreSettingsForm] Fetching settings from: ${apiUrl}`);
          
          const response = await fetch(apiUrl, {
            headers: { 
              'X-API-Key': storeData.api_key,
              'Content-Type': 'application/json'
            }
          });

          if (response.ok) {
            const wpData = await response.json();
            
            // Update local state with WordPress data
            setSelectedOtps(wpData.phone_otp || []);
            setOrderLimit(wpData.order_limit || 86400);
            
            const protocol = apiUrl.startsWith('https') ? 'HTTPS' : 'HTTP';
            console.log(`[StoreSettingsForm] Successfully fetched settings using ${protocol}`);
            toast.success('Settings loaded from WordPress');
            return;
          } else {
            console.error(`[StoreSettingsForm] Failed to fetch from ${apiUrl}. Status: ${response.status}`);
          }
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : 'Unknown error';
          console.log(`[StoreSettingsForm] Failed to fetch from ${apiUrl}:`, errorMessage);
          
          // If it's a connection error or SSL error, try the next protocol
          if (error instanceof Error && (
            errorMessage.includes('ECONNREFUSED') || 
            errorMessage.includes('CERT_AUTHORITY_INVALID') ||
            errorMessage.includes('SSL')
          )) {
            continue;
          }
        }
      }
      
      // If we get here, both protocols failed
      throw new Error('Failed to fetch settings from WordPress - both HTTP and HTTPS failed');
      
    } catch (error) {
      console.error('Error fetching WordPress settings:', error);
      toast.error('Failed to fetch settings from WordPress');
    } finally {
      setIsLoading(false);
    }
  };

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
    // Get ownerId from session or settings
    const ownerId = session?.user?.id || settings?.owner_id || settings?.ownerId;
    if (!ownerId) {
      toast.error('Unable to identify store owner');
      return;
    }
    const result = await dispatch(updateStoreSettings({
      storeId,
      settings: {
        phone_otp: selectedOtps,
        order_limit: orderLimit,
      },
      ownerId: Number(ownerId)
    })).unwrap();
    if (result.success) {
      toast.success('Settings updated successfully');
    } else {
      toast.error(result.error || 'Failed to update settings');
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
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-xl font-medium uppercase text-success-foreground">
              WordPress Site Settings
            </CardTitle>
            <CardDescription className="text-success-foreground/80">Configure OTP and order limit settings</CardDescription>
          </div>
          <Button 
            onClick={fetchWPSettings} 
            disabled={isLoading || !storeData?.url || !storeData?.api_key}
            variant="outline"
            size="sm"
          >
            {isLoading ? (
              <>
                <Icons.loader className="mr-2 h-4 w-4 animate-spin" />
                Fetching...
              </>
            ) : (
              <>
                <Icons.home className="mr-2 h-4 w-4" />
                Fetch from WP
              </>
            )}
          </Button>
        </div>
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
              <SelectTrigger className="w-full text-foreground">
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