import { useCallback, useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  fetchUsers,
  fetchPlanRequests,
  fetchStats,
  updateUserPlanAction,
  toggleUserStatusAction,
  deleteUserAction,
  processPlanRequestActionThunk,
  setFilters,
  clearFilters,
  setPagination,
  setViewType,
  clearErrors,
  clearActionLoading,
  ManagementFilters,
  PaginationState,
} from '@/store/managementSlice';

export const useManagementRedux = () => {
  const dispatch = useAppDispatch();
  const {
    users,
    usersLoading,
    usersError,
    planRequests,
    planRequestsLoading,
    planRequestsError,
    stats,
    statsLoading,
    statsError,
    filters,
    pagination,
    actionLoading,
    actionError,
    viewType,
  } = useAppSelector((state) => state.management);

  // Local UI state for filters and pagination
  const [viewTypeLocal, setViewTypeLocal] = useState<'all' | 'users' | 'requests'>(viewType || 'all');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);

  // Remove the useEffect that syncs viewTypeLocal with Redux viewType
  // Instead, use setViewType for local state and call changeViewType for Redux when needed

  // Fetch data functions
  const loadUsers = useCallback((params?: { filters?: ManagementFilters; page?: number; limit?: number }) => {
    return dispatch(fetchUsers(params ? params : {}));
  }, [dispatch]);

  const loadPlanRequests = useCallback((params?: { status?: string; requestType?: string; page?: number; limit?: number }) => {
    return dispatch(fetchPlanRequests(params ? params : {}));
  }, [dispatch]);

  const loadStats = useCallback(() => {
    dispatch(fetchStats());
  }, [dispatch]);

  // Action functions
  const updateUserPlan = useCallback((params: {
    userId: number;
    plan: string;
    billingCycle: 'monthly' | 'yearly';
    endDate?: Date;
    status?: string;
    locale?: string;
    paymentAmount?: number;
    paymentMethod?: string;
  }) => {
    return dispatch(updateUserPlanAction(params));
  }, [dispatch]);

  const toggleUserStatus = useCallback((userId: number) => {
    return dispatch(toggleUserStatusAction(userId));
  }, [dispatch]);

  const deleteUser = useCallback((userId: number) => {
    return dispatch(deleteUserAction(userId));
  }, [dispatch]);

  const processPlanRequest = useCallback((params: {
    requestId: number;
    status: 'approved' | 'rejected';
    adminNotes?: string;
    endDate?: string;
    paymentAmount?: number;
    paymentMethod?: string;
    transactionId?: string;
    language: 'en' | 'bn';
  }) => {
    return dispatch(processPlanRequestActionThunk(params));
  }, [dispatch]);

  // Filter and pagination functions
  const updateFilters = useCallback((newFilters: Partial<ManagementFilters>) => {
    dispatch(setFilters(newFilters));
  }, [dispatch]);

  const resetFilters = useCallback(() => {
    dispatch(clearFilters());
  }, [dispatch]);

  const updatePagination = useCallback((newPagination: Partial<PaginationState>) => {
    dispatch(setPagination(newPagination));
  }, [dispatch]);

  const changeViewType = useCallback((type: 'all' | 'users' | 'requests') => {
    dispatch(setViewType(type));
  }, [dispatch]);

  const clearAllErrors = useCallback(() => {
    dispatch(clearErrors());
  }, [dispatch]);

  const clearActionState = useCallback(() => {
    dispatch(clearActionLoading());
  }, [dispatch]);

  // Combined data for unified table
  const combinedData = useCallback(() => {
    const userItems = users.map(user => ({
      id: `user-${user.id}`,
      type: 'user' as const,
      data: user,
      updatedAt: user.created_at,
      priority: user.subscription_status === 'active' ? 1 : 2
    }));

    const requestItems = planRequests.map(request => ({
      id: `request-${request.id}`,
      type: 'request' as const,
      data: request,
      updatedAt: request.processed_at || request.created_at,
      priority: request.status === 'pending' ? 0 : 1
    }));

    // Combine and sort by priority and update time
    return [...userItems, ...requestItems]
      .sort((a, b) => {
        // First by priority (pending requests first, then active users, then others)
        if (a.priority !== b.priority) {
          return a.priority - b.priority;
        }
        // Then by update time (most recent first)
        return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      });
  }, [users, planRequests]);

  // Filtered data based on current filters and view type
  const filteredData = useCallback((search = searchTerm, status = statusFilter, viewType = viewTypeLocal) => {
    let filtered = combinedData();
    // Filter by view type
    if (viewType === 'users') {
      filtered = filtered.filter(item => item.type === 'user');
    } else if (viewType === 'requests') {
      filtered = filtered.filter(item => item.type === 'request');
    }
    // Filter by search term
    if (search) {
      filtered = filtered.filter(item => {
        if (item.type === 'user') {
          const user = item.data;
          return user.name?.toLowerCase().includes(search.toLowerCase()) ||
                 user.email?.toLowerCase().includes(search.toLowerCase()) ||
                 user.username?.toLowerCase().includes(search.toLowerCase());
        } else {
          const request = item.data;
          return request.user?.name?.toLowerCase().includes(search.toLowerCase()) ||
                 request.user?.email?.toLowerCase().includes(search.toLowerCase()) ||
                 request.requested_plan?.toLowerCase().includes(search.toLowerCase());
        }
      });
    }
    // Filter by status
    if (status !== 'all') {
      filtered = filtered.filter(item => {
        if (item.type === 'user') {
          return item.data.subscription_status === status;
        } else {
          return item.data.status === status;
        }
      });
    }
    // If no filters, return all users and requests
    return filtered;
  }, [combinedData, viewTypeLocal, searchTerm, statusFilter]);

  // Loading states
  const isLoading = usersLoading || planRequestsLoading || statsLoading || actionLoading;
  const hasError = usersError || planRequestsError || statsError || actionError;

  // Utility: refetch all data
  const refetch = useCallback(() => {
    loadUsers();
    loadStats();
  }, [loadUsers, loadStats]);

  // Utility: refetch plan requests
  const refetchPlanRequests = useCallback(() => {
    loadPlanRequests();
  }, [loadPlanRequests]);

  // CRUD actions for page
  const handleUpdateUserPlan = async (
    userId: number,
    plan: string,
    billingCycle: 'monthly' | 'yearly',
    endDate?: Date,
    status?: string,
    locale?: string,
    paymentAmount?: number,
    paymentMethod?: string
  ) => {
    return await updateUserPlan({
      userId,
      plan,
      billingCycle,
      endDate,
      status,
      locale,
      paymentAmount,
      paymentMethod,
    });
  };

  const handleToggleUserStatus = async (userId: number) => {
    return await toggleUserStatus(userId);
  };

  const handleDeleteUser = async (userId: number) => {
    return await deleteUser(userId);
  };

  const processPlanRequestAction = async (params: {
    requestId: number;
    status: 'approved' | 'rejected';
    adminNotes?: string;
    endDate?: string;
    paymentAmount?: number;
    paymentMethod?: string;
    language: 'en' | 'bn';
  }) => {
    return await processPlanRequest(params);
  };

  return {
    // Data
    users,
    planRequests,
    stats,
    combinedData: combinedData(),
    
    // Loading states
    usersLoading,
    planRequestsLoading,
    statsLoading,
    actionLoading,
    isLoading,
    
    // Error states
    usersError,
    planRequestsError,
    statsError,
    actionError,
    hasError,
    
    // Filters and pagination
    filters,
    pagination,
    viewType: viewTypeLocal,
    setViewType: setViewTypeLocal,
    searchTerm,
    setSearchTerm,
    statusFilter,
    setStatusFilter,
    currentPage,
    setCurrentPage,
    
    // Actions
    loadUsers,
    loadPlanRequests,
    loadStats,
    updateUserPlan,
    toggleUserStatus,
    deleteUser,
    processPlanRequest,
    // CRUD actions for page
    handleUpdateUserPlan,
    handleToggleUserStatus,
    handleDeleteUser,
    processPlanRequestAction,
    
    // Filter and pagination actions
    updateFilters,
    resetFilters,
    updatePagination,
    changeViewType,
    clearAllErrors,
    clearActionState,
    
    // Utility functions
    filteredData,
    refetch,
    refetchPlanRequests,
  };
}; 