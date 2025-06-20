// src/app/[locale]/(dashboard)/components/orders-table.tsx
"use client"

import React, { useState } from "react"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu"
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card"
import { formatDate } from "@/lib/utils"
import type { Order } from "@/types/orderTypes"
import { useCustomerCourierData } from "@/hooks/useCourier"
import { MoreVertical, Edit, Trash2, Eye, User, Phone, MapPin, Package, TrendingUp, CheckCircle, XCircle, AlertTriangle, Shield, UserPlus } from "lucide-react"

interface OrdersTableProps {
  orders: Order[]
  isLoading?: boolean
  storeId?: number
}

// Combined Hover Card for Customer Info and Courier Risk
function CustomerRiskHoverCard({ order, storeId }: { order: Order; storeId?: number }) {
  const customer = (order as any).customers;
  const initialCourierData = customer?.courier_data ? JSON.parse(customer.courier_data) : null;

  // Only fetch data if it's not already available on the customer record
  const { courierData: fetchedCourierData, isLoading } = useCustomerCourierData(
    order.billing_phone, 
    storeId || null,
    !initialCourierData // This is the 'enabled' flag. Fetch only if initialCourierData is null.
  );

  const finalCourierData = initialCourierData || fetchedCourierData;

  const displayName = `${order.billing_first_name || customer?.billing_first_name || ''} ${order.billing_last_name || customer?.billing_last_name || ''}`.trim() || customer?.name || 'Guest';

  if (isLoading) {
    return <div className="animate-pulse bg-gray-200 h-6 w-24 rounded-md" />;
  }

  // Determine risk level and styling
  const getRiskInfo = () => {
    const parsedCourierData = finalCourierData ? JSON.parse(JSON.stringify(finalCourierData)) : null;
    const summary = parsedCourierData?.courierData?.summary;
    
    if (summary && summary.total_parcel > 0) {
      if (summary.success_ratio >= 95) {
        return { 
            riskLabel: 'Low Risk',
            icon: <CheckCircle className="w-4 h-4" />,
            triggerBadgeClasses: "bg-green-100 text-green-800 hover:bg-green-200 border-green-200",
            headerGradient: "from-green-500 to-emerald-600"
        };
      } else if (summary.success_ratio >= 80) {
        return { 
            riskLabel: 'Medium Risk',
            icon: <Shield className="w-4 h-4" />,
            triggerBadgeClasses: "bg-yellow-100 text-yellow-800 hover:bg-yellow-200 border-yellow-200",
            headerGradient: "from-yellow-500 to-amber-600"
        };
      } else {
        return { 
            riskLabel: 'High Risk',
            icon: <AlertTriangle className="w-4 h-4" />,
            triggerBadgeClasses: "bg-red-100 text-red-800 hover:bg-red-200 border-red-200",
            headerGradient: "from-red-500 to-rose-600"
        };
      }
    }
    // New customer or no data
    return {
        riskLabel: 'New Customer',
        icon: <UserPlus className="w-4 h-4" />,
        triggerBadgeClasses: "bg-blue-100 text-blue-800 hover:bg-blue-200 border-blue-200",
        headerGradient: "from-blue-500 to-sky-600"
    };
  }

  const riskInfo = getRiskInfo();
  
  const parsedCourierData = finalCourierData ? JSON.parse(JSON.stringify(finalCourierData)) : null;
  const summary = parsedCourierData?.courierData?.summary;
  const couriers = parsedCourierData?.courierData ? [
    parsedCourierData.courierData.pathao,
    parsedCourierData.courierData.steadfast,
    parsedCourierData.courierData.redx,
    parsedCourierData.courierData.paperfly,
    parsedCourierData.courierData.parceldex,
  ].filter(c => c && c.total_parcel > 0) : [];


  return (
    <HoverCard>
      <HoverCardTrigger asChild>
        <Badge variant="outline" className={`cursor-pointer ${riskInfo.triggerBadgeClasses}`}>
          {displayName}
        </Badge>
      </HoverCardTrigger>
      <HoverCardContent className="w-96 p-0 overflow-hidden shadow-2xl rounded-lg" side="top">
        {/* Header */}
        <div className={`p-4 bg-gradient-to-br ${riskInfo.headerGradient}`}>
            <div className="flex items-center gap-3">
                <div className="bg-white/20 p-2 rounded-full">{riskInfo.icon && React.cloneElement(riskInfo.icon, { className: "w-6 h-6 text-white" })}</div>
                <div>
                    <h3 className="font-bold text-white text-lg">{displayName}</h3>
                    <p className="text-white/90 text-sm">{riskInfo.riskLabel}</p>
                </div>
            </div>
        </div>
        
        <div className="p-4 space-y-4">
          {/* Customer Details */}
          <div>
            <h4 className="font-semibold text-gray-700 mb-2 text-sm">Customer Details</h4>
            <div className="text-sm text-gray-600 space-y-2">
              <div className="flex items-start gap-3"><Phone className="w-4 h-4 mt-0.5 text-gray-400 flex-shrink-0" /><span className="flex-1">{order.billing_phone}</span></div>
              <div className="flex items-start gap-3"><MapPin className="w-4 h-4 mt-0.5 text-gray-400 flex-shrink-0" /><span className="flex-1">{order.billing_address}, {order.billing_city}</span></div>
            </div>
          </div>
          
          {/* Courier History */}
          <div className="border-t border-gray-200 pt-4">
            <h4 className="font-semibold text-gray-700 mb-3 text-sm">Courier Summary</h4>
            {summary && summary.total_parcel > 0 ? (
              <div className="space-y-4">
                {/* Summary Stats */}
                <div className="grid grid-cols-2 gap-4">
                   <StatDisplay icon={<Package size={18}/>} label="Total Parcels" value={summary.total_parcel} />
                   <StatDisplay icon={<TrendingUp size={18}/>} label="Success Rate" value={`${summary.success_ratio.toFixed(1)}%`} />
                   <StatDisplay icon={<CheckCircle size={18} className="text-green-500"/>} label="Successful" value={summary.success_parcel} />
                   <StatDisplay icon={<XCircle size={18} className="text-red-500"/>} label="Cancelled" value={summary.cancelled_parcel} />
                </div>
                {/* Courier Breakdown Table */}
                {couriers.length > 0 && (
                   <div className="space-y-3">
                    {couriers.map(courier => (
                        <CourierProgressItem key={courier.name} courier={courier} />
                    ))}
                    </div>
                )}
              </div>
            ) : (
              <p className="text-sm text-gray-500">No courier history found.</p>
            )}
          </div>
        </div>
      </HoverCardContent>
    </HoverCard>
  );
}

