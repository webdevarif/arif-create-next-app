'use client';

import React, { useState, useCallback } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Separator } from '@/components/ui/separator';
import { EmptyState } from '@/components/common/empty-state';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Icons } from '@/components/icons';
import { useFraudCheck } from '@/app/[locale]/hooks/useFraudCheck';
import { useStoreById } from '@/app/[locale]/hooks/useStore';
import { cn } from '@/app/[locale]/lib/utils';

interface FraudCheckFormProps {
  storeId: number;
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

export function FraudCheckForm({ storeId }: FraudCheckFormProps) {
  const [phoneNumber, setPhoneNumber] = useState<string>('');
  
  // Fetch store data and store it in Redux
  const { store, isLoadingStore, storeError } = useStoreById(storeId);
  
  const {
    result,
    loading,
    error,
    aiSummaryLoading,
    checkFraud,
    generateSummary,
    clearResult,
    clearError,
  } = useFraudCheck(storeId);

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!phoneNumber.trim()) {
      toast.error("Please enter a phone number");
      return;
    }

    const normalizedPhone = normalizeBdPhoneNumber(phoneNumber.trim());

    if (!normalizedPhone) {
      toast.error("Invalid format. Please enter a valid Bangladeshi phone number.");
      return;
    }

    // Update the input field with the clean, normalized number
    setPhoneNumber(normalizedPhone);
    
    try {
      const result = await checkFraud(normalizedPhone);
      
      if (result.success) {
        toast.success("Courier data fetched successfully!");
      } else {
        toast.error(result.error || 'Failed to fetch courier data');
      }
    } catch (error) {
      console.error('Fraud check error:', error);
      toast.error('An unexpected error occurred. Please try again.');
    }
  }, [phoneNumber, checkFraud]);

  const handleGenerateAiRecommendations = useCallback(async () => {
    if (!result) return;
    
    const aiResult = await generateSummary(result);
    
    if (!aiResult.success) {
      toast.error(aiResult.error || 'Failed to generate AI summary');
    }
  }, [result, generateSummary]);

  const clearResultHandler = useCallback(() => {
    clearResult();
    setPhoneNumber('');
  }, [clearResult]);

  const getRiskInfo = () => {
    if (!result) return null;
    
    const { riskLevel, riskLabel } = result;
    
    switch (riskLevel) {
      case 'new':
        return {
          color: 'bg-blue-100 text-blue-800 border-blue-200',
          icon: <Icons.user className="h-4 w-4" />,
          description: 'This is a new customer with no previous courier history.'
        };
      case 'low':
        return {
          color: 'bg-green-100 text-green-800 border-green-200',
          icon: <Icons.check className="h-4 w-4" />,
          description: 'This customer has a good courier history with high success rate.'
        };
      case 'medium':
        return {
          color: 'bg-yellow-100 text-yellow-800 border-yellow-200',
          icon: <Icons.alert className="h-4 w-4" />,
          description: 'This customer has some issues in courier history. Proceed with caution.'
        };
      case 'high':
        return {
          color: 'bg-red-100 text-red-800 border-red-200',
          icon: <Icons.alert className="h-4 w-4" />,
          description: 'This customer has significant issues in courier history. High risk.'
        };
      default:
        return null;
    }
  };

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-destructive">
            <Icons.alert className="h-5 w-5" />
            Error Loading Fraud Check
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground mb-4">{error}</p>
          <Button onClick={clearError} variant="outline">
            <Icons.loader className="h-4 w-4 mr-2" />
            Try Again
          </Button>
        </CardContent>
      </Card>
    );
  }

  // Show loading state while store data is being fetched
  if (isLoadingStore) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Icons.loader className="h-5 w-5 animate-spin" />
            Loading Store Data...
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Please wait while we load your store information.</p>
        </CardContent>
      </Card>
    );
  }

  // Show error if store data failed to load
  if (storeError) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-destructive">
            <Icons.alert className="h-5 w-5" />
            Error Loading Store Data
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground mb-4">Failed to load store information. Please refresh the page.</p>
          <Button onClick={() => window.location.reload()} variant="outline">
            <Icons.loader className="h-4 w-4 mr-2" />
            Refresh Page
          </Button>
        </CardContent>
      </Card>
    );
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
            disabled={loading}
          />
          <Button
            type="submit"
            size="lg"
            disabled={loading || !phoneNumber.trim()}
            className="flex items-center gap-2"
          >
            {loading ? (
              <Icons.loader className="w-5 h-5 animate-spin" />
            ) : (
              <Icons.search className="w-5 h-5" />
            )}
            {loading ? 'Checking...' : 'Check'}
          </Button>
          {result && (
            <Button
              type="button"
              variant="outline"
              size="lg"
              onClick={clearResultHandler}
              className="flex items-center gap-2"
            >
              <Icons.trash className="w-5 h-5" />
              Clear
            </Button>
          )}
        </form>
      </div>

      {result && (
        <ResultCard 
          result={result} 
          onGenerateAi={handleGenerateAiRecommendations}
          aiSummaryLoading={aiSummaryLoading}
        />
      )}

      {!result && !loading && (
        <div className="text-center py-12">
          <Icons.search className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium mb-2">No Results Yet</h3>
          <p className="text-muted-foreground">Enter a phone number above to check courier fraud history</p>
        </div>
      )}
    </div>
  );
}

