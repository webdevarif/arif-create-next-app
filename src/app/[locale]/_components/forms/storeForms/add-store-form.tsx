import React, { useTransition } from 'react';
import { CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import CustomCard from '@/components/common/custom-card';
import { Form, FormControl, FormItem, FormField, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { addStoreFormSchema, AddStoreFormSchemaType } from '@/types/storeTypes';
import { useLocale } from 'next-intl';
import { Button } from '@/components/ui/button';
import { useStore } from '@/hooks/useStore';
import { toast } from 'sonner';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { IconAlertCircle } from '@tabler/icons-react';

const AddStoreForm = () => {
    const [isPending, startTransition] = useTransition();
    const { createStore, isCreating, createError, resetCreate } = useStore();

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
                    toast.success("Site added successfully!");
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
                <h2 className="text-xl font-medium uppercase">Add Store</h2>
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
                                <FormControl>
                                    <Input
                                        {...field}
                                        disabled={isPending || isCreating}
                                        type='url'
                                        placeholder='https://www.example.com'
                                        className='w-full text-black bg-white'
                                    />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <div>
                        <Button variant='primary' className='w-full w-[150px]' disabled={isPending || isCreating || !form.formState.isValid}>
                            { (isPending || isCreating) ? 'Adding store...' : 'Add Store' }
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