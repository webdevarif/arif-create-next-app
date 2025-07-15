'use client';
import { StoreEntityData } from '@/app/[locale]/types';
import { useEffect } from 'react';
import StoreInformationForm from './_components/store-information-form';
import CourierConfigurationForm from './_components/courier-configuration-form';
import StoreSettingsForm from './_components/store-settings-form';
import { useStoreById } from '@/app/[locale]/hooks/useStore';
import { useCourierConfig } from '@/app/[locale]/hooks/useCourier';
import { API_ROUTES } from '@/app/[locale]/lib/routes';
import { toast } from 'sonner';
import { Icons } from '@/components/icons';
import { Skeleton } from '@/components/ui/skeleton';

interface WrapperProps {
  store: StoreEntityData | null;
  storeId: number;
}

const PageWrapper = ({ store, storeId }: WrapperProps) => {
  const { mutateStore, isLoadingStore: storeLoading } = useStoreById(storeId);
  const { mutate: mutateCourierConfig } = useCourierConfig(storeId);
  
  // Pre-fetch all settings data when page loads
  useStoreById(storeId);
  useCourierConfig(storeId);

  // Auto-fetch WordPress settings on page load
  useEffect(() => {
    const fetchWPSettings = async () => {
      try {
        const response = await fetch(API_ROUTES.STORES.SETTINGS(storeId), {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        });

        if (response.ok) {
          console.log('[PageWrapper] WordPress settings loaded automatically');
        }
      } catch (error) {
        console.error('[PageWrapper] Error auto-fetching WordPress settings:', error);
      }
    };

    fetchWPSettings();
  }, [storeId]);

  const handleStoreUpdate = () => {
    mutateStore();
  };

  const handleCourierUpdate = () => {
    mutateCourierConfig();
  };

  // Show skeleton loading while data is being fetched
  if (storeLoading) {
    return (
      <div className="max-w-lg space-y-8">
        {/* Store Information Skeleton */}
        <section className="bg-gradient-to-br from-blue-50 via-indigo-50 to-cyan-50 dark:from-blue-950/30 dark:via-indigo-950/30 dark:to-cyan-950/30 rounded-xl p-6 border border-blue-200/60 dark:border-blue-800/60 shadow-sm">
          <div className="mb-6">
            <div className="flex items-center gap-3 mb-3">
              <Skeleton className="w-10 h-10 rounded-xl" />
              <div className="space-y-1">
                <Skeleton className="h-6 w-32" />
                <Skeleton className="h-4 w-24" />
              </div>
            </div>
          </div>
          <div className="space-y-4">
            <div className="space-y-2">
              <Skeleton className="h-4 w-24 bg-gray-200 dark:bg-gray-700" />
              <Skeleton className="h-10 w-full bg-gray-100 dark:bg-gray-800" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-4 w-20 bg-gray-200 dark:bg-gray-700" />
              <Skeleton className="h-10 w-full bg-gray-100 dark:bg-gray-800" />
            </div>
            <Skeleton className="h-10 w-32 bg-gray-200 dark:bg-gray-700" />
          </div>
        </section>

        {/* Courier Configuration Skeleton */}
        <section className="bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 dark:from-green-950/30 dark:via-emerald-950/30 dark:to-teal-950/30 rounded-xl p-6 border border-green-200/60 dark:border-green-800/60 shadow-sm">
          <div className="mb-6">
            <div className="flex items-center gap-3 mb-3">
              <Skeleton className="w-10 h-10 rounded-xl" />
              <div className="space-y-1">
                <Skeleton className="h-6 w-36" />
                <Skeleton className="h-4 w-28" />
              </div>
            </div>
          </div>
          <div className="space-y-6">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <Skeleton className="w-6 h-6 rounded-md bg-gray-200 dark:bg-gray-700" />
                <Skeleton className="h-5 w-20 bg-gray-200 dark:bg-gray-700" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Skeleton className="h-4 w-16 bg-gray-200 dark:bg-gray-700" />
                  <Skeleton className="h-10 w-full bg-gray-100 dark:bg-gray-800" />
                </div>
                <div className="space-y-2">
                  <Skeleton className="h-4 w-20 bg-gray-200 dark:bg-gray-700" />
                  <Skeleton className="h-10 w-full bg-gray-100 dark:bg-gray-800" />
                </div>
              </div>
              <Skeleton className="h-10 w-40 bg-gray-200 dark:bg-gray-700" />
            </div>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <Skeleton className="w-6 h-6 rounded-md bg-gray-200 dark:bg-gray-700" />
                <Skeleton className="h-5 w-16 bg-gray-200 dark:bg-gray-700" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Skeleton className="h-4 w-16 bg-gray-200 dark:bg-gray-700" />
                  <Skeleton className="h-10 w-full bg-gray-100 dark:bg-gray-800" />
                </div>
                <div className="space-y-2">
                  <Skeleton className="h-4 w-20 bg-gray-200 dark:bg-gray-700" />
                  <Skeleton className="h-10 w-full bg-gray-100 dark:bg-gray-800" />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Skeleton className="h-4 w-16 bg-gray-200 dark:bg-gray-700" />
                  <Skeleton className="h-10 w-full bg-gray-100 dark:bg-gray-800" />
                </div>
                <div className="space-y-2">
                  <Skeleton className="h-4 w-16 bg-gray-200 dark:bg-gray-700" />
                  <Skeleton className="h-10 w-full bg-gray-100 dark:bg-gray-800" />
                </div>
                <div className="space-y-2">
                  <Skeleton className="h-4 w-16 bg-gray-200 dark:bg-gray-700" />
                  <Skeleton className="h-10 w-full bg-gray-100 dark:bg-gray-800" />
                </div>
              </div>
              <Skeleton className="h-10 w-40 bg-gray-200 dark:bg-gray-700" />
            </div>
          </div>
        </section>

        {/* WordPress Settings Skeleton */}
        <section className="bg-gradient-to-br from-purple-50 via-violet-50 to-fuchsia-50 dark:from-purple-950/30 dark:via-violet-950/30 dark:to-fuchsia-950/30 rounded-xl p-6 border border-purple-200/60 dark:border-purple-800/60 shadow-sm">
          <div className="mb-6">
            <div className="flex items-center gap-3 mb-3">
              <Skeleton className="w-10 h-10 rounded-xl" />
              <div className="space-y-1">
                <Skeleton className="h-6 w-32" />
                <Skeleton className="h-4 w-28" />
              </div>
            </div>
          </div>
          <div className="space-y-6">
            <div className="space-y-2">
              <Skeleton className="h-4 w-20 bg-gray-200 dark:bg-gray-700" />
              <Skeleton className="h-10 w-full bg-gray-100 dark:bg-gray-800" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-4 w-32 bg-gray-200 dark:bg-gray-700" />
              <Skeleton className="h-10 w-full bg-gray-100 dark:bg-gray-800" />
            </div>
            <Skeleton className="h-10 w-24 bg-gray-200 dark:bg-gray-700" />
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="max-w-lg space-y-8">
      {/* Store Information Section */}
      <section className="bg-gradient-to-br from-blue-50 via-indigo-50 to-cyan-50 dark:from-blue-950/30 dark:via-indigo-950/30 dark:to-cyan-950/30 rounded-xl p-6 border border-blue-200/60 dark:border-blue-800/60 shadow-sm hover:shadow-md transition-shadow">
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-md">
              <Icons.storePlus className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-foreground">Store Information</h2>
              <p className="text-sm text-muted-foreground">Update your store details</p>
            </div>
          </div>
        </div>
        <StoreInformationForm 
          store={store} 
          storeId={storeId} 
          onUpdate={handleStoreUpdate}
        />
      </section>

      {/* Courier Configuration Section */}
      <section className="bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 dark:from-green-950/30 dark:via-emerald-950/30 dark:to-teal-950/30 rounded-xl p-6 border border-green-200/60 dark:border-green-800/60 shadow-sm hover:shadow-md transition-shadow">
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center shadow-md">
              <Icons.package className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-foreground">Courier Configuration</h2>
              <p className="text-sm text-muted-foreground">Configure courier integrations</p>
            </div>
          </div>
        </div>
        <CourierConfigurationForm 
          store={store} 
          storeId={storeId} 
          onUpdate={handleCourierUpdate}
        />
      </section>

      {/* WordPress Settings Section */}
      <section className="bg-gradient-to-br from-purple-50 via-violet-50 to-fuchsia-50 dark:from-purple-950/30 dark:via-violet-950/30 dark:to-fuchsia-950/30 rounded-xl p-6 border border-purple-200/60 dark:border-purple-800/60 shadow-sm hover:shadow-md transition-shadow">
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-violet-600 rounded-xl flex items-center justify-center shadow-md">
              <Icons.cogs className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-foreground">WordPress Settings</h2>
              <p className="text-sm text-muted-foreground">Configure OTP & order limits</p>
            </div>
          </div>
        </div>
        <StoreSettingsForm storeId={storeId} />
      </section>
    </div>
  );
};

export default PageWrapper; 