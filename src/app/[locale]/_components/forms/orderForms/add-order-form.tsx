'use client';
import React, { useTransition, useState, useEffect } from 'react';
import { CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import CustomCard from '@/components/common/custom-card';
import { Form, FormControl, FormItem, FormField, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { StoreEntityData, addOrderFormSchema } from '@/app/[locale]/types';
import { Button } from '@/components/ui/button';
import { useAddOrder } from '@/app/[locale]/hooks/useOrder';
import { toast } from 'sonner';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Icons } from '@/components/icons';
import { Textarea } from '@/components/ui/textarea';
import { DistrictSelect } from './select-district';
import { CustomerSelect } from './select-customer';
import { Label } from '@/components/ui/label';
import { generateInvoiceId } from '@/app/[locale]/lib/utils';
import { useNProgressForm } from '@/app/[locale]/hooks/useNProgress';

interface AddOrderFormProps {
    store: StoreEntityData | null;
    onSuccess?: () => void;
}

type AddOrderFormSchemaType = typeof addOrderFormSchema._type;

const AddOrderForm = ({ store, onSuccess }: AddOrderFormProps) => {
    const [isPending, startTransition] = useTransition();
    const [selectedCustomer, setSelectedCustomer] = useState<any>(null);
    const storeId = store?.id ? Number(store.id) : null;

    const { trigger: addOrder, isMutating: isCreating, error: createError, reset: resetCreate } = useAddOrder();
    const { submitWithProgress } = useNProgressForm();

    const form = useForm<AddOrderFormSchemaType>({
        resolver: zodResolver(addOrderFormSchema),
        mode: "onChange",
        defaultValues: {
            name: "",
            phone: "",
            address: "",
            district: "",
            alternative_phone: "",
            email: "",
            invoice: "",
            item_description: "",
            order_notes: "",
            order_status: "processing",
            order_date: "",
            steadfast_status: "",
            steadfast_consignment_id: "",
            steadfast_tracking_code: "",
            pathao_status: "",
            pathao_consignment_id: "",
            pathao_tracking_code: "",
            origin: "",
            visitor_info: "",
            payment_method: "",
            transaction_id: "",
            payment_status: "",
            coupon_codes: "",
            discount_total: 0,
            tax_total: 0,
            total_amount: 0,
        },
    });

    // Handle customer selection
    const handleCustomerSelect = (customer: any) => {
        console.log('[AddOrderForm] Customer selected:', customer);
        setSelectedCustomer(customer);
        
        if (customer) {
            if (customer.isNew) {
                // New customer - populate with customer data but allow editing
                form.setValue('name', customer.name || '');
                form.setValue('phone', customer.phone || '');
                form.setValue('email', customer.email || '');
                // Don't set address and district for new customers - let them fill manually
            } else {
                // Existing customer - populate and make read-only
                form.setValue('name', customer.name || '');
                form.setValue('phone', customer.phone || '');
                form.setValue('email', customer.email || '');
                form.setValue('address', customer.address || '');
                form.setValue('district', customer.district || '');
            }
        } else {
            // No customer selected - clear all fields
            form.setValue('name', '');
            form.setValue('phone', '');
            form.setValue('email', '');
            form.setValue('address', '');
            form.setValue('district', '');
        }
    };

    // Don't allow submit if form is invalid
    const isFormValid = form.formState.isValid && 
                       selectedCustomer && // Must have a customer selected
                       form.watch('address')?.trim() && 
                       form.watch('district')?.trim() &&
                       form.watch('item_description')?.trim();

    const onSubmit = async (values: AddOrderFormSchemaType) => {
        if (!storeId) {
            toast.error("Store ID is missing. Please refresh the page and try again.");
            return;
        }

        if (!selectedCustomer) {
            toast.error("Please select or create a customer first.");
            return;
        }

        resetCreate();
        
        await submitWithProgress(
            async () => {
                const formData = {
                    ...values,
                    // Use customer data from selected customer
                    name: selectedCustomer.name,
                    phone: selectedCustomer.phone,
                    email: selectedCustomer.email?.trim() || undefined,
                    order_date: new Date(),
                    store_id: storeId,
                    // Generate invoice if not provided
                    invoice: values.invoice || generateInvoiceId('INV', storeId),
                    // Add customer information for new customers
                    customer_data: selectedCustomer?.isNew ? {
                        name: selectedCustomer.name,
                        phone: selectedCustomer.phone,
                        email: selectedCustomer.email,
                        address: values.address,
                        district: values.district
                    } : undefined,
                    customer_id: selectedCustomer?.customerId || undefined
                };
                
                return await addOrder({ data: formData, storeId });
            },
            {
                onSuccess: (result) => {
                    if (result) {
                        toast.success("Order added successfully!");
                        form.reset();
                        setSelectedCustomer(null);
                        onSuccess?.();
                    }
                },
                onError: (error) => {
                    toast.error(error.message);
                }
            }
        );
    };

    // Display error if exists
    React.useEffect(() => {
        if (createError) {
            toast.error(createError.message);
        }
    }, [createError]);

    // Check if customer fields should be read-only (existing customer selected)
    const isCustomerFromDatabase = selectedCustomer && !selectedCustomer.isNew;

  return (
    <CustomCard>
        <CardHeader className='p-4 xl:p-6'>
            <CardTitle>
                <h2 className="text-xl font-medium uppercase">Add Order</h2>
            </CardTitle>
        </CardHeader>
        <CardContent className='border-t border-white/10 p-4 xl:p-6'>

                {/* Error Display */}
                {createError && (
                    <Alert variant="destructive" className="mb-4">
                        <Icons.alertCircle className="h-4 w-4" />
                        <AlertDescription>
                            {createError.message}
                        </AlertDescription>
                    </Alert>
                )}

                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)}
                        className="space-y-6 w-full max-w-[800px]"
                    >
                        <div className="space-y-6">
                            
                            {/* Customer Selection */}
                            <div className="space-y-4">
                                <h3 className="text-lg font-semibold text-white">Customer Information</h3>
                                
                                <CustomerSelect
                                    store={store && store.id ? { id: store.id.toString(), url: store.url, api_key: store.api_key } : null}
                                    onSelect={handleCustomerSelect}
                                    selectedCustomer={selectedCustomer}
                                />
                            </div>

                            {/* Basic Order Information */}
                            <div className="space-y-4">
                                <h3 className="text-lg font-semibold text-white">Order Information</h3>
                                
                                <FormField
                                    control={form.control}
                                    name="alternative_phone"
                                    render={({ field }) => (
                                        <FormItem className='w-full'>
                                            <Label className="text-sm font-medium">Alternative Phone</Label>
                                            <FormControl>
                                                <Input
                                                    {...field}
                                                    disabled={isPending}
                                                    type='text'
                                                    placeholder='Alternative Phone (optional)'
                                                    className='w-full text-black bg-white'
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="address"
                                    render={({ field }) => (
                                        <FormItem className='w-full'>
                                            <Label className="text-sm font-medium">Delivery Address</Label>
                                            <FormControl>
                                                <Textarea
                                                    {...field}
                                                    disabled={isPending}
                                                    placeholder='Delivery Address'
                                                    className='w-full text-black bg-white'
                                                    rows={3}
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <div className="grid grid-cols-2 gap-4">
                                    <FormField
                                        control={form.control}
                                        name="district"
                                        render={({ field }) => (
                                            <FormItem className='w-full'>
                                                <FormControl>
                                                    <DistrictSelect
                                                        store={store && store.id ? { id: store.id.toString(), url: store.url, api_key: store.api_key } : null}
                                                        onSelect={district => {
                                                            form.setValue('district', district ? district.label : "");
                                                        }}
                                                        value={field.value ? { label: field.value, value: field.value } : null}
                                                    />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </div>

                                <FormField
                                    control={form.control}
                                    name="invoice"
                                    render={({ field }) => (
                                        <FormItem className='w-full'>
                                            <Label className="text-sm font-medium">Invoice Number</Label>
                                            <FormControl>
                                                <Input
                                                    {...field}
                                                    disabled={isPending}
                                                    type='text'
                                                    placeholder='Invoice Number (optional)'
                                                    className='w-full text-black bg-white'
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="item_description"
                                    render={({ field }) => (
                                        <FormItem className='w-full'>
                                            <Label className="text-sm font-medium">Item Description</Label>
                                            <FormControl>
                                                <Textarea
                                                    {...field}
                                                    disabled={isPending}
                                                    placeholder='Item Description'
                                                    className='w-full text-black bg-white'
                                                    rows={3}
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="order_notes"
                                    render={({ field }) => (
                                        <FormItem className='w-full'>
                                            <Label className="text-sm font-medium">Order Notes</Label>
                                            <FormControl>
                                                <Textarea
                                                    {...field}
                                                    disabled={isPending}
                                                    placeholder='Order Notes (optional)'
                                                    className='w-full text-black bg-white'
                                                    rows={3}
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="total_amount"
                                    render={({ field }) => (
                                        <FormItem className='w-full'>
                                            <Label className="text-sm font-medium">Total Amount</Label>
                                            <FormControl>
                                                <Input
                                                    {...field}
                                                    disabled={isPending}
                                                    type='number'
                                                    min="0"
                                                    step="0.01"
                                                    placeholder='Total Amount'
                                                    className='w-full text-black bg-white'
                                                    onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>

                            <div>
                                <Button
                                    variant='primary'
                                    className='w-full w-[200px]'
                                    type="submit"
                                    disabled={isPending || !isFormValid}
                                >
                                    {isPending ? (
                                        <>
                                            <Icons.loader className="h-4 w-4 mr-2 animate-spin" />
                                            Adding order...
                                        </>
                                    ) : (
                                        'Add Order'
                                    )}
                                </Button>
                            </div>
                        </div>
                    </form>
                </Form>

        </CardContent>
    </CustomCard>
  )
}

export default AddOrderForm;