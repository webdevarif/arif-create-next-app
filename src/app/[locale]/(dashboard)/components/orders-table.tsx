// src/app/[locale]/(dashboard)/components/orders-table.tsx
"use client"

import React, { useState, useEffect } from "react"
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
  DialogTrigger,
} from "@/components/ui/dialog"
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card"
import { formatDate } from "@/lib/utils"
import type { Order } from "@/types/orderTypes"
import { useCustomerCourierData, useSteadfastOrder, useOrderCourierUpdate } from "@/hooks/useCourier"
import { MoreVertical, Edit, Trash2, Eye, User, Phone, MapPin, Package, TrendingUp, CheckCircle, XCircle, AlertTriangle, Shield, UserPlus, Loader2, RefreshCw, Copy, Truck, Clock, PackageCheck, UserCircle, Building } from "lucide-react"
import { toast } from "sonner"
import { SteadfastTrackingResponse, SteadfastConsignmentDetails, SteadfastTrackingEvent } from "@/types/courierTypes"
import { CourierService } from "@/services/courierService"
import useSWRMutation from 'swr/mutation';
import { Separator } from "@/components/ui/separator"

type OrderWithCourierFields = Order & {
  steadfast_consignment_id?: string | null;
  steadfast_tracking_code?: string | null;
  pathao_consignment_id?: string | null;
  pathao_tracking_code?: string | null;
};

interface OrdersTableProps {
  orders: OrderWithCourierFields[]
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

