'use client';
import { StoreEntityData } from '@/types';
import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Icons } from '@/components/common/icons';
import Heading from './heading';
import StoreInformationForm from './_components/store-information-form';
import CourierConfigurationForm from './_components/courier-configuration-form';
import { useStoreById } from '@/hooks/useStore';
import { Button } from '@/components/ui/button';
import StoreSettingsForm from './StoreSettingsForm';

interface WrapperProps {
  store: StoreEntityData | null;
  storeId: number;
}

const PageWrapper = ({ store, storeId }: WrapperProps) => {
  const [activeTab, setActiveTab] = useState('store-info');
  const { mutateStore } = useStoreById(storeId);
  const [copied, setCopied] = useState(false);

  const handleStoreUpdate = () => {
    mutateStore();
  };

  const handleCopyApiKey = () => {
    if (store?.api_key) {
      navigator.clipboard.writeText(store.api_key);
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    }
  };

  return (
    <>
      <div className="max-w-[650px] mx-auto w-full py-8">
        <Card className="w-full">
          <CardHeader className="pb-4">
            <CardTitle className="text-xl mb-1">Settings</CardTitle>
            <CardDescription className="text-base">Manage your store settings and courier configuration</CardDescription>
          </CardHeader>
          <CardContent className="space-y-8">
            {/* Store Overview */}
            <section className="space-y-2">
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Status</span>
                  <div className="flex items-center gap-2">
                    <Badge variant={store?.is_active ? 'default' : 'secondary'}>
                      {store?.is_active ? 'Active' : 'Inactive'}
                    </Badge>
                    {store?.is_verified && (
                      <Badge variant="outline" className="text-green-600 border-green-600">
                        <Icons.check className="h-3 w-3 mr-1" /> Verified
                      </Badge>
                    )}
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">API Key</span>
                  <div className="flex items-center gap-2 w-[70%] justify-end">
                    <span className="truncate font-mono text-sm w-full text-right" title={store?.api_key || ''}>
                      {store?.api_key || 'Not set'}
                    </span>
                    {store?.api_key && (
                      <Button type="button" size="icon" variant="ghost" onClick={handleCopyApiKey}>
                        <Icons.copy className={`h-6 w-6${copied ? ' text-green-600' : ''}`} />
                      </Button>
                    )}
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Store URL</span>
                  <span className="truncate text-sm max-w-[70%] text-right" title={store?.url || ''}>
                    {store?.url || 'Not configured'}
                  </span>
                </div>
              </div>
            </section>

            {/* Tabs */}
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="w-full flex mb-4 border-b border-border bg-transparent p-0 rounded-none">
                <TabsTrigger value="store-info" className="flex-1 text-base py-2 px-0 border-b-2 data-[state=active]:border-primary data-[state=active]:font-semibold border-transparent rounded-none">
                  Information
                </TabsTrigger>
                <TabsTrigger value="courier-config" className="flex-1 text-base py-2 px-0 border-b-2 data-[state=active]:border-primary data-[state=active]:font-semibold border-transparent rounded-none">
                  Courier
                </TabsTrigger>
              </TabsList>
              <TabsContent value="store-info" className="pt-0">
                <StoreInformationForm 
                  store={store} 
                  storeId={storeId} 
                  onUpdate={handleStoreUpdate}
                />
              </TabsContent>
              <TabsContent value="courier-config" className="pt-0">
                <CourierConfigurationForm 
                  store={store} 
                  storeId={storeId} 
                  onUpdate={handleStoreUpdate}
                />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
      {/* Store Settings Form (external settings) */}
      <StoreSettingsForm storeId={storeId} />
    </>
  );
};

export default PageWrapper; 