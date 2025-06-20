import useSWR from 'swr';
import useSWRMutation from 'swr/mutation';
import { CourierData, CourierUpdateResult } from '@/types/customerTypes';
import { CustomerService } from '@/services/CustomerService';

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
export const useCustomerCourierData = (phone: string, storeId: number | null) => {
  const { data, error, isLoading, mutate } = useSWR(
    phone && storeId ? `/api/stores/${storeId}/customers/${encodeURIComponent(phone)}/courier` : null,
    courierDataFetcher,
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
