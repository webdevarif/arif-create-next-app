"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm, useFieldArray } from "react-hook-form"
import * as z from "zod"
import { Button } from "@/components/ui/button"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useState, useEffect, useTransition } from "react"
import { useParams } from "next/navigation"
import { useStoreById, useDistricts } from "@/hooks/useStore"
import { CustomerSelect } from './select-customer'
import { ProductSelect } from './select-product'
import { Label } from "@/components/ui/label"
import { StateSelect } from './select-district'
import type { District } from '@/types/storeTypes'
import { generateOrderId } from '@/lib/utils'
import { Switch } from '@/components/ui/switch'
import { Alert } from '@/components/ui/alert'
import { cn } from "@/lib/utils"
import { useCreateOrder } from '@/hooks/useOrder'
import { Icons } from '@/lib/icons'
import Loading from '@/app/[locale]/_components/common/loading'
import Error from '@/app/[locale]/_components/common/error'
import Success from '@/app/[locale]/_components/common/success'
import { OrderService } from '@/services/OrderService'
import { useStoreStatus } from '@/hooks/useStoreStatus'

const orderItemSchema = z.object({
  name: z.string().min(1, "Product name is required"),
  quantity: z.string().min(1, "Quantity is required"),
  price: z.string().min(1, "Price is required"),
  sku: z.string().optional(),
  image_url: z.string().optional(),
})

const formSchema = z.object({
  customer: z.any().nullable(),
  billing_first_name: z.string().optional(),
  billing_last_name: z.string().optional(),
  billing_phone: z.string().min(1, "Phone is required"),
  order_items: z.array(orderItemSchema),
  billing_address: z.string().min(1, "Billing address is required"),
  billing_city: z.string().min(1, "Billing city is required"),
  billing_district: z.string().min(1, "Billing district is required"),
  subtotal: z.string().optional(),
  tax_total: z.string().optional(),
  discount_total: z.string().optional(),
  total_price: z.string().optional(),
})

