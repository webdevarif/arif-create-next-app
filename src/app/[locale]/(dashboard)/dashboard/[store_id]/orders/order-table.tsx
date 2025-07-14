"use client";
import React, { useState, useCallback, useEffect } from 'react';
import { DataTable } from '@/components/common/data-table';
import { ColumnDef, Table } from '@tanstack/react-table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { IconSearch, IconEdit, IconTrash, IconEye, IconPhone, IconMail, IconMapPin, IconCalendar, IconPackage, IconTruck, IconClock, IconX, IconCopy, IconRefresh } from '@tabler/icons-react';
import { CustomerEntity, OrderEntity, StoreEntityData } from '@/app/[locale]/types';
import { useRouter, useSearchParams } from 'next/navigation';
import { useOrders } from '@/app/[locale]/hooks/useOrder';
import { toast } from 'sonner';
import { API_ROUTES } from '@/app/[locale]/lib/routes';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetClose } from '@/components/ui/sheet';
import { Label } from '@/components/ui/label';
import { useNProgressFetch } from '@/app/[locale]/hooks/useNProgress';
import { TrackingDetailsSkeleton } from '@/components/common/skeleton';
import { CourierRiskBadge } from '@/app/[locale]/_components/common/courier-risk-badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface OrdersTableProps {
  storeId: number;
  store: StoreEntityData | null;
  onOrderAdded?: boolean;
}

