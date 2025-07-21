import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { getManagementUsers, getManagementStats, updateUserPlan, toggleUserStatus, deleteUser, getUserDetails } from '@/app/[locale]/actions/managementActions';

// Types
export interface ManagementUser {
  id: number;
  name: string;
  email: string;
  phone: string;
  username: string;
  role: string;
  is_active: boolean;
  plan: string;
  subscription_status: string;
  payment_status: string;
  end_date: string | null;
  created_at: string;
  stores_count: number;
  stores: any[];
  amount?: number;
  payment_method?: string;
  transaction_id?: string;
}

export interface ManagementStats {
  totalUsers: number;
  activeSubscriptions: number;
  pendingPayments: number;
  totalStores: number;
  totalOrders: number;
  thisMonthUsers: number;
}

export interface ManagementFilters {
  search?: string;
  status?: string;
  plan?: string;
  role?: string;
  dateRange?: {
    start: string;
    end: string;
  };
}

export interface PaginationState {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface ManagementState {
  // Users
  users: ManagementUser[];
  usersLoading: boolean;
  usersError: string | null;
  
  // Stats
  stats: ManagementStats | null;
  statsLoading: boolean;
  statsError: string | null;
  
  // Filters and Pagination
  filters: ManagementFilters;
  pagination: PaginationState;
  
  // Actions
  actionLoading: boolean;
  actionError: string | null;
  
  // View Type
  viewType: 'all' | 'users';
}

const initialState: ManagementState = {
  users: [],
  usersLoading: false,
  usersError: null,
  
  stats: null,
  statsLoading: false,
  statsError: null,
  
  filters: {},
  pagination: {
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
    hasNext: false,
    hasPrev: false,
  },
  
  actionLoading: false,
  actionError: null,
  
  viewType: 'all',
};

// Async Thunks
export const fetchUsers = createAsyncThunk(
  'management/fetchUsers',
  async ({ filters, page, limit }: { filters?: ManagementFilters; page?: number; limit?: number }, { rejectWithValue }) => {
    try {
      const result = await getManagementUsers(filters, page, limit);
      if (!result.success) {
        return rejectWithValue(result.error);
      }
      return result.data;
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch users');
    }
  }
);

export const fetchStats = createAsyncThunk(
  'management/fetchStats',
  async (_, { rejectWithValue }) => {
    try {
      const result = await getManagementStats();
      if (!result.success) {
        return rejectWithValue(result.error);
      }
      return result.data;
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch stats');
    }
  }
);

export const updateUserPlanAction = createAsyncThunk(
  'management/updateUserPlan',
  async ({ 
    userId, 
    plan, 
    billingCycle, 
    endDate, 
    status, 
    locale, 
    paymentAmount, 
    paymentMethod,
    transactionId
  }: {
    userId: number;
    plan: string;
    billingCycle: 'monthly' | 'yearly';
    endDate?: Date;
    status?: string;
    locale?: string;
    paymentAmount?: number;
    paymentMethod?: string;
    transactionId?: string;
  }, { rejectWithValue, dispatch }) => {
    try {
      const result = await updateUserPlan(userId, plan, billingCycle, endDate, status, undefined, locale, paymentAmount, paymentMethod, transactionId);
      if (!result.success) {
        return rejectWithValue(result.error);
      }
      
      // Refresh data after successful update
      dispatch(fetchUsers({ page: 1, limit: 10 }));
      dispatch(fetchStats());
      
      return result;
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to update user plan');
    }
  }
);

export const toggleUserStatusAction = createAsyncThunk(
  'management/toggleUserStatus',
  async (userId: number, { rejectWithValue, dispatch }) => {
    try {
      const result = await toggleUserStatus(userId);
      if (!result.success) {
        return rejectWithValue(result.error);
      }
      
      // Refresh data after successful update
      dispatch(fetchUsers({ page: 1, limit: 10 }));
      
      return result;
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to toggle user status');
    }
  }
);

export const deleteUserAction = createAsyncThunk(
  'management/deleteUser',
  async (userId: number, { rejectWithValue, dispatch }) => {
    try {
      const result = await deleteUser(userId);
      if (!result.success) {
        return rejectWithValue(result.error);
      }
      
      // Refresh data after successful deletion
      dispatch(fetchUsers({ page: 1, limit: 10 }));
      dispatch(fetchStats());
      
      return result;
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to delete user');
    }
  }
);

// Slice
const managementSlice = createSlice({
  name: 'management',
  initialState,
  reducers: {
    setFilters: (state, action: PayloadAction<Partial<ManagementFilters>>) => {
      state.filters = { ...state.filters, ...action.payload };
      state.pagination.page = 1; // Reset to first page when filters change
    },
    
    clearFilters: (state) => {
      state.filters = {};
      state.pagination.page = 1;
    },
    
    setPagination: (state, action: PayloadAction<Partial<PaginationState>>) => {
      state.pagination = { ...state.pagination, ...action.payload };
    },
    
    setViewType: (state, action: PayloadAction<'all' | 'users'>) => {
      state.viewType = action.payload;
    },
    
    clearErrors: (state) => {
      state.usersError = null;
      state.statsError = null;
      state.actionError = null;
    },
    
    clearActionLoading: (state) => {
      state.actionLoading = false;
      state.actionError = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch Users
    builder
      .addCase(fetchUsers.pending, (state) => {
        state.usersLoading = true;
        state.usersError = null;
      })
      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.usersLoading = false;
        state.users = action.payload?.users ?? [];
        state.pagination = action.payload?.pagination ?? state.pagination;
      })
      .addCase(fetchUsers.rejected, (state, action) => {
        state.usersLoading = false;
        state.usersError = action.payload as string || 'Failed to fetch users';
      });
    
    // Fetch Stats
    builder
      .addCase(fetchStats.pending, (state) => {
        state.statsLoading = true;
        state.statsError = null;
      })
      .addCase(fetchStats.fulfilled, (state, action) => {
        state.statsLoading = false;
        state.stats = action.payload?.stats ?? null;
      })
      .addCase(fetchStats.rejected, (state, action) => {
        state.statsLoading = false;
        state.statsError = action.payload as string || 'Failed to fetch stats';
      });
    
    // Actions (Update, Toggle, Delete)
    builder
      .addCase(updateUserPlanAction.pending, (state) => {
        state.actionLoading = true;
        state.actionError = null;
      })
      .addCase(updateUserPlanAction.fulfilled, (state) => {
        state.actionLoading = false;
      })
      .addCase(updateUserPlanAction.rejected, (state, action) => {
        state.actionLoading = false;
        state.actionError = action.payload as string || 'Failed to update user plan';
      })
      
      .addCase(toggleUserStatusAction.pending, (state) => {
        state.actionLoading = true;
        state.actionError = null;
      })
      .addCase(toggleUserStatusAction.fulfilled, (state) => {
        state.actionLoading = false;
      })
      .addCase(toggleUserStatusAction.rejected, (state, action) => {
        state.actionLoading = false;
        state.actionError = action.payload as string || 'Failed to toggle user status';
      })
      
      .addCase(deleteUserAction.pending, (state) => {
        state.actionLoading = true;
        state.actionError = null;
      })
      .addCase(deleteUserAction.fulfilled, (state) => {
        state.actionLoading = false;
      })
      .addCase(deleteUserAction.rejected, (state, action) => {
        state.actionLoading = false;
        state.actionError = action.payload as string || 'Failed to delete user';
      });
  },
});

export const {
  setFilters,
  clearFilters,
  setPagination,
  setViewType,
  clearErrors,
  clearActionLoading,
} = managementSlice.actions;

export default managementSlice.reducer; 