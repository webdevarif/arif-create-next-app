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
import { useCreateOrder, useAddOrder } from '@/hooks/useOrder'
import { Icons } from '@/lib/icons'
import Loading from '@/app/[locale]/_components/common/loading'
import Error from '@/app/[locale]/_components/common/error'
import Success from '@/app/[locale]/_components/common/success'
import { OrderService } from '@/services/OrderService'
import { useStoreStatus } from '@/hooks/useStoreStatus'
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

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

// Schema for bulk orders
const bulkOrderSchema = z.object({
  orders: z.array(z.object({
    customer: z.any().nullable(),
    billing_first_name: z.string().min(1, "First name is required"),
    billing_last_name: z.string().optional(),
    billing_phone: z.string().min(1, "Phone is required"),
    order_items: z.array(orderItemSchema),
    billing_address: z.string().min(1, "Billing address is required"),
    billing_city: z.string().min(1, "Billing city is required"),
    billing_district: z.string().min(1, "Billing district is required"),
    subtotal: z.string().optional(),
    discount_total: z.string().optional(),
    total_price: z.string().optional(),
  })).min(1, "At least one order is required"),
})

export function CreateOrderForm({ onSuccess }: { onSuccess?: () => void }) {
  const params = useParams()
  const [shippingType, setShippingType] = useState<'inside' | 'outside'>('inside');
  const [shippingEnabled, setShippingEnabled] = useState(false);
  const [orderMode, setOrderMode] = useState<'single' | 'bulk'>('single');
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

  const bulkForm = useForm<z.infer<typeof bulkOrderSchema>>({
    resolver: zodResolver(bulkOrderSchema),
    defaultValues: {
      orders: [{
        customer: null,
        order_items: [{ name: "", quantity: "1", price: "", sku: "", image_url: "" }],
        billing_address: "",
        billing_city: "",
        billing_district: "",
        billing_phone: "",
        billing_first_name: "",
        billing_last_name: "",
      }],
    },
  })

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "order_items",
  })

  const { fields: bulkOrderFields, append: appendBulkOrder, remove: removeBulkOrder } = useFieldArray({
    control: bulkForm.control,
    name: "orders",
  })

  const { errors } = form.formState;
  const { errors: bulkErrors } = bulkForm.formState;

  const { trigger: createOrder, isMutating } = useCreateOrder();
  const { trigger: addOrder, isMutating: isAddingOrder } = useAddOrder();

  const selectedCustomer = form.watch('customer');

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
          bulkForm.reset();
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
          store_id: Number(storeId),
        };

        console.log("Sending payload:", payload);

        await addOrder({ data: payload });
        
        setFormState('success');
        onSuccess?.(); // Call the onSuccess callback to close the sheet
      });
    } catch (error: any) {
      console.error(error);
      setErrorMessage(error?.message || "Please try again later.");
      setFormState('error');
    }
  }

  async function onSubmitBulk(values: z.infer<typeof bulkOrderSchema>) {
    if (!storeId) {
      setErrorMessage("Store ID is missing. Please refresh the page and try again.");
      setFormState('error');
      return;
    }

    try {
      setFormState('loading');
      startTransition(async () => {
        const bulkOrders = values.orders.map(order => {
          const order_id = generateOrderId();
          const items = order.order_items || [];
          const subtotal = items.reduce((sum, item) => {
            const price = parseFloat(item.price || '0');
            const qty = parseFloat(item.quantity || '0');
            return sum + (isNaN(price) || isNaN(qty) ? 0 : price * qty);
          }, 0);
          const discount = parseFloat(order.discount_total || '0') || 0;
          const total_price = subtotal - discount;

          return {
            order_id,
            order_status: "processing",
            order_date: new Date(),
            customer_id: order.customer?.id,
            billing_first_name: order.billing_first_name,
            billing_last_name: order.billing_last_name,
            billing_address: order.billing_address,
            billing_city: order.billing_district,
            billing_phone: order.billing_phone,
            order_items: JSON.stringify(order.order_items),
            subtotal,
            total_price,
            discount_total: discount,
            shipping_total: 0,
            store_id: Number(storeId),
          };
        });

        console.log("Sending bulk payload:", bulkOrders);

        await addOrder({ data: bulkOrders });
        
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
    <div className="h-full flex flex-col">
      <Tabs value={orderMode} onValueChange={(value) => setOrderMode(value as 'single' | 'bulk')} className="h-full flex flex-col">
        <TabsList className="grid w-full grid-cols-2 mb-4">
          <TabsTrigger value="single">Single Order</TabsTrigger>
          <TabsTrigger value="bulk">Bulk Orders</TabsTrigger>
        </TabsList>

        <TabsContent value="single" className="flex-1">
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
                                // Check if this is a new customer (it won't have an ID)
                                if (!customer.id) {
                                  // Logic for a NEWLY CREATED customer
                                  const newNameMatch = customer.name.match(/"([^"]+)"/);
                                  const newName = newNameMatch ? newNameMatch[1] : customer.name;
                                  
                                  const nameParts = newName.split(' ');
                                  const firstName = nameParts[0] || '';
                                  const lastName = nameParts.slice(1).join(' ');

                                  form.setValue("billing_first_name", firstName);
                                  form.setValue("billing_last_name", lastName);
                                  form.setValue("billing_phone", customer.phone || ""); // Use the manually entered phone

                                  // Clear address fields for manual entry
                                  form.setValue("billing_address", "");
                                  form.setValue("billing_city", "");
                                  form.setValue("billing_district", "");
                                } else {
                                  // Logic for an EXISTING customer
                                  const billingFirstName = customer.billing?.first_name;
                                  const billingLastName = customer.billing?.last_name;
                                  const accountFirstName = customer.first_name;
                                  const accountLastName = customer.last_name;

                                  const finalFirstName = billingFirstName || accountFirstName || '';
                                  const finalLastName = billingLastName || accountLastName || '';
                                  
                                  if(finalFirstName) {
                                    form.setValue("billing_first_name", finalFirstName);
                                    form.setValue("billing_last_name", finalLastName);
                                  } else {
                                    const displayName = (customer.display_name || '').split('|')[0].trim();
                                    const nameParts = displayName.split(' ');
                                    form.setValue("billing_first_name", nameParts[0] || '');
                                    form.setValue("billing_last_name", nameParts.slice(1).join(' '));
                                  }
                                  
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
                                }
                              } else {
                                // Clear all fields if customer is deselected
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

                  {/* Billing Details Card */}
                  <div className="bg-white border rounded-xl shadow-sm p-4 mb-6">
                    <h3 className="text-sm uppercase font-semibold tracking-widest mb-3">Billing Details</h3>
                    <div className="space-y-4">
                      
                      {/* These fields are now hidden but still part of the form */}
                      <div className="hidden">
                        <FormField control={form.control} name="billing_first_name" render={({ field }) => <Input {...field} />} />
                        <FormField control={form.control} name="billing_last_name" render={({ field }) => <Input {...field} />} />
                        <FormField control={form.control} name="billing_phone" render={({ field }) => <Input {...field} />} />
                        <FormField control={form.control} name="billing_city" render={({ field }) => <Input {...field} />} />
                      </div>
                      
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
                                  form.setValue("billing_district", district ? district.label : "")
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
        </TabsContent>

        <TabsContent value="bulk" className="flex-1">
          <Form {...bulkForm}>
            <form 
              onSubmit={bulkForm.handleSubmit(onSubmitBulk)} 
              className={cn(
                "h-full flex flex-col",
                isPending && "opacity-50 pointer-events-none"
              )}
            >
              <ScrollArea className="flex-1 pr-4">
                <div className="space-y-4">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm uppercase font-semibold tracking-widest">Bulk Orders</h3>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => appendBulkOrder({
                        customer: null,
                        order_items: [{ name: "", quantity: "1", price: "", sku: "", image_url: "" }],
                        billing_address: "",
                        billing_city: "",
                        billing_district: "",
                        billing_phone: "",
                        billing_first_name: "",
                        billing_last_name: "",
                      })}
                    >
                      + Add Order
                    </Button>
                  </div>

                  {bulkOrderFields.map((field, orderIndex) => (
                    <div key={field.id} className="bg-white border rounded-xl shadow-sm p-4">
                      <div className="flex items-center justify-between mb-4">
                        <h4 className="text-sm font-semibold">Order #{orderIndex + 1}</h4>
                        {bulkOrderFields.length > 1 && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => removeBulkOrder(orderIndex)}
                          >
                            <Icons.trash className="h-4 w-4 text-red-500" />
                          </Button>
                        )}
                      </div>

                      <div className="space-y-4">
                        {/* Customer Selection */}
                        <FormField
                          control={bulkForm.control}
                          name={`orders.${orderIndex}.customer`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-sm font-semibold">Customer</FormLabel>
                              <FormControl>
                                <CustomerSelect
                                  store={storeForComponents}
                                  onSelect={customer => {
                                    field.onChange(customer);
                                    if (customer) {
                                      if (!customer.id) {
                                        // New customer logic
                                        const newNameMatch = customer.name.match(/"([^"]+)"/);
                                        const newName = newNameMatch ? newNameMatch[1] : customer.name;
                                        const nameParts = newName.split(' ');
                                        const firstName = nameParts[0] || '';
                                        const lastName = nameParts.slice(1).join(' ');

                                        bulkForm.setValue(`orders.${orderIndex}.billing_first_name`, firstName);
                                        bulkForm.setValue(`orders.${orderIndex}.billing_last_name`, lastName);
                                        bulkForm.setValue(`orders.${orderIndex}.billing_phone`, customer.phone || "");
                                        bulkForm.setValue(`orders.${orderIndex}.billing_address`, "");
                                        bulkForm.setValue(`orders.${orderIndex}.billing_city`, "");
                                        bulkForm.setValue(`orders.${orderIndex}.billing_district`, "");
                                      } else {
                                        // Existing customer logic
                                        const billingFirstName = customer.billing?.first_name;
                                        const billingLastName = customer.billing?.last_name;
                                        const accountFirstName = customer.first_name;
                                        const accountLastName = customer.last_name;

                                        const finalFirstName = billingFirstName || accountFirstName || '';
                                        const finalLastName = billingLastName || accountLastName || '';
                                        
                                        if(finalFirstName) {
                                          bulkForm.setValue(`orders.${orderIndex}.billing_first_name`, finalFirstName);
                                          bulkForm.setValue(`orders.${orderIndex}.billing_last_name`, finalLastName);
                                        } else {
                                          const displayName = (customer.display_name || '').split('|')[0].trim();
                                          const nameParts = displayName.split(' ');
                                          bulkForm.setValue(`orders.${orderIndex}.billing_first_name`, nameParts[0] || '');
                                          bulkForm.setValue(`orders.${orderIndex}.billing_last_name`, nameParts.slice(1).join(' '));
                                        }
                                        
                                        bulkForm.setValue(`orders.${orderIndex}.billing_address`, customer.billing?.address_1 || "");
                                        bulkForm.setValue(`orders.${orderIndex}.billing_phone`, customer.billing?.phone || "");
                                        bulkForm.setValue(`orders.${orderIndex}.billing_city`, customer.billing?.city || "");
                                        
                                        const stateValue = customer.billing?.state;
                                        if (stateValue && districts.length > 0) {
                                          const match = districts.find((d) => d.value === stateValue);
                                          bulkForm.setValue(`orders.${orderIndex}.billing_district`, match ? match.label : customer.billing?.city || "");
                                        } else {
                                          bulkForm.setValue(`orders.${orderIndex}.billing_district`, customer.billing?.city || "");
                                        }
                                      }
                                    }
                                  }}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        {/* Order Items */}
                        <div className="bg-gray-50 border rounded-lg p-4">
                          <div className="flex items-center justify-between mb-3">
                            <h5 className="text-sm font-medium">Order Items</h5>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                const currentItems = bulkForm.getValues(`orders.${orderIndex}.order_items`) || [];
                                bulkForm.setValue(`orders.${orderIndex}.order_items`, [
                                  ...currentItems,
                                  { name: "", quantity: "1", price: "", sku: "", image_url: "" }
                                ]);
                              }}
                            >
                              + Add Item
                            </Button>
                          </div>
                          
                          {/* Render order items for this order */}
                          {bulkForm.watch(`orders.${orderIndex}.order_items`)?.map((item, itemIndex) => (
                            <div key={itemIndex} className="mb-3 p-3 bg-white rounded border">
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-sm font-medium">Item {itemIndex + 1}</span>
                                {bulkForm.watch(`orders.${orderIndex}.order_items`)?.length > 1 && (
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => {
                                      const currentItems = bulkForm.getValues(`orders.${orderIndex}.order_items`) || [];
                                      const newItems = currentItems.filter((_, i) => i !== itemIndex);
                                      bulkForm.setValue(`orders.${orderIndex}.order_items`, newItems);
                                    }}
                                  >
                                    <Icons.trash className="h-4 w-4 text-red-500" />
                                  </Button>
                                )}
                              </div>
                              <ProductSelect
                                store={storeForComponents}
                                value={item}
                                onSelect={product => {
                                  if (!product) {
                                    bulkForm.setValue(`orders.${orderIndex}.order_items.${itemIndex}.name`, "");
                                    bulkForm.setValue(`orders.${orderIndex}.order_items.${itemIndex}.price`, "");
                                    bulkForm.setValue(`orders.${orderIndex}.order_items.${itemIndex}.quantity`, "");
                                    bulkForm.setValue(`orders.${orderIndex}.order_items.${itemIndex}.sku`, "");
                                    bulkForm.setValue(`orders.${orderIndex}.order_items.${itemIndex}.image_url`, "");
                                    return;
                                  }
                                  bulkForm.setValue(`orders.${orderIndex}.order_items.${itemIndex}.name`, product.name);
                                  bulkForm.setValue(`orders.${orderIndex}.order_items.${itemIndex}.price`, product.price);
                                  bulkForm.setValue(`orders.${orderIndex}.order_items.${itemIndex}.quantity`, product.quantity);
                                  bulkForm.setValue(`orders.${orderIndex}.order_items.${itemIndex}.sku`, product.sku);
                                  bulkForm.setValue(`orders.${orderIndex}.order_items.${itemIndex}.image_url`, product.image_url);
                                }}
                              />
                            </div>
                          ))}
                        </div>

                        {/* Billing Details */}
                        <div className="space-y-3">
                          <FormField
                            control={bulkForm.control}
                            name={`orders.${orderIndex}.billing_address`}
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
                            control={bulkForm.control}
                            name={`orders.${orderIndex}.billing_district`}
                            render={({ field }) => (
                              <FormItem>
                                <FormControl>
                                  <StateSelect
                                    store={storeForComponents}
                                    onSelect={district => {
                                      bulkForm.setValue(`orders.${orderIndex}.billing_district`, district ? district.label : "")
                                    }}
                                    value={field.value ? { label: field.value, value: field.value } : null}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={bulkForm.control}
                            name={`orders.${orderIndex}.discount_total`}
                            render={({ field }) => {
                              const items = bulkForm.watch(`orders.${orderIndex}.order_items`) || [];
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
                                      max={subtotal}
                                      step="0.01"
                                      placeholder="Enter discount price"
                                      {...field}
                                      disabled={subtotal === 0}
                                      onChange={e => {
                                        let value = parseFloat(e.target.value);
                                        if (value > subtotal) value = subtotal;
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

                        {/* Order Summary */}
                        {(() => {
                          const items = bulkForm.watch(`orders.${orderIndex}.order_items`) || [];
                          const subtotal = items.reduce((sum, item) => {
                            const price = parseFloat(item.price || '0');
                            const qty = parseFloat(item.quantity || '0');
                            return sum + (isNaN(price) || isNaN(qty) ? 0 : price * qty);
                          }, 0);
                          const discount = parseFloat(bulkForm.watch(`orders.${orderIndex}.discount_total`) || '0') || 0;
                          const total = subtotal - discount;
                          return (
                            <div className="bg-gray-50 border rounded-lg p-3">
                              <h5 className="text-sm font-medium mb-2">Order Summary</h5>
                              <div className="space-y-1 text-sm">
                                <div className="flex justify-between">
                                  <span>Subtotal:</span>
                                  <span>৳{subtotal.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span>Discount:</span>
                                  <span>৳{discount.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between font-semibold border-t pt-1">
                                  <span>Total:</span>
                                  <span>৳{total.toFixed(2)}</span>
                                </div>
                              </div>
                            </div>
                          );
                        })()}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Show form errors above the Create Orders button */}
                {Object.keys(bulkErrors).length > 0 && (
                  <div className="pe-4">
                    <Alert variant="destructive" className="mt-4">
                      <div className="font-semibold mb-1">Please fix the following errors:</div>
                      <ul className="list-disc pl-5 text-sm">
                        {Object.entries(bulkErrors).map(([key, error]) => {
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
                        Creating Orders...
                      </div>
                    ) : (
                      `Create ${bulkOrderFields.length} Order${bulkOrderFields.length > 1 ? 's' : ''}`
                    )}
                  </Button>
                </div>
              </ScrollArea>
            </form>
          </Form>
        </TabsContent>
      </Tabs>
    </div>
  )
} 