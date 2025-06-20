"use client"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { formatDate } from "@/lib/utils"
import type { Order } from "@/types/orderTypes"
import { CourierRiskBadge } from "@/components/courier/CourierRiskBadge"
import { useCustomerCourierData } from "@/hooks/useCourier"

interface OrdersTableProps {
  orders: Order[]
  isLoading?: boolean
  storeId?: number
}

// Component to render courier data for a single order
function OrderCourierData({ phone, storeId }: { phone: string; storeId?: number }) {
  const { courierData, isLoading } = useCustomerCourierData(phone, storeId || null);
  
  if (isLoading) {
    return <div className="animate-pulse bg-gray-200 h-6 w-20 rounded" />;
  }

  return (
    <CourierRiskBadge 
      courierData={courierData ? JSON.stringify(courierData) : null}
      phone={phone}
    />
  );
}

export function OrdersTable({ orders, isLoading, storeId }: OrdersTableProps) {
  if (isLoading) {
    return (
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="align-top text-left">Customer & Billing</TableHead>
              <TableHead className="align-top text-left">Order Items & Total</TableHead>
              <TableHead className="align-top text-left">Date</TableHead>
              <TableHead className="align-top text-left">Courier Status</TableHead>
              <TableHead className="align-top text-left">Origin</TableHead>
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
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="text-left">Customer & Billing</TableHead>
            <TableHead className="text-left">Order Items & Total</TableHead>
            <TableHead className="text-left">Date</TableHead>
            <TableHead className="text-left">Courier Status</TableHead>
            <TableHead className="text-left">Origin</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {orders.map((order) => (
            <TableRow key={order.id}>
              <TableCell className="align-top text-left">
                <div className="space-y-1">
                  <div className="font-medium">
                    {order.billing_first_name} {order.billing_last_name}
                  </div>
                  <div className="text-sm text-gray-500">
                    <div>{order.billing_phone}</div>
                    <div>{order.billing_address}</div>
                    <div>{order.billing_city}</div>
                    {order.billing_state && <div>{order.billing_state}</div>}
                  </div>
                  <div className="mt-2">
                    <OrderCourierData 
                      phone={order.billing_phone}
                      storeId={storeId}
                    />
                  </div>
                </div>
              </TableCell>
              <TableCell className="align-top text-left">
                <div className="space-y-2">
                  <div className="flex flex-col gap-2">
                    {JSON.parse(order.order_items || '[]').map((item: any, index: number) => (
                      <div key={index} className="flex items-center gap-2">
                        <span className="inline-block text-xs font-semibold rounded px-1 min-w-[24px] text-center border">{item.quantity}x</span>
                        <span className="font-medium flex-1">{item.name}</span>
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
              </TableCell>
              <TableCell className="align-top text-left">
                <div className="text-sm">
                  {formatDate(order.order_date)}
                </div>
              </TableCell>
              <TableCell className="align-top text-left">
                <div className="space-y-1">
                  {order.steadfast_status && (
                    <Badge variant="outline" className="block">
                      SteadFast: {order.steadfast_status}
                    </Badge>
                  )}
                  {order.pathao_status && (
                    <Badge variant="outline" className="block">
                      Pathao: {order.pathao_status}
                    </Badge>
                  )}
                  {!order.steadfast_status && !order.pathao_status && (
                    <Badge variant="secondary">Not Assigned</Badge>
                  )}
                </div>
              </TableCell>
              <TableCell className="align-top text-left">
                <Badge variant={
                  order.origin === 'website' ? 'default' :
                  order.origin === 'mobile_app' ? 'secondary' :
                  order.origin === 'api' ? 'outline' :
                  'secondary'
                }>
                  {order.origin || 'Unknown'}
                </Badge>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
} 