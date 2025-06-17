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
import { toast } from "sonner"
import { IconTrash } from "@tabler/icons-react"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useState, useEffect, useTransition } from "react"
import { useParams } from "next/navigation"
import { useStore, useCustomerSearch, useProductSearch, StoreServiceFactory, DistrictService } from "@/hooks/store-search"
import { CustomerSelect } from '@/components/customer-select'
import { ProductSelect } from '@/components/product-select'
import { Label } from "@/components/ui/label"
import { StateSelect } from '@/components/state-select'
import type { District } from '@/hooks/store-search'
import { generateOrderId } from '@/lib/utils'
import { Switch } from '@/components/ui/switch'
import { Alert } from '@/components/ui/alert'
import { useSession } from "next-auth/react"
import { cn } from "@/lib/utils"

const orderItemSchema = z.object({
  name: z.string().min(1, "Product name is required"),
  quantity: z.string().min(1, "Quantity is required"),
  price: z.string().min(1, "Price is required"),
  sku: z.string().optional(),
  image_url: z.string().optional(),
})

const formSchema = z.object({
  customer_name: z.string().min(1, "Customer name is required"),
  subtotal: z.string().optional(),
  tax_total: z.string().optional(),
  discount_total: z.string().optional(),
  total_price: z.string().optional(),
  order_items: z.array(orderItemSchema),
  billing_address: z.string().min(1, "Billing address is required"),
  billing_district: z.string().min(1, "Billing district is required"),
  phone: z.string().min(1, "Phone is required"),
})

// interface Product {
//   id: number
//   name: string
//   sku: string
//   price: string
//   image_url: string
// }

// interface Store {
//   id: string
//   api_key: string
//   url: string
// }

export function CreateOrderForm({ onSuccess }: { onSuccess?: () => void }) {
  const params = useParams()
  // const [loading, setLoading] = useState(false)
  // const [searchQuery, setSearchQuery] = useState("")
  // const [productQuery, setProductQuery] = useState("")
  const [shippingType, setShippingType] = useState<'inside' | 'outside'>('inside');
  const [shippingEnabled, setShippingEnabled] = useState(false);
  const shippingAmount = shippingEnabled ? (shippingType === 'inside' ? 70 : 130) : 0;
  const [isPending, startTransition] = useTransition();

  // useEffect(() => {
  //   console.log("Form params:", {
  //     params,
  //     storeId: params?.id,
  //     allParams: Object.keys(params)
  //   })
  // }, [params])

  const storeId = params?.id as string
  const { store, isLoading: isStoreLoading } = useStore(storeId)
  // const { customers, isLoading: isCustomerLoading } = useCustomerSearch(store || null, searchQuery)
  // const { products, isLoading: isProductLoading } = useProductSearch(store || null, productQuery)

  // useEffect(() => {
  //   console.log("Store data:", {
  //     store,
  //     isStoreLoading,
  //     storeId,
  //     hasApiKey: !!store?.api_key,
  //     hasUrl: !!store?.url,
  //     rawStore: store
  //   })
  // }, [store, isStoreLoading, storeId])

  const { data: session } = useSession();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      customer_name: "",
      subtotal: "",
      tax_total: "",
      discount_total: "",
      total_price: "",
      order_items: [{ name: "", quantity: "", price: "", sku: "", image_url: "" }],
      billing_address: "",
      billing_district: "",
      phone: "",
    },
  })

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "order_items",
  })

  const { errors } = form.formState;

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

  async function onSubmit(values: z.infer<typeof formSchema>) {
    try {
      startTransition(async () => {
        console.log("Submitting", values);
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
          order_date: new Date().toISOString(),
          customer_name: values.customer_name,
          billing_address: values.billing_address,
          billing_city: values.billing_district,
          billing_phone: values.phone,
          order_items: JSON.stringify(values.order_items),
          subtotal,
          total_price,
          discount_total: discount,
          shipping_total: shipping,
          store_id: store?.id,
        };

        const response = await fetch("/api/orders/create", {
          method: "POST",
          headers: { 
            "Content-Type": "application/json",
            "X-API-Key": store?.api_key || "",
          },
          credentials: "include",
          body: JSON.stringify(payload),
        });

        console.log("API response", response);

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.message || "Failed to create order");
        }

        toast.success("Order created successfully", {
          description: "Your order has been created and is now being processed.",
        });
        
        form.reset();
        onSuccess?.(); // Call the onSuccess callback to close the sheet
      });
    } catch (error) {
      console.error(error);
      toast.error("Failed to create order", {
        description: error instanceof Error ? error.message : "Please try again later.",
      });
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
              name="customer_name"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <CustomerSelect
                      store={store || null}
                      onSelect={customer => {
                        form.setValue("customer_name", customer.name)
                        form.setValue("billing_address", customer.billing?.address_1 || "")
                        const stateValue = customer.billing?.state
                        if (stateValue && store) {
                          const districtService = StoreServiceFactory.getInstance().getService(store, DistrictService)
                          districtService.getDistricts()
                            .then((districts: District[]) => {
                              const match = districts.find((d) => d.value === stateValue)
                              if (match) {
                                form.setValue("billing_district", match.label)
                              } else {
                                form.setValue("billing_district", customer.billing?.city || "")
                              }
                            })
                            .catch(() => {
                              form.setValue("billing_district", customer.billing?.city || "")
                            })
                        } else {
                          form.setValue("billing_district", customer.billing?.city || "")
                        }
                        form.setValue("phone", customer.billing?.phone || customer.phone || "")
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
                            <IconTrash className="h-4 w-4 text-gray-400 hover:text-red-500" />
                          </Button>
                        )}
                    </div>
                    <div className="flex w-full">
                      <div className="flex-1">
                        <FormItem className="mb-0">
                          <FormControl>
                            <ProductSelect
                              store={store || null}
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
                      <FormLabel className="uppercase text-sm font-semibold tracking-widest">Full Address</FormLabel>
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
                          store={store || null}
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
                        <FormLabel className="uppercase text-sm font-semibold tracking-widest">Discount Price</FormLabel>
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
        </ScrollArea>
        {/* Show form errors above the Create Order button */}
        {Object.keys(errors).length > 0 && (
          <div className="pe-4">
            <Alert variant="destructive" className="mt-4">
              <div className="font-semibold mb-1">Please fix the following errors:</div>
              <ul className="list-disc pl-5 text-sm">
                {Object.entries(errors).map(([key, error]) => (
                  <li key={key}>{error?.message || key + ' is required'}</li>
                ))}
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
      </form>
    </Form>
  )
} 