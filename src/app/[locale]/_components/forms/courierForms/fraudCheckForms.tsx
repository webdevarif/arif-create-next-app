// src/app/[locale]/_components/forms/courierForms/FraudCheckForms.tsx

"use client"

import React, { useState, useEffect } from 'react'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import Image from "next/image"
import { toast } from "sonner"
import { Separator } from '@/components/ui/separator'
import { EmptyState } from '@/components/common/empty-state'
import { StoreEntityData } from '@/app/[locale]/types'
import { API_ROUTES } from '@/app/[locale]/lib/routes'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Icons } from '@/components/icons'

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

interface FraudCheckResult {
  phone: string;
  data: CourierData;
  riskLevel: 'low' | 'medium' | 'high' | 'new';
  riskLabel: string;
  timestamp: Date;
  aiSummary?: string;
  isAiSummaryLoading?: boolean;
}

const normalizeBdPhoneNumber = (phone: string): string | null => {
    const cleaned = phone.trim().replace(/[-\s]/g, "");
    
    // Case 1: Already has country code (+880 or 880)
    if (cleaned.startsWith('+880') || cleaned.startsWith('880')) {
        const numberWithoutCode = cleaned.replace(/^(\+|00)?880/, '');
        // Validate it's a valid BD mobile number (11 digits starting with 1)
        if (/^1[3-9]\d{8}$/.test(numberWithoutCode)) {
            return cleaned.startsWith('+') ? cleaned : `+${cleaned}`;
        }
        return null;
    }
    
    // Case 2: No country code, should be exactly 11 digits
    if (cleaned.length === 11) {
        // Validate it's a valid BD mobile number (starting with 01)
        if (/^01[3-9]\d{8}$/.test(cleaned)) {
            // Return as is, don't add country code
            return cleaned;
        }
        return null;
    }
    
    // Case 3: Invalid length
    return null;
};

export function FraudCheckForm({ storeId }: { storeId: number }) {
  const [phoneNumber, setPhoneNumber] = useState<string>('')
  const [result, setResult] = useState<FraudCheckResult | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const fetchAiSummary = async (resultToUpdate: FraudCheckResult) => {
    setResult(currentResult => currentResult ? { ...currentResult, isAiSummaryLoading: true } : null);

    const couriers = [
        resultToUpdate.data.courierData.pathao,
        resultToUpdate.data.courierData.steadfast,
        resultToUpdate.data.courierData.parceldex,
        resultToUpdate.data.courierData.redx,
        resultToUpdate.data.courierData.paperfly,
    ].filter(courier => courier.total_parcel > 0);
    
    const payload = {
      summary: resultToUpdate.data.courierData.summary,
      couriers: couriers.map(c => ({ name: c.name, total_parcel: c.total_parcel, success_ratio: c.success_ratio })),
    };

    try {
      const response = await fetch(API_ROUTES.AI.RISK_SUMMARY(storeId), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ courierData: payload, phone: resultToUpdate.phone }),
      });

      const data = await response.json();
      if (data.success) {
        setResult(currentResult => currentResult ? { ...currentResult, aiSummary: data.data.summary, isAiSummaryLoading: false } : null);
      } else {
        throw new Error(data.error || 'Failed to fetch AI summary');
      }
    } catch (error) {
      console.error(error);
      setResult(currentResult => currentResult ? { ...currentResult, aiSummary: 'সুপারিশ পেতে ব্যর্থ হয়েছে।', isAiSummaryLoading: false } : null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setResult(null);
    
    if (!phoneNumber.trim()) {
      toast.error("Please enter a phone number")
      return
    }

    const normalizedPhone = normalizeBdPhoneNumber(phoneNumber.trim());

    if (!normalizedPhone) {
      toast.error("Invalid format. Please enter a valid Bangladeshi phone number.");
      return;
    }

    // Update the input field with the clean, normalized number
    setPhoneNumber(normalizedPhone);
    setIsLoading(true)
    
    try {
      const response = await fetch(API_ROUTES.COURIER.FRAUD_CHECK(storeId) + `?phone=${encodeURIComponent(normalizedPhone)}`)

      if (!response.ok) {
        if (response.status === 404) {
          toast.error("No courier data found for this phone number.")
        } else {
          toast.error("An error occurred while fetching data.")
        }
        return
      }

      const data = await response.json()
      
      if (data.success) {
        const courierData = data.data?.courierData;
        const summary = courierData?.courierData?.summary;

        console.log('API courierData:', courierData);
        console.log('API summary:', summary);

        if (!courierData || !summary) {
          toast.error("Invalid courier data received from server.");
          return;
        }
        
        let riskLevel: FraudCheckResult['riskLevel'] = 'low'
        let riskLabel = 'Low Risk'

        if (summary.total_parcel === 0) {
          riskLevel = 'new'
          riskLabel = 'New Customer'
        } else if (summary.success_ratio >= 95) {
          riskLevel = 'low'
          riskLabel = 'Low Risk'
        } else if (summary.success_ratio >= 80) {
          riskLevel = 'medium'
          riskLabel = 'Medium Risk'
        } else {
          riskLevel = 'high'
          riskLabel = 'High Risk'
        }

        const newResult: FraudCheckResult = {
          phone: normalizedPhone,
          data: courierData,
          riskLevel,
          riskLabel,
          timestamp: new Date()
        }

        setResult(newResult);
        toast.success("Courier data fetched successfully!");

      } else {
        toast.error(data.error || 'Failed to fetch courier data')
      }
    } catch (error) {
      console.error('Fraud check error:', error)
      toast.error('An unknown error occurred.')
    } finally {
      setIsLoading(false)
    }
  }

  const clearResult = () => {
    setResult(null)
    setPhoneNumber('')
  }

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900">Courier Fraud Check</h1>
        <p className="text-gray-600 mt-2">
          Check courier history and get an AI-powered risk assessment in seconds.
        </p>
      </div>

      <div className="relative">
        <Icons.search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <Input
            type="text"
            placeholder="Enter phone number..."
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
            className="pl-12 pr-4 py-3 text-lg"
            disabled={isLoading}
          />
          <Button
            type="submit"
            size="lg"
            disabled={isLoading || !phoneNumber.trim()}
            className="flex items-center gap-2"
          >
            {isLoading ? (
              <Icons.loader className="w-5 h-5 animate-spin" />
            ) : (
              <Icons.search className="w-5 h-5" />
            )}
            {isLoading ? 'Checking...' : 'Check'}
          </Button>
          {result && (
            <Button
              type="button"
              variant="outline"
              size="lg"
              onClick={clearResult}
              disabled={isLoading}
            >
              Clear
            </Button>
          )}
        </form>
      </div>
      
      {isLoading ? (
         <div className="flex justify-center items-center p-16">
            <Icons.loader className="w-12 h-12 animate-spin text-primary" />
         </div>
      ) : result ? (
        <ResultCard result={result} onGenerateAi={fetchAiSummary} />
      ) : (
        <div className="pt-8">
            <div className="text-center py-12">
                <Icons.search className="mx-auto w-16 h-16 text-gray-300 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Courier Data</h3>
                <p className="text-gray-600">Enter a phone number to check courier fraud risk.</p>
            </div>
        </div>
      )}
    </div>
  )
}

