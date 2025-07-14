import React, { useTransition } from 'react';
import { CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import CustomCard from '@/components/common/custom-card';
import { Form, FormControl, FormItem, FormField, FormMessage, FormLabel } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { addStoreFormSchema, AddStoreFormSchemaType } from '@/app/[locale]/types/schemas';
import { useLocale } from 'next-intl';
import { Button } from '@/components/ui/button';
import { useStore } from '@/app/[locale]/hooks/useStore';
import { toast } from 'sonner';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { IconAlertCircle } from '@tabler/icons-react';
import { useTranslations } from 'next-intl';

const AddStoreForm = () => {
    const [isPending, startTransition] = useTransition();
    const { createStore, isCreating, createError, resetCreate } = useStore();
    const t = useTranslations('Store');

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
    <CustomCard>
        <CardHeader className='p-4 xl:p-6'>
            <CardTitle>
                <h2 className="text-xl font-medium uppercase">{t('add')}</h2>
            </CardTitle>
        </CardHeader>
        <CardContent className='border-t border-white/10 p-4 xl:p-6'>

        {/* Error Display */}
        {createError && (
            <Alert variant="destructive" className="mb-4">
                <IconAlertCircle className="h-4 w-4" />
                <AlertDescription>
                    {createError.message}
                </AlertDescription>
            </Alert>
        )}

        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-6"
            >
                <div className="flex gap-4 items-start pb-2"> 
                    <FormField
                        control={form.control}
                        name="url"
                        render={({ field }) => (
                            <FormItem className='w-full'>
                                <FormLabel>{t('urlLabel')}</FormLabel>
                                <FormControl>
                                    <Input
                                        {...field}
                                        disabled={isPending || isCreating}
                                        type='url'
                                        placeholder={t('urlPlaceholder')}
                                        className='w-full text-black bg-white'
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
                            <FormItem className='w-full'>
                                <FormLabel>{t('nameLabel')}</FormLabel>
                                <FormControl>
                                    <Input
                                        {...field}
                                        disabled={isPending || isCreating}
                                        type='text'
                                        placeholder={t('nameLabel')}
                                        className='w-full text-black bg-white'
                                    />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <div>
                        <Button variant='primary' className='w-full w-[150px]' disabled={isPending || isCreating || !form.formState.isValid}>
                            { (isPending || isCreating) ? t('adding') : t('add') }
                        </Button>
                    </div>
                </div>
            </form>
        </Form>

        </CardContent>
    </CustomCard>
  )
}

export default AddStoreForm;