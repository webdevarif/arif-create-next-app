import useSWR from 'swr';
import useSWRMutation from 'swr/mutation';
import { CourierData, CourierUpdateResult } from '@/app/[locale]/types';
import { useState, useCallback, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { setCourierConfig } from '@/store/storeSettingsSlice';

import { CourierService } from '@/app/[locale]/services/external';
import { SteadfastOrderRequest, SteadfastBulkOrderRequest } from '@/app/[locale]/types/schemas';
import { API_ROUTES } from '@/app/[locale]/lib/routes';

// Courier API keys using centralized routes
const COURIER_KEYS = {
    byPhone: (storeId: number, phone: string) => API_ROUTES.CUSTOMERS.COURIER_BY_PHONE(storeId, phone),
    orders: API_ROUTES.ORDERS.COURIER,
    orderById: (orderId: number) => API_ROUTES.ORDERS.COURIER_BY_ID(orderId),
};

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
  // Use the available method from CourierService
  return CourierService.getCustomerCourierData(phone, 1); // Default store ID, should be passed as parameter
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
  const key = storeId && phone ? COURIER_KEYS.byPhone(Number(storeId), phone) : null;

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
  const swrKey = (enabled && phone && storeId) ? COURIER_KEYS.byPhone(storeId, phone) : null;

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
    () => CourierService.getCustomerCourierData(phone, storeId!),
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
    COURIER_KEYS.orders,
    async (url: string, { arg }: { arg: { orderId: number; courierData: any } }) => {
      // Use the available updateCourierData method from CustomerService
      const response = await fetch(COURIER_KEYS.orderById(arg.orderId), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(arg.courierData),
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Failed to update order courier info' }));
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }
      
      return response.json();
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

/**
 * Hook for fetching and caching courier config for a store using API route
 */
export function useCourierConfig(storeId: number | null) {
  const dispatch = useDispatch();
  const { data, error, isLoading, mutate } = useSWR(
    storeId ? ['courierConfig', storeId] : null,
    async ([, id]) => {
      const response = await fetch(`/api/stores/${id}`);
      if (!response.ok) {
        throw new Error('Failed to fetch store data');
      }
      const result = await response.json();
      if (!result.success) {
        throw new Error(result.error || 'Failed to fetch courier config');
      }
      return result.store;
    }
  );

  // Dispatch to Redux
  useEffect(() => {
    if (data) {
      dispatch(setCourierConfig(data));
    }
  }, [data, dispatch]);

  return {
    courierConfig: data || null,
    isLoading,
    error,
    mutate,
  };
}
