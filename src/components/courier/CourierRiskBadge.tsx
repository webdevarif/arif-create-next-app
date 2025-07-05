"use client"

import { Badge } from "@/components/ui/badge"
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { AlertTriangle, CheckCircle, UserPlus, Shield, TrendingUp, Package } from "lucide-react"
import Image from "next/image"

interface CourierData {
  status: string;
  courierData: {
    pathao: CourierInfo;
    steadfast: CourierInfo;
    parceldex: CourierInfo;
    redx: CourierInfo;
    paperfly: CourierInfo;
    summary: SummaryInfo;
  };
  reports: any[];
}

interface CourierInfo {
  name: string;
  logo: string;
  total_parcel: number;
  success_parcel: number;
  cancelled_parcel: number;
  success_ratio: number;
}

interface SummaryInfo {
  total_parcel: number;
  success_parcel: number;
  cancelled_parcel: number;
  success_ratio: number;
}

interface CourierRiskBadgeProps {
  courierData: string | null;
  phone: string;
}

export function CourierRiskBadge({ courierData, phone }: CourierRiskBadgeProps) {
  if (!courierData) {
    return (
      <HoverCard>
        <HoverCardTrigger asChild>
          <Badge variant="secondary" className="cursor-help hover:bg-secondary/80 transition-colors">
            <UserPlus className="w-3 h-3 mr-1" />
            New Customer
          </Badge>
        </HoverCardTrigger>
        <HoverCardContent className="w-80 p-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                <UserPlus className="w-4 h-4 text-blue-600" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-gray-900">No Courier History</h4>
                <p className="text-xs text-gray-500">This customer has no previous courier data</p>
              </div>
            </div>
            <div className="text-xs text-gray-600 bg-gray-50 p-2 rounded">
              They may be a new customer or haven&apos;t used courier services yet.
            </div>
          </div>
        </HoverCardContent>
      </HoverCard>
    );
  }

  try {
    const data: CourierData = JSON.parse(courierData);
    
    if (data.status !== 'success' || !data.courierData) {
      return (
        <Badge variant="outline" className="cursor-help border-orange-200 text-orange-700 bg-orange-50">
          <AlertTriangle className="w-3 h-3 mr-1" />
          Data Error
        </Badge>
      );
    }

    const { summary } = data.courierData;
    
    // Risk assessment logic
    let riskLevel: 'low' | 'medium' | 'high' = 'low';
    let riskLabel = 'Low Risk';
    let riskIcon = <CheckCircle className="w-3 h-3 mr-1" />;
    let badgeVariant: "default" | "secondary" | "destructive" | "outline" = "default";
    let riskColor = "text-green-600";

    if (summary.total_parcel === 0) {
      riskLevel = 'low';
      riskLabel = 'New Customer';
      riskIcon = <UserPlus className="w-3 h-3 mr-1" />;
      badgeVariant = "secondary";
      riskColor = "text-blue-600";
    } else if (summary.success_ratio >= 95) {
      riskLevel = 'low';
      riskLabel = 'Low Risk';
      riskIcon = <CheckCircle className="w-3 h-3 mr-1" />;
      badgeVariant = "default";
      riskColor = "text-green-600";
    } else if (summary.success_ratio >= 80) {
      riskLevel = 'medium';
      riskLabel = 'Medium Risk';
      riskIcon = <Shield className="w-3 h-3 mr-1" />;
      badgeVariant = "outline";
      riskColor = "text-yellow-600";
    } else {
      riskLevel = 'high';
      riskLabel = 'High Risk';
      riskIcon = <AlertTriangle className="w-3 h-3 mr-1" />;
      badgeVariant = "destructive";
      riskColor = "text-red-600";
    }

    const couriers = [
      { ...data.courierData.pathao, key: 'pathao' },
      { ...data.courierData.steadfast, key: 'steadfast' },
      { ...data.courierData.parceldex, key: 'parceldex' },
      { ...data.courierData.redx, key: 'redx' },
      { ...data.courierData.paperfly, key: 'paperfly' },
    ].filter(courier => courier.total_parcel > 0);

    return (
      <HoverCard>
        <HoverCardTrigger asChild>
          <Badge variant={badgeVariant} className="cursor-help hover:scale-105 transition-transform">
            {riskIcon}
            {riskLabel}
          </Badge>
        </HoverCardTrigger>
        <HoverCardContent className="w-96 p-0 overflow-hidden">
          <div className="space-y-0">
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-4 border-b">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${riskColor.replace('text-', 'bg-')} bg-opacity-10`}>
                    {riskIcon}
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-gray-900">Courier Risk Assessment</h4>
                    <p className="text-xs text-gray-500">Phone: {phone}</p>
                  </div>
                </div>
                <Badge variant={badgeVariant} className="text-xs">
                  {riskLabel}
                </Badge>
              </div>
            </div>

            {/* Summary Stats */}
            <div className="p-4 bg-white">
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-3 rounded-lg border border-green-100">
                  <div className="flex items-center gap-2 mb-1">
                    <TrendingUp className="w-4 h-4 text-green-600" />
                    <span className="text-xs font-medium text-green-700">Success Rate</span>
                  </div>
                  <div className="text-lg font-bold text-green-800">{summary.success_ratio.toFixed(1)}%</div>
                </div>
                <div className="bg-gradient-to-br from-blue-50 to-cyan-50 p-3 rounded-lg border border-blue-100">
                  <div className="flex items-center gap-2 mb-1">
                    <Package className="w-4 h-4 text-blue-600" />
                    <span className="text-xs font-medium text-blue-700">Total Parcels</span>
                  </div>
                  <div className="text-lg font-bold text-blue-800">{summary.total_parcel}</div>
                </div>
              </div>

              {/* Detailed Stats */}
              <div className="grid grid-cols-3 gap-3 mb-4">
                <div className="text-center">
                  <div className="text-xs text-gray-500 mb-1">Successful</div>
                  <div className="text-sm font-semibold text-green-600">{summary.success_parcel}</div>
                </div>
                <div className="text-center">
                  <div className="text-xs text-gray-500 mb-1">Cancelled</div>
                  <div className="text-sm font-semibold text-red-600">{summary.cancelled_parcel}</div>
                </div>
                <div className="text-center">
                  <div className="text-xs text-gray-500 mb-1">Total Spent</div>
                  <div className="text-sm font-semibold text-gray-700">৳{summary.total_parcel * 100}</div>
                </div>
              </div>
            </div>

            {/* Courier Breakdown */}
            {couriers.length > 0 && (
              <div className="border-t bg-gray-50">
                <div className="p-3 bg-gray-100">
                  <h5 className="text-xs font-medium text-gray-700 flex items-center gap-2">
                    <Package className="w-3 h-3" />
                    Courier Breakdown
                  </h5>
                </div>
                <div className="p-3">
                  <Table className="text-xs">
                    <TableHeader>
                      <TableRow className="border-none">
                        <TableHead className="text-xs font-medium text-gray-600 p-1">Courier</TableHead>
                        <TableHead className="text-xs font-medium text-gray-600 p-1 text-center">Total</TableHead>
                        <TableHead className="text-xs font-medium text-gray-600 p-1 text-center">Success</TableHead>
                        <TableHead className="text-xs font-medium text-gray-600 p-1 text-center">Rate</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {couriers.map((courier) => (
                        <TableRow key={courier.key} className="border-none hover:bg-white/50">
                          <TableCell className="p-1">
                            <div className="flex items-center gap-2">
                              <div className="w-6 h-6 relative flex-shrink-0">
                                <Image
                                  src={courier.logo}
                                  alt={`${courier.name} logo`}
                                  width={24}
                                  height={24}
                                  className="object-contain"
                                  onError={(e) => {
                                    // Fallback to text if image fails to load
                                    const target = e.target as HTMLImageElement;
                                    target.style.display = 'none';
                                    target.nextElementSibling?.classList.remove('hidden');
                                  }}
                                />
                                <span className="hidden text-lg">{courier.name.charAt(0)}</span>
                              </div>
                              <span className="font-medium text-gray-800">{courier.name}</span>
                            </div>
                          </TableCell>
                          <TableCell className="p-1 text-center font-medium">{courier.total_parcel}</TableCell>
                          <TableCell className="p-1 text-center text-green-600 font-medium">{courier.success_parcel}</TableCell>
                          <TableCell className="p-1 text-center">
                            <Badge 
                              variant={courier.success_ratio >= 95 ? "default" : courier.success_ratio >= 80 ? "outline" : "destructive"}
                              className="text-xs px-2 py-0.5"
                            >
                              {courier.success_ratio.toFixed(1)}%
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            )}

            {/* Footer */}
            <div className="bg-gray-50 p-3 border-t">
              <div className="text-xs text-gray-500 text-center">
                Last updated: {new Date().toLocaleDateString()}
              </div>
            </div>
          </div>
        </HoverCardContent>
      </HoverCard>
    );
  } catch (error) {
    return (
      <Badge variant="outline" className="cursor-help border-orange-200 text-orange-700 bg-orange-50">
        <AlertTriangle className="w-3 h-3 mr-1" />
        Data Error
      </Badge>
    );
  }
} 