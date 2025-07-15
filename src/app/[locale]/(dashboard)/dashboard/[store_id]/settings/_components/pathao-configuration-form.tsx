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
import { useCourierValidation } from '@/app/[locale]/hooks/useCourierValidation';
import { updateStoreSettings } from '@/app/[locale]/actions/storeSettingsActions';
import { z } from 'zod';
import { useSession } from 'next-auth/react';

const pathaoConfigSchema = z.object({
  pathao_client_id: z.string().optional(),
  pathao_client_secret: z.string().optional(),
  pathao_grant_type: z.string().optional(),
  pathao_username: z.string().optional(),
  pathao_password: z.string().optional(),
});

type PathaoConfigFormData = z.infer<typeof pathaoConfigSchema>;

interface PathaoConfigurationFormProps {
  store: StoreEntityData | null;
  storeId: number;
  onUpdate: () => void;
}

const PathaoConfigurationForm = ({ store, storeId, onUpdate }: PathaoConfigurationFormProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const { mutateStore } = useStoreById(storeId);
  const { data: session } = useSession();
  
  // Get store info from Redux (pre-fetched by page wrapper)
  const storeInfo = useSelector((state: RootState) => state.storeSettings.storeInfo);

  // Use Redux data if available, otherwise fall back to store prop
  const storeData = (storeInfo?.data?.store || storeInfo) ?? store;

  // Courier validation hook
  const {
    pathaoValidation,
    validatePathao,
    resetPathaoValidation,
  } = useCourierValidation(storeId);

  const dispatch = useDispatch<AppDispatch>();

  const form = useForm<PathaoConfigFormData>({
    resolver: zodResolver(pathaoConfigSchema),
    defaultValues: {
      pathao_client_id: storeData?.pathao_client_id || '',
      pathao_client_secret: storeData?.pathao_client_secret || '',
      pathao_grant_type: storeData?.pathao_grant_type || '',
      pathao_username: storeData?.pathao_username || '',
      pathao_password: storeData?.pathao_password || '',
    },
  });

  // Update form when Redux data changes
  useEffect(() => {
    if (storeData) {
      form.reset({
        pathao_client_id: storeData.pathao_client_id || '',
        pathao_client_secret: storeData.pathao_client_secret || '',
        pathao_grant_type: storeData.pathao_grant_type || '',
        pathao_username: storeData.pathao_username || '',
        pathao_password: storeData.pathao_password || '',
      });
    }
  }, [storeData, form]);

  // Only one button: validate then save
  const onSubmit = async (data: PathaoConfigFormData) => {
    setIsLoading(true);
    try {
      // 1. Validate credentials
      const isValid = await validatePathao(
        data.pathao_client_id || '',
        data.pathao_client_secret || '',
        data.pathao_username || '',
        data.pathao_password || ''
      );
      if (!isValid) {
        setIsLoading(false);
        return; // Do not save if not valid
      }
      
      // Get ownerId from session or store data
      const ownerId = session?.user?.id || storeData?.owner_id || storeData?.ownerId;
      
      if (!ownerId) {
        toast.error('Unable to identify store owner');
        return;
      }
      
      // 2. Save if valid using API route
      const response = await fetch(`/api/stores/${storeId}/settings`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          pathao_client_id: data.pathao_client_id,
          pathao_client_secret: data.pathao_client_secret,
          pathao_grant_type: data.pathao_grant_type,
          pathao_username: data.pathao_username,
          pathao_password: data.pathao_password,
        }),
      });

      const result = await response.json();
      
      if (result.success) {
        toast.success('Pathao configuration updated successfully');
        onUpdate();
        resetPathaoValidation();
      } else {
        toast.error(result.error || 'Failed to update Pathao configuration');
      }
    } catch (error) {
      console.error('Error updating Pathao configuration:', error);
      toast.error('Failed to update Pathao configuration');
    } finally {
      setIsLoading(false);
    }
  };

  const getValidationBadge = () => {
    if (pathaoValidation.isValidating || isLoading) {
      return <Badge variant="secondary" className="ml-2"><Icons.loader className="h-3 w-3 animate-spin mr-1" />Validating...</Badge>;
    }
    if (pathaoValidation.isValid === true) {
      return <Badge variant="default" className="ml-2 bg-green-500"><Icons.check className="h-3 w-3 mr-1" />Valid</Badge>;
    }
    if (pathaoValidation.isValid === false) {
      return <Badge variant="destructive" className="ml-2"><Icons.close className="h-3 w-3 mr-1" />Invalid</Badge>;
    }
    return null;
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-6 h-6 bg-blue-500 rounded-md flex items-center justify-center">
            <Icons.package className="w-3 h-3 text-white" />
          </div>
          <h3 className="text-lg font-semibold">Pathao</h3>
        </div>
        {getValidationBadge()}
      </div>
      {pathaoValidation.error && (
        <div className="p-3 bg-red-500/10 border border-red-500/20 rounded text-red-500 text-sm">
          {pathaoValidation.error}
        </div>
      )}
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="pathao_client_id"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Client ID</FormLabel>
                  <FormControl>
                    <Input 
                      className="bg-card"
                      placeholder="Enter Pathao client ID" 
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="pathao_client_secret"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Client Secret</FormLabel>
                  <FormControl>
                    <Input 
                      className="bg-card"
                      type="password"
                      placeholder="Enter Pathao client secret" 
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
            <FormField
              control={form.control}
              name="pathao_grant_type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Grant Type</FormLabel>
                  <FormControl>
                    <Input 
                      className="bg-card"
                      placeholder="password" 
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="pathao_username"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Username</FormLabel>
                  <FormControl>
                    <Input 
                      className="bg-card"
                      placeholder="Enter Pathao username" 
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="pathao_password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Password</FormLabel>
                  <FormControl>
                    <Input 
                      className="bg-card"
                      type="password"
                      placeholder="Enter Pathao password" 
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          <div className="flex gap-2">
            <Button type="submit" disabled={isLoading || pathaoValidation.isValidating} className="w-auto">
              {isLoading || pathaoValidation.isValidating ? (
                <>
                  <Icons.loader className="mr-2 h-4 w-4 animate-spin" />
                  Validating & Updating...
                </>
              ) : (
                'Update Pathao Configuration'
              )}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
};

export default PathaoConfigurationForm; 