const StatDisplay = ({ icon, label, value }: { icon: React.ReactNode, label: string, value: string | number }) => (
    <div className="flex items-center gap-3">
        <div className="bg-gray-100 p-2 rounded-lg">{icon}</div>
        <div>
            <p className="text-xs text-gray-500">{label}</p>
            <p className="font-bold text-gray-900 text-sm">{value}</p>
        </div>
    </div>
);

const CourierProgressItem = ({ courier }: { courier: { name: string, total_parcel: number, success_ratio: number }}) => {
    const successRate = courier.success_ratio;
    let progressBarColor = "bg-green-500";
    if (successRate < 80) progressBarColor = "bg-red-500";
    else if (successRate < 95) progressBarColor = "bg-yellow-500";

    return (
        <div>
            <div className="flex justify-between items-baseline mb-1">
                <span className="text-sm font-medium text-gray-700">{courier.name}</span>
                <span className="text-xs text-gray-500">{courier.total_parcel} parcels</span>
            </div>
             <div className="w-full bg-gray-200 rounded-full h-1.5">
                <div className={`${progressBarColor} h-1.5 rounded-full`} style={{ width: `${successRate}%` }}></div>
            </div>
        </div>
    )
}

// Component for Hover Card on order items
function OrderItemsHoverCard({ order }: { order: Order }) {
  const items = JSON.parse(order.order_items || '[]') as { name: string; quantity: number; price: string }[];
  
  if (items.length === 0) {
    return (
      <div className="text-left">
        <div className="text-gray-500">No items</div>
        <div className="font-bold text-gray-900">৳{order.total_price.toFixed(2)}</div>
      </div>
    );
  }

  return (
    <HoverCard>
      <HoverCardTrigger asChild>
        <div className="cursor-pointer text-left flex flex-col items-start">
          <span className="font-bold text-gray-900">৳{order.total_price.toFixed(2)}</span>
          <span className="text-xs text-gray-600">{items.length} item{items.length > 1 ? 's' : ''}</span>
        </div>
      </HoverCardTrigger>
      <HoverCardContent className="w-80" side="top">
        <div className="space-y-2">
          <div className="flex flex-col gap-2">
            {items.map((item, index) => (
              <div key={index} className="flex items-center gap-2">
                <span className="inline-block text-xs font-semibold rounded px-1 min-w-[24px] text-center border">{item.quantity}x</span>
                <span className="font-medium flex-1 text-sm">{item.name}</span>
                <span className="text-sm text-gray-700 font-semibold">৳{parseFloat(item.price).toFixed(2)}</span>
              </div>
            ))}
          </div>
          <div className="mt-2 pt-2 border-t">
            <div className="flex justify-between text-xs text-gray-500 mb-1">
              <span>Subtotal</span>
              <span>৳{order.subtotal?.toFixed(2) || '0.00'}</span>
            </div>
            {order.discount_total && order.discount_total > 0 && (
              <div className="flex justify-between text-xs text-red-500 mb-1">
                <span>Discount</span>
                <span>-৳{order.discount_total.toFixed(2)}</span>
              </div>
            )}
            {order.shipping_total && order.shipping_total > 0 && (
              <div className="flex justify-between text-xs text-blue-500 mb-1">
                <span>Shipping</span>
                <span>৳{order.shipping_total.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between text-base font-bold text-gray-900 mt-2">
              <span>Total</span>
              <span>৳{order.total_price.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </HoverCardContent>
    </HoverCard>
  );
}

function OrderDetailsModal({ order, isOpen, onClose }: { order: Order | null; isOpen: boolean; onClose: () => void; }) {
  if (!order) return null;

  const items = JSON.parse(order.order_items || '[]') as { name: string; quantity: number; price: string }[];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Order #{order.order_id}</DialogTitle>
          <DialogDescription>
            Full details for the order placed on {formatDate(order.order_date)}.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-4">
          
          <div>
            <h4 className="font-semibold mb-2 text-lg">Customer & Billing</h4>
            <div className="text-sm text-gray-600 space-y-1">
              <p><strong>Name:</strong> {order.billing_first_name} {order.billing_last_name}</p>
              <p><strong>Phone:</strong> {order.billing_phone}</p>
              <p><strong>Address:</strong> {order.billing_address}, {order.billing_city}</p>
              {order.billing_state && <p><strong>State:</strong> {order.billing_state}</p>}
            </div>
          </div>

          <div>
            <h4 className="font-semibold mb-2 text-lg">Order Summary</h4>
            <div className="flex flex-col gap-2">
            {items.map((item, index) => (
              <div key={index} className="flex items-center gap-2 text-sm">
                <span className="inline-block text-xs font-semibold rounded px-1 min-w-[24px] text-center border">{item.quantity}x</span>
                <span className="font-medium flex-1">{item.name}</span>
                <span className="text-gray-700 font-semibold">৳{parseFloat(item.price).toFixed(2)}</span>
              </div>
            ))}
          </div>
          <div className="mt-2 pt-2 border-t">
            <div className="flex justify-between text-xs text-gray-500 mb-1">
              <span>Subtotal</span>
              <span>৳{order.subtotal?.toFixed(2) || '0.00'}</span>
            </div>
             {order.discount_total && order.discount_total > 0 && (
              <div className="flex justify-between text-xs text-red-500 mb-1">
                <span>Discount</span>
                <span>-৳{order.discount_total.toFixed(2)}</span>
              </div>
            )}
            {order.shipping_total && order.shipping_total > 0 && (
              <div className="flex justify-between text-xs text-blue-500 mb-1">
                <span>Shipping</span>
                <span>৳{order.shipping_total.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between text-base font-bold text-gray-900 mt-2">
              <span>Total</span>
              <span>৳{order.total_price.toFixed(2)}</span>
            </div>
          </div>
          </div>

          <div>
            <h4 className="font-semibold mb-2 text-lg">Tracking</h4>
             <div className="space-y-1 text-sm">
                  {order.steadfast_status && (
                    <p><strong>SteadFast:</strong> {order.steadfast_status}</p>
                  )}
                  {order.pathao_status && (
                    <p><strong>Pathao:</strong> {order.pathao_status}</p>
                  )}
                  {!order.steadfast_status && !order.pathao_status && (
                    <p className="text-gray-500">Not assigned to a courier yet.</p>
                  )}
                  <p><strong>Origin:</strong> {order.origin || 'Unknown'}</p>
              </div>
          </div>
        </div>
        <DialogFooter>
          <Button onClick={onClose} variant="outline">Close</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function OrdersTable({ orders, isLoading, storeId }: OrdersTableProps) {
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  console.log("Orders:", orders);

  if (isLoading) {
    return (
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Customer & Billing</TableHead>
              <TableHead>Order Total</TableHead>
              <TableHead className="hidden md:table-cell">Date</TableHead>
              <TableHead>Courier Status</TableHead>
              <TableHead className="hidden md:table-cell">Origin</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {Array.from({ length: 5 }).map((_, i) => (
              <TableRow key={i}>
                <TableCell className="animate-pulse bg-gray-100 h-8" />
                <TableCell className="animate-pulse bg-gray-100 h-8" />
                <TableCell className="animate-pulse bg-gray-100 h-8" />
                <TableCell className="animate-pulse bg-gray-100 h-8" />
                <TableCell className="animate-pulse bg-gray-100 h-8" />
                <TableCell className="animate-pulse bg-gray-100 h-8" />
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    )
  }

  if (!orders?.length) {
    return (
      <div className="rounded-md border p-8 text-center text-gray-500">
        No orders found
      </div>
    )
  }

  return (
    <>
      <div className="rounded-md border mx-[-1.5rem] sm:mx-0">
      <Table>
        <TableHeader>
          <TableRow>
              <TableHead className="text-xs sm:text-sm">Customer & Billing</TableHead>
              <TableHead className="text-xs sm:text-sm">Order Total</TableHead>
              <TableHead className="hidden md:table-cell text-xs sm:text-sm">Date</TableHead>
              <TableHead className="text-xs sm:text-sm">Courier Status</TableHead>
              <TableHead className="hidden md:table-cell text-xs sm:text-sm">Origin</TableHead>
              <TableHead className="text-right text-xs sm:text-sm">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {orders.map((order) => (
            <TableRow key={order.id}>
                <TableCell className="py-4 px-2 align-top text-left font-medium text-xs sm:text-sm">
                  <CustomerRiskHoverCard order={order} storeId={storeId} />
              </TableCell>
                <TableCell className="py-4 px-2 align-top text-left text-xs sm:text-sm">
                  <OrderItemsHoverCard order={order} />
              </TableCell>
                <TableCell className="py-4 px-2 hidden md:table-cell align-top text-left text-xs sm:text-sm">
                  {formatDate(order.order_date)}
              </TableCell>
                <TableCell className="py-4 px-2 align-top text-left">
                <div className="space-y-1">
                  {order.steadfast_status && (
                      <Badge variant="outline" className="block text-xs">
                      SteadFast: {order.steadfast_status}
                    </Badge>
                  )}
                  {order.pathao_status && (
                      <Badge variant="outline" className="block text-xs">
                      Pathao: {order.pathao_status}
                    </Badge>
                  )}
                  {!order.steadfast_status && !order.pathao_status && (
                      <Badge variant="secondary" className="text-xs">Not Assigned</Badge>
                  )}
                </div>
              </TableCell>
                <TableCell className="py-4 px-2 hidden md:table-cell align-top text-left">
                <Badge variant={
                  order.origin === 'website' ? 'default' :
                  order.origin === 'mobile_app' ? 'secondary' :
                  order.origin === 'api' ? 'outline' :
                  'secondary'
                  } className="text-xs">
                  {order.origin || 'Unknown'}
                </Badge>
              </TableCell>
                <TableCell className="py-4 px-2 align-top text-right">
                  {/* Desktop Actions */}
                  <div className="hidden md:block">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <span className="sr-only">Open menu</span>
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => console.log('Edit', order.id)}>
                          <Edit className="mr-2 h-4 w-4" />
                          <span>Edit</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setSelectedOrder(order)}>
                          <Eye className="mr-2 h-4 w-4" />
                          <span>View Details</span>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem 
                          className="text-red-600 focus:text-red-600 flex justify-between items-center" 
                          onClick={() => console.log('Delete', order.id)}
                        >
                          <span>Delete</span>
                          <Trash2 className="h-4 w-4" />
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                   {/* Mobile Action */}
                  <div className="md:hidden">
                    <Button variant="ghost" className="h-8 w-8 p-0" onClick={() => setSelectedOrder(order)}>
                      <span className="sr-only">View details</span>
                      <Eye className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
      <OrderDetailsModal 
        order={selectedOrder}
        isOpen={!!selectedOrder}
        onClose={() => setSelectedOrder(null)}
      />
    </>
  )
} 