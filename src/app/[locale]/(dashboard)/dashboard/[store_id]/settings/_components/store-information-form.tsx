'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import CustomCard from '@/components/common/custom-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Icons } from '@/components/icons';
import { StoreEntityData } from '@/app/[locale]/types';
import { useStoreById } from '@/app/[locale]/hooks/useStore';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '@/store';
import { updateStoreSettings } from '@/app/[locale]/actions/storeSettingsActions';
import { z } from 'zod';
import { useSession } from 'next-auth/react';

const storeInfoSchema = z.object({
  name: z.string().min(1, 'Store name is required'),
  url: z.string().min(1, 'Store URL is required').refine((value) => {
    // Accept both full URLs and domains
    const urlPattern = /^https?:\/\/.+/;
    const domainPattern = /^[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;
    
    return urlPattern.test(value) || domainPattern.test(value);
  }, 'Please enter a valid URL or domain (e.g., example.com or https://example.com)'),
});

type StoreInfoFormData = z.infer<typeof storeInfoSchema>;

interface StoreInformationFormProps {
  store: StoreEntityData | null;
  storeId: number;
  onUpdate: () => void;
}

const StoreInformationForm = ({ store, storeId, onUpdate }: StoreInformationFormProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const { mutateStore } = useStoreById(storeId);
  const { data: session } = useSession();
  
  // Get store info from Redux (pre-fetched by page wrapper)
  const storeInfo = useSelector((state: RootState) => state.storeSettings.storeInfo);
  console.log('storeInfo from Redux:', storeInfo);

  // Use Redux data if available, otherwise fall back to store prop
  const currentStore = storeInfo || store;

  const form = useForm<StoreInfoFormData>({
    resolver: zodResolver(storeInfoSchema),
    defaultValues: {
      name: currentStore?.name || '',
      url: currentStore?.url || '',
    },
  });

  // Update form when Redux data changes
  useEffect(() => {
    const store = storeInfo?.data?.store || storeInfo; // fallback for both structures
    if (store) {
      form.reset({
        name: store.name || '',
        url: store.url || '',
      });
    }
  }, [storeInfo, form]);

  const dispatch = useDispatch<AppDispatch>();

  const onSubmit = async (data: StoreInfoFormData) => {
    setIsLoading(true);
    try {
      // Process the URL to ensure it's stored as domain
      let processedData = { ...data };
      if (data.url) {
        const urlPattern = /^https?:\/\/.+/;
        if (urlPattern.test(data.url)) {
          const url = new URL(data.url.startsWith('http') ? data.url : `https://${data.url}`);
          processedData.url = url.hostname;
        } else {
          processedData.url = data.url;
        }
      }
      
      // Get ownerId from session or store data
      const ownerId = session?.user?.id || currentStore?.owner_id || currentStore?.ownerId;
      
      if (!ownerId) {
        toast.error('Unable to identify store owner');
        return;
      }
      
      // Use Redux action instead of fetch
      const result = await dispatch(updateStoreSettings({ 
        storeId, 
        settings: processedData, 
        ownerId: Number(ownerId) 
      })).unwrap();
      
      if (result.success) {
        toast.success('Store information updated successfully');
        onUpdate();
      } else {
        toast.error(result.error || 'Failed to update store information');
      }
    } catch (error) {
      console.error('Error updating store information:', error);
      toast.error('Failed to update store information');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <CustomCard>
      <CardHeader className='p-4 xl:p-6'>
        <CardTitle className="text-xl font-medium uppercase text-success-foreground">
          Store Information
        </CardTitle>
        <CardDescription className="text-success-foreground/80">Update your store details</CardDescription>
      </CardHeader>
      <CardContent className='border-t border-white/10 p-4 xl:p-6'>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-success-foreground">Store Name</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Enter store name" 
                      {...field} 
                      className="text-black bg-white"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="url"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-success-foreground">Store URL</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="example.com or https://example.com" 
                      {...field} 
                      className="text-black bg-white"
                    />
                  </FormControl>
                  <FormMessage />
                  <p className="text-sm text-success-foreground/70">
                    Enter your domain (e.g., example.com) or full URL (e.g., https://example.com)
                  </p>
                </FormItem>
              )}
            />
            
            <Button type="submit" disabled={isLoading} className="w-full">
              {isLoading ? (
                <>
                  <Icons.loader className="mr-2 h-4 w-4 animate-spin" />
                  Updating...
                </>
              ) : (
                'Update Store Information'
              )}
            </Button>
          </form>
        </Form>
      </CardContent>
    </CustomCard>
  );
};

export default StoreInformationForm; 