// Risk Assessment Component
const RiskAssessmentContent = ({ customer, phone, storeId, totalAmount, refreshKey, selectedOrder, setSelectedOrder, mutate }: { 
  customer: CustomerEntity | null | undefined; 
  phone: string; 
  storeId: number; 
  totalAmount: number;
  refreshKey?: string;
  selectedOrder?: OrderEntity | null;
  setSelectedOrder?: React.Dispatch<React.SetStateAction<OrderEntity | null>>;
  mutate?: () => void;
}) => {
  const [customerData, setCustomerData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [aiSummary, setAiSummary] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [blacklistStatus, setBlacklistStatus] = useState<{
    isBlacklisted: boolean;
    blacklistData: any;
    loading: boolean;
    error: string | null;
  }>({
    isBlacklisted: false,
    blacklistData: null,
    loading: false,
    error: null
  });

  // Debug logging
  console.log('[RiskAssessmentContent] selectedOrder:', selectedOrder);
  console.log('[RiskAssessmentContent] Props received:', { customer, phone, storeId, totalAmount, refreshKey });
  console.log('[RiskAssessmentContent] Customer courier_data:', customer?.courier_data);
  
  // Check blacklist status
  useEffect(() => {
    const checkBlacklistStatus = async () => {
      if (!phone || !storeId) return;
      
      setBlacklistStatus(prev => ({ ...prev, loading: true, error: null }));
      
      try {
        const response = await fetch(`/api/stores/${storeId}/blacklist/${encodeURIComponent(phone)}`, {
          credentials: 'include'
        });
        
        const result = await response.json();
        
        if (result.success) {
          setBlacklistStatus({
            isBlacklisted: true,
            blacklistData: result.data?.blacklist || null,
            loading: false,
            error: null
          });
        } else if (result.code === 'BLACKLIST_NOT_FOUND') {
          setBlacklistStatus({
            isBlacklisted: false,
            blacklistData: null,
            loading: false,
            error: null
          });
        } else {
          setBlacklistStatus({
            isBlacklisted: false,
            blacklistData: null,
            loading: false,
            error: result.error || 'Failed to check blacklist status'
          });
        }
      } catch (error) {
        console.error('[RiskAssessmentContent] Error checking blacklist:', error);
        setBlacklistStatus({
          isBlacklisted: false,
          blacklistData: null,
          loading: false,
          error: 'Failed to check blacklist status'
        });
      }
    };

    checkBlacklistStatus();
  }, [phone, storeId, refreshKey]);

  // Fetch customer data by phone if customer relationship is null
  useEffect(() => {
    const fetchCustomerData = async () => {
      if (!customer && phone) {
        setLoading(true);
        setError(null);
        try {
          const response = await fetch(API_ROUTES.CUSTOMERS.BY_PHONE(storeId, phone), {
            credentials: 'include'
          });
          const result = await response.json();
          
          if (result.success && result.data?.customer) {
            setCustomerData(result.data.customer);
            console.log('[RiskAssessmentContent] Fetched customer data:', result.data.customer);
          } else {
            console.log('[RiskAssessmentContent] No customer found for phone:', phone);
            setCustomerData(null);
          }
        } catch (error) {
          console.error('[RiskAssessmentContent] Error fetching customer data:', error);
          setError('Failed to fetch customer data');
        } finally {
          setLoading(false);
        }
      }
    };

    fetchCustomerData();
  }, [customer, phone, storeId, refreshKey]);

  // Use customer data from props or fetched data
  const effectiveCustomer = customer || customerData;
  const courierData = effectiveCustomer?.courier_data;

  // Parse courier data
  let parsedData;
  try {
    parsedData = typeof courierData === 'string' ? JSON.parse(courierData) : courierData;
  } catch (error) {
    parsedData = null;
  }

  // Extract the actual courier data from the response structure
  const actualCourierData = parsedData?.courierData || parsedData;
  const summary = actualCourierData?.summary;
  const couriers = actualCourierData ? Object.entries(actualCourierData).filter(([k]) => k !== 'summary') : [];
  const successRatio = summary ? Math.round(summary.success_ratio) : 0;
  const activityCount = Math.max(effectiveCustomer?.total_orders || 0, summary?.total_parcel || 0);
  
  // Get fraud reports
  const reports = actualCourierData?.reports || [];
  
  // Function to fetch AI summary with blacklist consideration
  const fetchAiSummary = async () => {
    console.log('[RiskAssessmentContent] fetchAiSummary called:', {
      hasActualCourierData: !!actualCourierData?.summary,
      aiLoading: aiLoading,
      selectedOrderHasAiSummary: !!selectedOrder?.ai_summary,
      isBlacklisted: blacklistStatus.isBlacklisted
    });
    
    if (!actualCourierData?.summary || aiLoading) {
      console.log('[RiskAssessmentContent] fetchAiSummary returning early:', {
        noActualCourierData: !actualCourierData?.summary,
        aiLoading: aiLoading
      });
      return;
    }
    
    console.log('[RiskAssessmentContent] Starting AI summary fetch...');
    setAiLoading(true);
    setAiError(null);
    
    try {
      // Prepare courier data for AI analysis
      const couriersForAI = Object.entries(actualCourierData)
        .filter(([key, value]) => key !== 'summary' && value && typeof value === 'object' && (value as any).total_parcel > 0)
        .map(([key, value]: [string, any]) => ({
          name: key.charAt(0).toUpperCase() + key.slice(1),
          total_parcel: value.total_parcel,
          success_parcel: value.success_parcel,
          success_ratio: value.success_ratio,
          cancelled_parcel: value.cancelled_parcel
        }));

      // Prepare blacklist information for AI analysis
      const blacklistInfo = blacklistStatus.isBlacklisted ? {
        isBlacklisted: true,
        reason: blacklistStatus.blacklistData?.reason || 'No reason provided',
        notes: blacklistStatus.blacklistData?.notes || 'No additional notes',
        blacklistedAt: blacklistStatus.blacklistData?.created_at || new Date().toISOString()
      } : {
        isBlacklisted: false
      };

      const payload = {
        courierData: {
          summary: actualCourierData.summary,
          couriers: couriersForAI
        },
        blacklistInfo,
        orderInfo: {
          totalAmount,
          customerTotalOrders: effectiveCustomer?.total_orders || 0,
          customerTotalSpent: effectiveCustomer?.total_spent || 0
        }
      };

      console.log('[RiskAssessmentContent] Fetching AI summary with enhanced payload:', payload);

      const response = await fetch(API_ROUTES.AI.RISK_SUMMARY(storeId), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(payload)
      });

      const result = await response.json();

      if (result.success && result.data?.summary) {
        const aiSummaryText = result.data.summary;
        setAiSummary(aiSummaryText);
        
        // Save AI summary to the order in database if we have selectedOrder
        if (selectedOrder?.id) {
          try {
            console.log('[RiskAssessmentContent] Saving AI summary to database for order:', selectedOrder.id);
            const updateResponse = await fetch(API_ROUTES.ORDERS.BY_ID(storeId, selectedOrder.id), {
              method: 'PATCH',
              headers: {
                'Content-Type': 'application/json',
              },
              credentials: 'include',
              body: JSON.stringify({
                ai_summary: aiSummaryText,
                ai_summary_updated_at: new Date()
              })
            });

            if (updateResponse.ok) {
              const updateResult = await updateResponse.json();
              console.log('[RiskAssessmentContent] AI summary saved to database successfully:', updateResult);
              // Update the selectedOrder state to reflect the new AI summary
              setSelectedOrder?.(prev => prev ? {
                ...prev,
                ai_summary: aiSummaryText,
                ai_summary_updated_at: new Date()
              } : null);
              console.log('[RiskAssessmentContent] selectedOrder state updated with new AI summary');
              
              // Refresh the orders list to get updated data from database
              if (mutate) {
                console.log('[RiskAssessmentContent] Refreshing orders list...');
                mutate();
                console.log('[RiskAssessmentContent] Orders list refresh triggered');
              }
            } else {
              const errorResult = await updateResponse.json();
              console.error('[RiskAssessmentContent] Failed to save AI summary - HTTP error:', updateResponse.status, errorResult);
            }
          } catch (saveError) {
            console.error('[RiskAssessmentContent] Failed to save AI summary - Network error:', saveError);
          }
        }
      } else {
        setAiError(result.error || 'Failed to get AI summary');
      }
    } catch (error) {
      console.error('[RiskAssessmentContent] AI summary error:', error);
      setAiError('Network error while fetching AI summary');
    } finally {
      setAiLoading(false);
    }
  };

  // Load existing AI summary from selectedOrder (NO AUTO-FETCH)
  useEffect(() => {
    console.log('[RiskAssessmentContent] Loading existing AI summary:', {
      selectedOrderId: selectedOrder?.id,
      selectedOrderAiSummary: selectedOrder?.ai_summary,
      currentAiSummary: aiSummary,
      currentAiLoading: aiLoading
    });
    
    if (selectedOrder?.ai_summary) {
      console.log('[RiskAssessmentContent] Setting AI summary from order:', selectedOrder.ai_summary);
      setAiSummary(selectedOrder.ai_summary);
      setAiLoading(false);
      setAiError(null);
      console.log('[RiskAssessmentContent] AI loading set to false - existing summary found');
    } else {
      console.log('[RiskAssessmentContent] No AI summary in order, setting to null');
      setAiSummary(null);
      setAiLoading(false); // Make sure loading is false when no summary exists
      setAiError(null);
      console.log('[RiskAssessmentContent] No AI summary - ready for manual generation');
    }
  }, [selectedOrder?.id, selectedOrder?.ai_summary]);

  // Enhanced utility functions for courier risk calculation with blacklist consideration
  const getRiskLevel = (successRatio: number, activityCount: number): { 
    level: string; 
    color: string; 
    bgGradient: string;
    textColor: string;
    label: string;
    icon: string;
    description: string;
  } => {
    // If blacklisted, always show critical risk
    if (blacklistStatus.isBlacklisted) {
      return { 
        level: 'blacklisted', 
        color: 'bg-red-100 text-red-800 border-red-200', 
        bgGradient: 'bg-gradient-to-r from-red-50 to-red-100',
        textColor: 'text-red-700',
        label: 'BLACKLISTED',
        icon: '🚫',
        description: 'Customer is blacklisted - HIGH RISK'
      };
    }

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

  const riskLevel = getRiskLevel(successRatio, activityCount);

  if (loading) {
    return (
      <div className="text-center py-4 bg-gray-50 rounded-lg">
        <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-2 animate-pulse">
          <IconPackage className="h-4 w-4 text-gray-400" />
        </div>
        <p className="text-sm text-gray-600 font-medium">Loading customer data...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-4 bg-red-50 rounded-lg border border-red-200">
        <div className="w-8 h-8 bg-red-200 rounded-full flex items-center justify-center mx-auto mb-2">
          <IconPackage className="h-4 w-4 text-red-400" />
        </div>
        <p className="text-sm text-red-600 font-medium mb-1">Error loading customer data</p>
        <p className="text-xs text-red-500">{error}</p>
      </div>
    );
  }

  if (!parsedData) {
    return (
      <div className="text-center py-4 bg-gray-50 rounded-lg">
        <div className="text-2xl mb-2">📦</div>
        <p className="text-sm text-gray-600 font-medium mb-1">No courier data available</p>
        <p className="text-xs text-gray-500">Click the search button to fetch courier data</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Blacklist Alert - Show prominently if blacklisted */}
      {blacklistStatus.isBlacklisted && (
        <div className="bg-red-50 border-2 border-red-200 rounded-lg p-4">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
              <span className="text-xl">🚫</span>
            </div>
            <div>
              <h4 className="text-base font-bold text-red-800">CUSTOMER BLACKLISTED</h4>
              <p className="text-xs text-red-600">This customer is in your store&apos;s blacklist</p>
            </div>
          </div>
          
          {blacklistStatus.blacklistData && (
            <div className="bg-white/50 rounded-lg p-3 space-y-2">
              {blacklistStatus.blacklistData.reason && (
                <div>
                  <span className="text-sm font-medium text-red-700">Reason:</span>
                  <p className="text-sm text-gray-800 mt-1">{blacklistStatus.blacklistData.reason}</p>
                </div>
              )}
              {blacklistStatus.blacklistData.notes && (
                <div>
                  <span className="text-sm font-medium text-red-700">Notes:</span>
                  <p className="text-sm text-gray-800 mt-1 italic">&quot;{blacklistStatus.blacklistData.notes}&quot;</p>
                </div>
              )}
              <div className="text-xs text-gray-500">
                Blacklisted on: {blacklistStatus.blacklistData.created_at ? 
                  new Date(blacklistStatus.blacklistData.created_at).toLocaleDateString() : 'Unknown date'}
              </div>
            </div>
          )}
          
          <div className="mt-3 p-3 bg-red-100 rounded-lg border border-red-200">
            <p className="text-sm font-bold text-red-800 text-center">
              ⚠️ RECOMMENDATION: DO NOT PROCESS THIS ORDER
            </p>
          </div>
        </div>
      )}

      {/* Blacklist Status Check */}
      {blacklistStatus.loading && (
        <div className="bg-gray-50 rounded-lg p-3">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 border-2 border-gray-300 border-t-blue-500 rounded-full animate-spin"></div>
            <span className="text-sm text-gray-600">Checking blacklist status...</span>
          </div>
        </div>
      )}

      {blacklistStatus.error && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
          <div className="flex items-center gap-2">
            <span className="text-yellow-600">⚠️</span>
            <span className="text-sm text-yellow-800">Unable to check blacklist status: {blacklistStatus.error}</span>
          </div>
        </div>
      )}

      {/* Main Risk Summary */}
      <div className={`p-3 rounded-lg border-2 ${riskLevel.color.split(' ')[2]} ${riskLevel.bgGradient}`}>
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <span className="text-lg">{riskLevel.icon}</span>
            <div>
              <span className="text-sm font-semibold text-gray-800">{riskLevel.label}</span>
              <div className="text-xs text-gray-600">Phone: {phone}</div>
            </div>
          </div>
          <div className="text-right">
            <div className={`text-xl font-bold ${riskLevel.textColor}`}>
              {summary ? `${successRatio}%` : 'N/A'}
            </div>
            <div className="text-xs text-gray-600">Success Rate</div>
          </div>
        </div>
        
        {summary && (
          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            <div className="bg-white/50 rounded-lg p-2">
              <div className="text-sm font-bold text-blue-600">{summary.total_parcel}</div>
              <div className="text-xs text-gray-600">Total</div>
            </div>
            <div className="bg-white/50 rounded-lg p-2">
              <div className="text-sm font-bold text-green-600">{summary.success_parcel}</div>
              <div className="text-xs text-gray-600">Delivered</div>
            </div>
            <div className="bg-white/50 rounded-lg p-2">
              <div className="text-sm font-bold text-red-600">{summary.cancelled_parcel}</div>
              <div className="text-xs text-gray-600">Cancelled</div>
            </div>
          </div>
        )}
      </div>

      {/* Combined Stats and Courier Performance */}
      <div className="bg-gray-50 rounded-lg p-3 space-y-3">
        {/* Customer Stats Row */}
        <div className="grid grid-cols-3 gap-3 text-center">
          <div>
            <div className="text-xs text-gray-600">Total Orders</div>
            <div className="text-sm font-semibold text-gray-800">{effectiveCustomer?.total_orders || 0}</div>
          </div>
          <div>
            <div className="text-xs text-gray-600">Total Spent</div>
            <div className="text-sm font-semibold text-gray-800">৳{(effectiveCustomer?.total_spent || 0).toLocaleString()}</div>
          </div>
          <div>
            <div className="text-xs text-gray-600">Current Order</div>
            <div className="text-sm font-semibold text-gray-800">৳{totalAmount.toLocaleString()}</div>
          </div>
        </div>

        {/* Courier Performance */}
        {couriers.length > 0 && (
          <div className="border-t border-gray-200 pt-3">
            <h4 className="text-xs font-medium text-gray-800 mb-2">🚚 Courier Performance</h4>
            <div className="space-y-2">
              {couriers.map(([key, c]: any) => {
                if (!c.total_parcel) return null;
                return (
                  <div key={key} className="flex items-center justify-between bg-white rounded-lg p-2">
                    <div className="flex items-center gap-2">
                      <div className="w-5 h-5 bg-gray-200 rounded-full flex items-center justify-center">
                        <span className="text-xs font-bold">{c.name?.charAt(0) || 'C'}</span>
                      </div>
                      <div>
                        <div className="text-xs font-medium">{c.name}</div>
                        <div className="text-xs text-gray-500">{c.total_parcel} parcels</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={`text-xs font-bold ${
                        c.success_ratio >= 90 ? 'text-green-600' : 
                        c.success_ratio >= 70 ? 'text-yellow-600' : 'text-red-600'
                      }`}>
                        {Math.round(c.success_ratio)}%
                      </div>
                      <div className="text-xs text-gray-500">{c.success_parcel}/{c.total_parcel}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Fraud Reports */}
        {reports.length > 0 && (
          <div className="border-t border-gray-200 pt-3">
            <h4 className="text-xs font-medium text-red-800 mb-2">🚨 Fraud Reports ({reports.length})</h4>
            <div className="space-y-1 max-h-20 overflow-y-auto">
              {reports.slice(0, 2).map((report: any, idx: number) => (
                <div key={idx} className="bg-red-50 rounded-lg p-2 border border-red-200">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-medium text-red-700">{report.courierName}</span>
                    <span className="text-xs text-gray-500">{new Date(report.created_at).toLocaleDateString()}</span>
                  </div>
                  <p className="text-xs text-gray-700">{report.details}</p>
                </div>
              ))}
              {reports.length > 2 && (
                <div className="text-xs text-red-600 font-medium">
                  +{reports.length - 2} more reports...
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* AI Summary Section */}
      <div className="bg-gray-50 p-3 space-y-3">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-blue-500 rounded-lg flex items-center justify-center">
              <span className="text-white text-sm font-bold">AI</span>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-gray-800">AI Recommendation</h4>
              <p className="text-xs text-gray-500">
                {blacklistStatus.isBlacklisted ? 'Enhanced analysis with blacklist data' : 'Smart order acceptance advice'}
              </p>
            </div>
          </div>
          
          {/* Regenerate Button - only show if summary exists */}
          {selectedOrder?.ai_summary && (
            <button
              onClick={fetchAiSummary}
              disabled={aiLoading}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50"
              title="Regenerate AI summary"
            >
              {aiLoading ? (
                <div className="w-4 h-4 border-2 border-gray-300 border-t-purple-500 rounded-full animate-spin"></div>
              ) : (
                <IconRefresh className="h-4 w-4 text-gray-600" />
              )}
            </button>
          )}
        </div>
        
        {/* Show loading state only when actually generating */}
        {aiLoading && (
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-center gap-3">
              <div className="w-6 h-6 border-2 border-purple-300 border-t-purple-600 rounded-full animate-spin"></div>
              <span className="text-sm text-gray-600">
                {blacklistStatus.isBlacklisted ? 'Analyzing with blacklist data...' : 'Analyzing customer data...'}
              </span>
            </div>
          </div>
        )}
        
        {/* Show error state */}
        {aiError && !aiLoading && (
          <div className="bg-red-50 rounded-lg p-4 border border-red-200">
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
                <IconX className="h-4 w-4 text-red-600" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-red-800">Analysis Failed</p>
                <p className="text-xs text-red-600 mt-1">{aiError}</p>
                <button
                  onClick={fetchAiSummary}
                  className="text-xs text-red-700 hover:text-red-800 font-medium mt-2 underline"
                >
                  Try Again
                </button>
              </div>
            </div>
          </div>
        )}
        
        {/* Show existing AI summary from order */}
        {selectedOrder?.ai_summary && !aiLoading && (
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0">
              <span className="text-white text-sm">💡</span>
            </div>
            <div className="flex-1">
              <p className="text-sm text-gray-800 leading-relaxed font-medium">
                {selectedOrder.ai_summary}
              </p>
            </div>
          </div>
        )}
        
        {/* Show generate button if no summary exists and not loading */}
        {!selectedOrder?.ai_summary && !aiLoading && !aiError && (
          <div className="bg-gray-50 rounded-lg p-4 text-center">
            <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-3">
              <span className="text-gray-400 text-lg">🤖</span>
            </div>
            <p className="text-sm text-gray-600 mb-3">
              {actualCourierData?.summary ? 
                (blacklistStatus.isBlacklisted ? 
                  'Generate AI-powered recommendation with blacklist analysis' : 
                  'Generate AI-powered recommendation for this order') : 
                'No courier data available for AI analysis'}
            </p>
            <button
              onClick={fetchAiSummary}
              disabled={!actualCourierData?.summary}
              className="bg-purple-500 hover:bg-purple-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              Generate AI Analysis
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

// Inline Timeline Component
const InlineTimeline = ({ order, courierType }: { order: OrderEntity; courierType: 'steadfast' | 'pathao' }) => {
  const [trackingData, setTrackingData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [hasAttemptedFetch, setHasAttemptedFetch] = useState(false);
  const { fetchWithProgress } = useNProgressFetch();

  const fetchTrackingData = async () => {
    if (loading || hasAttemptedFetch) return; // Don't fetch if already loading or attempted
    
    setLoading(true);
    setHasAttemptedFetch(true);
    
    try {
      const consignmentId = courierType === 'steadfast' ? order.steadfast_consignment_id : order.pathao_consignment_id;
      const trackingCode = courierType === 'steadfast' ? order.steadfast_tracking_code : order.pathao_tracking_code;
      
      if (!consignmentId && !trackingCode) {
        toast.error('No consignment ID or tracking code found');
        return;
      }

      if (courierType === 'pathao') {
        toast.error('Pathao tracking is not yet implemented');
        return;
      }

      const data = await fetchWithProgress(
        async () => {
          let res;
          
          if (trackingCode) {
            res = await fetch(API_ROUTES.COURIER.TRACK_BY_CODE(order.store_id, trackingCode));
          } else if (consignmentId) {
            res = await fetch(API_ROUTES.COURIER.STEADFAST_STATUS_BY_CID(order.store_id, consignmentId));
          } else {
            throw new Error('No tracking information available');
          }
          
          const data = await res.json();
          
          if (!res.ok || !data.success) {
            throw new Error(data.error || 'Failed to fetch tracking data');
          }

          return data;
        },
        {
          onStart: () => {},
          onComplete: () => toast.dismiss(),
          onError: (error) => toast.error(error.message)
        }
      );

      let trackingInfo;
      if (trackingCode) {
        trackingInfo = data.data;
      } else {
        trackingInfo = data.data && data.data[0] ? data.data[0] : data.data;
      }
      
      setTrackingData(trackingInfo);
    } catch (error) {
      console.error('Tracking error:', error);
    } finally {
      setLoading(false);
    }
  };

  // Auto-fetch tracking data when component mounts
  useEffect(() => {
    fetchTrackingData();
  }, []);

  const getStatusDisplay = (order: OrderEntity) => {
    // If courier is assigned, show courier status
    if (order.steadfast_consignment_id) {
      return { 
        status: order.steadfast_status || 'created', 
        courier: 'steadfast',
        consignmentId: order.steadfast_consignment_id,
        trackingCode: order.steadfast_tracking_code
      };
    }
    if (order.pathao_consignment_id) {
      return { 
        status: order.pathao_status || 'created', 
        courier: 'pathao',
        consignmentId: order.pathao_consignment_id,
        trackingCode: order.pathao_tracking_code
      };
    }
    
    // If no courier assigned, show order status
    return { 
      status: order.order_status || 'processing', 
      courier: null,
      consignmentId: null,
      trackingCode: null
    };
  };

  return (
    <div className="space-y-4">
      {/* Courier Badge */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold text-sm shadow-sm ${
            courierType === 'steadfast' ? 'bg-gradient-to-r from-green-500 to-green-600' : 'bg-gradient-to-r from-red-500 to-red-600'
          }`}>
            {courierType === 'steadfast' ? 'SF' : 'PT'}
          </div>
          <div>
            <div className="font-semibold text-gray-800 text-sm">
              {courierType === 'steadfast' ? 'Steadfast' : 'Pathao'}
            </div>
            <div className="text-xs text-gray-500">
              {getStatusDisplay(order).status.replace('_', ' ')}
            </div>
          </div>
        </div>
        
        {/* Consignment Info */}
        <div className="text-right">
          {getStatusDisplay(order).consignmentId && (
            <div className="text-xs font-mono text-gray-700 mb-1">
              #{getStatusDisplay(order).consignmentId}
            </div>
          )}
          {getStatusDisplay(order).trackingCode && (
            <div className="text-xs font-mono text-blue-600">
              {getStatusDisplay(order).trackingCode}
            </div>
          )}
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-6">
          <div className="flex items-center gap-2 text-gray-500">
            <div className="w-4 h-4 border-2 border-gray-300 border-t-blue-500 rounded-full animate-spin"></div>
            <span className="text-sm">Loading tracking...</span>
          </div>
        </div>
      ) : trackingData ? (
        <div className="space-y-4">
          {/* Current Assignment */}
          {(() => {
            const consignmentDetails = Array.isArray(trackingData) ? trackingData[0] : trackingData;
            const hasRiderOrHub = consignmentDetails?.rider || consignmentDetails?.currenthub;
            
            if (hasRiderOrHub) {
              return (
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-4 border border-blue-100">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                      <IconTruck className="h-3 w-3 text-white" />
                    </div>
                    <span className="text-sm font-medium text-blue-800">Current Assignment</span>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {consignmentDetails?.currenthub && (
                      <div className="bg-white/70 backdrop-blur-sm rounded-lg p-3">
                        <div className="flex items-center gap-2 mb-2">
                          <div className="w-4 h-4 bg-orange-500 rounded-full flex items-center justify-center">
                            <IconMapPin className="h-2 w-2 text-white" />
                          </div>
                          <span className="text-xs font-medium text-gray-700">Hub</span>
                        </div>
                        <div className="text-sm font-semibold text-gray-900 mb-1">
                          {consignmentDetails.currenthub.name}
                        </div>
                        {consignmentDetails.currenthub.phone && (
                          <a 
                            href={`tel:${consignmentDetails.currenthub.phone}`} 
                            className="text-xs text-blue-600 hover:text-blue-800 transition-colors flex items-center gap-1"
                          >
                            <IconPhone className="h-3 w-3" />
                            {consignmentDetails.currenthub.phone}
                          </a>
                        )}
                      </div>
                    )}
                    
                    {consignmentDetails?.rider && (
                      <div className="bg-white/70 backdrop-blur-sm rounded-lg p-3">
                        <div className="flex items-center gap-2 mb-2">
                          <div className="w-4 h-4 bg-green-500 rounded-full flex items-center justify-center">
                            <span className="text-xs font-bold text-white">R</span>
                          </div>
                          <span className="text-xs font-medium text-gray-700">Rider</span>
                        </div>
                        <div className="text-sm font-semibold text-gray-900 mb-1">
                          {consignmentDetails.rider.name}
                        </div>
                        {consignmentDetails.rider.phone && (
                          <a 
                            href={`tel:${consignmentDetails.rider.phone}`} 
                            className="text-xs text-blue-600 hover:text-blue-800 transition-colors flex items-center gap-1"
                          >
                            <IconPhone className="h-3 w-3" />
                            {consignmentDetails.rider.phone}
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            }
            return null;
          })()}

          {/* Timeline */}
          {(() => {
            let events = [];
            
            if (Array.isArray(trackingData)) {
              events = trackingData.length > 1 ? trackingData[1] : [];
            } else if (trackingData?.events) {
              events = trackingData.events;
            }
            
            if (events && events.length > 0) {
              return (
                <div className="bg-white rounded-xl border border-gray-100 p-4">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-5 h-5 bg-purple-500 rounded-full flex items-center justify-center">
                      <IconClock className="h-3 w-3 text-white" />
                    </div>
                    <span className="text-sm font-semibold text-gray-800">Delivery Timeline</span>
                  </div>
                  
                  <div className="space-y-3">
                    {events.map((event: any, index: number) => (
                      <div key={event.id} className="flex gap-3">
                        <div className="flex flex-col items-center">
                          <div className={`w-3 h-3 rounded-full ${
                            index === 0 ? 'bg-green-500' : 'bg-gray-300'
                          }`}></div>
                          {index < events.length - 1 && (
                            <div className="w-px h-8 bg-gray-200 mt-1"></div>
                          )}
                        </div>
                        
                        <div className="flex-1 pb-2">
                          <div className="flex items-center gap-2 mb-1">
                            <span className={`text-sm font-medium ${
                              index === 0 ? 'text-green-700' : 'text-gray-700'
                            }`}>
                              {event.text}
                            </span>
                            {index === 0 && (
                              <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium">
                                Latest
                              </span>
                            )}
                          </div>
                          
                          <div className="text-xs text-gray-500 mb-2">
                            {new Date(event.created_at).toLocaleString()}
                          </div>
                          
                          {event.deliveryman && (
                            <div className="bg-gray-50 rounded-lg p-2 mt-2">
                              <div className="flex items-center justify-between">
                                <div>
                                  <div className="text-xs font-medium text-gray-700">
                                    {event.deliveryman.name}
                                  </div>
                                  <div className="text-xs text-gray-500">Deliveryman</div>
                                </div>
                                <a 
                                  href={`tel:${event.deliveryman.phone}`} 
                                  className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full hover:bg-blue-200 transition-colors flex items-center gap-1"
                                >
                                  <IconPhone className="h-3 w-3" />
                                  Call
                                </a>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            } else {
              return (
                <div className="text-center py-8 bg-gray-50 rounded-xl">
                  <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-3">
                    <IconClock className="h-6 w-6 text-gray-400" />
                  </div>
                  <p className="text-sm text-gray-600 font-medium">No tracking events yet</p>
                  <p className="text-xs text-gray-500 mt-1">Updates will appear here</p>
                </div>
              );
            }
          })()}
        </div>
      ) : (
        <div className="text-center py-8 bg-red-50 rounded-xl">
          <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-3">
            <IconX className="h-6 w-6 text-red-400" />
          </div>
          <p className="text-sm text-red-600 font-medium">Unable to load tracking</p>
          <p className="text-xs text-red-500 mt-1">Please check your settings</p>
        </div>
      )}
    </div>
  );
};

export default function OrdersTable({ storeId, store, onOrderAdded }: OrdersTableProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { fetchWithProgress } = useNProgressFetch();

  // Initialize state from URL or defaults
  const initialPage = Number(searchParams.get('page')) || 1;
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [sortOption, setSortOption] = useState('date_desc');
  const [searchInput, setSearchInput] = useState('');

  // Use the orders hook with current state
  const { 
    orders, 
    total,
    isLoading, 
    error, 
    mutate
  } = useOrders(storeId.toString(), currentPage, itemsPerPage, searchInput);

  // Calculate pagination info
  const totalPages = Math.ceil(total / itemsPerPage);
  const pagination = {
    current_page: currentPage,
    per_page: itemsPerPage,
    total: total,
    total_pages: totalPages,
    has_next: currentPage < totalPages,
    has_prev: currentPage > 1
  };

  // Refresh data when an order is added
  useEffect(() => {
    if (onOrderAdded) {
      mutate();
    }
  }, [onOrderAdded, mutate]);

  // Debounce the search input
  useEffect(() => {
    const handler = setTimeout(() => {
      setCurrentPage(1); // Reset to first page when searching
    }, 300); // 300ms debounce

    return () => clearTimeout(handler);
  }, [searchInput]);

  // When changing page size, reset to first page and update URL
  const handlePageSizeChange = (size: number) => {
    console.log('[OrdersTable] handlePageSizeChange called with size:', size);
    setItemsPerPage(size);
    setCurrentPage(1);
    router.replace(`?page=1`);
  };

  // On page change, update state and URL, but prevent navigation to non-existent pages
  const handlePageChange = (page: number) => {
    console.log('[OrdersTable] handlePageChange called with page:', page);
    if (page < 1 || page > totalPages) {
      console.log('[OrdersTable] Page change blocked - invalid page');
      return;
    }
    setCurrentPage(page);
    router.replace(`?page=${page}`);
  };

  // On mount, sync state with URL
  useEffect(() => {
    const pageFromUrl = Number(searchParams.get('page')) || 1;
    if (pageFromUrl !== currentPage) {
      setCurrentPage(pageFromUrl);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  // Function to copy phone to clipboard
  const copyToClipboard = async (text: string, type: 'phone' | 'invoice' = 'phone') => {
    try {
      await navigator.clipboard.writeText(text);
      if (type === 'phone') {
        toast.success('Phone number copied to clipboard');
      } else {
        toast.success('Invoice copied to clipboard');
      }
    } catch (err) {
      if (type === 'phone') {
        toast.error('Failed to copy phone number');
      } else {
        toast.error('Failed to copy invoice');
      }
    }
  };

  const [selectedOrder, setSelectedOrder] = useState<OrderEntity | null>(null);
  const [orderDetailsSheetOpen, setOrderDetailsSheetOpen] = useState(false);
  const [bulkAction, setBulkAction] = useState('');
  const [selectedRows, setSelectedRows] = useState<OrderEntity[]>([]);
  const [refreshCounter, setRefreshCounter] = useState(0);

  // Existing consignment ID input state
  const [showExistingIdInput, setShowExistingIdInput] = useState<{
    courierType: 'steadfast' | 'pathao';
    orderId: number;
  } | null>(null);
  const [existingConsignmentId, setExistingConsignmentId] = useState('');
  const [loading, setLoading] = useState(false);

  // Helper to check if couriers are activated
  const isSteadfastActive = !!store?.steadfast_apikey;
  const isPathaoActive = !!store?.pathao_client_id && !!store?.pathao_client_secret;

  // Function to handle existing consignment submission
  const handleExistingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!existingConsignmentId.trim() || !showExistingIdInput) {
      toast.error('Please enter a consignment ID');
      return;
    }

    setLoading(true);
    
    try {
      // Here you would typically make an API call to save the existing consignment ID
      // For now, we'll just show a success message and update the selectedOrder state
      
      // Update selectedOrder if it matches the current order
      if (selectedOrder && selectedOrder.id === showExistingIdInput.orderId) {
        if (showExistingIdInput.courierType === 'steadfast') {
          setSelectedOrder({
            ...selectedOrder,
            steadfast_consignment_id: existingConsignmentId.trim(),
            steadfast_status: 'created', // Default status for existing consignment
          });
        } else if (showExistingIdInput.courierType === 'pathao') {
          setSelectedOrder({
            ...selectedOrder,
            pathao_consignment_id: existingConsignmentId.trim(),
            pathao_status: 'created', // Default status for existing consignment
          });
        }
      }
      
      toast.success(`${showExistingIdInput.courierType} consignment ID ${existingConsignmentId} added successfully`);
      
      // Reset state
      setShowExistingIdInput(null);
      setExistingConsignmentId('');
      
      // Refresh the orders data
      mutate();
    } catch (error) {
      console.error('Error adding existing consignment:', error);
      toast.error('Failed to add consignment ID');
    } finally {
      setLoading(false);
    }
  };

  const handleBulkApply = async () => {
    if (!bulkAction || selectedRows.length === 0) return;
    if (bulkAction === 'delete') {
      try {
        const ids = selectedRows.map(row => row.id).filter((id): id is number => id !== undefined);
        
        console.log('[OrdersTable] Bulk delete - Selected IDs:', ids);
        
        if (ids.length === 0) {
          toast.error('No valid orders selected for deletion');
          return;
        }

        // Show confirmation dialog
        const confirmed = window.confirm(`Are you sure you want to delete ${ids.length} order(s)? This action cannot be undone.`);
        if (!confirmed) {
          return;
        }

        toast.loading(`Deleting ${ids.length} orders...`);
        
        console.log('[OrdersTable] Bulk delete - Making API request to:', API_ROUTES.ORDERS.BULK_ACTIONS(storeId));
        
        const res = await fetch(API_ROUTES.ORDERS.BULK_ACTIONS(storeId), {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ ids })
        });

        const result = await res.json();
        
        console.log('[OrdersTable] Bulk delete - API response:', result);
        
        if (result.success) {
          toast.success(`Successfully deleted ${result.data.deletedCount} orders`);
          // Refresh the data
          mutate();
          // Clear selection
          setSelectedRows([]);
          setBulkAction('');
        } else {
          toast.error(result.error || 'Failed to delete orders');
        }
      } catch (error) {
        console.error('Bulk delete error:', error);
        toast.error('Failed to delete orders. Please try again.');
      }
    } else if (bulkAction === 'export') {
      toast.info(`Exporting ${selectedRows.length} orders (not implemented)`);
      // Implement actual export logic here if needed
    } else {
      toast.info(`Bulk action '${bulkAction}' on ${selectedRows.length} orders (not implemented)`);
    }
  };

  const handleStatusChange = async (orderId: number, newStatus: string) => {
    if (newStatus === 'steadfast') {
      // Find the order data
      const order = orders.find(o => o.id === orderId);
      
      // DEBUG: Log the order lookup
      console.log('[OrdersTable] DEBUG - Order lookup:', {
        orderId,
        orderIdType: typeof orderId,
        ordersLength: orders.length,
        orderFound: !!order,
        order: order ? {
          id: order.id,
          idType: typeof order.id,
          name: order.name,
          invoice: order.invoice,
          store_id: order.store_id
        } : null
      });
      
      if (!order) {
        console.error('[OrdersTable] ERROR - Order not found in orders array:', { orderId, ordersCount: orders.length });
        toast.error('Order not found. Please refresh the page and try again.');
        return;
      }
      
      // Only allow if order.id is a valid number
      if (!order.id || typeof order.id !== 'number' || isNaN(order.id)) {
        console.error('[OrdersTable] ERROR - Order ID is invalid:', { 
          orderId: order.id, 
          orderIdType: typeof order.id,
          order: { id: order.id, name: order.name, invoice: order.invoice }
        });
        toast.error('Order is not yet saved. Please wait and try again.');
        return;
      }

      console.log('[OrdersTable] Order data:', order);
      console.log('[OrdersTable] DEBUG - Order ID check:', {
        orderId,
        orderIdType: typeof orderId,
        orderIdValue: order.id,
        orderIdValueType: typeof order.id,
        isOrderIdValid: !!(order.id && typeof order.id === 'number' && !isNaN(order.id))
      });
      
      // Use the order's existing invoice - this should match what's in the database
      const invoiceNumber = order.invoice;
      
      if (!invoiceNumber) {
        console.error('[OrdersTable] ERROR - Order has no invoice number:', order);
        toast.error('Order is missing invoice number. Please refresh and try again.');
        return;
      }
      
      // Prepare payload for Steadfast
      const payload = {
        invoice: invoiceNumber,
        recipient_name: order.name,
        recipient_phone: order.phone,
        recipient_address: order.address,
        cod_amount: order.total_amount || 0,
        item_description: order.item_description,
        note: order.order_notes,
        recipient_email: order.email || '',
        alternative_phone: order.alternative_phone || '',
        // Add other required fields as needed
      };
      
      // DEBUG: Log the order data and payload being sent
      console.log('[OrdersTable] DEBUG - Sending to Steadfast:', {
        orderId: order.id,
        orderIdType: typeof order.id,
        storeId,
        storeIdType: typeof storeId,
        order: {
          id: order.id,
          name: order.name,
          invoice: order.invoice,
          store_id: order.store_id
        },
        payload: { ...payload, id: order.id }
      });
      
      try {
        const res = await fetch(API_ROUTES.COURIER.STEADFAST(storeId), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ ...payload, id: order.id }), // Always send order id
        });
        const result = await res.json();
        
        // DEBUG: Log the response
        console.log('[OrdersTable] DEBUG - Steadfast response:', result);
        
        if (result.success && result.data?.consignment?.consignment_id) {
          // Optimistically update the order in the local state
          const updatedOrders = orders.map(o =>
            o.id === order.id
              ? {
                  ...o,
                  steadfast_consignment_id: result.data.consignment.consignment_id.toString(),
                  steadfast_status: result.data.consignment.status || 'created',
                  steadfast_tracking_code: result.data.consignment.tracking_code || null,
                  invoice: result.data.consignment.invoice || o.invoice,
                }
              : o
          );
          
          // Update selectedOrder if it's the same order
          if (selectedOrder && selectedOrder.id === order.id) {
            setSelectedOrder({
              ...selectedOrder,
              steadfast_consignment_id: result.data.consignment.consignment_id.toString(),
              steadfast_status: result.data.consignment.status || 'created',
              steadfast_tracking_code: result.data.consignment.tracking_code || null,
              invoice: result.data.consignment.invoice || selectedOrder.invoice,
            });
          }
          
          toast.success(`Order placed with Steadfast. Consignment ID: ${result.data.consignment.consignment_id}`);
          // Update the orders state directly for instant UI feedback
          mutate({
            orders: updatedOrders,
            total,
            page: currentPage,
            limit: itemsPerPage,
          }, false);
        } else {
          toast.error(result.error || 'Failed to place order with Steadfast');
        }
      } catch (e) {
        toast.error('Network error placing order with Steadfast');
      }
    } else if (newStatus === 'pathao') {
      // Implement Pathao logic if needed
      toast.success('Pathao selected (not implemented)');
    }
  };

  const getStatusDisplay = (order: OrderEntity) => {
    // If courier is assigned, show courier status
    if (order.steadfast_consignment_id) {
      return { 
        status: order.steadfast_status || 'created', 
        courier: 'steadfast',
        consignmentId: order.steadfast_consignment_id,
        trackingCode: order.steadfast_tracking_code
      };
    }
    if (order.pathao_consignment_id) {
      return { 
        status: order.pathao_status || 'created', 
        courier: 'pathao',
        consignmentId: order.pathao_consignment_id,
        trackingCode: order.pathao_tracking_code
      };
    }
    
    // If no courier assigned, show order status
    return { 
      status: order.order_status || 'processing', 
      courier: null,
      consignmentId: null,
      trackingCode: null
    };
  };

  // Define columns for the orders table
  const columns: ColumnDef<OrderEntity>[] = [
    {
      accessorKey: "name",
      header: "Customer",
      cell: ({ row }) => (
        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-between w-full">
            <Button 
              variant="link" 
              className="text-foreground w-fit px-0 text-left h-auto p-0 hover:text-blue-600 transition-colors"
              onClick={() => {
                setSelectedOrder(row.original);
                setOrderDetailsSheetOpen(true);
              }}
            >
              {row.original.name || 'Unnamed Customer'}
            </Button>
            <button
              className="p-2"
              onClick={() => {
                setSelectedOrder(row.original);
                setOrderDetailsSheetOpen(true);
              }}
              aria-label="View details"
            >
              <IconEye className="w-5 h-5 text-gray-500" />
            </button>
          </div>
          {/* On mobile, show status below customer info */}
          <div className="block lg:hidden mt-1">
            <div className="flex items-center gap-2">
              {(() => {
                const order = row.original;
                const statusInfo = getStatusDisplay(order);

                return (
                  <Badge 
                    style={{ 
                      backgroundColor: statusInfo.courier === 'steadfast' ? 'green' : statusInfo.courier === 'pathao' ? 'red' : undefined, 
                      color: statusInfo.courier ? 'white' : undefined,
                      cursor: 'pointer'
                    }}
                    variant={statusInfo.courier ? undefined : "secondary"}
                    onClick={() => {
                      setSelectedOrder(order);
                      setOrderDetailsSheetOpen(true);
                    }}
                    className="hover:opacity-80 transition-opacity"
                  >
                    {statusInfo.status.replace('_', ' ')}
                  </Badge>
                );
              })()}
            </div>
          </div>
        </div>
      ),
      enableHiding: false,
      meta: { className: "" },
    },
    {
      accessorKey: "item_description",
      header: "Details",
      cell: ({ row }) => (
        <div className="flex items-start gap-2">
          <IconPackage className="h-4 w-4 text-muted-foreground mt-0.5" />
          <div className="flex flex-col gap-1">
            <span className="text-sm">{row.original.item_description || 'No description'}</span>
            {row.original.order_notes && (
              <span className="text-xs text-muted-foreground italic">&quot;{row.original.order_notes}&quot;</span>
            )}
          </div>
        </div>
      ),
      meta: { className: "hidden lg:table-cell" }, // show on lg and up only
    },
    {
      accessorKey: "total_amount",
      header: "Total Amount",
      cell: ({ row }) => (
        <div className="flex items-center gap-1 text-sm font-medium">
          <span>৳{row.original.total_amount || 0}</span>
        </div>
      ),
      meta: { className: "hidden lg:table-cell" }, // show on lg and up only
    },
    {
      accessorKey: "order_status",
      header: "Status",
      cell: ({ row }) => {
        const order = row.original;
        const statusInfo = getStatusDisplay(order);
        const hasCourier = statusInfo.courier !== null;

        if (hasCourier) {
          return (
            <Badge 
              style={{ 
                backgroundColor: statusInfo.courier === 'steadfast' ? 'green' : statusInfo.courier === 'pathao' ? 'red' : undefined, 
                color: 'white',
                cursor: 'pointer'
              }}
              onClick={() => {
                setSelectedOrder(order);
                setOrderDetailsSheetOpen(true);
              }}
              className="hover:opacity-80 transition-opacity"
            >
              {statusInfo.status.replace('_', ' ')}
            </Badge>
          );
        }

        // For orders without courier (processing status), show clickable badge
        return (
          <Badge 
            variant="secondary"
            className="cursor-pointer hover:bg-gray-200 transition-colors"
            onClick={() => {
              setSelectedOrder(order);
              setOrderDetailsSheetOpen(true);
            }}
          >
            {statusInfo.status.replace('_', ' ')}
          </Badge>
        );
      },
      meta: { className: "hidden lg:table-cell" }, // show on lg and up only
    },
    {
      accessorKey: "created_at",
      header: "Created",
      cell: ({ row }) => (
        <div className="flex items-center gap-1 text-sm text-muted-foreground">
          <IconCalendar className="h-3 w-3" />
          {row.original.created_at ? new Date(row.original.created_at).toLocaleDateString() : 'N/A'}
        </div>
      ),
      meta: { className: "hidden lg:table-cell" }, // show on lg and up only
    },
  ];

  const handleRowClick = (row: OrderEntity) => {
    console.log('Row clicked:', row);
    // You can navigate to order details page if needed
    // router.push(`/orders/${row.id}`);
  };

  // Custom header content
  const leftContent = (
    <div className="flex items-center gap-2 flex-wrap">
      <Select value={bulkAction} onValueChange={setBulkAction}>
        <SelectTrigger className="w-32">
          <SelectValue placeholder="Bulk actions" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="delete">Delete</SelectItem>
          <SelectItem value="export">Export</SelectItem>
          {/* Add more actions as needed */}
        </SelectContent>
      </Select>
      <Button onClick={handleBulkApply} disabled={!bulkAction || selectedRows.length === 0}>
        Apply
      </Button>
      {/* Sort dropdown should always be here */}
      <Select value={sortOption} onValueChange={setSortOption}>
        <SelectTrigger className="w-auto">
          <SelectValue placeholder="Sort by" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="date_desc">Default (Newest first)</SelectItem>
          <SelectItem value="id_asc">Order ID Low to High</SelectItem>
          <SelectItem value="id_desc">Order ID High to Low</SelectItem>
          <SelectItem value="date_asc">Date Oldest first</SelectItem>
          <SelectItem value="district_asc">District A-Z</SelectItem>
          <SelectItem value="district_desc">District Z-A</SelectItem>
          <SelectItem value="status_asc">Status A-Z</SelectItem>
          <SelectItem value="status_desc">Status Z-A</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );

  const rightContent = (table: Table<OrderEntity>) => (
    <div className="relative w-full sm:w-auto">
      <IconSearch className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        placeholder="Search orders..."
        value={searchInput}
        onChange={(event) => setSearchInput(event.target.value)}
        className="h-9 pl-10 h-11 rounded-lg outline-none focus-visible:ring-0 focus-visible:ring-offset-0"
      />
    </div>
  );

  return (
    <>
      <DataTable 
        data={orders || []}
        columns={columns}
        isLoading={isLoading}
        headerConfig={{
          leftContent: leftContent,
          rightContent: rightContent,
        }}
        tableConfig={{
          enableRowSelection: true,
          enableDragAndDrop: true,
          enablePagination: true,
          pageSize: itemsPerPage,
          pageSizeOptions: [5, 10, 20, 50],
          showRowCount: true,
          enableSorting: true,
          enableColumnFilters: true,
          total: pagination.total,
          totalPages: pagination.total_pages,
        }}
        rowActions={{
          enableActions: true,
          actions: [
            {
              label: "Edit",
              onClick: (row) => {
                toast.promise(new Promise((resolve) => setTimeout(resolve, 1000)), {
                  loading: `Editing order #${row.id}`,
                  success: "Order updated successfully",
                  error: "Failed to update order",
                });
              },
            },
            {
              label: "View Details",
              onClick: (row) => {
                setSelectedOrder(row);
                setOrderDetailsSheetOpen(true);
              },
            },
            {
              label: "Delete",
              onClick: async (row) => {
                if (!row.id) {
                  toast.error("Cannot delete order: ID not found");
                  return;
                }
                
                console.log('[OrdersTable] Individual delete - Order ID:', row.id);
                
                // Show confirmation dialog
                const confirmed = window.confirm(`Are you sure you want to delete order #${row.id}? This action cannot be undone.`);
                if (!confirmed) {
                  return;
                }

                try {
                  toast.loading(`Deleting order #${row.id}...`);
                  
                  console.log('[OrdersTable] Individual delete - Making API request to:', API_ROUTES.ORDERS.BY_ID(storeId, row.id));
                  
                  const res = await fetch(API_ROUTES.ORDERS.BY_ID(storeId, row.id), {
                    method: 'DELETE',
                    headers: { 'Content-Type': 'application/json' },
                    credentials: 'include'
                  });

                  const result = await res.json();
                  
                  console.log('[OrdersTable] Individual delete - API response:', result);
                  
                  if (result.success) {
                    toast.success("Order deleted successfully");
                    // Refresh the data
                    mutate();
                  } else {
                    toast.error(result.error || "Failed to delete order");
                  }
                } catch (error) {
                  console.error('Delete order error:', error);
                  toast.error("Failed to delete order. Please try again.");
                }
              },
              variant: "destructive",
            },
          ],
        }}
        onRowSelectionChange={React.useCallback((selectedRows: OrderEntity[]) => {
          setSelectedRows(selectedRows);
        }, [])}
        onRowClick={handleRowClick}
        currentPage={currentPage}
        itemsPerPage={itemsPerPage}
        onPageChange={handlePageChange}
        onPageSizeChange={handlePageSizeChange}
      />
      {/* Order Details Sheet */}
      <Sheet open={orderDetailsSheetOpen} onOpenChange={setOrderDetailsSheetOpen}>
        <SheetContent side="right" className="w-full max-w-lg bg-gradient-to-br from-gray-50 to-white overflow-auto">
          <SheetHeader className="border-b border-gray-200 pb-4">
            <SheetTitle className="flex items-center justify-between pt-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold">
                  #{selectedOrder?.id}
                </div>
                <div>
                  <h2 className="text-lg font-bold text-gray-800">Order Review</h2>
                  <p className="text-sm text-gray-600">{selectedOrder?.name}</p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setOrderDetailsSheetOpen(false)}
                className="h-8 w-8 p-0 hover:bg-gray-100 rounded-full"
              >
                <IconX className="h-4 w-4" />
              </Button>
            </SheetTitle>
          </SheetHeader>

          {selectedOrder && (
            <div className="space-y-6 pt-6">
              {/* Order Summary Card */}
              <div className="bg-gradient-to-r from-blue-50 to-blue-100 p-4 rounded-lg border border-blue-200">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-blue-800">📦 Order Summary</h3>
                  <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                    {selectedOrder.order_status}
                  </Badge>
                </div>
                
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between items-center">
                    <span className="text-blue-600 font-medium">Order ID:</span>
                    <span className="font-mono text-gray-900">#{selectedOrder.id}</span>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span className="text-blue-600 font-medium">Invoice:</span>
                    <div className="flex items-center gap-2 justify-end">
                      {selectedOrder.invoice && (
                        <button
                          onClick={() => copyToClipboard(selectedOrder.invoice!, 'invoice')}
                          className="p-1 hover:bg-blue-200 rounded transition-colors flex-shrink-0"
                          title="Copy invoice"
                        >
                          <IconCopy className="h-3 w-3 text-blue-600" />
                        </button>
                      )}
                      <span 
                        className="font-mono text-gray-900 truncate max-w-[calc(100%-100px)]" 
                        title={selectedOrder.invoice || 'N/A'}
                      >
                        {selectedOrder.invoice || 'N/A'}
                      </span>
                    </div>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span className="text-blue-600 font-medium">Amount:</span>
                    <span className="font-bold text-green-600">৳{selectedOrder.total_amount || 0}</span>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span className="text-blue-600 font-medium">Created:</span>
                    <span className="text-gray-900">{selectedOrder.created_at ? new Date(selectedOrder.created_at).toLocaleDateString() : 'N/A'}</span>
                  </div>
                </div>

                {(selectedOrder.item_description || selectedOrder.order_notes) && (
                  <div className="mt-4 pt-3 border-t border-blue-200">
                    {selectedOrder.item_description && (
                      <div className="mb-2">
                        <span className="text-blue-600 font-medium text-sm">Items:</span>
                        <p className="text-sm text-gray-700 mt-1">{selectedOrder.item_description}</p>
                      </div>
                    )}
                    {selectedOrder.order_notes && (
                      <div>
                        <span className="text-blue-600 font-medium text-sm">Notes:</span>
                        <p className="text-sm text-gray-700 italic mt-1">&quot;{selectedOrder.order_notes}&quot;</p>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Customer Information */}
              <div className="bg-white p-4 rounded-lg border border-gray-200">
                <h3 className="font-semibold text-gray-800 mb-4">📞 Customer Information</h3>
                
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Name:</span>
                    <span className="text-gray-900">{selectedOrder.name || 'Unnamed'}</span>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Phone:</span>
                    <a 
                      href={`tel:${selectedOrder.phone}`} 
                      className="text-blue-600 hover:underline"
                    >
                      {selectedOrder.phone}
                    </a>
                  </div>

                  {selectedOrder.alternative_phone && (
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Alt Phone:</span>
                      <a 
                        href={`tel:${selectedOrder.alternative_phone}`} 
                        className="text-blue-600 hover:underline"
                      >
                        {selectedOrder.alternative_phone}
                      </a>
                    </div>
                  )}

                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Email:</span>
                    <span className="text-gray-900 truncate max-w-[calc(100%-100px)]" title={selectedOrder.email || 'N/A'}>
                      {selectedOrder.email || 'N/A'}
                    </span>
                  </div>

                  {selectedOrder.address && (
                    <>
                      <div className="pt-2 border-t border-gray-100">
                        <span className="text-gray-600 text-sm">Delivery Address:</span>
                        <div className="mt-1 p-2 bg-gray-50 rounded border-l-4 border-green-400">
                          <p className="text-sm text-gray-800">{selectedOrder.address}</p>
                          {selectedOrder.district && (
                            <p className="text-xs text-gray-500 mt-1">{selectedOrder.district}</p>
                          )}
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Risk Assessment */}
              <div className="bg-white p-4 rounded-lg border border-gray-200">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-gray-800">🚨 Risk Assessment</h3>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={async () => {
                      try {
                        const response = await fetch(API_ROUTES.COURIER.FRAUD_CHECK(storeId), {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          credentials: 'include',
                          body: JSON.stringify({ phone: selectedOrder.phone })
                        });
                        
                        const result = await response.json();
                        
                        if (result.success) {
                          toast.success('Courier history updated successfully');
                          setRefreshCounter(prev => prev + 1); // Force refresh of RiskAssessmentContent
                          mutate(); // Refresh the orders table
                        } else {
                          toast.error(result.error || 'Failed to fetch courier history');
                        }
                      } catch (error) {
                        toast.error('Failed to fetch courier history');
                      }
                    }}
                    className="h-8 w-8 p-0 bg-blue-50 hover:bg-blue-100 border-blue-300 text-blue-700"
                    title="Search courier history"
                  >
                    <IconSearch className="h-4 w-4" />
                  </Button>
                </div>
                
                <RiskAssessmentContent 
                  key={`${selectedOrder.phone}-${refreshCounter}`}
                  customer={selectedOrder.customer}
                  phone={selectedOrder.phone}
                  storeId={storeId}
                  totalAmount={selectedOrder.total_amount || 0}
                  refreshKey={`${selectedOrder.phone}-${refreshCounter}`}
                  selectedOrder={selectedOrder}
                  setSelectedOrder={setSelectedOrder}
                  mutate={mutate}
                />
              </div>

              {/* Courier Status */}
              <div className="bg-white p-4 rounded-lg border border-gray-200">
                <h3 className="font-semibold text-gray-800 mb-4">🚚 Courier Status</h3>
                
                {(() => {
                  const statusInfo = getStatusDisplay(selectedOrder);
                  
                  if (statusInfo.courier) {
                    return (
                      <InlineTimeline 
                        order={selectedOrder} 
                        courierType={statusInfo.courier as 'steadfast' | 'pathao'} 
                      />
                    );
                  } else {
                    // Show existing consignment ID input if active
                    if (showExistingIdInput && showExistingIdInput.orderId === selectedOrder.id) {
                      return (
                        <div className="space-y-4">
                          <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                            <div className="flex items-center justify-between mb-3">
                              <h4 className="font-medium text-blue-800">
                                Add Existing {showExistingIdInput.courierType === 'steadfast' ? 'Steadfast' : 'Pathao'} Consignment
                              </h4>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  setShowExistingIdInput(null);
                                  setExistingConsignmentId('');
                                }}
                                className="h-8 w-8 p-0 hover:bg-blue-100"
                              >
                                <IconX className="h-4 w-4" />
                              </Button>
                            </div>
                            
                            <form onSubmit={handleExistingSubmit} className="space-y-3">
                              <div>
                                <Label className="text-sm font-medium text-blue-700 mb-2 block">
                                  {showExistingIdInput.courierType === 'steadfast' ? 'Steadfast Consignment ID' : 'Pathao Consignment ID'}
                                </Label>
                                <Input
                                  placeholder={`Enter ${showExistingIdInput.courierType === 'steadfast' ? 'Steadfast' : 'Pathao'} Consignment ID`}
                                  value={existingConsignmentId}
                                  onChange={(e) => setExistingConsignmentId(e.target.value)}
                                  disabled={loading}
                                  className="bg-white"
                                  autoFocus
                                />
                              </div>
                              
                              <div className="flex gap-2">
                                <Button
                                  type="button"
                                  variant="outline"
                                  onClick={() => {
                                    setShowExistingIdInput(null);
                                    setExistingConsignmentId('');
                                  }}
                                  disabled={loading}
                                  className="flex-1"
                                >
                                  Cancel
                                </Button>
                                <Button
                                  type="submit"
                                  disabled={loading || !existingConsignmentId.trim()}
                                  className="flex-1"
                                >
                                  {loading ? 'Adding...' : 'Add Consignment'}
                                </Button>
                              </div>
                            </form>
                          </div>
                        </div>
                      );
                    }
                    
                    // Default no courier assigned view
                    return (
                      <div className="text-center py-6 bg-gray-50 rounded-lg">
                        <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-3">
                          <IconTruck className="h-8 w-8 text-gray-400" />
                        </div>
                        <p className="text-gray-600 font-medium mb-1">No courier assigned</p>
                        <p className="text-sm text-gray-500">Current status: {statusInfo.status}</p>
                        <div className="grid grid-cols-2 gap-3 mt-4">
                          {/* Send to Courier Options */}
                          <div className="space-y-2">
                            <p className="text-xs font-medium text-gray-700 text-center">Send to Courier</p>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleStatusChange(selectedOrder.id, 'steadfast')}
                              disabled={!isSteadfastActive}
                              className="w-full bg-green-50 hover:bg-green-100 border-green-300 text-green-700"
                            >
                              📦 Steadfast
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleStatusChange(selectedOrder.id, 'pathao')}
                              disabled={!isPathaoActive}
                              className="w-full bg-red-50 hover:bg-red-100 border-red-300 text-red-700"
                            >
                              🚴 Pathao
                            </Button>
                          </div>
                          
                          {/* Existing ID Options */}
                          <div className="space-y-2">
                            <p className="text-xs font-medium text-gray-700 text-center">Existing Consignment</p>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setShowExistingIdInput({ courierType: 'steadfast', orderId: selectedOrder.id })}
                              disabled={!isSteadfastActive}
                              className="w-full bg-blue-50 hover:bg-blue-100 border-blue-300 text-blue-700 disabled:bg-gray-100 disabled:text-gray-400 disabled:border-gray-300"
                            >
                              🔗 Steadfast ID
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setShowExistingIdInput({ courierType: 'pathao', orderId: selectedOrder.id })}
                              disabled={!isPathaoActive}
                              className="w-full bg-purple-50 hover:bg-purple-100 border-purple-300 text-purple-700 disabled:bg-gray-100 disabled:text-gray-400 disabled:border-gray-300"
                            >
                              🔗 Pathao ID
                            </Button>
                          </div>
                        </div>
                      </div>
                    );
                  }
                })()}
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </>
  );
} 