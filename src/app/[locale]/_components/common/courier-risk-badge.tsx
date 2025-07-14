'use client';
import React, { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Sheet, SheetTrigger, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Icons } from '@/components/icons';
import { CustomerData } from '@/app/[locale]/types';
import Image from 'next/image';
import { Progress } from '@/components/ui/progress';
import { Card, CardContent } from '@/components/ui/card';
import { CourierService } from '@/app/[locale]/services/main';
import { toast } from 'sonner';
import { useParams } from 'next/navigation';

// Enhanced utility functions for courier risk calculation
const getRiskLevel = (successRatio: number, activityCount: number): { 
  level: string; 
  color: string; 
  bgGradient: string;
  textColor: string;
  label: string;
  icon: string;
  description: string;
} => {
  if (activityCount === 0) {
    return { 
      level: 'new', 
      color: 'bg-blue-100 text-blue-800 border-blue-200', 
      bgGradient: 'bg-gradient-to-r from-blue-50 to-blue-100',
      textColor: 'text-blue-700',
      label: 'New Customer',
      icon: '🆕',
      description: 'No delivery history available'
    };
  }
  if (successRatio >= 95) {
    return { 
      level: 'excellent', 
      color: 'bg-emerald-100 text-emerald-800 border-emerald-200', 
      bgGradient: 'bg-gradient-to-r from-emerald-50 to-green-100',
      textColor: 'text-emerald-700',
      label: 'Excellent Customer',
      icon: '⭐',
      description: 'Outstanding delivery success rate'
    };
  } else if (successRatio >= 80) {
    return { 
      level: 'low-risk', 
      color: 'bg-green-100 text-green-800 border-green-200', 
      bgGradient: 'bg-gradient-to-r from-green-50 to-lime-100',
      textColor: 'text-green-700',
      label: 'Low Risk',
      icon: '✅',
      description: 'Very reliable customer'
    };
  } else if (successRatio >= 60) {
    return { 
      level: 'medium-risk', 
      color: 'bg-yellow-100 text-yellow-800 border-yellow-200', 
      bgGradient: 'bg-gradient-to-r from-yellow-50 to-orange-100',
      textColor: 'text-yellow-700',
      label: 'Medium Risk',
      icon: '⚠️',
      description: 'Proceed with caution'
    };
  } else if (successRatio >= 30) {
    return { 
      level: 'high-risk', 
      color: 'bg-orange-100 text-orange-800 border-orange-200', 
      bgGradient: 'bg-gradient-to-r from-orange-50 to-red-100',
      textColor: 'text-orange-700',
      label: 'High Risk',
      icon: '🚨',
      description: 'High cancellation rate'
    };
  } else {
    return { 
      level: 'critical-risk', 
      color: 'bg-red-100 text-red-800 border-red-200', 
      bgGradient: 'bg-gradient-to-r from-red-50 to-pink-100',
      textColor: 'text-red-700',
      label: 'Critical Risk',
      icon: '🔴',
      description: 'Very high fraud potential'
    };
  }
};

export interface CourierRiskBadgeProps {
  customer: CustomerData;
  onCourierDataUpdate?: () => void;
}

