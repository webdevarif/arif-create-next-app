'use client';
import React, { useTransition, useState, useEffect } from 'react';
import { CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import CustomCard from '@/components/common/custom-card';
import { Form, FormControl, FormItem, FormField, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { addCustomerFormSchema, AddCustomerFormSchemaType, CustomerData, StoreEntityData } from '@/app/[locale]/types';
import { Button } from '@/components/ui/button';
import { useCustomer, usePhoneValidation } from '@/app/[locale]/hooks/useCustomer';
import { toast } from 'sonner';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { IconAlertCircle, IconLoader, IconCheck, IconX } from '@tabler/icons-react';
import { Textarea } from '@/components/ui/textarea';
import { DistrictSelect } from '@/app/[locale]/_components/forms/orderForms/select-district';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface AddCustomerFormProps {
    store: StoreEntityData | null;
    onSuccess?: () => void;
}

const AddCustomerForm = ({ store, onSuccess }: AddCustomerFormProps) => {
    const [isPending, startTransition] = useTransition();
    const storeId = store?.id ? Number(store.id) : null;

    // Use the new phone validation hook
    const { validatePhone, isValidating, isValid, isAvailable, error: validationError } = usePhoneValidation(storeId);

    const { createCustomer, isCreating, createError, resetCreate } = useCustomer(storeId || undefined);

    const form = useForm<AddCustomerFormSchemaType>({
        resolver: zodResolver(addCustomerFormSchema),
        mode: "onChange",
        defaultValues: {
            name: "",
            phone: "",
            email: "",
            billing_address: "",
            billing_state: "",
        },
    });

    // Phone validation state
    const [phoneValidation, setPhoneValidation] = useState({
        isValidating: false,
        isValid: null as boolean | null,
        message: ''
    });

    // Don't allow submit if phone is invalid
    const isFormValid = form.formState.isValid && 
        form.watch('name')?.trim() && 
        form.watch('phone')?.trim() && 
        form.watch('billing_address')?.trim() && 
        form.watch('billing_state')?.trim() &&
        phoneValidation.isValid !== false;

    const phoneValue = form.watch('phone');

    // Phone number validation using the new hook
    useEffect(() => {
        const timeoutId = setTimeout(() => {
            if (phoneValue && phoneValue.length >= 10) {
                validatePhone(phoneValue);
            } else {
                setPhoneValidation({
                    isValidating: false,
                    isValid: null,
                    message: ''
                });
            }
        }, 500);

        return () => clearTimeout(timeoutId);
    }, [phoneValue, validatePhone]);

    // Update phone validation state when hook state changes
    useEffect(() => {
        setPhoneValidation({
            isValidating,
            isValid: isValid && isAvailable,
            message: validationError || (isValid && isAvailable ? 'Can add customer' : 'Customer with this phone number already exists')
        });
    }, [isValidating, isValid, isAvailable, validationError]);

    const onSubmit = async (values: AddCustomerFormSchemaType) => {
        resetCreate();
        startTransition(async () => {
            try {
                // Convert empty email string to undefined
                const formData = {
                    ...values,
                    email: values.email?.trim() || undefined,
                };
                
                const result = await createCustomer(formData);
                if (result) {
                    toast.success("Customer added successfully!");
                    form.reset();
                    setPhoneValidation({
                        isValidating: false,
                        isValid: null,
                        message: ''
                    });
                    onSuccess?.(); // Call the success callback
                }
            } catch (error) {
                if (error instanceof Error) {
                    toast.error(error.message);
                }
            }
        });
    };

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
                <h2 className="text-xl font-medium uppercase">Add Customer</h2>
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
                                    <div className="relative">
                                        <Input
                                            {...field}
                                            disabled={isPending}
                                            type='text'
                                            placeholder='Phone Number (e.g. 1234567890)'
                                            className='w-full text-black bg-white pr-10'
                                        />
                                        <div className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex items-center">
                                            {phoneValidation.isValidating && (
                                                <IconLoader className="h-4 w-4 animate-spin text-gray-500" />
                                            )}
                                            {!phoneValidation.isValidating && phoneValidation.isValid === true && (
                                                <TooltipProvider>
                                                    <Tooltip>
                                                        <TooltipTrigger>
                                                            <IconCheck className="h-4 w-4 text-green-500" />
                                                        </TooltipTrigger>
                                                        <TooltipContent>
                                                            <p>Can add as customer</p>
                                                        </TooltipContent>
                                                    </Tooltip>
                                                </TooltipProvider>
                                            )}
                                            {!phoneValidation.isValidating && phoneValidation.isValid === false && (
                                                <TooltipProvider>
                                                    <Tooltip>
                                                        <TooltipTrigger>
                                                            <IconX className="h-4 w-4 text-red-500" />
                                                        </TooltipTrigger>
                                                        <TooltipContent>
                                                            <p>Customer with this phone number already exists</p>
                                                        </TooltipContent>
                                                    </Tooltip>
                                                </TooltipProvider>
                                            )}
                                        </div>
                                    </div>
                                </FormControl>
                                <FormMessage />
                                {phoneValidation.message && !phoneValidation.isValid && (
                                    <p className={`text-xs text-red-600`}>
                                        {phoneValidation.message}
                                    </p>
                                )}
                            </FormItem>
                        )}
                    />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="col-span-1">
                            <FormField
                                control={form.control}
                                name="name"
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
                                        placeholder='Email (optional)'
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
                                    <DistrictSelect
                                        store={store && store.id ? { id: store.id.toString(), url: store.url, api_key: store.api_key } : null}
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
                        <Button
                            variant='primary'
                            className='w-full w-[150px]'
                            type="submit"
                            disabled={isPending || !isFormValid}
                        >
                            {isPending ? 'Adding customer...' : 'Add Customer'}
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