'use client';
import React from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Sheet, SheetTrigger, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Icons } from '@/components/common/icons';
import { CustomerData } from '@/types';
import Image from 'next/image';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

// Utility functions for courier risk calculation
const getRiskLevel = (successRatio: number, activityCount: number): { level: string; color: string; label: string } => {
  if (activityCount === 0) {
    return { level: 'new', color: 'bg-blue-100 text-blue-800 border-blue-200', label: 'New Customer' };
  }
  if (successRatio >= 100) {
    return { level: 'no-risk', color: 'bg-green-100 text-green-800 border-green-200', label: 'No Risk' };
  } else if (successRatio >= 90) {
    return { level: 'low-risk', color: 'bg-yellow-100 text-yellow-800 border-yellow-200', label: 'Low Risk' };
  } else if (successRatio >= 60) {
    return { level: 'average-risk', color: 'bg-orange-100 text-orange-800 border-orange-200', label: 'Average Risk' };
  } else {
    return { level: 'high-risk', color: 'bg-red-100 text-red-800 border-red-200', label: 'High Risk' };
  }
};

export interface CourierRiskBadgeProps {
  customer: CustomerData;
}

export const CourierRiskBadge: React.FC<CourierRiskBadgeProps> = ({ customer }) => {
  let courierData: any = customer.courier_data;
  if (typeof courierData === 'string') {
    try {
      courierData = JSON.parse(courierData);
    } catch {
      courierData = null;
    }
  }
  const summary = courierData?.summary;
  const couriers = courierData ? Object.entries(courierData).filter(([k]) => k !== 'summary') : [];
  const successRatio = summary ? Math.round(summary.success_ratio) : 0;
  // Use the max of total_orders and total_parcel for risk level
  const activityCount = Math.max(customer.total_orders || 0, summary?.total_parcel || 0);
  const riskLevel = getRiskLevel(successRatio, activityCount);

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className={`rounded-full px-3 font-mono text-xs h-auto py-1 cursor-pointer border ${riskLevel.color}`}
        >
          {customer.phone}
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="max-w-md w-full">
        <SheetHeader>
          <SheetTitle>Courier Risk Assessment</SheetTitle>
        </SheetHeader>
        <div className="space-y-3 mt-4">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-sm">{customer.name}</span>
            <Badge variant="outline" className={riskLevel.color}>
              {summary ? `${successRatio}% Success` : 'No Data'}
            </Badge>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Orders:</span>
              <span className="font-medium">{customer.total_orders || 0}</span>
            </div>
            {summary && (
              <>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Total Parcels:</span>
                  <span className="font-medium">{summary.total_parcel}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Successful:</span>
                  <span className="font-medium text-green-600">{summary.success_parcel}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Cancelled:</span>
                  <span className="font-medium text-red-600">{summary.cancelled_parcel}</span>
                </div>
              </>
            )}
            {couriers.length > 0 && (
              <div className="pt-2">
                <div className="font-semibold text-xs mb-4 text-muted-foreground">Per Courier Stats</div>
                <div className="overflow-x-auto">
                  <table className="min-w-full overflow-hidden text-xs">
                    <thead>
                      <tr className="bg-gray-50">
                        <th className="py-2 px-4 border-b border-r border-gray-300 text-left font-bold text-gray-700 text-xs">Courier</th>
                        <th className="py-2 px-2 border-b border-r border-gray-300 text-center font-bold text-gray-700 text-xs">Total</th>
                        <th className="py-2 px-2 border-b border-r border-gray-300 text-center font-bold text-green-700 bg-green-50 text-xs">S.</th>
                        <th className="py-2 px-2 border-b border-r border-gray-300 text-center font-bold text-red-700 bg-red-50 text-xs">C.</th>
                        <th className="py-2 px-2 border-b border-gray-300 text-center font-bold text-gray-700 text-xs">Ratio</th>
                      </tr>
                    </thead>
                    <tbody>
                      {couriers.map(([key, c]: any, idx: number) => (
                        <tr key={c.name} className="border-b border-gray-200 text-xs">
                          <td className="py-2 ps-0 pe-4 border-r border-gray-300 bg-white text-left">
                            <div className="flex flex-row items-center gap-2">
                              <div className="bg-gray-100 rounded-full p-1">
                                <Image src={c.logo} alt={c.name} width={32} height={32} className="object-contain" />
                              </div>
                              <span className="text-xs text-gray-700 font-semibold">{c.name}</span>
                            </div>
                          </td>
                          <td className="text-center font-bold text-gray-800 border-r border-gray-300 bg-white text-xs">{c.total_parcel}</td>
                          <td className="text-center border-r border-gray-300 bg-green-50 text-xs">
                            <span className="inline-flex items-center bg-green-100 text-green-700 font-semibold rounded-full px-2 py-0.5 text-xs">
                              ✔ {c.success_parcel}
                            </span>
                          </td>
                          <td className="text-center border-r border-gray-300 bg-red-50 text-xs">
                            <span className="inline-flex items-center bg-red-100 text-red-700 font-semibold rounded-full px-2 py-0.5 text-xs">
                              ✘ {c.cancelled_parcel}
                            </span>
                          </td>
                          <td className="text-center font-bold border-gray-300 bg-white text-xs">
                            <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-bold
                              ${c.success_ratio >= 90 ? "bg-green-100 text-green-700" : c.success_ratio >= 50 ? "bg-yellow-100 text-yellow-700" : "bg-red-100 text-red-700"}
                            `}>
                              {Math.round(c.success_ratio) ?? 0}%
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
            {!summary && couriers.length === 0 && (
              <div className="text-sm text-muted-foreground">No courier data available</div>
            )}
          </div>
          <div className="pt-2 border-t">
            <div className="text-xs text-muted-foreground">
              Risk Level: {riskLevel.label}
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default CourierRiskBadge; 