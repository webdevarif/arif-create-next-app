import React, { useTransition } from 'react';
import { CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import CustomCard from '@/components/common/custom-card';
import { Form, FormControl, FormItem, FormField, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { addCustomerFormSchema, AddCustomerFormSchemaType, CustomerData } from '@/types/customerTypes';
import { Button } from '@/components/ui/button';
import { useStore } from '@/hooks/useStore';
import { toast } from 'sonner';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { IconAlertCircle } from '@tabler/icons-react';
import { Store } from '@/types/storeTypes';
import { Textarea } from '@/components/ui/textarea';
import { StateSelect } from '../orderForms/select-district';

const AddCustomerForm = ({ store }: { store: Store | null }) => {
    const [isPending, startTransition] = useTransition();
    // const { createStore, isCreating, createError, resetCreate } = useStore();

    const form = useForm<AddCustomerFormSchemaType>({
        resolver: zodResolver(addCustomerFormSchema),
        defaultValues: {
            first_name: "",
            last_name: "",
            phone: "",
            email: "",
            billing_address: "",
            billing_state: "",
            store_id: store?.id || 0,
        },
    });

    const onSubmit = async (values: AddCustomerFormSchemaType) => {
        // Reset any previous errors
        // resetCreate();

        startTransition(async () => {
            console.log(values);
            // try {
            //     const result = await createStore({ url: values.url, name: values.name || undefined });
                
            //     if (result) {
            //         toast.success("Site added successfully!");
            //         form.reset();
            //     }
            // } catch (error) {
            //     // Error is already handled by SWR, but we can show it in toast as well
            //     if (error instanceof Error) {
            //         toast.error(error.message);
            //     }
            // }
        });        
    }

    // // Display error if exists
    // React.useEffect(() => {
    //     if (createError) {
    //         toast.error(createError.message);
    //     }
    // }, [createError]);

  return (
    <CustomCard>
        <CardHeader className='p-4 xl:p-6'>
            <CardTitle>
                <h2 className="text-xl font-medium uppercase">Add Customer</h2>
            </CardTitle>
        </CardHeader>
        <CardContent className='border-t border-white/10 p-4 xl:p-6'>

        {/* Error Display */}
        {/* {createError && (
            <Alert variant="destructive" className="mb-4">
                <IconAlertCircle className="h-4 w-4" />
                <AlertDescription>
                    {createError.message}
                </AlertDescription>
            </Alert>
        )} */}

        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-6 w-full max-w-[500px]"
            >
                <div className="space-y-4"> 
                    
                <div className="space-y-4">
                    <FormField
                        control={form.control}
                        name="phone"
                        render={({ field }) => (
                            <FormItem className='w-full'>
                                <FormControl>
                                    <Input
                                        {...field}
                                        disabled={isPending}
                                        type='text'
                                        placeholder='Phone Number (e.g. 1234567890)'
                                        className='w-full text-black bg-white'
                                    />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="col-span-1">
                            <FormField
                                control={form.control}
                                name="first_name"
                                render={({ field }) => (
                                    <FormItem className='w-full'>
                                        <FormControl>
                                            <Input
                                                {...field}
                                                disabled={isPending}
                                                type='text'
                                                placeholder='First Name'
                                                className='w-full text-black bg-white'
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>
                        <div className="col-span-1">
                            <FormField
                                control={form.control}
                                name="last_name"
                                render={({ field }) => (
                                    <FormItem className='w-full'>
                                        <FormControl>
                                            <Input
                                                {...field}
                                                disabled={isPending}
                                                type='text'
                                                placeholder='Last Name'
                                                className='w-full text-black bg-white'
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>
                    </div>
                    <FormField
                        control={form.control}
                        name="email"
                        render={({ field }) => (
                            <FormItem className='w-full'>
                                <FormControl>
                                    <Input
                                        {...field}
                                        disabled={isPending}
                                        type='email'
                                        placeholder='Email'
                                        className='w-full text-black bg-white'
                                    />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="billing_address"
                        render={({ field }) => (
                            <FormItem className='w-full'>
                                <FormControl>
                                    <Textarea
                                        {...field}
                                        disabled={isPending}
                                        placeholder='Billing Address'
                                        className='w-full text-black bg-white'
                                        rows={4}
                                    />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="billing_state"
                        render={({ field }) => (
                            <FormItem className='w-full'>
                                <FormControl>
                                    {/* <Input 
                                        {...field}
                                        disabled={isPending}
                                        type='text'
                                        placeholder='Billing State'
                                        className='w-full text-black bg-white'
                                    /> */}
                                    <StateSelect
                                        store={store ? { id: store.id.toString(), url: store.url, api_key: store.api_key } : null}
                                        onSelect={state => {
                                            form.setValue(`billing_state`, state ? state.label : "")
                                        }}
                                        value={field.value ? { label: field.value, value: field.value } : null}
                                  />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <div>
                        <Button variant='primary' className='w-full w-[150px]' disabled={isPending || !form.formState.isValid}>
                            { (isPending) ? 'Adding customer...' : 'Add Customer' }
                        </Button>
                    </div>
                </div>
            </form>
        </Form>

        </CardContent>
    </CustomCard>
  )
}

export default AddCustomerForm;