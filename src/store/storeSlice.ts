import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { StoreWithConnection } from '@/app/[locale]/types/core';
import { StoreService } from '@/app/[locale]/services/main';
import { createSelector } from '@reduxjs/toolkit';

/**
 * Store slice for managing store-related state
 * Handles CRUD operations for stores and connection status
 */

/**
 * Serialized store type for Redux (dates as strings)
 * Redux cannot serialize Date objects, so we convert them to strings
 */
interface SerializedStore extends Omit<StoreWithConnection, 'created_at' | 'updated_at'> {
  created_at?: string | null;
  updated_at?: string | null;
}

/**
 * Helper function to serialize dates in store data for Redux
 * @param store - Store object with Date fields
 * @returns Store object with date fields converted to ISO strings
 */
const serializeStore = (store: StoreWithConnection): SerializedStore => {
  return {
    ...store,
    created_at: store.created_at ? new Date(store.created_at).toISOString() : null,
    updated_at: store.updated_at ? new Date(store.updated_at).toISOString() : null,
  };
};

/**
 * Helper function to serialize array of stores for Redux
 * @param stores - Array of store objects
 * @returns Array of stores with serialized dates
 */
const serializeStores = (stores: StoreWithConnection[]): SerializedStore[] => {
  return stores.map(serializeStore);
};

/**
 * Store state interface
 */
export interface StoreState {
  /** Array of user's stores */
  stores: SerializedStore[];
  /** Whether stores are being loaded */
  loading: boolean;
  /** Error message if any */
  error: string | null;
  /** Connection status for each store by store ID */
  connectionStatuses: Record<number, 'connected' | 'disconnected' | 'error' | 'checking' | 'unknown'>;
  /** Loading state for connection checks by store ID */
  connectionLoading: Record<number, boolean>;
  /** Array of selected store IDs for bulk operations */
  selectedStores: number[];
  /** Store filtering options */
  filters: {
    /** Search term for filtering stores */
    search: string;
    /** Status filter for stores */
    status: 'all' | 'verified' | 'pending' | 'active' | 'inactive';
  };
}

const initialState: StoreState = {
  stores: [],
  loading: false,
  error: null,
  connectionStatuses: {},
  connectionLoading: {},
  selectedStores: [],
  filters: {
    search: '',
    status: 'all'
  }
};

// ===== ASYNC THUNKS =====
/**
 * Fetch all stores for a user
 */
export const fetchStores = createAsyncThunk(
  'stores/fetchStores',
  async (userId: number, { rejectWithValue }) => {
    try {
      const stores = await StoreService.getStoresByOwner(userId);
      return serializeStores(stores);
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch stores');
    }
  }
);

/**
 * Create a new store
 */
export const createStore = createAsyncThunk(
  'stores/createStore',
  async ({ name, url, userId }: { name: string; url: string; userId: number }, { rejectWithValue }) => {
    try {
      const result = await StoreService.createStore({ name, url }, userId);
      if (!result.success || !result.store) {
        throw new Error(result.error || 'Failed to create store');
      }
      return serializeStore(result.store);
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to create store');
    }
  }
);

/**
 * Update an existing store
 */
export const updateStore = createAsyncThunk(
  'stores/updateStore',
  async ({ storeId, data, userId }: { storeId: number; data: Partial<StoreWithConnection>; userId: number }, { rejectWithValue }) => {
    try {
      const result = await StoreService.updateStore(storeId, data, userId);
      if (!result.success || !result.store) {
        throw new Error(result.error || 'Failed to update store');
      }
      return { storeId, data: serializeStore(result.store) };
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to update store');
    }
  }
);

/**
 * Delete a store
 */
export const deleteStore = createAsyncThunk(
  'stores/deleteStore',
  async ({ storeId, userId }: { storeId: number; userId: number }, { rejectWithValue }) => {
    try {
      const result = await StoreService.deleteStore(storeId, userId);
      if (!result.success) {
        throw new Error(result.error || 'Failed to delete store');
      }
      return storeId;
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to delete store');
    }
  }
);

/**
 * Check connection status of a store
 */
