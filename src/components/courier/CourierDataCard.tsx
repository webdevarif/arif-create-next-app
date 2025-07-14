"use client";

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Truck, RefreshCw, ChevronUp, ChevronDown } from 'lucide-react';
import { useCourierData } from '@/app/[locale]/hooks/useCourier';
import { formatDate } from '@/app/[locale]/lib/utils';
import Loading from '@/components/common/loading';
import { ErrorState } from '@/components/common/error-state';
import { EmptyState } from '@/components/common/empty-state';

interface CourierDataCardProps {
  storeId: string;
  phone: string;
  customerName?: string;
}

export function CourierDataCard({ storeId, phone, customerName }: CourierDataCardProps) {
  const { courierData, lastUpdated, isLoading, isUpdating, error, updateCourierData, isValidating } = useCourierData(storeId, phone);
  const [showDetails, setShowDetails] = useState(false);

  const handleRefresh = async () => {
    try {
      await updateCourierData();
    } catch (err) {
      console.error('Failed to refresh courier data:', err);
    }
  };

  if (isLoading || isValidating) {
    return (
      <Loading
        title="Courier Data"
        message={isValidating ? 'Refreshing courier data...' : 'Loading courier data...'}
        showCard={true}
      />
    );
  }

  if (error) {
    return (
      <ErrorState
        title="Courier Data"
        errorMessage={error}
        onRetry={handleRefresh}
        isRetrying={isUpdating}
      />
    );
  }

  if (!courierData) {
    return (
      <EmptyState
        title="Courier Data"
        message="No courier data available"
        onAction={handleRefresh}
        actionText="Fetch Courier Data"
        isActionInProgress={isUpdating}
      />
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Truck className="h-5 w-5" />
            Courier Data
          </CardTitle>
          <div className="flex items-center gap-2">
            {lastUpdated && (
              <Badge variant="outline" className="text-xs">
                Updated: {formatDate(lastUpdated)}
              </Badge>
            )}
            <Button size="sm" onClick={handleRefresh} disabled={isUpdating}>
              {isUpdating ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current"></div>
              ) : (
                <RefreshCw className="h-4 w-4" />
              )}
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Basic Info */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-500">Phone</label>
              <p className="text-sm">{phone}</p>
            </div>
            {customerName && (
              <div>
                <label className="text-sm font-medium text-gray-500">Customer</label>
                <p className="text-sm">{customerName}</p>
              </div>
            )}
          </div>

          {/* Courier Data Summary */}
          <div>
            <label className="text-sm font-medium text-gray-500">Status</label>
            <div className="mt-1">
              {courierData.status ? (
                <Badge variant={courierData.status === 'active' ? 'default' : 'secondary'}>
                  {courierData.status}
                </Badge>
              ) : (
                <Badge variant="outline">Unknown</Badge>
              )}
            </div>
          </div>

          {/* Show/Hide Details */}
          <div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowDetails(!showDetails)}
              className="w-full"
            >
              {showDetails ? (
                <>
                  <ChevronUp className="h-4 w-4 mr-2" />
                  Hide Details
                </>
              ) : (
                <>
                  <ChevronDown className="h-4 w-4 mr-2" />
                  Show Details
                </>
              )}
            </Button>
          </div>

          {/* Detailed Data */}
          {showDetails && (
            <div className="border rounded-lg p-4 bg-gray-50">
              <h4 className="text-sm font-medium mb-2">Raw Courier Data</h4>
              <pre className="text-xs overflow-auto max-h-64">
                {JSON.stringify(courierData, null, 2)}
              </pre>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