export const CourierRiskBadge: React.FC<CourierRiskBadgeProps> = ({ customer, onCourierDataUpdate }) => {
  const [isLoading, setIsLoading] = useState(false);
  const params = useParams();
  const storeId = parseInt(params.store_id as string, 10);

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
  const activityCount = Math.max(customer.total_orders || 0, summary?.total_parcel || 0);
  const riskLevel = getRiskLevel(successRatio, activityCount);

  // Get fraud reports
  const reports = courierData?.reports || [];

  const handleRefreshCourierData = async () => {
    setIsLoading(true);
    try {
      const result = await CourierService.fetchCourierData(customer.phone, storeId);
      
      if (result.success) {
        await CourierService.updateCustomerCourierData(
          customer.phone, 
          storeId, 
          result.data.courierData
        );
        
        toast.success('✨ Courier data updated successfully!');
        
        // Force a page refresh to show updated data
        window.location.reload();
      } else {
        toast.error(result.error || 'Failed to fetch courier data');
      }
    } catch (error) {
      console.error('Error refreshing courier data:', error);
      toast.error('Failed to refresh courier data');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Sheet>
      <SheetTrigger asChild>
        <div className="group cursor-pointer">
          <div className={`relative overflow-hidden rounded-lg p-3 transition-all duration-300 ${riskLevel.bgGradient} border-0`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="text-sm">{riskLevel.icon}</span>
                <div className="font-mono text-sm font-semibold text-gray-800">
                  {customer.phone}
                </div>
              </div>
              <div className="text-right ml-3">
                <div className={`text-sm font-bold ${riskLevel.textColor}`}>
                  {summary ? `${successRatio}%` : 'N/A'}
                </div>
              </div>
            </div>
            
            {/* Progress bar as bottom border */}
            {summary && (
              <div className="absolute bottom-0 left-0 right-0 h-1">
                <Progress 
                  value={successRatio} 
                  className="h-1 bg-white/30 rounded-none" 
                  indicatorColor={successRatio >= 80 ? 'bg-green-500' : successRatio >= 60 ? 'bg-yellow-500' : 'bg-red-500'}
                />
              </div>
            )}

            {/* Hover effect overlay */}
            <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-lg" />
          </div>
        </div>
      </SheetTrigger>
      
      <SheetContent side="right" className="w-full max-w-lg bg-gradient-to-br from-gray-50 to-white">
        <SheetHeader className="border-b border-gray-200 pb-4">
          <SheetTitle className="flex items-center justify-between pt-5">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-full ${riskLevel.bgGradient} flex items-center justify-center text-xl border-2 ${riskLevel.color.split(' ')[2]}`}>
                {riskLevel.icon}
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-800">Risk Assessment</h2>
                <p className="text-sm text-gray-600">{customer.name}</p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleRefreshCourierData}
              disabled={isLoading}
              className="h-8 w-8 p-0 hover:bg-gray-100 rounded-full"
            >
              {isLoading ? (
                <Icons.loader className="h-4 w-4 animate-spin" />
              ) : (
                <Icons.edit className="h-4 w-4" />
              )}
            </Button>
          </SheetTitle>
        </SheetHeader>

        <div className="space-y-6 mt-6">
          {/* Risk Summary Card */}
          <Card className={`${riskLevel.bgGradient} border-2 ${riskLevel.color.split(' ')[2]}`}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-3">
                <Badge variant="outline" className={`${riskLevel.color} font-semibold px-3 py-1`}>
                  {riskLevel.label}
                </Badge>
                <div className="text-right">
                  <div className={`text-2xl font-bold ${riskLevel.textColor}`}>
                    {summary ? `${successRatio}%` : 'N/A'}
                  </div>
                  <div className="text-xs text-gray-600">Success Rate</div>
                </div>
              </div>
              <p className="text-sm text-gray-700 mb-3">{riskLevel.description}</p>
              
              {summary && (
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="bg-white/50 rounded-lg p-2">
                    <div className="text-lg font-bold text-blue-600">{summary.total_parcel}</div>
                    <div className="text-xs text-gray-600">Total</div>
                  </div>
                  <div className="bg-white/50 rounded-lg p-2">
                    <div className="text-lg font-bold text-green-600">{summary.success_parcel}</div>
                    <div className="text-xs text-gray-600">Delivered</div>
                  </div>
                  <div className="bg-white/50 rounded-lg p-2">
                    <div className="text-lg font-bold text-red-600">{summary.cancelled_parcel}</div>
                    <div className="text-xs text-gray-600">Cancelled</div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Customer Stats */}
          <Card>
            <CardContent className="p-4">
              <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                📊 Customer Statistics
              </h3>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Total Orders:</span>
                  <span className="font-semibold">{customer.total_orders || 0}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Total Spent:</span>
                  <span className="font-semibold">৳{(customer.total_spent || 0).toLocaleString()}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Fraud Reports */}
          {reports.length > 0 && (
            <Card className="border-red-200 bg-red-50">
              <CardContent className="p-4">
                <h3 className="font-semibold text-red-800 mb-3 flex items-center gap-2">
                  🚨 Fraud Reports ({reports.length})
                </h3>
                <div className="space-y-2 max-h-32 overflow-y-auto">
                  {reports.slice(0, 3).map((report: any, idx: number) => (
                    <div key={idx} className="bg-white/70 rounded-lg p-2 border border-red-200">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-medium text-red-700">{report.courierName}</span>
                        <span className="text-xs text-gray-500">{new Date(report.created_at).toLocaleDateString()}</span>
                      </div>
                      <p className="text-xs text-gray-700">{report.details}</p>
                    </div>
                  ))}
                  {reports.length > 3 && (
                    <div className="text-xs text-red-600 font-medium">
                      +{reports.length - 3} more reports...
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Courier Companies */}
          {couriers.length > 0 && (
            <Card>
              <CardContent className="p-4">
                <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                  🚚 Courier Performance
                </h3>
                <div className="space-y-3">
                  {couriers.map(([key, c]: any) => {
                    if (!c.total_parcel) return null;
                    return (
                      <div key={key} className="bg-gray-50 rounded-lg p-3 hover:bg-gray-100 transition-colors">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-sm">
                              <Image 
                                src={c.logo} 
                                alt={c.name} 
                                width={20} 
                                height={20} 
                                className="object-contain"
                                onError={(e) => {
                                  e.currentTarget.style.display = 'none';
                                }}
                              />
                            </div>
                            <div>
                              <div className="font-medium text-sm">{c.name}</div>
                              <div className="text-xs text-gray-500">{c.total_parcel} parcels</div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className={`text-sm font-bold ${
                              c.success_ratio >= 90 ? 'text-green-600' : 
                              c.success_ratio >= 70 ? 'text-yellow-600' : 'text-red-600'
                            }`}>
                              {Math.round(c.success_ratio)}%
                            </div>
                          </div>
                        </div>
                        <Progress 
                          value={c.success_ratio} 
                          className="h-2"
                          indicatorColor={c.success_ratio >= 90 ? 'bg-green-500' : c.success_ratio >= 70 ? 'bg-yellow-500' : 'bg-red-500'}
                        />
                        <div className="flex justify-between text-xs text-gray-600 mt-2">
                          <span>✅ {c.success_parcel} delivered</span>
                          <span>❌ {c.cancelled_parcel} cancelled</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          )}

          {/* No Data State */}
          {!summary && couriers.length === 0 && (
            <Card className="border-dashed border-2 border-gray-300 bg-gray-50">
              <CardContent className="p-8 text-center">
                <div className="text-6xl mb-4">📦</div>
                <h3 className="text-lg font-semibold text-gray-700 mb-2">No Courier Data Available</h3>
                <p className="text-sm text-gray-600 mb-4">
                  We haven&apos;t found any delivery history for this customer yet.
                </p>
                <Button
                  onClick={handleRefreshCourierData}
                  disabled={isLoading}
                  className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white shadow-lg hover:shadow-xl transition-all duration-300"
                >
                  {isLoading ? (
                    <>
                      <Icons.loader className="h-4 w-4 animate-spin mr-2" />
                      Checking History...
                    </>
                  ) : (
                    <>
                      <Icons.search className="h-4 w-4 mr-2" />
                      Check Courier History
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default CourierRiskBadge; 