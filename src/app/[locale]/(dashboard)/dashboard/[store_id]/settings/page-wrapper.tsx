'use client';
import { StoreEntityData } from '@/app/[locale]/types';
import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import StoreInformationForm from './_components/store-information-form';
import CourierConfigurationForm from './_components/courier-configuration-form';
import StoreSettingsForm from './_components/store-settings-form';
import { useStoreById } from '@/app/[locale]/hooks/useStore';
import { useCourierConfig } from '@/app/[locale]/hooks/useCourier';
import { useStoreSettings } from '@/app/[locale]/hooks/useStoreSettings';

interface WrapperProps {
  store: StoreEntityData | null;
  storeId: number;
}

const PageWrapper = ({ store, storeId }: WrapperProps) => {
  const { mutateStore } = useStoreById(storeId);
  
  // Pre-fetch all settings data when page loads
  // This ensures data is available in Redux before user clicks any tabs
  useStoreById(storeId);
  useCourierConfig(storeId);
  useStoreSettings(storeId);

  const handleStoreUpdate = () => {
    mutateStore();
  };

  return (
      <Tabs defaultValue="information" className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="information">Information</TabsTrigger>
          <TabsTrigger value="courier">Courier</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>
        <TabsContent value="information">
          <div className="max-w-xl">
          <StoreInformationForm 
              store={store} 
                storeId={storeId} 
                onUpdate={handleStoreUpdate}
              />
          </div>
        </TabsContent>
        <TabsContent value="courier">
          <div className="max-w-xl">
            <CourierConfigurationForm 
                store={store} 
                storeId={storeId} 
                onUpdate={handleStoreUpdate}
              />
            </div>
        </TabsContent>
        <TabsContent value="settings">
          <div className="max-w-xl">
            <StoreSettingsForm storeId={storeId} />
          </div>
        </TabsContent>
      </Tabs> 
  );
};

export default PageWrapper; 