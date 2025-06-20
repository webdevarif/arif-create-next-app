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
import type { ApiCustomer } from "@/types/customerTypes"
import { useCustomerCourierData } from "@/hooks/useCourier"
import { MoreVertical, Edit, Trash2, Eye, User, Phone, MapPin, Package, TrendingUp, CheckCircle, XCircle, AlertTriangle, Shield, UserPlus, Mail, Calendar, DollarSign, ShoppingCart } from "lucide-react"

interface CustomersTableProps {
  customers: ApiCustomer[]
  isLoading?: boolean
  storeId?: number
}

// Customer Risk Hover Card Component
function CustomerRiskHoverCard({ customer, storeId }: { customer: ApiCustomer; storeId?: number }) {
  const initialCourierData = customer?.courier_data ? JSON.parse(customer.courier_data) : null;

  // Only fetch data if it's not already available on the customer record
  const { courierData: fetchedCourierData, isLoading } = useCustomerCourierData(
    customer.billing.phone || null, 
    storeId || null,
    !initialCourierData // This is the 'enabled' flag. Fetch only if initialCourierData is null.
  );

  const finalCourierData = initialCourierData || fetchedCourierData;

  const displayName = `${customer.first_name || ''} ${customer.last_name || ''}`.trim() || customer.display_name || 'Guest';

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
              <div className="flex items-start gap-3"><Phone className="w-4 h-4 mt-0.5 text-gray-400 flex-shrink-0" /><span className="flex-1">{customer.billing.phone}</span></div>
              <div className="flex items-start gap-3"><Mail className="w-4 h-4 mt-0.5 text-gray-400 flex-shrink-0" /><span className="flex-1">{customer.email}</span></div>
              <div className="flex items-start gap-3"><MapPin className="w-4 h-4 mt-0.5 text-gray-400 flex-shrink-0" /><span className="flex-1">{customer.billing.address_1}, {customer.billing.city}</span></div>
            </div>
          </div>
          
          {/* Customer Stats */}
          <div className="border-t border-gray-200 pt-4">
            <h4 className="font-semibold text-gray-700 mb-3 text-sm">Customer Stats</h4>
            <div className="grid grid-cols-2 gap-4">
              <StatDisplay icon={<Calendar size={18}/>} label="Member Since" value={formatDate(customer.date_created)} />
              <StatDisplay icon={<ShoppingCart size={18}/>} label="Total Orders" value={customer.order_count} />
              <StatDisplay icon={<DollarSign size={18}/>} label="Total Spent" value={`৳${parseFloat(customer.total_spent).toFixed(2)}`} />
              {customer.last_order_date && (
                <StatDisplay icon={<Calendar size={18}/>} label="Last Order" value={formatDate(customer.last_order_date)} />
              )}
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

// Customer Details Modal
function CustomerDetailsModal({ customer, isOpen, onClose }: { customer: ApiCustomer | null; isOpen: boolean; onClose: () => void; }) {
  if (!customer) return null;

  const displayName = `${customer.first_name || ''} ${customer.last_name || ''}`.trim() || customer.display_name || 'Guest';

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Customer Details</DialogTitle>
          <DialogDescription>
            Full details for {displayName}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-4">
          
          <div>
            <h4 className="font-semibold mb-2 text-lg">Basic Information</h4>
            <div className="text-sm text-gray-600 space-y-1">
              <p><strong>Name:</strong> {displayName}</p>
              <p><strong>Username:</strong> {customer.username}</p>
              <p><strong>Email:</strong> {customer.email}</p>
              <p><strong>Member Since:</strong> {formatDate(customer.date_created)}</p>
            </div>
          </div>

          <div>
            <h4 className="font-semibold mb-2 text-lg">Billing Address</h4>
            <div className="text-sm text-gray-600 space-y-1">
              <p><strong>Phone:</strong> {customer.billing.phone}</p>
              <p><strong>Address:</strong> {customer.billing.address_1}</p>
              {customer.billing.address_2 && <p><strong>Address 2:</strong> {customer.billing.address_2}</p>}
              <p><strong>City:</strong> {customer.billing.city}</p>
              <p><strong>State:</strong> {customer.billing.state}</p>
              <p><strong>Postcode:</strong> {customer.billing.postcode}</p>
              <p><strong>Country:</strong> {customer.billing.country}</p>
            </div>
          </div>

          <div>
            <h4 className="font-semibold mb-2 text-lg">Shipping Address</h4>
            <div className="text-sm text-gray-600 space-y-1">
              <p><strong>Address:</strong> {customer.shipping.address_1}</p>
              {customer.shipping.address_2 && <p><strong>Address 2:</strong> {customer.shipping.address_2}</p>}
              <p><strong>City:</strong> {customer.shipping.city}</p>
              <p><strong>State:</strong> {customer.shipping.state}</p>
              <p><strong>Postcode:</strong> {customer.shipping.postcode}</p>
              <p><strong>Country:</strong> {customer.shipping.country}</p>
            </div>
          </div>

          <div>
            <h4 className="font-semibold mb-2 text-lg">Order History</h4>
            <div className="text-sm text-gray-600 space-y-1">
              <p><strong>Total Orders:</strong> {customer.order_count}</p>
              <p><strong>Total Spent:</strong> ৳{parseFloat(customer.total_spent).toFixed(2)}</p>
              {customer.last_order_date && (
                <p><strong>Last Order:</strong> {formatDate(customer.last_order_date)}</p>
              )}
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

export function CustomersTable({ customers, isLoading, storeId }: CustomersTableProps) {
  const [selectedCustomer, setSelectedCustomer] = useState<ApiCustomer | null>(null);

  console.log("Customers:", customers);

  if (isLoading) {
    return (
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Customer</TableHead>
              <TableHead>Contact</TableHead>
              <TableHead className="hidden md:table-cell">Member Since</TableHead>
              <TableHead>Orders & Spending</TableHead>
              <TableHead className="hidden md:table-cell">Last Order</TableHead>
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

  if (!customers?.length) {
    return (
      <div className="rounded-md border p-8 text-center text-gray-500">
        No customers found
      </div>
    )
  }

  return (
    <>
      <div className="rounded-md border mx-[-1.5rem] sm:mx-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="text-xs sm:text-sm">Customer</TableHead>
              <TableHead className="text-xs sm:text-sm">Contact</TableHead>
              <TableHead className="hidden md:table-cell text-xs sm:text-sm">Member Since</TableHead>
              <TableHead className="text-xs sm:text-sm">Orders & Spending</TableHead>
              <TableHead className="hidden md:table-cell text-xs sm:text-sm">Last Order</TableHead>
              <TableHead className="text-right text-xs sm:text-sm">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {customers.map((customer) => (
              <TableRow key={customer.id}>
                <TableCell className="py-4 px-2 align-top text-left font-medium text-xs sm:text-sm">
                  <CustomerRiskHoverCard customer={customer} storeId={storeId} />
                </TableCell>
                <TableCell className="py-4 px-2 align-top text-left text-xs sm:text-sm">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Phone className="h-3 w-3 text-gray-400" />
                      <span className="text-xs">{customer.billing.phone}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Mail className="h-3 w-3 text-gray-400" />
                      <span className="text-xs">{customer.email}</span>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="py-4 px-2 hidden md:table-cell align-top text-left text-xs sm:text-sm">
                  {formatDate(customer.date_created)}
                </TableCell>
                <TableCell className="py-4 px-2 align-top text-left text-xs sm:text-sm">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <ShoppingCart className="h-3 w-3 text-gray-400" />
                      <span className="text-xs">{customer.order_count} orders</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <DollarSign className="h-3 w-3 text-gray-400" />
                      <span className="text-xs">৳{parseFloat(customer.total_spent).toFixed(2)}</span>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="py-4 px-2 hidden md:table-cell align-top text-left text-xs sm:text-sm">
                  {customer.last_order_date ? formatDate(customer.last_order_date) : 'No orders yet'}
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
                        <DropdownMenuItem onClick={() => console.log('Edit', customer.id)}>
                          <Edit className="mr-2 h-4 w-4" />
                          <span>Edit</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setSelectedCustomer(customer)}>
                          <Eye className="mr-2 h-4 w-4" />
                          <span>View Details</span>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem 
                          className="text-red-600 focus:text-red-600 flex justify-between items-center" 
                          onClick={() => console.log('Delete', customer.id)}
                        >
                          <span>Delete</span>
                          <Trash2 className="h-4 w-4" />
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                   {/* Mobile Action */}
                  <div className="md:hidden">
                    <Button variant="ghost" className="h-8 w-8 p-0" onClick={() => setSelectedCustomer(customer)}>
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
      <CustomerDetailsModal 
        customer={selectedCustomer}
        isOpen={!!selectedCustomer}
        onClose={() => setSelectedCustomer(null)}
      />
    </>
  )
} 