function ResultCard({ result, onGenerateAi }: { result: FraudCheckResult; onGenerateAi: (resultToUpdate: FraudCheckResult) => Promise<void> }) {
  const { riskLevel, riskLabel, data, phone, timestamp, aiSummary, isAiSummaryLoading } = result;
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);

  const handleGenerateAiRecommendations = async () => {
    setIsGeneratingAi(true);
    try {
      await onGenerateAi(result);
      toast.success("AI recommendations generated successfully!");
    } catch (error) {
      toast.error("Failed to generate AI recommendations");
    } finally {
      setIsGeneratingAi(false);
    }
  };
  const summary = data.courierData.summary;
  const couriers = [
    data.courierData.pathao,
    data.courierData.steadfast,
    data.courierData.parceldex,
    data.courierData.redx,
    data.courierData.paperfly,
  ].filter(courier => courier.total_parcel > 0);

  const getRiskInfo = () => {
    switch (riskLevel) {
      case 'low':
        return { 
          icon: <Icons.checkCircle className="w-4 h-4" />,
          badgeClass: "bg-green-100 text-green-800 hover:bg-green-200 border border-green-200",
          gradientClass: "from-green-50 to-emerald-50"
        };
      case 'medium':
        return { 
          icon: <Icons.shield className="w-4 h-4" />,
          badgeClass: "bg-yellow-100 text-yellow-800 hover:bg-yellow-200 border border-yellow-200",
          gradientClass: "from-yellow-50 to-amber-50"
        };
      case 'high':
        return { 
          icon: <Icons.exclamationCircle className="w-4 h-4" />,
          badgeClass: "bg-red-100 text-red-800 hover:bg-red-200 border border-red-200",
          gradientClass: "from-red-50 to-rose-50"
        };
      default: // new customer
        return {
          icon: <Icons.userPlus className="w-4 h-4" />,
          badgeClass: "bg-blue-100 text-blue-800 hover:bg-blue-200 border border-blue-200",
          gradientClass: "from-blue-50 to-sky-50"
        };
    }
  };
  
  const riskInfo = getRiskInfo();

  return (
    <Card className={`overflow-hidden border-2 ${riskLevel === 'high' ? 'border-red-500' : riskLevel === 'medium' ? 'border-yellow-400' : 'border-transparent'}`}>
      <CardHeader className={`p-4 bg-gradient-to-br ${riskInfo.gradientClass}`}>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-xl font-bold text-gray-800">{phone}</CardTitle>
            <CardDescription className="text-xs">
              Checked on: {timestamp.toLocaleString()}
            </CardDescription>
          </div>
          <Badge variant="outline" className={`text-sm py-1 px-3 ${riskInfo.badgeClass}`}>
            {riskInfo.icon}
            <span className="ml-2 font-semibold">{riskLabel}</span>
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="p-6 space-y-6 bg-white">
        
        {/* AI Summary Section */}
        <div>
            <div className="flex items-center justify-between mb-2">
                <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                    <Icons.sparkles className="text-purple-500" />
                    AI Risk Analysis (Bangla)
                </h3>
                {!aiSummary && !isAiSummaryLoading && (
                    <Button
                        onClick={handleGenerateAiRecommendations}
                        disabled={isGeneratingAi}
                        size="sm"
                        variant="outline"
                        className="flex items-center gap-2"
                    >
                        {isGeneratingAi ? (
                            <Icons.loader className="w-4 h-4 animate-spin" />
                        ) : (
                            <Icons.sparkles className="w-4 h-4" />
                        )}
                        {isGeneratingAi ? 'Generating...' : 'Generate AI Recommendations'}
                    </Button>
                )}
            </div>
            <div className="bg-purple-50 border border-purple-200 p-4 rounded-lg text-purple-900 min-h-[60px] flex items-center">
                {isAiSummaryLoading ? (
                    <div className="flex items-center gap-2 text-sm">
                        <Icons.loader className="w-4 h-4 animate-spin" />
                        <span>AI আপনার জন্য বিশ্লেষণ করছে...</span>
                    </div>
                ) : aiSummary ? (
                    <p className="text-base font-medium">{aiSummary}</p>
                ) : (
                    <p className="text-base font-medium text-purple-600">
                        Click &quot;Generate AI Recommendations&quot; to get AI-powered risk analysis
                    </p>
                )}
            </div>
        </div>

        <Separator />

        {/* Summary Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
          <StatDisplay icon={<Icons.trendingUp className="text-green-500"/>} label="Success Rate" value={`${summary.success_ratio.toFixed(1)}%`} />
          <StatDisplay icon={<Icons.package className="text-blue-500"/>} label="Total Parcels" value={summary.total_parcel.toString()} />
          <StatDisplay icon={<Icons.chartBar className="text-indigo-500"/>} label="Parcels (Success/Cancelled)" value={`${summary.success_parcel} / ${summary.cancelled_parcel}`} />
        </div>
        
        <Separator />

        {/* Courier Breakdown */}
        <div>
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Courier Breakdown</h3>
          {couriers.length > 0 ? (
            <div className="space-y-3">
              {couriers.map(courier => (
                <CourierItem key={courier.name} courier={courier} />
              ))}
            </div>
          ) : (
            <div className="text-center py-8 bg-gray-50 rounded-lg">
              <Icons.userCheck className="mx-auto w-12 h-12 text-gray-400" />
              <p className="mt-2 text-sm text-gray-600">No active courier history for this customer.</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

function StatDisplay({ icon, label, value }: { icon: React.ReactNode, label: string, value: string }) {
  return (
    <div className="bg-gray-50 p-4 rounded-lg border">
      <div className="flex items-center justify-center gap-2 mb-1 text-gray-500">
        {icon}
        <span className="text-sm font-medium">{label}</span>
      </div>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
    </div>
  )
}

function CourierItem({ courier }: { courier: CourierInfo }) {
  const successRate = courier.success_ratio;
  let progressBarColor = "bg-green-500";
  if (successRate < 80) progressBarColor = "bg-red-500";
  else if (successRate < 95) progressBarColor = "bg-yellow-500";

  return (
    <div className="p-3 rounded-lg border hover:bg-gray-50/50 transition-all">
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <div className="flex items-center gap-3 w-full sm:w-40 flex-shrink-0">
          <Image src={courier.logo} alt={courier.name} width={32} height={32} className="rounded-full" />
          <span className="font-bold text-base text-gray-800">{courier.name}</span>
        </div>
        
        <div className="w-full space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium text-gray-700">{successRate.toFixed(1)}% Success Rate</span>
            <span className="text-gray-500">{courier.success_parcel}/{courier.total_parcel} parcels</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2.5">
            <div className={`${progressBarColor} h-2.5 rounded-full`} style={{ width: `${successRate}%` }}></div>
          </div>
        </div>
      </div>
    </div>
  )
}