function ResultCard({ 
  result, 
  onGenerateAi, 
  aiSummaryLoading 
}: { 
  result: any; 
  onGenerateAi: () => Promise<void>;
  aiSummaryLoading: boolean;
}) {
  // Debug log to understand the data structure
  console.log('ResultCard - result:', result);
  console.log('ResultCard - result.data:', result.data);
  console.log('ResultCard - result.data?.courierData:', result.data?.courierData);

  const getRiskInfo = () => {
    if (!result) return null;
    
    const { riskLevel, riskLabel } = result;
    
    switch (riskLevel) {
      case 'new':
        return {
          color: 'bg-blue-100 text-blue-800 border-blue-200',
          icon: <Icons.user className="h-4 w-4" />,
          description: 'This is a new customer with no previous courier history.'
        };
      case 'low':
        return {
          color: 'bg-green-100 text-green-800 border-green-200',
          icon: <Icons.check className="h-4 w-4" />,
          description: 'This customer has a good courier history with high success rate.'
        };
      case 'medium':
        return {
          color: 'bg-yellow-100 text-yellow-800 border-yellow-200',
          icon: <Icons.alert className="h-4 w-4" />,
          description: 'This customer has some issues in courier history. Proceed with caution.'
        };
      case 'high':
        return {
          color: 'bg-red-100 text-red-800 border-red-200',
          icon: <Icons.alert className="h-4 w-4" />,
          description: 'This customer has significant issues in courier history. High risk.'
        };
      default:
        return null;
    }
  };

  const riskInfo = getRiskInfo();
  const summary = result.data?.courierData?.summary;

  return (
    <Card className="space-y-6">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Icons.user className="h-5 w-5" />
              {result.phone}
            </CardTitle>
            <CardDescription>
              Checked on {new Date(result.timestamp).toLocaleString()}
            </CardDescription>
          </div>
          {riskInfo && (
            <Badge className={cn("flex items-center gap-1", riskInfo.color)}>
              {riskInfo.icon}
              {result.riskLabel}
            </Badge>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Risk Assessment */}
        {riskInfo && (
          <div className="p-4 bg-muted rounded-lg">
            <h3 className="font-semibold mb-2">Risk Assessment</h3>
            <p className="text-sm text-muted-foreground">{riskInfo.description}</p>
          </div>
        )}

        {/* Summary Stats */}
        {summary && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatDisplay
              icon={<Icons.package className="h-4 w-4" />}
              label="Total Parcels"
              value={summary.total_parcel?.toString() || '0'}
            />
            <StatDisplay
              icon={<Icons.check className="h-4 w-4" />}
              label="Successful"
              value={summary.success_parcel?.toString() || '0'}
            />
            <StatDisplay
              icon={<Icons.close className="h-4 w-4" />}
              label="Cancelled"
              value={summary.cancelled_parcel?.toString() || '0'}
            />
            <StatDisplay
              icon={<Icons.trendingUp className="h-4 w-4" />}
              label="Success Rate"
              value={`${summary.success_ratio?.toFixed(1) || '0.0'}%`}
            />
          </div>
        )}

        <Separator />

        {/* Courier Details */}
        {result.data?.courierData && (
          <div className="space-y-4">
            <h3 className="font-semibold">Courier History</h3>
            <div className="grid gap-4">
              {Object.entries(result.data.courierData.courierData || {}).map(([key, courier]: [string, any]) => {
                if (key === 'summary' || !courier || courier.total_parcel === 0) return null;
                
                return (
                  <CourierItem key={key} courier={courier} />
                );
              })}
            </div>
          </div>
        )}

        {/* AI Summary */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold">AI Risk Analysis</h3>
            <Button
              size="sm"
              onClick={onGenerateAi}
              disabled={aiSummaryLoading || !!result.aiSummary}
              className="flex items-center gap-2"
            >
              {aiSummaryLoading ? (
                <Icons.loader className="h-4 w-4 animate-spin" />
              ) : (
                <Icons.ai className="h-4 w-4" />
              )}
              {aiSummaryLoading ? 'Generating...' : 'Generate AI Summary'}
            </Button>
          </div>
          
          {result.aiSummary && (
            <div className="p-4 bg-muted rounded-lg">
              <p className="text-sm whitespace-pre-wrap">{result.aiSummary}</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function StatDisplay({ icon, label, value }: { icon: React.ReactNode, label: string, value: string }) {
  return (
    <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
      <div className="text-muted-foreground">{icon}</div>
      <div>
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="font-semibold">{value}</p>
      </div>
    </div>
  );
}

function CourierItem({ courier }: { courier: any }) {
  if (!courier || !courier.name) {
    return null;
  }

  return (
    <div className="flex items-center justify-between p-4 border rounded-lg">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-muted rounded-lg flex items-center justify-center">
          <Icons.package className="h-5 w-5" />
        </div>
        <div>
          <p className="font-medium">{courier.name}</p>
          <p className="text-sm text-muted-foreground">
            {courier.total_parcel || 0} parcels • {(courier.success_ratio || 0).toFixed(1)}% success rate
          </p>
        </div>
      </div>
      <div className="text-right">
        <p className="font-semibold">{courier.success_parcel || 0}/{courier.total_parcel || 0}</p>
        <p className="text-sm text-muted-foreground">successful</p>
      </div>
    </div>
  );
} 