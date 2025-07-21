import useSWR from 'swr';
import useSWRMutation from 'swr/mutation';
import { StoreWithConnection, StoreResult, DistrictEntity, DistrictResult, SingleResult } from '@/app/[locale]/types';
import { API_ROUTES } from '@/app/[locale]/lib/routes';
import { useState, useEffect, useCallback } from 'react';
import { ConnectionService, StoreConnectionStatus } from '@/app/[locale]/services/main';
import { useDispatch } from 'react-redux';
import { setStoreInfo } from '@/store/storeSettingsSlice';

// Store API keys using centralized routes
const STORE_KEYS = {
    all: API_ROUTES.STORES.BASE,
    byId: (id: number) => API_ROUTES.STORES.BY_ID(id),
    add: API_ROUTES.STORES.ADD,
    update: (id: number) => API_ROUTES.STORES.UPDATE(id),
    delete: (id: number) => API_ROUTES.STORES.DELETE(id),
    regenerateKey: (id: number) => API_ROUTES.STORES.REGENERATE_KEY(id),
};

// Fetcher function for useSWR
const fetcher = async (url: string) => {
  const response = await fetch(url, {
    credentials: 'include', // Include session cookies for authentication
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Failed to fetch data' }));
    throw new Error(error.error || `HTTP error! status: ${response.status}`);
  }
  return response.json();
};

// --- Mutation Fetchers ---

// Fetcher for creating a store
async function addStore(url: string, { arg }: { arg: { url: string; name?: string } }) {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include', // Include session cookies for authentication
    body: JSON.stringify(arg),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: 'Failed to create the store.' }));
    throw new Error(errorData.error || errorData.message || `HTTP error! status: ${response.status}`);
  }
  return response.json();
}

// Fetcher for deleting a store
async function removeStore(_key: string, { arg }: { arg: { storeId: number } }) {
  const response = await fetch(API_ROUTES.STORES.DELETE(arg.storeId), {
    method: 'DELETE',
    credentials: 'include', // Include session cookies for authentication
  });
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || 'Failed to delete the store.');
  }
  return response.json();
}

/**
 * Hook for managing stores with SWR
 */
export const useStore = () => {
  // Fetch all stores
  const { data: stores, error: storesError, isLoading: isLoadingStores, mutate: mutateStores } = useSWR<StoreWithConnection[]>(
    STORE_KEYS.all,
    fetcher
  );

  // Create a new store mutation
  const { trigger: createStore, isMutating: isCreating, error: createError, reset: resetCreate } = useSWRMutation(
      STORE_KEYS.add,
      addStore,
      {
          onSuccess: () => mutateStores(),
          throwOnError: false, // Let us handle the error state
      }
  );

  // Delete a store mutation
  const { trigger: deleteStore, isMutating: isDeleting, error: deleteError, reset: resetDelete } = useSWRMutation(
    STORE_KEYS.all,
    removeStore,
    {
        onSuccess: () => mutateStores(),
        throwOnError: false,
    }
  );

  return {
    // Data
    stores,
    storesError,
    isLoadingStores,
    
    // Create Action
    createStore,
    isCreating,
    createError,
    resetCreate,
    
    // Delete Action
    deleteStore,
    isDeleting,
    deleteError,
    resetDelete,

    // Utilities
    mutateStores,
  };
};

/**
 * Hook for managing a single store
 */
export const useStoreById = (storeId: number | null) => {
  const dispatch = useDispatch();
  const { data: storeResponse, error: storeError, isLoading: isLoadingStore, mutate: mutateStore } = useSWR<SingleResult<{ store: StoreWithConnection }>>(
    storeId ? STORE_KEYS.byId(storeId) : null,
    fetcher
  );

  useEffect(() => {
    if (storeResponse && storeResponse.success && storeResponse.data?.store) {
      // Extract the actual store data from the nested structure
      dispatch(setStoreInfo(storeResponse.data.store));
    }
  }, [storeResponse, dispatch]);

  return {
    store: storeResponse?.data?.store || null,
    storeError,
    isLoadingStore,
    mutateStore,
  };
};

/**
 * Hook for fetching districts from a specific store
 */
export const useDistricts = (storeId: number | null) => {
  const { data, error, isLoading } = useSWR<{ success: boolean; data: { districts: any[]; total: number } }>(
    storeId ? API_ROUTES.DISTRICTS.BY_STORE(storeId) : null,
    fetcher,
    {
      // Cache districts for 10 minutes since they rarely change
      dedupingInterval: 10 * 60 * 1000, // 10 minutes
      revalidateOnFocus: false, // Don't revalidate when window gains focus
      revalidateOnReconnect: false, // Don't revalidate on network reconnect
      refreshInterval: 0, // Don't auto-refresh
      // Keep data in cache even when component unmounts
      keepPreviousData: true,
    }
  );

  return {
    districts: data?.data?.districts || [],
    total: data?.data?.total || 0,
    isLoading,
    error,
  };
};

/**
 * Hook for managing store connection statuses
 */
export function useConnectionStatus(stores: StoreWithConnection[] | null) {
  const [connectionStatuses, setConnectionStatuses] = useState<Record<number, StoreConnectionStatus>>({});

  // Check connection for a single store
  const checkStatus = useCallback(async (storeId: number, silent = false) => {
    if (!stores) return;
    
    const store = stores.find(s => s.id === storeId);
    if (!store) {
      console.error(`[useConnectionStatus] Store with ID ${storeId} not found`);
      return;
    }

    setConnectionStatuses(prev => ({ ...prev, [storeId]: 'checking' }));

    try {
      const response = await fetch(API_ROUTES.STORES.CHECK_CONNECTION(storeId), {
        method: 'POST',
      });
      const result = await response.json();
      
      if (result.success && result.data?.connected) {
        setConnectionStatuses(prev => ({ ...prev, [storeId]: 'connected' }));
      } else {
        setConnectionStatuses(prev => ({ ...prev, [storeId]: 'disconnected' }));
      }
    } catch (error: any) {
      console.error(`[useConnectionStatus] Error checking connection for store ID ${storeId}:`, error);
      setConnectionStatuses(prev => ({ ...prev, [storeId]: 'error' }));
    }
  }, [stores]);

  // Check all stores - only when explicitly called
  const checkAllStores = useCallback(async () => {
    if (!stores || stores.length === 0) return;
    
    const promises = stores.map(async (store) => {
      if (store.id === undefined) {
        return { storeId: -1, status: 'error' };
      }
      try {
        const response = await fetch(API_ROUTES.STORES.CHECK_CONNECTION(store.id), {
          method: 'POST',
        });
        const result = await response.json();
        if (result.success && result.data?.connected) {
          return { storeId: store.id, status: 'connected' as StoreConnectionStatus };
        } else {
          return { storeId: store.id, status: 'disconnected' as StoreConnectionStatus };
        }
      } catch (error) {
        return { storeId: store.id, status: 'error' as StoreConnectionStatus };
      }
    });
    const settledResults = await Promise.all(promises);
    const statuses = settledResults.reduce((acc: Record<number, StoreConnectionStatus>, { storeId, status }) => {
      if (storeId !== -1) {
        acc[storeId] = status as StoreConnectionStatus;
      }
      return acc;
    }, {});
    setConnectionStatuses(statuses);
  }, [stores]);

  return {
    connectionStatuses,
    checkStatus,
    checkAllStores,
    setConnectionStatuses
  };
}
