import React, { useTransition } from 'react';
import { Form, FormControl, FormItem, FormField, FormMessage, FormLabel } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { addStoreFormSchema, AddStoreFormSchemaType } from '@/app/[locale]/types/schemas';
import { Button } from '@/components/ui/button';
import { useStore } from '@/app/[locale]/hooks/useStore';
import { toast } from 'sonner';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { IconAlertCircle } from '@tabler/icons-react';
import { useTranslations } from 'next-intl';
import { useDispatch } from 'react-redux';
import { AppDispatch } from '@/store';
import { fetchStores } from '@/store/storeSlice';
import { useSession } from 'next-auth/react';

interface AddStoreFormProps {
    onSuccess?: () => void;
}

const AddStoreForm = ({ onSuccess }: AddStoreFormProps) => {
    const [isPending, startTransition] = useTransition();
    const { createStore, isCreating, createError, resetCreate, mutateStores } = useStore();
    const t = useTranslations('Store');
    const dispatch = useDispatch<AppDispatch>();
    const { data: session } = useSession();

    const form = useForm<AddStoreFormSchemaType>({
        resolver: zodResolver(addStoreFormSchema),
        defaultValues: {
            url: "",
            name: "",
        },
    });

    const onSubmit = async (values: AddStoreFormSchemaType) => {
        // Reset any previous errors
        resetCreate();

        startTransition(async () => {
            try {
                const result = await createStore({ url: values.url, name: values.name || undefined });
                
                if (result) {
                    toast.success(t('success'));
                    form.reset();
                    
                    // Refresh both SWR and Redux data
                    if (mutateStores) {
                        await mutateStores();
                    }
                    
                    if (session?.user?.id) {
                        try {
                            await dispatch(fetchStores(parseInt(session.user.id, 10)));
                        } catch (error) {
                            console.error('Failed to refresh Redux stores:', error);
                        }
                    }
                    
                    // Call onSuccess callback if provided
                    onSuccess?.();
                }
            } catch (error) {
                // Error is already handled by SWR, but we can show it in toast as well
                if (error instanceof Error) {
                    toast.error(error.message);
                }
            }
        });        
    }

    // Display error if exists
    React.useEffect(() => {
        if (createError) {
            toast.error(createError.message);
        }
    }, [createError]);

    return (
        <div className="space-y-6">
            {/* Error Display */}
            {createError && (
                <Alert variant="destructive">
                    <IconAlertCircle className="h-4 w-4" />
                    <AlertDescription>
                        {createError.message}
                    </AlertDescription>
                </Alert>
            )}

            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <FormField
                        control={form.control}
                        name="url"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>{t('urlLabel')}</FormLabel>
                                <FormControl>
                                    <Input
                                        {...field}
                                        disabled={isPending || isCreating}
                                        type='url'
                                        placeholder={t('urlPlaceholder')}
                                        className='w-full'
                                    />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    
                    <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>{t('nameLabel')}</FormLabel>
                                <FormControl>
                                    <Input
                                        {...field}
                                        disabled={isPending || isCreating}
                                        type='text'
                                        placeholder={t('nameLabel')}
                                        className='w-full'
                                    />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    
                    <Button 
                        type="submit"
                        className='w-full' 
                        disabled={isPending || isCreating || !form.formState.isValid}
                    >
                        { (isPending || isCreating) ? t('adding') : t('add') }
                    </Button>
                </form>
            </Form>
        </div>
    );
};

export default AddStoreForm;