export function CreateOrderForm({ onSuccess }: { onSuccess?: () => void }) {
  const params = useParams()
  const [shippingType, setShippingType] = useState<'inside' | 'outside'>('inside');
  const [shippingEnabled, setShippingEnabled] = useState(false);
  const shippingAmount = shippingEnabled ? (shippingType === 'inside' ? 70 : 130) : 0;
  const [isPending, startTransition] = useTransition();
  const [formState, setFormState] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [mounted, setMounted] = useState(false);

  // Ensure we have a valid storeId before making API calls
  const storeId = mounted ? (params?.id as string) : null;
  const { store, isLoadingStore: isStoreLoading } = useStoreById(storeId ? Number(storeId) : null)
  const { districts } = useDistricts(storeId ? Number(storeId) : null)
  
  // Convert store to match component expectations
  const storeForComponents = store ? {
    id: store.id.toString(),
    url: store.url,
    api_key: store.api_key
  } : null

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      customer: null,
      order_items: [{ name: "", quantity: "1", price: "", sku: "", image_url: "" }],
      billing_address: "",
      billing_city: "",
      billing_district: "",
      billing_phone: "",
    },
  })

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "order_items",
  })

  const { errors } = form.formState;

  const { trigger: createOrder, isMutating } = useCreateOrder();

  const selectedCustomer = form.watch('customer');

  useEffect(() => {
    if (selectedCustomer) {
      form.setValue('billing_address', selectedCustomer.billing?.address_1 || '');
      form.setValue('billing_city', selectedCustomer.billing?.city || '');
      
      const [firstName, ...lastNameParts] = (selectedCustomer.display_name || '').split(' ');
      const lastName = lastNameParts.join(' ');
      
      form.setValue('billing_first_name', firstName);
      form.setValue('billing_last_name', lastName);
      form.setValue('billing_phone', selectedCustomer.billing?.phone || '');
    }
  }, [selectedCustomer, form]);

  // Ensure component is mounted on client side
  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    // Reset discount when shipping area or order items change
    form.setValue('discount_total', '')
  }, [shippingType, shippingEnabled, form.watch('order_items')])

  // Keep total_price updated in form state
  useEffect(() => {
    const items = form.watch('order_items') || [];
    const subtotal = items.reduce((sum, item) => {
      const price = parseFloat(item.price || '0');
      const qty = parseFloat(item.quantity || '0');
      return sum + (isNaN(price) || isNaN(qty) ? 0 : price * qty);
    }, 0);
    const discount = parseFloat(form.watch('discount_total') || '0') || 0;
    const shipping = shippingAmount;
    const total = subtotal - discount + shipping;
    form.setValue('total_price', total.toString());
  }, [form, shippingAmount, form.watch('order_items'), form.watch('discount_total')]);

  // Don't render anything until component is mounted on client side
  if (!mounted) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  // Show loading state when store is loading
  if (isStoreLoading) {
    return (
      <Loading 
        title="Loading store information..."
        message="Please wait while we fetch your store details"
        variant="primary"
      />
    );
  }

  // Show error state if store is not found
  if (!store) {
    return (
      <Error 
        title="Store not found"
        message="Unable to load store information. Please check your connection and try again."
        variant="danger"
        showRetry={true}
        onRetry={() => window.location.reload()}
      />
    );
  }

  // Show success state
  if (formState === 'success') {
    return (
      <Success 
        title="Order created successfully!"
        message="Your order has been created and is now being processed."
        variant="success"
        showAction={true}
        actionText="Create Another Order"
        onAction={() => {
          setFormState('idle');
          form.reset();
        }}
      />
    );
  }

  // Show error state
  if (formState === 'error') {
    return (
      <Error 
        title="Failed to create order"
        message={errorMessage || "An error occurred while creating your order. Please try again."}
        variant="danger"
        showRetry={true}
        onRetry={() => setFormState('idle')}
      />
    );
  }

  // Show loading state during form submission
  if (formState === 'loading') {
    return (
      <Loading 
        title="Creating order..."
        message="Please wait while we process your order"
        variant="primary"
      />
    );
  }

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!storeId) {
      setErrorMessage("Store ID is missing. Please refresh the page and try again.");
      setFormState('error');
      return;
    }

    try {
      setFormState('loading');
      startTransition(async () => {
        const order_id = generateOrderId();
        const items = values.order_items || [];
        const subtotal = items.reduce((sum, item) => {
          const price = parseFloat(item.price || '0');
          const qty = parseFloat(item.quantity || '0');
          return sum + (isNaN(price) || isNaN(qty) ? 0 : price * qty);
        }, 0);
        const discount = parseFloat(values.discount_total || '0') || 0;
        const shipping = shippingEnabled ? (shippingType === 'inside' ? 70 : 130) : 0;
        const total_price = subtotal - discount + shipping;

        const payload = {
          order_id,
          order_status: "processing",
          order_date: new Date(),
          customer_id: values.customer?.id,
          billing_first_name: values.billing_first_name,
          billing_last_name: values.billing_last_name,
          billing_address: values.billing_address,
          billing_city: values.billing_district,
          billing_phone: values.billing_phone,
          order_items: JSON.stringify(values.order_items),
          subtotal,
          total_price,
          discount_total: discount,
          shipping_total: shipping,
        };

        console.log("Sending payload:", payload);

        await createOrder({ data: payload, storeId: Number(storeId) });
        
        setFormState('success');
        onSuccess?.(); // Call the onSuccess callback to close the sheet
      });
    } catch (error: any) {
      console.error(error);
      setErrorMessage(error?.message || "Please try again later.");
      setFormState('error');
    }
  }

  return (
    <Form {...form}>
      <form 
        onSubmit={form.handleSubmit(onSubmit)} 
        className={cn(
          "h-full flex flex-col",
          isPending && "opacity-50 pointer-events-none"
        )}
      >
        <ScrollArea className="flex-1 pr-4">
          <div className="space-y-4">
            <FormField
              control={form.control}
              name="customer"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <CustomerSelect
                      store={storeForComponents}
                      onSelect={customer => {
                        field.onChange(customer);
                        if (customer) {
                          const [firstName, ...lastNameParts] = (customer.display_name || '').split(' ');
                          const lastName = lastNameParts.join(' ');
                          form.setValue("billing_first_name", firstName);
                          form.setValue("billing_last_name", lastName);
                          form.setValue("billing_address", customer.billing?.address_1 || "");
                          form.setValue("billing_phone", customer.billing?.phone || "");
                          form.setValue("billing_city", customer.billing?.city || "");
                          
                          const stateValue = customer.billing?.state;
                          if (stateValue && districts.length > 0) {
                            const match = districts.find((d) => d.value === stateValue);
                            form.setValue("billing_district", match ? match.label : customer.billing?.city || "");
                          } else {
                            form.setValue("billing_district", customer.billing?.city || "");
                          }
                        } else {
                          // Clear fields if customer is deselected
                          form.setValue("billing_first_name", "");
                          form.setValue("billing_last_name", "");
                          form.setValue("billing_address", "");
                          form.setValue("billing_phone", "");
                          form.setValue("billing_city", "");
                          form.setValue("billing_district", "");
                        }
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Order Items Group Card */}
            <div className="bg-white border rounded-xl shadow-sm p-4 mb-6">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm uppercase font-semibold tracking-widest">Order Items</h3>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => append({ name: "", quantity: "1", price: "", sku: "", image_url: "" })}
                >
                  + Add Item
                </Button>
              </div>
              <div>
                {fields.length === 0 && (
                  <div className="text-gray-400 text-sm italic py-4 text-center">No items added.</div>
                )}
              {fields.map((field, index) => (
                  <div
                    key={field.id}
                    className={`relative py-3 ${index !== fields.length - 1 ? 'border-b' : ''} group hover:bg-gray-50/50 transition-colors`}
                  >
                    <div className="flex items-center mb-2">
                      <Label className="text-sm font-medium flex-1">Product</Label>
                  {fields.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="ml-2"
                      onClick={() => remove(index)}
                    >
                    <Icons.trash className="h-4 w-4 text-gray-400 hover:text-red-500" />
                    </Button>
                  )}
                    </div>
                    <div className="flex w-full">
                      <div className="flex-1">
                        <FormItem className="mb-0">
                          <FormControl>
                            <ProductSelect
                              store={storeForComponents}
                              value={form.watch(`order_items.${index}`)}
                              onSelect={product => {
                                if (!product) {
                                  // Clear the order item fields when unselected
                                  form.setValue(`order_items.${index}.name`, "");
                                  form.setValue(`order_items.${index}.price`, "");
                                  form.setValue(`order_items.${index}.quantity`, "");
                                  form.setValue(`order_items.${index}.sku`, "");
                                  form.setValue(`order_items.${index}.image_url`, "");
                                  return;
                                }
                                form.setValue(`order_items.${index}.name`, product.name)
                                form.setValue(`order_items.${index}.price`, product.price)
                                form.setValue(`order_items.${index}.quantity`, product.quantity)
                                form.setValue(`order_items.${index}.sku`, product.sku)
                                form.setValue(`order_items.${index}.image_url`, product.image_url)
                              }}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      </div>
                    </div>
                </div>
              ))}
              </div>
            </div>

            {/* Shipping Enable Switch */}
            <div className="flex items-center mb-2">
              <label htmlFor="shipping-enabled" className="text-sm font-medium uppercase tracking-widest">Enable Shipping</label>
              <Switch id="shipping-enabled" checked={shippingEnabled} onCheckedChange={setShippingEnabled} className="ml-auto" />
            </div>
            {/* Shipping Area Card - only show if enabled */}
            {shippingEnabled && (
              <div className="mb-6">
                <h3 className="text-sm uppercase font-semibold tracking-widest mb-3">Shipping Area</h3>
                <div className="flex gap-4 mb-2">
                  <button
                    type="button"
                    className={`flex-1 border rounded-lg p-4 flex flex-col items-start cursor-pointer transition-all ${shippingType === 'inside' ? 'border-black bg-gray-50 shadow' : 'border-gray-300 bg-white'}`}
                    onClick={() => setShippingType('inside')}
                  >
                    <div className="flex items-center mb-1">
                      <span className={`w-4 h-4 rounded-full border mr-2 flex items-center justify-center ${shippingType === 'inside' ? 'border-black' : 'border-gray-400'}`}>{shippingType === 'inside' && <span className="w-2 h-2 bg-black rounded-full block" />}</span>
                      <span className="font-semibold">Inside Dhaka</span>
                    </div>
                    <span className="text-xs text-gray-500">Delivery within Dhaka city</span>
                    <span className="text-xl font-bold tracking-wider mt-2">৳ 70</span>
                  </button>
                  <button
                    type="button"
                    className={`flex-1 border rounded-lg p-4 flex flex-col items-start cursor-pointer transition-all ${shippingType === 'outside' ? 'border-black bg-gray-50 shadow' : 'border-gray-300 bg-white'}`}
                    onClick={() => setShippingType('outside')}
                  >
                    <div className="flex items-center mb-1">
                      <span className={`w-4 h-4 rounded-full border mr-2 flex items-center justify-center ${shippingType === 'outside' ? 'border-black' : 'border-gray-400'}`}>{shippingType === 'outside' && <span className="w-2 h-2 bg-black rounded-full block" />}</span>
                      <span className="font-semibold">Outside Dhaka</span>
                    </div>
                    <span className="text-xs text-gray-500">Delivery outside Dhaka</span>
                    <span className="text-xl font-bold tracking-wider mt-2">৳ 130</span>
                  </button>
                </div>
              </div>
            )}

            {/* Billing Details Card (remove shipping area from here) */}
            <div className="bg-white border rounded-xl shadow-sm p-4 mb-6">
              <h3 className="text-sm uppercase font-semibold tracking-widest mb-3">Billing Details</h3>
              <div className="space-y-2">
            <FormField
              control={form.control}
              name="billing_address"
              render={({ field }) => (
                <FormItem>
                      <FormLabel className="text-sm font-semibold">Full Address</FormLabel>
                  <FormControl>
                        <textarea className="w-full border rounded px-3 py-2 min-h-[60px]" placeholder="Enter full billing address" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                  name="billing_district"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                        <StateSelect
                          store={storeForComponents}
                          onSelect={district => {
                            if (district) {
                              form.setValue("billing_district", district.label)
                            } else {
                              form.setValue("billing_district", "")
                            }
                          }}
                          value={field.value ? { label: field.value, value: field.value } : null}
                        />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
                {/* Discount Price input */}
              <FormField
                control={form.control}
                name="discount_total"
                  render={({ field }) => {
                    const items = form.watch('order_items') || [];
                    const subtotal = items.reduce((sum, item) => {
                      const price = parseFloat(item.price || '0');
                      const qty = parseFloat(item.quantity || '0');
                      return sum + (isNaN(price) || isNaN(qty) ? 0 : price * qty);
                    }, 0);
                    return (
                  <FormItem>
                        <FormLabel className="text-sm font-semibold">Discount Price</FormLabel>
                    <FormControl>
                          <Input
                            type="number"
                            min="0"
                            max={subtotal + shippingAmount}
                            step="0.01"
                            placeholder="Enter discount price"
                            {...field}
                            disabled={subtotal === 0 && shippingAmount === 0}
                            onChange={e => {
                              let value = parseFloat(e.target.value);
                              if (value > subtotal + shippingAmount) value = subtotal + shippingAmount;
                              field.onChange(value.toString());
                            }}
                          />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                    );
                  }}
              />
              </div>
            </div>

            {/* Calculate summary values */}
            {(() => {
              const items = form.watch('order_items') || [];
              const subtotal = items.reduce((sum, item) => {
                const price = parseFloat(item.price || '0');
                const qty = parseFloat(item.quantity || '0');
                return sum + (isNaN(price) || isNaN(qty) ? 0 : price * qty);
              }, 0);
              const discount = parseFloat(form.watch('discount_total') || '0') || 0;
              const shipping = shippingAmount;
              const total = subtotal - discount + shipping;
              return (
                <div className="bg-white border rounded-xl shadow-sm p-4 mb-6">
                  <h3 className="text-sm uppercase font-semibold tracking-widest mb-3">Your Order</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center py-1">
                      <span className="text-gray-700">Subtotal</span>
                      <span className="text-gray-700">{subtotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between items-center py-1">
                      <span className="text-gray-700">Discount</span>
                      <span className="text-gray-700">{discount.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between items-center py-1">
                      <span className="text-gray-700">Shipping Cost</span>
                      <span className="text-gray-700">{shipping.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between items-center py-1 border-t mt-2 pt-2">
                      <span className="font-semibold text-gray-900">Total Price</span>
                      <span className="font-semibold text-gray-900">{total.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>
          {/* Show form errors above the Create Order button */}
          {Object.keys(errors).length > 0 && (
            <div className="pe-4">
              <Alert variant="destructive" className="mt-4">
                <div className="font-semibold mb-1">Please fix the following errors:</div>
                <ul className="list-disc pl-5 text-sm">
                  {Object.entries(errors).map(([key, error]) => {
                    const message = error?.message;
                    return <li key={key}>{typeof message === 'string' ? message : `${key} is invalid`}</li>
                  })}
                </ul>
              </Alert>
            </div>
          )}
          <div className="pt-4 mt-4 border-t">
            <Button 
              type="submit" 
              className="w-full"
              disabled={isPending}
            >
              {isPending ? (
                <div className="flex items-center gap-2">
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                  Creating Order...
                </div>
              ) : (
                "Create Order"
              )}
            </Button>
          </div>
        </ScrollArea>
      </form>
    </Form>
  )
} 