export const checkStoreConnection = createAsyncThunk(
  'stores/checkConnection',
  async (storeId: number, { rejectWithValue }) => {
    try {
      const response = await fetch(`/api/stores/${storeId}/check-connection`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const result = await response.json();

      // Handle different response scenarios
      if (response.ok && result.success) {
        const status: 'connected' | 'disconnected' = result.data?.connected ? 'connected' : 'disconnected';
      return { storeId, status };
      } else if (response.status === 500 && result.error === 'CONNECTION_CHECK_FAILED') {
        // WordPress site returned 401 - plugin not installed
        return { storeId, status: 'error' as const, error: 'Plugin not installed' };
      } else if (!response.ok) {
        // Other HTTP errors
        throw new Error(`HTTP ${response.status}: ${result.error || response.statusText}`);
      } else {
        // API returned success: false
        return { storeId, status: 'disconnected' as const };
      }
    } catch (error) {
      return rejectWithValue({ 
        storeId, 
        error: error instanceof Error ? error.message : 'Connection check failed' 
      });
    }
  }
);

/**
 * Regenerate API key for a store
 */
export const regenerateApiKey = createAsyncThunk(
  'stores/regenerateApiKey',
  async ({ storeId, userId }: { storeId: number; userId: number }, { rejectWithValue }) => {
    try {
      const response = await fetch(`/api/stores/${storeId}/regenerate-key`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const result = await response.json();
      if (!result.success) {
        throw new Error(result.error || 'Failed to regenerate API key');
      }

      return { storeId, apiKey: result.data.api_key };
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to regenerate API key');
    }
  }
);

// ===== STORE SLICE =====
/**
 * Redux store slice for store management
 */
const storeSlice = createSlice({
  name: 'stores',
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    setConnectionStatus: (state, action: PayloadAction<{ storeId: number; status: 'connected' | 'disconnected' | 'error' | 'checking' | 'unknown' }>) => {
      const { storeId, status } = action.payload;
      state.connectionStatuses[storeId] = status;
      state.connectionLoading[storeId] = false;
    },
    setConnectionLoading: (state, action: PayloadAction<{ storeId: number; loading: boolean }>) => {
      const { storeId, loading } = action.payload;
      state.connectionLoading[storeId] = loading;
    },
    setSelectedStores: (state, action: PayloadAction<number[]>) => {
      state.selectedStores = action.payload;
    },
    toggleStoreSelection: (state, action: PayloadAction<number>) => {
      const storeId = action.payload;
      const index = state.selectedStores.indexOf(storeId);
      if (index > -1) {
        state.selectedStores.splice(index, 1);
      } else {
        state.selectedStores.push(storeId);
      }
    },
    clearSelectedStores: (state) => {
      state.selectedStores = [];
    },
    setFilters: (state, action: PayloadAction<Partial<StoreState['filters']>>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearFilters: (state) => {
      state.filters = {
        search: '',
        status: 'all'
      };
    },
    // Direct action to set stores (for server-side initialization)
    setStores: (state, action: PayloadAction<StoreWithConnection[]>) => {
      state.stores = serializeStores(action.payload);
      // Initialize connection statuses
      action.payload.forEach(store => {
        if (store.id) {
          state.connectionStatuses[store.id] = 'unknown';
          state.connectionLoading[store.id] = false;
        }
      });
    }
  },
  extraReducers: (builder) => {
    // Fetch stores
    builder
      .addCase(fetchStores.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchStores.fulfilled, (state, action) => {
        state.loading = false;
        state.stores = action.payload;
        // Initialize connection statuses
        action.payload.forEach(store => {
          if (store.id) {
            state.connectionStatuses[store.id] = 'unknown';
            state.connectionLoading[store.id] = false;
          }
        });
      })
      .addCase(fetchStores.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Create store
    builder
      .addCase(createStore.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createStore.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload) {
          state.stores.push(action.payload);
          if (action.payload.id) {
            state.connectionStatuses[action.payload.id] = 'unknown';
            state.connectionLoading[action.payload.id] = false;
          }
        }
      })
      .addCase(createStore.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Update store
    builder
      .addCase(updateStore.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateStore.fulfilled, (state, action) => {
        state.loading = false;
        const { storeId, data } = action.payload;
        const index = state.stores.findIndex(store => store.id === storeId);
        if (index !== -1) {
          state.stores[index] = { ...state.stores[index], ...data };
        }
      })
      .addCase(updateStore.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Delete store
    builder
      .addCase(deleteStore.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteStore.fulfilled, (state, action) => {
        state.loading = false;
        const storeId = action.payload;
        state.stores = state.stores.filter(store => store.id !== storeId);
        delete state.connectionStatuses[storeId];
        delete state.connectionLoading[storeId];
        state.selectedStores = state.selectedStores.filter(id => id !== storeId);
      })
      .addCase(deleteStore.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Check connection
    builder
      .addCase(checkStoreConnection.pending, (state, action) => {
        const storeId = action.meta.arg;
        state.connectionLoading[storeId] = true;
        state.connectionStatuses[storeId] = 'checking';
      })
      .addCase(checkStoreConnection.fulfilled, (state, action) => {
        const { storeId, status, error } = action.payload;
        state.connectionStatuses[storeId] = status;
        state.connectionLoading[storeId] = false;
        
        // Store error information if provided
        if (error) {
          // You could add an errorMessages field to the state if needed
          console.log(`[Redux] Connection check for store ${storeId}: ${error}`);
        }
      })
      .addCase(checkStoreConnection.rejected, (state, action) => {
        const storeId = action.meta.arg;
        state.connectionStatuses[storeId] = 'error';
        state.connectionLoading[storeId] = false;
      });

    // Regenerate API key
    builder
      .addCase(regenerateApiKey.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(regenerateApiKey.fulfilled, (state, action) => {
        state.loading = false;
        const { storeId, apiKey } = action.payload;
        const store = state.stores.find(s => s.id === storeId);
        if (store) {
          store.api_key = apiKey;
        }
      })
      .addCase(regenerateApiKey.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  }
});

// Export actions
export const {
  setLoading,
  setError,
  setConnectionStatus,
  setConnectionLoading,
  setSelectedStores,
  toggleStoreSelection,
  clearSelectedStores,
  setFilters,
  clearFilters,
  setStores
} = storeSlice.actions;

// ===== SELECTORS =====
/**
 * Basic selectors for accessing store state
 */
export const selectStores = (state: { stores: StoreState }) => state.stores.stores;
export const selectStoresLoading = (state: { stores: StoreState }) => state.stores.loading;
export const selectStoresError = (state: { stores: StoreState }) => state.stores.error;
export const selectConnectionStatuses = (state: { stores: StoreState }) => state.stores.connectionStatuses;
export const selectConnectionLoading = (state: { stores: StoreState }) => state.stores.connectionLoading;
export const selectSelectedStores = (state: { stores: StoreState }) => state.stores.selectedStores;
export const selectFilters = (state: { stores: StoreState }) => state.stores.filters;

/**
 * Memoized selector for filtered stores based on search and status filters
 */
export const selectFilteredStores = createSelector(
  [selectStores, selectFilters, selectConnectionStatuses],
  (stores, filters, connectionStatuses) => {
    let filtered = stores;

    // Apply search filter
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(store => 
        store.name?.toLowerCase().includes(searchLower) ||
        store.url?.toLowerCase().includes(searchLower)
      );
    }

    // Apply status filter
    switch (filters.status) {
      case 'verified':
        filtered = filtered.filter(store => store.is_verified);
        break;
      case 'pending':
        filtered = filtered.filter(store => !store.is_verified);
        break;
      case 'active':
        filtered = filtered.filter(store => store.id && connectionStatuses[store.id] === 'connected');
        break;
      case 'inactive':
        filtered = filtered.filter(store => store.id && connectionStatuses[store.id] !== 'connected');
        break;
      default:
        break;
    }

    return filtered;
  }
);

/**
 * Memoized selector for store counts by different categories
 */
export const selectStoreCounts = createSelector(
  [selectStores, selectConnectionStatuses],
  (stores, connectionStatuses) => {
    return {
      all: stores.length,
      verified: stores.filter(store => store.is_verified).length,
      pending: stores.filter(store => !store.is_verified).length,
      active: stores.filter(store => store.id && connectionStatuses[store.id] === 'connected').length,
      inactive: stores.filter(store => store.id && connectionStatuses[store.id] !== 'connected').length
    };
  }
);

export default storeSlice.reducer; 