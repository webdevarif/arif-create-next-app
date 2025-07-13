import { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import { toast } from 'sonner';
import { 
  getManagementUsers, 
  updateUserPlan, 
  getUserDetails, 
  getManagementStats,
  toggleUserStatus,
  deleteUser
} from '@/actions/managementActions';
import {
  UserWithSubscription,
  PaginationInfo,
  ManagementFilters,
  ManagementStats,
  ManagementResponse,
  UsersResponse,
  StatsResponse,
  UserDetailsResponse
} from '@/types/management';

export const useManagement = () => {
  const { data: session } = useSession();
  const [users, setUsers] = useState<UserWithSubscription[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState<PaginationInfo>({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
    hasNext: false,
    hasPrev: false
  });

  // Search and filter state
  const [filters, setFilters] = useState<ManagementFilters>({});
  const [stats, setStats] = useState<ManagementStats | null>(null);

  const fetchUsers = useCallback(async () => {
    if (session?.user?.role !== 'admin') return;

    setLoading(true);
    setError(null);

    try {
      const result = await getManagementUsers(filters, pagination.page, pagination.limit);
      
      if (!result.success) {
        throw new Error(result.error);
      }

      setUsers(result.data!.users);
      setPagination(result.data!.pagination);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch users';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [session?.user?.role, filters, pagination.page, pagination.limit]);

  const fetchStats = useCallback(async () => {
    if (session?.user?.role !== 'admin') return;

    try {
      const result = await getManagementStats();
      
      if (result.success) {
        setStats(result.data!.stats);
      }
    } catch (err) {
      console.error('Failed to fetch stats:', err);
    }
  }, [session?.user?.role]);

  const handleUpdateUserPlan = async (
    userId: number,
    plan: string,
    billingCycle: 'monthly' | 'yearly',
    endDate?: Date,
    status?: string,
    locale?: string
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      const result = await updateUserPlan(userId, plan, billingCycle, endDate, status, locale);
      
      if (!result.success) {
        throw new Error(result.error);
      }

      toast.success('User plan updated successfully');
      await fetchUsers(); // Refresh the list
      return { success: true };
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update user plan';
      toast.error(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  const handleToggleUserStatus = async (userId: number): Promise<void> => {
    try {
      const result = await toggleUserStatus(userId);
      
      if (!result.success) {
        throw new Error(result.error);
      }

      toast.success('User status updated successfully');
      await fetchUsers(); // Refresh the list
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to toggle user status';
      toast.error(errorMessage);
    }
  };

  const handleDeleteUser = async (userId: number): Promise<void> => {
    try {
      const result = await deleteUser(userId);
      
      if (!result.success) {
        throw new Error(result.error);
      }

      toast.success('User deleted successfully');
      await fetchUsers(); // Refresh the list
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete user';
      toast.error(errorMessage);
    }
  };

  const handleGetUserDetails = async (userId: number): Promise<{ success: boolean; data?: any; error?: string }> => {
    try {
      const result = await getUserDetails(userId);
      
      if (!result.success) {
        throw new Error(result.error);
      }

      return { success: true, data: result.data!.user };
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch user details';
      return { success: false, error: errorMessage };
    }
  };

  // Reset pagination when filters change
  useEffect(() => {
    setPagination(prev => ({ ...prev, page: 1 }));
  }, [filters]);

  // Fetch users when dependencies change
  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  // Fetch stats on mount
  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const goToPage = (page: number) => {
    setPagination(prev => ({ ...prev, page }));
  };

  const changeLimit = (limit: number) => {
    setPagination(prev => ({ ...prev, limit, page: 1 }));
  };

  const updateFilters = (newFilters: Partial<ManagementFilters>) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
  };

  const resetFilters = () => {
    setFilters({});
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  return {
    users,
    loading,
    error,
    pagination,
    filters,
    stats,
    updateFilters,
    handleUpdateUserPlan,
    handleToggleUserStatus,
    handleDeleteUser,
    handleGetUserDetails,
    goToPage,
    changeLimit,
    resetFilters,
    refetch: fetchUsers
  };
}; 