  const displayName = (`${order.billing_first_name || ''} ${order.billing_last_name || ''}`.trim()) || customer?.name || 'Unknown';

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

// --- Temporary Hook Definition ---
// This should be in useCourier.ts, but placing it here due to file-op issues.
function useSteadfastTracking() {
  const { trigger: getTracking, isMutating: isLoading } = useSWRMutation(
    '/api/courier/steadfast/track',
    async (url: string, { arg }: { arg: { trackingCode: string } }) => {
      return CourierService.getSteadfastTrackingDetails(arg.trackingCode);
    }
  );
  return { getSteadfastTracking: getTracking, isTrackingLoading: isLoading };
}
// --- End Temporary Hook Definition ---

// --- New Tracking Details Modal Component ---
function TrackingDetailsModal({ trackingCode, triggerButton }: { trackingCode: string, triggerButton: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [trackingData, setTrackingData] = useState<SteadfastTrackingResponse | null>(null);
  const { getSteadfastTracking, isTrackingLoading } = useSteadfastTracking();

  // Static mock data for preview - using the actual data provided
  const mockTrackingData: SteadfastTrackingResponse = [
    {
      cus_name: "suvo",
      cus_address: "Siyalko,shibnatpur,-",
      cus_phone: "01886696545",
      cod_amount: 1800,
      track_id: "8E7B2CAA9FC",
      invoice: "25061-282",
      status: 2,
      rider: {
        name: "Rezaul karim",
        phone: "01791696545"
      },
      currenthub: {
        name: "Sirajganj",
        phone: "01321230739"
      }
    },
    [
      {
        id: 899287313,
        consignment_id: 149402314,
        text: "Consignment has been marked as delivered by rider.",
        created_at: "2025-06-03T12:30:46.000000Z",
        deliveryman: {
          name: "Rezaul karim",
          phone: "01791696545"
        }
      },
      {
        id: 899285915,
        consignment_id: 149402314,
        text: "Rider Note: \"মার্চেন্ট ইনফর্ম আগামীকাল ডেলিভারি আপডেট করা হবে\"",
        created_at: "2025-06-03T12:30:11.000000Z",
        deliveryman: {
          name: "Rezaul karim",
          phone: "01791696545"
        }
      },
      {
        id: 899241398,
        consignment_id: 149402314,
        text: "Changes: COD '2080' to '1800'. By User Md Jahid Hossain(1482146)Note '-' to ''.",
        created_at: "2025-06-03T12:12:09.000000Z",
        deliveryman: null
      },
      {
        id: 896028717,
        consignment_id: 149402314,
        text: "Rider Note: \"কাষ্টমার লোকেশন এর বাহিরে আছে\"",
        created_at: "2025-06-02T14:12:26.000000Z",
        deliveryman: {
          name: "Rezaul karim",
          phone: "01791696545"
        }
      },
      {
        id: 894682616,
        consignment_id: 149402314,
        text: "Assigned to rider.",
        created_at: "2025-06-02T06:07:22.000000Z",
        deliveryman: {
          name: "Rezaul karim",
          phone: "01791696545"
        }
      },
      {
        id: 894437515,
        consignment_id: 149402314,
        text: "Consignment has been received at SIRAJGANJ.",
        created_at: "2025-06-02T04:41:01.000000Z",
        deliveryman: null
      },
      {
        id: 894031511,
        consignment_id: 149402314,
        text: "Consignment sent to SIRAJGANJ.  Dispatch ID: 6007036",
        created_at: "2025-06-01T23:21:13.000000Z",
        deliveryman: null
      },
      {
        id: 893594407,
        consignment_id: 149402314,
        text: "Consignment has been received at SAVAR WAREHOUSE.",
        created_at: "2025-06-01T19:57:55.000000Z",
        deliveryman: null
      },
      {
        id: 892904083,
        consignment_id: 149402314,
        text: "Consignment sent to SAVAR WAREHOUSE.  Dispatch ID: 5995555",
        created_at: "2025-06-01T16:01:19.000000Z",
        deliveryman: null
      },
      {
        id: 892672869,
        consignment_id: 149402314,
        text: "Status has been updated as pending",
        created_at: "2025-06-01T14:46:31.000000Z",
        deliveryman: null
      },
      {
        id: 892404081,
        consignment_id: 149402314,
        text: "Consignment created by Sender(API).",
        created_at: "2025-06-01T13:15:09.000000Z",
        deliveryman: null
      }
    ]
  ];

  const handleFetchTracking = async () => {
    // Use mock data for preview
    setTrackingData(mockTrackingData);
  };

  const onOpenChange = (open: boolean) => {
    setIsOpen(open);
    if (open && !trackingData) {
      handleFetchTracking();
    }
  };
  
  const consignment = trackingData ? trackingData[0] : null;
  const events = trackingData ? trackingData[1] : [];

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>{triggerButton}</DialogTrigger>
      <DialogContent className="max-w-5xl max-h-[95vh] overflow-hidden p-0 border-0 shadow-2xl">
        {/* Gradient Header */}
        <div className="bg-gradient-to-r from-[#00b795] via-[#00a085] to-[#008f75] text-white p-6 rounded-t-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-white/20 p-3 rounded-full">
                <PackageCheck className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold">SteadFast Tracking</h2>
                <p className="text-white/90 text-sm">Live shipment tracking information</p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-sm text-white/80">Tracking Code</div>
              <div className="font-mono font-bold text-lg">8E7B2CAA9FC</div>
            </div>
          </div>
        </div>

        {isTrackingLoading && !trackingData && (
          <div className="flex items-center justify-center p-16">
            <div className="text-center">
              <Loader2 className="h-12 w-12 animate-spin mx-auto mb-4 text-[#00b795]" />
              <p className="text-gray-600">Loading tracking details...</p>
            </div>
          </div>
        )}
        
        {!isTrackingLoading && !trackingData && (
          <div className="text-center p-16">
            <Package className="h-12 w-12 mx-auto mb-4 text-gray-400" />
            <p className="text-gray-600">No tracking data found.</p>
          </div>
        )}
        
        {consignment && (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-0 max-h-[80vh] overflow-hidden bg-white">
            {/* Left Sidebar: Info Cards */}
            <div className="lg:col-span-1 bg-white p-6 space-y-6 overflow-y-auto border-r border-gray-100 scrollbar-hide">
              {/* Customer Section */}
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <div className="bg-blue-100 p-2 rounded-lg">
                    <UserCircle className="w-5 h-5 text-blue-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900">Customer</h3>
                </div>
                <div className="space-y-4">
                  <div>
                    <p className="text-xs text-gray-500">Name</p>
                    <p className="font-medium text-gray-800">{consignment.cus_name}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Phone</p>
                    <a href={`tel:${consignment.cus_phone}`} className="font-medium text-gray-800 flex items-center gap-2 hover:text-[#00b795] transition-colors">
                      <Phone className="w-4 h-4 flex-shrink-0" />
                      <span>{consignment.cus_phone}</span>
                    </a>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Address</p>
                     <a 
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(consignment.cus_address)}`} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="font-medium text-gray-800 text-sm flex items-start gap-2 hover:text-[#00b795] transition-colors"
                    >
                      <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" />
                      <span>{consignment.cus_address}</span>
                    </a>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">COD Amount</p>
                    <p className="font-bold text-xl text-[#00b795]">৳{consignment.cod_amount}</p>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Rider Section */}
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <div className="bg-green-100 p-2 rounded-lg">
                    <User className="w-5 h-5 text-green-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900">Rider</h3>
                </div>
                <div className="space-y-4">
                  <div>
                    <p className="text-xs text-gray-500">Name</p>
                    <p className="font-medium text-gray-800">{consignment.rider?.name || 'Not Assigned'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Phone</p>
                    {consignment.rider?.phone ? (
                      <a href={`tel:${consignment.rider.phone}`} className="font-medium text-gray-800 flex items-center gap-2 hover:text-[#00b795] transition-colors">
                        <Phone className="w-4 h-4 flex-shrink-0" />
                        <span>{consignment.rider.phone}</span>
                      </a>
                    ) : (
                      <p className="font-medium text-gray-800">N/A</p>
                    )}
                  </div>
                </div>
              </div>

              <Separator />

              {/* Hub Section */}
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <div className="bg-purple-100 p-2 rounded-lg">
                    <Building className="w-5 h-5 text-purple-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900">Hub</h3>
                </div>
                <div className="space-y-4">
                  <div>
                    <p className="text-xs text-gray-500">Name</p>
                    <p className="font-medium text-gray-800">{consignment.currenthub?.name || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Phone</p>
                    {consignment.currenthub?.phone ? (
                      <a href={`tel:${consignment.currenthub.phone}`} className="font-medium text-gray-800 flex items-center gap-2 hover:text-[#00b795] transition-colors">
                        <Phone className="w-4 h-4 flex-shrink-0" />
                        <span>{consignment.currenthub.phone}</span>
                      </a>
                    ) : (
                      <p className="font-medium text-gray-800">N/A</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
            
            {/* Right Side: Timeline */}
            <div className="lg:col-span-3 bg-white p-6 overflow-y-auto scrollbar-hide">
              <div className="flex items-center gap-3 mb-6">
                <div className="bg-[#00b795] p-2 rounded-lg">
                  <Clock className="w-5 h-5 text-white" />
                </div>
                <h3 className="text-xl font-bold text-gray-900">Tracking Timeline</h3>
              </div>
              
              <div className="relative">
                {/* Timeline Line */}
                <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-gradient-to-b from-[#00b795] via-gray-200 to-gray-200"></div>
                
                {/* Timeline Items */}
                <div className="space-y-6">
                  {events.map((event, index) => (
                    <div key={event.id} className="relative flex items-start gap-4">
                      {/* Timeline Dot */}
                      <div className={`relative z-10 flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center ${
                        index === 0 
                          ? 'bg-[#00b795] shadow-lg shadow-[#00b795]/30' 
                          : 'bg-white border-2 border-gray-300'
                      }`}>
                        {index === 0 ? (
                          <CheckCircle className="w-6 h-6 text-white" />
                        ) : (
                          <div className="w-3 h-3 rounded-full bg-gray-400"></div>
                        )}
                      </div>
                      
                      {/* Content Card */}
                      <div className={`flex-1 p-5 rounded-xl border transition-all duration-200 hover:shadow-md ${
                        index === 0 
                          ? 'bg-gradient-to-r from-[#00b795]/5 to-[#00b795]/10 border-[#00b795]/20' 
                          : 'bg-gray-50 border-gray-200'
                      }`}>
                        <p className={`text-sm leading-relaxed ${
                          index === 0 ? 'text-gray-900 font-medium' : 'text-gray-700'
                        }`}>
                          {event.text}
                        </p>
                        
                        <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-100">
                          <time className="text-xs text-gray-500 font-medium">
                            {formatDate(event.created_at)}
                          </time>
                          {event.deliveryman && (
                            <div className="flex items-center gap-2">
                              <div className="w-2 h-2 rounded-full bg-[#00b795]"></div>
                              <span className="text-xs text-[#00b795] font-medium bg-[#00b795]/10 px-2 py-1 rounded-full">
                                {event.deliveryman.name}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

// Component for Courier Selection Dropdown
function CourierSelectionDropdown({ order, storeId, onCourierUpdate }: { 
  order: OrderWithCourierFields; 
  storeId?: number;
  onCourierUpdate: (orderId: number, courierData: any) => void;
}) {
  const { createSteadfastOrder, isCreating } = useSteadfastOrder();
  const [selectedCourier, setSelectedCourier] = useState<string>('');
  
  const handleCourierSelect = async (courierName: string) => {
    if (courierName === 'steadfast') {
      try {
        const customer = (order as any).customers;
        const recipientName = (`${order.billing_first_name || ''} ${order.billing_last_name || ''}`.trim()) || customer?.name || 'Unknown';

        // Sanitize and format the phone number to be exactly 11 digits
        let formattedPhone = order.billing_phone.replace(/\D/g, ''); // Remove all non-digit characters

        if (formattedPhone.length > 11) {
          // If the number is longer than 11 digits, it might have a country code.
          // We take the last 11 digits, which is the standard for a local number.
          // e.g., 8801... -> 01...
          formattedPhone = formattedPhone.slice(-11);
        }
        
        // After stripping country codes, we might have a 10-digit number (e.g. 17...).
        // Prepend '0' to make it a valid 11-digit number.
        if (formattedPhone.length === 10) {
          formattedPhone = '0' + formattedPhone;
        }
        
        if (formattedPhone.length !== 11) {
          toast.error(`Phone number must be 11 digits. Current: ${formattedPhone.length} digits (${formattedPhone})`);
          return;
        }

        const orderData = {
          invoice: order.order_id,
          recipient_name: recipientName,
          recipient_phone: formattedPhone,
          recipient_address: `${order.billing_address}, ${order.billing_city}`,
          cod_amount: order.total_price,
        };

        const result = await createSteadfastOrder(orderData);
        
        if (result.success && result.consignment) {
          onCourierUpdate(order.id, {
            courier_name: 'steadfast',
            consignment_id: result.consignment.consignment_id.toString(),
            tracking_code: result.consignment.tracking_code,
            status: result.consignment.status,
          });
          toast.success(`SteadFast order created successfully!`);
        } else {
          toast.error(result.message || 'Failed to create SteadFast order');
        }
      } catch (error) {
        console.error('Error creating SteadFast order:', error);
        toast.error('Failed to create SteadFast order');
      }
    } else if (courierName === 'pathao') {
      // TODO: Implement Pathao integration
      console.log('Pathao integration will be implemented later');
      toast.info('Pathao integration coming soon!');
    }
    
    setSelectedCourier('');
  };

  // If order already has courier status, show badge with hover card
  if (order.steadfast_status && order.steadfast_consignment_id) {
    return (
      <div className="flex flex-col items-start">
        <TrackingDetailsModal
          trackingCode={order.steadfast_tracking_code || '8E7B2CAA9FC'}
          triggerButton={
            <Badge 
              className="font-mono cursor-pointer hover:opacity-80 transition-all duration-200 bg-[#00b795] text-white border-[#00b795] hover:bg-[#009a7d] hover:border-[#009a7d] shadow-sm"
            >
              {order.steadfast_consignment_id}
            </Badge>
          }
        />
      </div>
    );
  }

  if (order.pathao_status && order.pathao_consignment_id) {
    return (
      <div className="flex flex-col items-start">
        <Badge 
          variant="destructive"
          className="font-mono cursor-pointer hover:opacity-80 transition-all duration-200 shadow-sm"
        >
          {order.pathao_consignment_id}
        </Badge>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <Select value={selectedCourier} onValueChange={handleCourierSelect} disabled={isCreating}>
        <SelectTrigger className="w-full text-xs">
          <SelectValue placeholder={isCreating ? "Creating..." : "Select Courier"} />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="steadfast" disabled={isCreating}>
            {isCreating ? (
              <div className="flex items-center gap-2">
                <Loader2 className="h-3 w-3 animate-spin" />
                Creating SteadFast Order...
              </div>
            ) : (
              "SteadFast"
            )}
          </SelectItem>
          <SelectItem value="pathao">Pathao</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}

export function OrdersTable({ orders: initialOrders, isLoading, storeId }: OrdersTableProps) {
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [orders, setOrders] = useState<OrderWithCourierFields[]>(initialOrders || []);
  const { updateOrderCourierInfo, isUpdating } = useOrderCourierUpdate();

  useEffect(() => {
    setOrders(initialOrders || []);
  }, [initialOrders]);

  const handleCourierUpdate = async (orderId: number, courierData: any) => {
    try {
      await updateOrderCourierInfo({ orderId, courierData });
      
      // Update the local state to immediately reflect the change
      setOrders(currentOrders =>
        currentOrders.map(order => {
          if (order.id === orderId) {
            // Merge the new courier data into the existing order object
            return { 
              ...order, 
              steadfast_consignment_id: courierData.consignment_id,
              steadfast_tracking_code: courierData.tracking_code,
              steadfast_status: courierData.status,
            };
          }
          return order;
        })
      );
      toast.success(`Order assigned to ${courierData.courier_name} successfully!`);
    } catch (error) {
      console.error('Error updating order courier info:', error);
      toast.error('Failed to update order courier information');
    }
  };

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
                  <CourierSelectionDropdown 
                    order={order} 
                    storeId={storeId}
                    onCourierUpdate={handleCourierUpdate}
                  />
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