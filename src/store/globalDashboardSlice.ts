import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { API_ROUTES } from '@/app/[locale]/lib/routes';

export interface GlobalStats {
  totalStores: number;
  totalOrders: number;
  totalCustomers: number;
  totalRevenue: number;
  monthlyGrowth: number;
  pendingOrders: number;
  completedOrders: number;
  newStores: number;
  activeStores: number;
}

export interface GlobalChartData {
  name: string;
  orders: number;
  revenue: number;
  customers: number;
  stores: number;
}

export interface StorePerformanceData {
  storeId: number;
  storeName: string;
  orders: number;
  revenue: number;
  customers: number;
  growth: number;
}

export interface OrderStatusData {
  name: string;
  value: number;
  color: string;
}

export interface GlobalDashboardState {
  stats: GlobalStats | null;
  chartData: GlobalChartData[];
  topStores: StorePerformanceData[];
  orderStatusData: OrderStatusData[];
  loading: boolean;
  error: string | null;
  lastUpdated: string | null;
}

const initialState: GlobalDashboardState = {
  stats: null,
  chartData: [],
  topStores: [],
  orderStatusData: [],
  loading: false,
  error: null,
  lastUpdated: null,
};

// Async thunk to fetch global dashboard data
export const fetchGlobalDashboardData = createAsyncThunk(
  'globalDashboard/fetchGlobalDashboardData',
  async (_, { rejectWithValue }) => {
    try {
      console.log('[globalDashboardSlice] Fetching global dashboard data...');
      
      const response = await fetch(API_ROUTES.GLOBAL_DASHBOARD.BASE, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('[globalDashboardSlice] API error:', errorData);
        throw new Error(errorData.message || 'Failed to fetch global dashboard data');
      }

      const data = await response.json();
      console.log('[globalDashboardSlice] Global dashboard data fetched successfully:', data);
      
      return data.data;
    } catch (error) {
      console.error('[globalDashboardSlice] Error fetching global dashboard data:', error);
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch global dashboard data');
    }
  }
);

const globalDashboardSlice = createSlice({
  name: 'globalDashboard',
  initialState,
  reducers: {
    clearGlobalDashboardData: (state) => {
      state.stats = null;
      state.chartData = [];
      state.topStores = [];
      state.orderStatusData = [];
      state.error = null;
      state.lastUpdated = null;
    },
    setGlobalDashboardError: (state, action: PayloadAction<string>) => {
      state.error = action.payload;
      state.loading = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchGlobalDashboardData.pending, (state) => {
        console.log('[globalDashboardSlice] fetchGlobalDashboardData.pending');
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchGlobalDashboardData.fulfilled, (state, action) => {
        console.log('[globalDashboardSlice] fetchGlobalDashboardData.fulfilled, payload:', action.payload);
        state.loading = false;
        state.error = null;
        state.stats = action.payload.stats;
        state.chartData = action.payload.chartData;
        state.topStores = action.payload.topStores;
        state.orderStatusData = action.payload.orderStatusData;
        state.lastUpdated = new Date().toISOString();
      })
      .addCase(fetchGlobalDashboardData.rejected, (state, action) => {
        console.log('[globalDashboardSlice] fetchGlobalDashboardData.rejected, error:', action.payload);
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearGlobalDashboardData, setGlobalDashboardError } = globalDashboardSlice.actions;
export default globalDashboardSlice.reducer; 