import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { API_ROUTES } from '@/app/[locale]/lib/routes';

export interface AbandonedCartData {
  id: number;
  name: string;
  phone: string;
  email?: string;
  cart_data: string;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface AbandonedCartPagination {
  current_page: number;
  total_pages: number;
  total: number;
  per_page: number;
}

export interface AbandonedCartState {
  data: AbandonedCartData[];
  pagination: AbandonedCartPagination;
  loading: boolean;
  error: string | null;
  convertingToOrder: boolean;
  bulkActionLoading: boolean;
  selectedItems: number[];
}

const initialState: AbandonedCartState = {
  data: [],
  pagination: {
    current_page: 1,
    total_pages: 0,
    total: 0,
    per_page: 10,
  },
  loading: false,
  error: null,
  convertingToOrder: false,
  bulkActionLoading: false,
  selectedItems: [],
};

// Async thunk to fetch abandoned carts
export const fetchAbandonedCarts = createAsyncThunk(
  'abandonedCart/fetchAbandonedCarts',
  async ({ 
    storeId, 
    search = '', 
    page = 1, 
    perPage = 10, 
    sort = 'created_at_desc' 
  }: {
    storeId: number;
    search?: string;
    page?: number;
    perPage?: number;
    sort?: string;
  }, { rejectWithValue }) => {
    try {
      console.log('[abandonedCartSlice] Fetching abandoned carts for store:', storeId);
      
      const params = new URLSearchParams({
        page: page.toString(),
        limit: perPage.toString(),
        sort,
        ...(search && { search }),
      });

      const response = await fetch(`${API_ROUTES.ABANDONED_CART.SEARCH(storeId, params.toString())}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('[abandonedCartSlice] API error:', errorData);
        throw new Error(errorData.message || 'Failed to fetch abandoned carts');
      }

      const data = await response.json();
      console.log('[abandonedCartSlice] Abandoned carts fetched successfully:', data);
      
      return data.data;
    } catch (error) {
      console.error('[abandonedCartSlice] Error fetching abandoned carts:', error);
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch abandoned carts');
    }
  }
);

// Async thunk to convert abandoned cart to order
export const convertAbandonedCartToOrder = createAsyncThunk(
  'abandonedCart/convertToOrder',
  async ({ storeId, abandonedCartId }: { storeId: number; abandonedCartId: number }, { rejectWithValue }) => {
    try {
      console.log('[abandonedCartSlice] Converting abandoned cart to order:', abandonedCartId);
      
      const response = await fetch(`${API_ROUTES.ABANDONED_CART.BY_STORE(storeId)}/${abandonedCartId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('[abandonedCartSlice] Convert to order API error:', errorData);
        throw new Error(errorData.message || 'Failed to convert to order');
      }

      const data = await response.json();
      console.log('[abandonedCartSlice] Convert to order successful:', data);
      
      return data;
    } catch (error) {
      console.error('[abandonedCartSlice] Error converting to order:', error);
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to convert to order');
    }
  }
);

// Async thunk for bulk actions
export const bulkActionAbandonedCarts = createAsyncThunk(
  'abandonedCart/bulkAction',
  async ({ 
    storeId, 
    action, 
    ids 
  }: { 
    storeId: number; 
    action: 'remove' | 'convert'; 
    ids: number[] 
  }, { rejectWithValue }) => {
    try {
      console.log('[abandonedCartSlice] Bulk action:', action, 'for ids:', ids);
      
      const url = API_ROUTES.ABANDONED_CART.BULK_ACTIONS(storeId);
      
      const method = action === 'remove' ? 'DELETE' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ ids }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('[abandonedCartSlice] Bulk action API error:', errorData);
        throw new Error(errorData.message || `Failed to ${action} abandoned carts`);
      }

      const data = await response.json();
      console.log('[abandonedCartSlice] Bulk action successful:', data);
      
      return { action, data };
    } catch (error) {
      console.error('[abandonedCartSlice] Error in bulk action:', error);
      return rejectWithValue(error instanceof Error ? error.message : `Failed to ${action} abandoned carts`);
    }
  }
);

const abandonedCartSlice = createSlice({
  name: 'abandonedCart',
  initialState,
  reducers: {
    clearAbandonedCarts: (state) => {
      state.data = [];
      state.pagination = initialState.pagination;
      state.error = null;
    },
    setSelectedItems: (state, action: PayloadAction<number[]>) => {
      state.selectedItems = action.payload;
    },
    clearSelectedItems: (state) => {
      state.selectedItems = [];
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch abandoned carts
      .addCase(fetchAbandonedCarts.pending, (state) => {
        console.log('[abandonedCartSlice] fetchAbandonedCarts.pending');
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAbandonedCarts.fulfilled, (state, action) => {
        console.log('[abandonedCartSlice] fetchAbandonedCarts.fulfilled, payload:', action.payload);
        state.loading = false;
        state.error = null;
        state.data = action.payload.data;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchAbandonedCarts.rejected, (state, action) => {
        console.log('[abandonedCartSlice] fetchAbandonedCarts.rejected, error:', action.payload);
        state.loading = false;
        state.error = action.payload as string;
      })
      
      // Convert to order
      .addCase(convertAbandonedCartToOrder.pending, (state) => {
        console.log('[abandonedCartSlice] convertAbandonedCartToOrder.pending');
        state.convertingToOrder = true;
        state.error = null;
      })
      .addCase(convertAbandonedCartToOrder.fulfilled, (state, action) => {
        console.log('[abandonedCartSlice] convertAbandonedCartToOrder.fulfilled, payload:', action.payload);
        state.convertingToOrder = false;
        state.error = null;
        // Remove the converted cart from the list
        if (action.payload.success) {
          state.data = state.data.filter(cart => cart.id !== action.payload.abandonedCartId);
        }
      })
      .addCase(convertAbandonedCartToOrder.rejected, (state, action) => {
        console.log('[abandonedCartSlice] convertAbandonedCartToOrder.rejected, error:', action.payload);
        state.convertingToOrder = false;
        state.error = action.payload as string;
      })
      
      // Bulk actions
      .addCase(bulkActionAbandonedCarts.pending, (state) => {
        console.log('[abandonedCartSlice] bulkActionAbandonedCarts.pending');
        state.bulkActionLoading = true;
        state.error = null;
      })
      .addCase(bulkActionAbandonedCarts.fulfilled, (state, action) => {
        console.log('[abandonedCartSlice] bulkActionAbandonedCarts.fulfilled, payload:', action.payload);
        state.bulkActionLoading = false;
        state.error = null;
        state.selectedItems = [];
        
        if (action.payload.action === 'remove') {
          // Remove the deleted carts from the list
          state.data = state.data.filter(cart => !action.payload.data.ids.includes(cart.id));
        } else if (action.payload.action === 'convert') {
          // Remove the converted carts from the list
          if (action.payload.data.success) {
            state.data = state.data.filter(cart => !action.payload.data.convertedIds.includes(cart.id));
          }
        }
      })
      .addCase(bulkActionAbandonedCarts.rejected, (state, action) => {
        console.log('[abandonedCartSlice] bulkActionAbandonedCarts.rejected, error:', action.payload);
        state.bulkActionLoading = false;
        state.error = action.payload as string;
      });
  },
});

export const { 
  clearAbandonedCarts, 
  setSelectedItems, 
  clearSelectedItems, 
  setError 
} = abandonedCartSlice.actions;

export default abandonedCartSlice.reducer; 