import { useCallback, useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  fetchUsers,
  fetchStats,
  updateUserPlanAction,
  toggleUserStatusAction,
  deleteUserAction,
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
  const [viewTypeLocal, setViewTypeLocal] = useState<'all' | 'users'>(viewType || 'all');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);

  // Fetch data functions
  const loadUsers = useCallback((params?: { filters?: ManagementFilters; page?: number; limit?: number }) => {
    return dispatch(fetchUsers(params ? params : {}));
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
    transactionId?: string;
  }) => {
    return dispatch(updateUserPlanAction(params));
  }, [dispatch]);

  const toggleUserStatus = useCallback((userId: number) => {
    return dispatch(toggleUserStatusAction(userId));
  }, [dispatch]);

  const deleteUser = useCallback((userId: number) => {
    return dispatch(deleteUserAction(userId));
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

  const changeViewType = useCallback((type: 'all' | 'users') => {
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

    return userItems;
  }, [users]);

  // Filtered data based on current filters and view type
  const filteredData = useCallback((search = searchTerm, status = statusFilter, viewType = viewTypeLocal) => {
    let filtered = combinedData();
    // Filter by view type
    if (viewType === 'users') {
      filtered = filtered.filter(item => item.type === 'user');
    }
    // Filter by search term
    if (search) {
      filtered = filtered.filter(item => {
        const user = item.data;
        return user.name?.toLowerCase().includes(search.toLowerCase()) ||
               user.email?.toLowerCase().includes(search.toLowerCase()) ||
               user.username?.toLowerCase().includes(search.toLowerCase());
      });
    }
    // Filter by status
    if (status !== 'all') {
      filtered = filtered.filter(item => {
        return item.data.subscription_status === status;
      });
    }
    // If no filters, return all users
    return filtered;
  }, [combinedData, viewTypeLocal, searchTerm, statusFilter]);

  // Loading states
  const isLoading = usersLoading || statsLoading || actionLoading;
  const hasError = usersError || statsError || actionError;

  // Utility: refetch all data
  const refetch = useCallback(() => {
    loadUsers();
    loadStats();
  }, [loadUsers, loadStats]);

  // CRUD actions for page
  const handleUpdateUserPlan = async (
    userId: number,
    plan: string,
    billingCycle: 'monthly' | 'yearly',
    endDate?: Date,
    status?: string,
    locale?: string,
    paymentAmount?: number,
    paymentMethod?: string,
    transactionId?: string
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
      transactionId,
    });
  };

  const handleToggleUserStatus = async (userId: number) => {
    return await toggleUserStatus(userId);
  };

  const handleDeleteUser = async (userId: number) => {
    return await deleteUser(userId);
  };

  return {
    // Data
    users,
    stats,
    combinedData: combinedData(),
    
    // Loading states
    usersLoading,
    statsLoading,
    actionLoading,
    isLoading,
    
    // Error states
    usersError,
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
    loadStats,
    updateUserPlan,
    toggleUserStatus,
    deleteUser,
    // CRUD actions for page
    handleUpdateUserPlan,
    handleToggleUserStatus,
    handleDeleteUser,
    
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
  };
}; 