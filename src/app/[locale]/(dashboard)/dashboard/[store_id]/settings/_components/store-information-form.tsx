'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Icons } from '@/components/icons';
import { StoreEntityData } from '@/app/[locale]/types';
import { useStoreById } from '@/app/[locale]/hooks/useStore';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '@/store';
import { updateStoreInformation } from '@/app/[locale]/actions/storeActions';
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
}).transform((data) => {
  // Normalize URL to always be a full URL
  let normalizedUrl = data.url;
  if (!normalizedUrl.startsWith('http://') && !normalizedUrl.startsWith('https://')) {
    normalizedUrl = `https://${normalizedUrl}`;
  }
  return { ...data, url: normalizedUrl };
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
      // Data is already normalized by the schema transform
      const processedData = { ...data };
      
      // Use database action to update store information
      const result = await updateStoreInformation(storeId, processedData);
      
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
    <div className="space-y-4">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Store Name</FormLabel>
                <FormControl>
                  <Input 
                    className='bg-card'
                    placeholder="Enter store name" 
                    {...field} 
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
                <FormLabel>Store URL</FormLabel>
                <FormControl>
                  <Input 
                    className='bg-card'
                    placeholder="example.com or https://example.com" 
                    {...field} 
                  />
                </FormControl>
                <FormMessage />
                <p className="text-sm text-muted-foreground">
                  Enter your domain (e.g., example.com) or full URL (e.g., https://example.com)
                </p>
              </FormItem>
            )}
          />
          
                      <Button type="submit" disabled={isLoading} className="w-auto">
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
    </div>
  );
};

export default StoreInformationForm; 