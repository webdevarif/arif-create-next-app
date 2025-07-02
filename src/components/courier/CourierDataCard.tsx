"use client"

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Icons } from '@/components/common/icons';
import { Truck, RefreshCw, ChevronUp, ChevronDown } from 'lucide-react';
import { useCourierData } from '@/hooks/useCourier';
import { formatDate } from '@/lib/utils';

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
    } catch (error) {
      console.error('Failed to refresh courier data:', error);
    }
  };

  // Show loading state when initially loading or validating
  if (isLoading || isValidating) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Truck className="h-5 w-5" />
            Courier Data
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center p-4">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-gray-900"></div>
            <span className="ml-2">
              {isValidating ? 'Refreshing courier data...' : 'Loading courier data...'}
            </span>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Truck className="h-5 w-5" />
            Courier Data
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center p-4">
            <p className="text-red-600 mb-4">{error}</p>
            <Button onClick={handleRefresh} disabled={isUpdating}>
              {isUpdating ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2"></div>
                  Refreshing...
                </>
              ) : (
                <>
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Refresh Data
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!courierData) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Truck className="h-5 w-5" />
            Courier Data
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center p-4">
            <p className="text-gray-600 mb-4">No courier data available</p>
            <Button onClick={handleRefresh} disabled={isUpdating}>
              {isUpdating ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2"></div>
                  Fetching...
                </>
              ) : (
                <>
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Fetch Courier Data
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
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