'use server';

import { auth } from '@/app/[locale]/lib/auth';
import { ManagementService } from '@/app/[locale]/services/management';
import {
  ManagementFilters,
  ManagementResponse,
  UsersResponse,
  StatsResponse,
  UserDetailsResponse
} from '@/app/[locale]/types/management';

/**
 * Get all users with subscription details for management
 */
export async function getManagementUsers(
  filters: ManagementFilters = {},
  page: number = 1,
  limit: number = 20
): Promise<ManagementResponse<UsersResponse>> {
  try {
    const session = await auth();
    
    // Check if user is admin
    if (session?.user?.role !== 'admin') {
      return { success: false, error: 'Admin access required' };
    }

    return await ManagementService.getUsers(filters, page, limit);

  } catch (error) {
    console.error('[ManagementActions] Error getting users:', error);
    return { success: false, error: 'Failed to fetch users' };
  }
}

/**
 * Update user's plan and subscription
 */
export async function updateUserPlan(
  userId: number,
  plan: string,
  billingCycle: 'monthly' | 'yearly',
  endDate?: Date,
  status?: string,
  adminName?: string,
  locale?: string,
  paymentAmount?: number,
  paymentMethod?: string,
  transactionId?: string
): Promise<ManagementResponse> {
  try {
    const session = await auth();
    
    // Check if user is admin
    if (session?.user?.role !== 'admin') {
      return { success: false, error: 'Admin access required' };
    }

    // Get admin's name for notification
    const adminName = session.user.name || session.user.username || 'Admin';

    return await ManagementService.updateUserPlan(userId, plan, billingCycle, endDate, status, adminName, locale, paymentAmount, paymentMethod, transactionId);

  } catch (error) {
    console.error('[ManagementActions] Error updating user plan:', error);
    return { success: false, error: 'Failed to update user plan' };
  }
}

/**
 * Get detailed user information
 */
export async function getUserDetails(userId: number): Promise<ManagementResponse<UserDetailsResponse>> {
  try {
    const session = await auth();
    
    // Check if user is admin
    if (session?.user?.role !== 'admin') {
      return { success: false, error: 'Admin access required' };
    }

    return await ManagementService.getUserDetails(userId);

  } catch (error) {
    console.error('[ManagementActions] Error getting user details:', error);
    return { success: false, error: 'Failed to fetch user details' };
  }
}

/**
 * Get management statistics
 */
export async function getManagementStats(): Promise<ManagementResponse<StatsResponse>> {
  try {
    const session = await auth();
    
    // Check if user is admin
    if (session?.user?.role !== 'admin') {
      return { success: false, error: 'Admin access required' };
    }

    return await ManagementService.getStats();

  } catch (error) {
    console.error('[ManagementActions] Error getting stats:', error);
    return { success: false, error: 'Failed to fetch statistics' };
  }
}

/**
 * Toggle user active status
 */
export async function toggleUserStatus(userId: number): Promise<ManagementResponse> {
  try {
    const session = await auth();
    
    // Check if user is admin
    if (session?.user?.role !== 'admin') {
      return { success: false, error: 'Admin access required' };
    }

    return await ManagementService.toggleUserStatus(userId);

  } catch (error) {
    console.error('[ManagementActions] Error toggling user status:', error);
    return { success: false, error: 'Failed to toggle user status' };
  }
}

/**
 * Delete user and all associated data
 */
export async function deleteUser(userId: number): Promise<ManagementResponse> {
  try {
    const session = await auth();
    
    // Check if user is admin
    if (session?.user?.role !== 'admin') {
      return { success: false, error: 'Admin access required' };
    }

    return await ManagementService.deleteUser(userId);

  } catch (error) {
    console.error('[ManagementActions] Error deleting user:', error);
    return { success: false, error: 'Failed to delete user' };
  }
}

/**
 * Get users by role
 */
export async function getUsersByRole(role: string): Promise<ManagementResponse<UsersResponse>> {
  try {
    const session = await auth();
    
    // Check if user is admin
    if (session?.user?.role !== 'admin') {
      return { success: false, error: 'Admin access required' };
    }

    return await ManagementService.getUsersByRole(role);

  } catch (error) {
    console.error('[ManagementActions] Error getting users by role:', error);
    return { success: false, error: 'Failed to fetch users by role' };
  }
}

/**
 * Get subscription statistics
 */
export async function getSubscriptionStats(): Promise<ManagementResponse> {
  try {
    const session = await auth();
    
    // Check if user is admin
    if (session?.user?.role !== 'admin') {
      return { success: false, error: 'Admin access required' };
    }

    return await ManagementService.getSubscriptionStats();

  } catch (error) {
    console.error('[ManagementActions] Error getting subscription stats:', error);
    return { success: false, error: 'Failed to fetch subscription statistics' };
  }
} 