'use client';
import React from 'react'
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Icons } from "@/components/icons";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useCurrentUser } from '@/app/[locale]/hooks/useAuth';
import { cn } from '@/app/[locale]/lib/utils';
import { useTranslations } from 'next-intl';
import StoreInformationForm from './_components/store-information-form';
import { StoreEntityData } from '@/app/[locale]/types';
import { useStoreById } from '@/app/[locale]/hooks/useStore';
import { useCourierConfig } from '@/app/[locale]/hooks/useCourier';

interface WrapperProps {
  store: StoreEntityData | null;
  storeId: number;
}

const PageContent = ({ store, storeId }: WrapperProps) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const activeTab = searchParams.get('tab') || 'account';
  const user = useCurrentUser();
  const { mutateStore, isLoadingStore: storeLoading } = useStoreById(storeId);
//   const { mutate: mutateCourierConfig } = useCourierConfig(storeId);

  const handleTabChange = (value: string) => {
    const params = new URLSearchParams(searchParams);
    params.set('tab', value);
    router.push(`${pathname}?${params.toString()}`);
  };
    
    // Pre-fetch all settings data when page loads
    // useCourierConfig(storeId);

    const handleStoreUpdate = () => {
        mutateStore();
    };

    // const handleCourierUpdate = () => {
    //     mutateCourierConfig();
    // };

  const getInitials = () => {
    if (!user?.name) return 'U';
    return user.name.split(' ').map(name => name.charAt(0)).join('').toUpperCase();
  };

  const hasImage = !!user?.image;
  const imageUrl = user?.image || undefined;
   
const tabs = [
  {
    name: "Information",
    value: "information",
    icon: <Icons.storePlus className="h-4 w-4" />,
  },
  {
    name: "Couriers",
    value: "courier",
    icon: <Icons.package className="h-4 w-4" />,
  },
  {
    name: "WordPress",
    value: "wordpress",
    icon: <Icons.cogs className="h-4 w-4" />,
  },
  {
    name: "Subscription",
    value: "subscription",
    icon: <Icons.package className="h-4 w-4" />,
  },
];

  return (
      <Tabs
        orientation="vertical"
        value={activeTab}
        onValueChange={handleTabChange}
        className="w-full flex flex-col lg:flex-row items-start gap-6"
      >
        {/* Sidebar */}
        <TabsList className="grid grid-cols-1 h-auto w-64 gap-y-[1px] p-0 bg-transparent rounded overflow-hidden">
          {tabs.map((tab) => (
            <TabsTrigger 
              key={tab.value}
              value={tab.value} 
              className={cn("justify-start gap-3 py-3 px-4 border-s-4 border-transparent data-[state=active]:border-primary data-[state=active]:bg-primary/10 data-[state=active]:text-primary")}
            >
              {tab.icon}
              {tab.name}
            </TabsTrigger>
          ))}
        </TabsList>
        
        {/* Content Area */}
        <div className="flex-1 w-full">
          {/* STORE INFORMATION */}
          <TabsContent value="information" className="mt-0 max-w-2xl">
            <StoreInformationForm 
            store={store} 
            storeId={storeId} 
            onUpdate={handleStoreUpdate}
            />
          </TabsContent>
          
          {/* COURIERS */}
          <TabsContent value="courier" className="mt-0 max-w-2xl">
            COURIERS
          </TabsContent>
          
          {/* MEMBERSHIP */}
          <TabsContent value="membership" className="mt-0">
            MEMBERSHIP
          </TabsContent>
          
          <TabsContent value="notifications" className="mt-0">
            <Card>
              <CardHeader>
                <CardTitle>Notification Preferences</CardTitle>
                <CardDescription>
                  Configure how you receive notifications and alerts
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-medium">Email Notifications</h3>
                      <p className="text-sm text-muted-foreground">Receive updates via email</p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-medium">SMS Notifications</h3>
                      <p className="text-sm text-muted-foreground">Receive updates via SMS</p>
                    </div>
                    <Switch />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-medium">Push Notifications</h3>
                      <p className="text-sm text-muted-foreground">Receive push notifications</p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                </div>
                <div className="flex gap-3 pt-4">
                  <Button>Save Preferences</Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="billing" className="mt-0">
            <Card>
              <CardHeader>
                <CardTitle>Billing & Payments</CardTitle>
                <CardDescription>
                  Manage your billing information and payment methods
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="p-4 rounded-lg border bg-muted/50">
                    <h3 className="font-medium mb-2">Payment Method</h3>
                    <p className="text-sm text-muted-foreground">•••• •••• •••• 4242</p>
                  </div>
                  <div className="p-4 rounded-lg border bg-muted/50">
                    <h3 className="font-medium mb-2">Billing Address</h3>
                    <p className="text-sm text-muted-foreground">123 Main St, Dhaka, Bangladesh</p>
                  </div>
                </div>
                <div className="flex gap-3 pt-4">
                  <Button>Update Payment</Button>
                  <Button variant="outline">Download Invoice</Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </div>
      </Tabs>
    )
}

export default PageContent;