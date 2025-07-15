'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Badge } from '@/components/ui/badge';
import { Icons } from '@/components/icons';
import { StoreEntityData } from '@/app/[locale]/types';
import { useStoreById } from '@/app/[locale]/hooks/useStore';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '@/store';
import { updateCourierConfiguration } from '@/app/[locale]/actions/storeActions';
import { useCourierValidation } from '@/app/[locale]/hooks/useCourierValidation';
import { z } from 'zod';
import { useSession } from 'next-auth/react';

const steadfastConfigSchema = z.object({
  steadfast_apikey: z.string().optional(),
  steadfast_secretkey: z.string().optional(),
});

type SteadfastConfigFormData = z.infer<typeof steadfastConfigSchema>;

interface SteadfastConfigurationFormProps {
  store: StoreEntityData | null;
  storeId: number;
  onUpdate: () => void;
}

const SteadfastConfigurationForm = ({ store, storeId, onUpdate }: SteadfastConfigurationFormProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const { mutateStore } = useStoreById(storeId);
  const { data: session } = useSession();
  
  // Get store info from Redux (pre-fetched by page wrapper)
  const storeInfo = useSelector((state: RootState) => state.storeSettings.storeInfo);

  // Use Redux data if available, otherwise fall back to store prop
  const storeData = (storeInfo?.data?.store || storeInfo) ?? store;

  // Courier validation hook
  const {
    steadfastValidation,
    validateSteadfast,
    resetSteadfastValidation,
  } = useCourierValidation(storeId);

  const dispatch = useDispatch<AppDispatch>();

  const form = useForm<SteadfastConfigFormData>({
    resolver: zodResolver(steadfastConfigSchema),
    defaultValues: {
      steadfast_apikey: storeData?.steadfast_apikey || '',
      steadfast_secretkey: storeData?.steadfast_secretkey || '',
    },
  });

  // Update form when Redux data changes
  useEffect(() => {
    if (storeData) {
      form.reset({
        steadfast_apikey: storeData.steadfast_apikey || '',
        steadfast_secretkey: storeData.steadfast_secretkey || '',
      });
    }
  }, [storeData, form]);

  // Only one button: validate then save
  const onSubmit = async (data: SteadfastConfigFormData) => {
    setIsLoading(true);
    try {
      // 1. Validate credentials and get balance
      const isValid = await validateSteadfast(data.steadfast_apikey || '', data.steadfast_secretkey || '');
      
      if (!isValid) {
        // Reset form and show error
        form.reset({
          steadfast_apikey: '',
          steadfast_secretkey: '',
        });
        toast.error('Invalid Steadfast credentials. Please check your API key and secret key.');
        setIsLoading(false);
        return; // Do not save if not valid
      }
      
      // If validation is successful, proceed to save
      // The balance check is already done in the validation process
      
      // 2. Save to database if validation successful
      const result = await updateCourierConfiguration(storeId, {
        steadfast_apikey: data.steadfast_apikey,
        steadfast_secretkey: data.steadfast_secretkey,
      });
      
      if (result.success) {
        toast.success('Steadfast configuration updated successfully');
        onUpdate();
        resetSteadfastValidation();
      } else {
        toast.error(result.error || 'Failed to update Steadfast configuration');
      }
    } catch (error) {
      console.error('Error updating Steadfast configuration:', error);
      toast.error('Failed to update Steadfast configuration');
    } finally {
      setIsLoading(false);
    }
  };

  const getValidationBadge = () => {
    if (steadfastValidation.isValidating || isLoading) {
      return <Badge variant="secondary" className="ml-2"><Icons.loader className="h-3 w-3 animate-spin mr-1" />Validating...</Badge>;
    }
    if (steadfastValidation.isValid === true) {
      return <Badge variant="default" className="ml-2 bg-green-500"><Icons.check className="h-3 w-3 mr-1" />Valid</Badge>;
    }
    if (steadfastValidation.isValid === false) {
      return <Badge variant="destructive" className="ml-2"><Icons.close className="h-3 w-3 mr-1" />Invalid</Badge>;
    }
    return null;
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-6 h-6 bg-orange-500 rounded-md flex items-center justify-center">
            <Icons.package className="w-3 h-3 text-white" />
          </div>
          <h3 className="text-lg font-semibold">Steadfast</h3>
        </div>
        {getValidationBadge()}
      </div>
      {steadfastValidation.error && (
        <div className="p-3 bg-red-500/10 border border-red-500/20 rounded text-red-500 text-sm">
          {steadfastValidation.error}
        </div>
      )}
      {steadfastValidation.balance !== undefined && (
        <div className="p-3 bg-green-500/10 border border-green-500/20 rounded text-green-500 text-sm">
          Current Balance: {steadfastValidation.balance}
        </div>
      )}
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="steadfast_apikey"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>API Key</FormLabel>
                  <FormControl>
                    <Input 
                      className="bg-card"
                      type="password"
                      placeholder="Enter Steadfast API key" 
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="steadfast_secretkey"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Secret Key</FormLabel>
                  <FormControl>
                    <Input 
                      className="bg-card"
                      type="password"
                      placeholder="Enter Steadfast secret key" 
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <div className="flex gap-2">
            <Button type="submit" disabled={isLoading || steadfastValidation.isValidating} className="w-auto">
              {isLoading || steadfastValidation.isValidating ? (
                <>
                  <Icons.loader className="mr-2 h-4 w-4 animate-spin" />
                  Validating...
                </>
              ) : (
                'Configure'
              )}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
};

export default SteadfastConfigurationForm; 