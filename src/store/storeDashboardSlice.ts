import { createSlice, PayloadAction, createAsyncThunk } from '@reduxjs/toolkit';
import { StoreStats, ChartData, OrderStatusData } from '@/app/[locale]/services/storeDashboard';

interface StoreDashboardState {
  stats: StoreStats | null;
  chartData: ChartData[];
  orderStatusData: OrderStatusData[];
  loading: boolean;
  error: string | null;
  lastFetched: number | null;
}

const initialState: StoreDashboardState = {
  stats: null,
  chartData: [],
  orderStatusData: [],
  loading: false,
  error: null,
  lastFetched: null,
};

// Async thunk to fetch dashboard data
export const fetchStoreDashboardData = createAsyncThunk(
  'storeDashboard/fetchData',
  async (storeId: number, { rejectWithValue }) => {
    try {
      console.log('[storeDashboardSlice] Fetching dashboard data for store:', storeId);
      
      const response = await fetch(`/api/stores/${storeId}/dashboard`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to fetch dashboard data');
      }

      const result = await response.json();
      console.log('[storeDashboardSlice] Dashboard data received:', result);
      
      return result.data;
    } catch (error) {
      console.error('[storeDashboardSlice] Error fetching dashboard data:', error);
      return rejectWithValue(error instanceof Error ? error.message : 'Unknown error');
    }
  }
);

const storeDashboardSlice = createSlice({
  name: 'storeDashboard',
  initialState,
  reducers: {
    clearDashboardData: (state) => {
      state.stats = null;
      state.chartData = [];
      state.orderStatusData = [];
      state.loading = false;
      state.error = null;
      state.lastFetched = null;
    },
    setDashboardData: (state, action: PayloadAction<{
      stats: StoreStats;
      chartData: ChartData[];
      orderStatusData: OrderStatusData[];
    }>) => {
      state.stats = action.payload.stats;
      state.chartData = action.payload.chartData;
      state.orderStatusData = action.payload.orderStatusData;
      state.loading = false;
      state.error = null;
      state.lastFetched = Date.now();
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchStoreDashboardData.pending, (state) => {
        console.log('[storeDashboardSlice] fetchStoreDashboardData.pending');
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchStoreDashboardData.fulfilled, (state, action) => {
        console.log('[storeDashboardSlice] fetchStoreDashboardData.fulfilled, payload:', action.payload);
        state.loading = false;
        if (action.payload) {
          state.stats = action.payload.stats;
          state.chartData = action.payload.chartData;
          state.orderStatusData = action.payload.orderStatusData;
          state.lastFetched = Date.now();
        }
        state.error = null;
      })
      .addCase(fetchStoreDashboardData.rejected, (state, action) => {
        console.log('[storeDashboardSlice] fetchStoreDashboardData.rejected, error:', action.error);
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch dashboard data';
      });
  },
});

export const { clearDashboardData, setDashboardData } = storeDashboardSlice.actions;
export default storeDashboardSlice.reducer; 