import useSWR from 'swr';
import useSWRMutation from 'swr/mutation';
import { CourierData, CourierUpdateResult } from '@/types/customerTypes';
import { CustomerService } from '@/services/CustomerService';
import { CourierService } from '@/services/CourierService';
import { SteadfastOrderRequest, SteadfastBulkOrderRequest } from '@/types/courierTypes';

// Fetcher for getting courier data
const courierFetcher = async (url: string): Promise<CourierData> => {
  const response = await fetch(url, {
    credentials: 'include',
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: 'Failed to fetch courier data' }));
    throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
  }

  return response.json();
};

// Fetcher for updating courier data
const courierUpdateFetcher = async (url: string): Promise<CourierUpdateResult> => {
  const response = await fetch(url, {
    method: 'POST',
    credentials: 'include',
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: 'Failed to update courier data' }));
    throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
  }

  return response.json();
};

// Pure fetcher for external courier API (can be used with SWR directly)
export const externalCourierFetcher = async (phone: string) => {
  return CustomerService.fetchCourierData(phone);
};

// Fetcher for getting courier data from API
const courierDataFetcher = async (url: string) => {
  const response = await fetch(url, {
    credentials: 'include',
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: 'Failed to fetch courier data' }));
    throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
  }

  return response.json();
};

/**
 * Hook for managing customer courier data with SWR
 * @param storeId The store ID
 * @param phone The customer phone number
 * @returns Object with courier data, loading states, and update function
 */
export function useCourierData(storeId: string | null, phone: string | null) {
  const key = storeId && phone ? `/api/stores/${storeId}/customers/${encodeURIComponent(phone)}/courier` : null;

  const { data, error, isLoading, mutate } = useSWR<CourierData>(
    key,
    courierFetcher,
    {
      revalidateOnFocus: false,
      revalidateOnReconnect: true,
      dedupingInterval: 60000, // 1 minute
      errorRetryCount: 2,
      errorRetryInterval: 5000, // 5 seconds
    }
  );

  const { trigger: updateCourierData, isMutating: isUpdating } = useSWRMutation(
    key,
    courierUpdateFetcher,
    {
      onSuccess: (data) => {
        // Optimistically update the cache with new data
        mutate(data, false);
      },
      onError: (error) => {
        console.error('Failed to update courier data:', error);
      },
    }
  );

  return {
    courierData: data?.data,
    lastUpdated: data?.lastUpdated,
    isLoading,
    isUpdating,
    error: error?.message || data?.error,
    updateCourierData: () => updateCourierData(),
    mutate,
    isValidating: isLoading,
  };
}

/**
 * Hook to fetch courier data for a specific customer via API
 */
export const useCustomerCourierData = (phone: string | null, storeId: number | null, enabled: boolean = true) => {
  const swrKey = (enabled && phone && storeId) ? `/api/stores/${storeId}/customers/${phone}/courier` : null;

  const { data, error, isLoading, mutate } = useSWR(
    swrKey,
    courierDataFetcher
  );

  return {
    courierData: data?.data,
    isLoading,
    isError: error,
    mutate,
  };
};

/**
 * Hook to fetch external courier data and update database
 */
export const useExternalCourierData = (phone: string, storeId: number | null) => {
  const { data, error, isLoading, mutate } = useSWR(
    phone && storeId ? `external-courier-${phone}-${storeId}` : null,
    () => CustomerService.fetchAndUpdateCourierData(phone, storeId!),
    {
      revalidateOnFocus: false,
      revalidateOnReconnect: false,
    }
  );

  const refresh = () => mutate();

  return {
    courierData: data?.success ? data.data : null,
    isLoading,
    error,
    refresh,
  };
};

/**
 * Hook for bulk courier data operations
 * @param storeId The store ID
 * @returns Object with bulk update function
 */
export function useBulkCourierData(storeId: string | null) {
  const { trigger: bulkUpdate, isMutating: isBulkUpdating } = useSWRMutation(
    storeId ? '/api/courier/fraud-check' : null,
    async (url: string, { arg }: { arg: { phone: string; storeId: string }[] }) => {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(arg),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Failed to update courier data' }));
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }

      return response.json();
    }
  );

  return {
    bulkUpdateCourierData: (phones: string[]) => {
      if (!storeId) return Promise.reject(new Error('Store ID is required'));
      
      const requests = phones.map(phone => ({ phone, storeId }));
      return bulkUpdate(requests);
    },
    isBulkUpdating,
  };
}

/**
 * Hook for Steadfast single order creation
 */
export function useSteadfastOrder() {
  const { trigger: createOrder, isMutating: isCreating } = useSWRMutation(
    '/api/courier/steadfast',
    async (url: string, { arg }: { arg: SteadfastOrderRequest }) => {
      return CourierService.createSteadfastOrder(arg);
    }
  );

  return {
    createSteadfastOrder: createOrder,
    isCreating,
  };
}

/**
 * Hook for Steadfast bulk order creation
 */
export function useSteadfastBulkOrders() {
  const { trigger: createBulkOrders, isMutating: isCreatingBulk } = useSWRMutation(
    '/api/courier/steadfast',
    async (url: string, { arg }: { arg: SteadfastBulkOrderRequest }) => {
      return CourierService.createSteadfastBulkOrders(arg);
    }
  );

  return {
    createSteadfastBulkOrders: createBulkOrders,
    isCreatingBulk,
  };
}

/**
 * Hook for updating order courier information
 */
export function useOrderCourierUpdate() {
  const { trigger: updateCourierInfo, isMutating: isUpdating } = useSWRMutation(
    '/api/stores/orders/courier',
    async (url: string, { arg }: { arg: { orderId: number; courierData: any } }) => {
      return CourierService.updateOrderCourierInfo(arg.orderId, arg.courierData);
    }
  );

  return {
    updateOrderCourierInfo: updateCourierInfo,
    isUpdating,
  };
}

/**
 * Hook to fetch detailed tracking information for a Steadfast consignment.
 */
export function useSteadfastTracking() {
  const { trigger: getTracking, isMutating: isLoading } = useSWRMutation(
    '/api/courier/steadfast/track',
    async (url: string, { arg }: { arg: { trackingCode: string } }) => {
      return CourierService.getSteadfastTrackingDetails(arg.trackingCode);
    }
  );

  return {
    getSteadfastTracking: getTracking,
    isTrackingLoading: isLoading,
  };
}
