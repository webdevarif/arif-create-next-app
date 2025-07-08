'use client';
import React, { useState } from 'react';
import { CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import CustomCard from '@/components/common/custom-card';
import { Form, FormControl, FormItem, FormField, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Icons } from '@/components/common/icons';
import { Textarea } from '@/components/ui/textarea';
import { DistrictSelect } from '@/app/[locale]/_components/forms/orderForms/select-district';
import { Label } from '@/components/ui/label';
import { z } from 'zod';

// Schema for the abandoned cart order form
const abandonedCartOrderSchema = z.object({
  name: z.string().min(1, "Name is required"),
  phone: z.string().min(1, "Phone is required"),
  email: z.string().email("Invalid email").optional().or(z.literal("")),
  address: z.string().min(1, "Delivery address is required"),
  district: z.string().min(1, "District is required"),
  item_description: z.string().min(1, "Item description is required"),
  total_amount: z.number().min(0, "Total amount must be positive").optional(),
});

type AbandonedCartOrderFormData = z.infer<typeof abandonedCartOrderSchema>;

interface AbandonedCartOrderFormProps {
  abandonedCart: any;
  store: any;
  onSubmit: (data: AbandonedCartOrderFormData) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

const AbandonedCartOrderForm = ({ 
  abandonedCart, 
  store, 
  onSubmit, 
  onCancel, 
  isLoading = false 
}: AbandonedCartOrderFormProps) => {
  const [cartData, setCartData] = useState<any>(null);

  // Parse cart data on mount
  React.useEffect(() => {
    if (abandonedCart?.cart_data) {
      try {
        const parsed = JSON.parse(abandonedCart.cart_data);
        setCartData(parsed);
      } catch (error) {
        console.error('Error parsing cart data:', error);
      }
    }
  }, [abandonedCart]);

  const form = useForm<AbandonedCartOrderFormData>({
    resolver: zodResolver(abandonedCartOrderSchema),
    mode: "onChange",
    defaultValues: {
      name: abandonedCart?.name || "",
      phone: abandonedCart?.phone || "",
      email: abandonedCart?.email || "",
      address: cartData?.address || "",
      district: cartData?.district || "",
      item_description: cartData?.items 
        ? cartData.items.map((item: any) => `${item.name} x${item.qty}`).join(', ')
        : "",
      total_amount: cartData?.total || 0,
    },
  });

  // Update form when cart data is parsed
  React.useEffect(() => {
    if (cartData) {
      form.setValue('address', cartData.address || '');
      form.setValue('district', cartData.district || '');
      form.setValue('item_description', 
        cartData.items 
          ? cartData.items.map((item: any) => `${item.name} x${item.qty}`).join(', ')
          : ''
      );
      form.setValue('total_amount', cartData.total || 0);
    }
  }, [cartData, form]);

  const handleSubmit = async (values: AbandonedCartOrderFormData) => {
    try {
      await onSubmit(values);
    } catch (error) {
      toast.error('Failed to place order');
    }
  };

  return (
    <CustomCard>
      <CardHeader className='p-4 xl:p-6'>
        <CardTitle>
          <h2 className="text-xl font-medium uppercase">Complete Order from Abandoned Cart</h2>
          <p className="text-sm text-muted-foreground mt-2">
            Please provide the missing information to complete this order
          </p>
        </CardTitle>
      </CardHeader>
      <CardContent className='border-t border-white/10 p-4 xl:p-6'>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
            
            {/* Customer Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-white">Customer Information</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <Label className="text-sm font-medium">Customer Name</Label>
                      <FormControl>
                        <Input
                          {...field}
                          disabled={isLoading}
                          placeholder="Customer Name"
                          className="w-full text-black bg-white"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <Label className="text-sm font-medium">Phone Number</Label>
                      <FormControl>
                        <Input
                          {...field}
                          disabled={isLoading}
                          placeholder="Phone Number"
                          className="w-full text-black bg-white"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <Label className="text-sm font-medium">Email (Optional)</Label>
                    <FormControl>
                      <Input
                        {...field}
                        disabled={isLoading}
                        type="email"
                        placeholder="Email Address"
                        className="w-full text-black bg-white"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Order Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-white">Order Information</h3>
              
              <FormField
                control={form.control}
                name="address"
                render={({ field }) => (
                  <FormItem>
                    <Label className="text-sm font-medium">Delivery Address</Label>
                    <FormControl>
                      <Textarea
                        {...field}
                        disabled={isLoading}
                        placeholder="Delivery Address"
                        className="w-full text-black bg-white"
                        rows={3}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="district"
                render={({ field }) => (
                  <FormItem>
                    <Label className="text-sm font-medium">District</Label>
                    <FormControl>
                      <DistrictSelect
                        store={store && store.id ? { 
                          id: store.id.toString(), 
                          url: store.url, 
                          api_key: store.api_key 
                        } : null}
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

              <FormField
                control={form.control}
                name="item_description"
                render={({ field }) => (
                  <FormItem>
                    <Label className="text-sm font-medium">Item Description</Label>
                    <FormControl>
                      <Textarea
                        {...field}
                        disabled={isLoading}
                        placeholder="Item Description"
                        className="w-full text-black bg-white"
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
                  <FormItem>
                    <Label className="text-sm font-medium">Total Amount</Label>
                    <FormControl>
                      <Input
                        {...field}
                        disabled={isLoading}
                        type="number"
                        min="0"
                        step="0.01"
                        placeholder="Total Amount"
                        className="w-full text-black bg-white"
                        onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={onCancel}
                disabled={isLoading}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                disabled={isLoading || !form.formState.isValid}
                className="flex-1"
              >
                {isLoading ? (
                  <>
                    <Icons.loader className="h-4 w-4 mr-2 animate-spin" />
                    Placing Order...
                  </>
                ) : (
                  'Place Order'
                )}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </CustomCard>
  );
};

export default AbandonedCartOrderForm; 