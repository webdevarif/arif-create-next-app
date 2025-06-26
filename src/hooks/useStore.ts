import useSWR from 'swr';
import useSWRMutation from 'swr/mutation';
import { Store, StoreResult, District, DistrictResult } from '@/types/storeTypes';

export interface StoreConnectionStatus {
  success: boolean;
  code: string;
  connected: boolean;
  store_id: string;
  store_url: string;
  timestamp: string;
  error?: string;
  details?: string;
}

// SWR keys for different store operations
const STORE_KEYS = {
  all: '/api/stores',
  byId: (id: number) => `/api/stores/${id}`,
  add: '/api/stores/add',
  update: (id: number) => `/api/stores/${id}`,
  delete: (id: number) => `/api/stores/${id}`,
  regenerateKey: (id: number) => `/api/stores/${id}/regenerate-key`,
  checkConnection: '/api/stores/check-connection',
} as const;

// Fetcher function for useSWR
const fetcher = async (url: string) => {
  const response = await fetch(url);
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Failed to fetch data' }));
    throw new Error(error.error || `HTTP error! status: ${response.status}`);
  }
  return response.json();
};

// --- Mutation Fetchers ---

// Fetcher for checking store connection
async function checkConnection(url: string, { arg }: { arg: { storeId: number } }) {
  const response = await fetch(`/api/stores/${arg.storeId}/check-connection`);
  
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: 'Failed to check connection status.' }));
    throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
  }
  return response.json();
}

// Fetcher for creating a store
async function addStore(url: string, { arg }: { arg: { url: string; name?: string } }) {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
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
  const response = await fetch(`/api/stores/${arg.storeId}`, {
    method: 'DELETE',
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
  const { data: stores, error: storesError, isLoading: isLoadingStores, mutate: mutateStores } = useSWR<Store[]>(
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

  // NOTE: updateStore and regenerateApiKey can be refactored similarly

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
  const { data: store, error: storeError, isLoading: isLoadingStore, mutate: mutateStore } = useSWR<Store>(
    storeId ? STORE_KEYS.byId(storeId) : null,
    fetcher
  );

  return {
    store,
    storeError,
    isLoadingStore,
    mutateStore,
  };
};

/**
 * Hook for checking a store's connection status on demand.
 */
export const useStoreConnection = () => {
  const { 
    trigger: checkStoreConnection, 
    data: connectionStatus, 
    isMutating: isCheckingConnection, 
    error: connectionError,
    reset: resetCheckConnection,
  } = useSWRMutation<StoreConnectionStatus, any, string, { storeId: number }>(
    STORE_KEYS.checkConnection,
    checkConnection,
    { throwOnError: false }
  );

  return {
    checkStoreConnection,
    connectionStatus,
    isCheckingConnection,
    connectionError,
    resetCheckConnection,
  };
};

/**
 * Hook for fetching districts from a specific store
 */
export const useDistricts = (storeId: number | null) => {
  const { data, error, isLoading } = useSWR<DistrictResult>(
    storeId ? `/api/stores/${storeId}/districts` : null,
    fetcher
  );

  return {
    districts: data?.districts || [],
    total: data?.total || 0,
    isLoading,
    error,
  };
};
