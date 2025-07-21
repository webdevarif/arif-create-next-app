import { db } from '@/app/[locale]/lib/db';
import { SubscriptionService } from './subscription';
import { NotificationService } from './notifications';
import { AuthService } from './external';
import {
  UserWithSubscription,
  PaginationInfo,
  ManagementFilters,
  ManagementStats,
  UserDetails,
  UsersResponse,
  StatsResponse,
  UserDetailsResponse,
  ManagementResponse
} from '@/app/[locale]/types/management';

export class ManagementService {
  /**
   * Get all users with subscription details for management
   */
  static async getUsers(
    filters: ManagementFilters = {},
    page: number = 1,
    limit: number = 20
  ): Promise<ManagementResponse<UsersResponse>> {
    try {
      const skip = (page - 1) * limit;

      // Build where clause
      const where: any = {};
      
      if (filters.search) {
        where.OR = [
          { name: { contains: filters.search, mode: 'insensitive' } },
          { email: { contains: filters.search, mode: 'insensitive' } },
          { phone: { contains: filters.search, mode: 'insensitive' } },
          { id: { equals: isNaN(parseInt(filters.search)) ? undefined : parseInt(filters.search) } }
        ];
      }

      if (filters.status) {
        where.subscription = {
          ...where.subscription,
          status: filters.status
        };
      }

      if (filters.payment_status) {
        where.subscription = {
          ...where.subscription,
          status: filters.payment_status === 'paid' ? 'active' : 'pending'
        };
      }

      if (filters.plan) {
        where.plan = filters.plan;
      }

      // Fetch users with subscription details
      const [users, total] = await Promise.all([
        db.user.findMany({
          where,
          include: {
            subscription: true,
            stores: {
              select: {
                id: true,
                name: true,
                url: true,
                is_verified: true,
                is_active: true
              }
            }
          },
          orderBy: { created_at: 'desc' },
          skip,
          take: limit,
        }),
        db.user.count({ where })
      ]);

      // Transform data for frontend
      const transformedUsers: UserWithSubscription[] = users.map((user: any) => ({
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        username: user.username,
        role: user.role,
        is_active: user.is_active,
        plan: user.plan,
        subscription_status: user.subscription?.status || 'no_subscription',
        payment_status: user.subscription?.status === 'active' ? 'paid' : 'unpaid',
        end_date: user.subscription?.next_billing_at?.toISOString() || null,
        created_at: user.created_at.toISOString(),
        stores_count: user.stores.length,
        stores: user.stores,
        amount: user.subscription?.amount || 0,
        payment_method: user.subscription?.payment_method || '',
        transaction_id: user.subscription?.transaction_id || ''
      }));

      const pagination: PaginationInfo = {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasNext: page * limit < total,
        hasPrev: page > 1
      };

      return {
        success: true,
        data: {
          users: transformedUsers,
          pagination
        }
      };

    } catch (error) {
      console.error('[ManagementService] Error getting users:', error);
      return { success: false, error: 'Failed to fetch users' };
    }
  }

  /**
   * Get management statistics
   */
  static async getStats(): Promise<ManagementResponse<StatsResponse>> {
    try {
      const [
        totalUsers,
        activeSubscriptions,
        pendingPayments,
        totalStores,
        totalOrders,
        totalRevenue,
        todayUsers,
        thisWeekUsers,
        thisMonthUsers
      ] = await Promise.all([
        db.user.count(),
        db.subscription.count({ where: { status: 'active' } }),
        db.subscription.count({ where: { status: 'pending' } }),
        db.stores.count(),
        db.orders.count(),
        db.orders.aggregate({
          _sum: { total_amount: true }
        }),
        db.user.count({
          where: {
            created_at: { gte: new Date(new Date().setHours(0, 0, 0, 0)) }
          }
        }),
        db.user.count({
          where: {
            created_at: { gte: new Date(new Date().setDate(new Date().getDate() - 7)) }
          }
        }),
        db.user.count({
          where: {
            created_at: { gte: new Date(new Date().setDate(1)) }
          }
        })
      ]);

      const stats: ManagementStats = {
        totalUsers,
        activeSubscriptions,
        pendingPayments,
        totalStores,
        totalOrders,
        totalRevenue: totalRevenue._sum.total_amount || 0,
        todayUsers,
        thisWeekUsers,
        thisMonthUsers
      };

      return {
        success: true,
        data: { stats }
      };

    } catch (error) {
      console.error('[ManagementService] Error getting stats:', error);
      return { success: false, error: 'Failed to fetch statistics' };
    }
  }

  /**
   * Get detailed user information
   */
  static async getUserDetails(userId: number): Promise<ManagementResponse<UserDetailsResponse>> {
    try {
      const user = await db.user.findUnique({
        where: { id: userId },
        include: {
          subscription: true,
          stores: {
            include: {
              orders: {
                select: {
                  id: true,
                  order_status: true,
                  created_at: true,
                  total_amount: true
                }
              },
              customers: {
                select: {
                  id: true,
                  created_at: true,
                  total_orders: true,
                  total_spent: true
                }
              }
            }
          }
        }
      });

      if (!user) {
        return { success: false, error: 'User not found' };
      }

      return {
        success: true,
        data: { user: user as UserDetails }
      };

    } catch (error) {
      console.error('[ManagementService] Error getting user details:', error);
      return { success: false, error: 'Failed to fetch user details' };
    }
  }

  /**
   * Update user's plan and subscription
   */
  static async updateUserPlan(
    userId: number,
    plan: string,
    billingCycle: 'monthly' | 'yearly',
    endDate?: Date,
    status?: string,
    updatedBy?: string,
    locale?: string,
    paymentAmount?: number,
    paymentMethod?: string,
    transactionId?: string
  ): Promise<ManagementResponse> {
    try {
      // Validate required fields
      if (!plan || !billingCycle) {
        return { success: false, error: 'Plan and billing cycle are required' };
      }

      // Get current user and subscription data for comparison
      const currentUser = await db.user.findUnique({
        where: { id: userId },
        include: { subscription: true }
      });

      if (!currentUser) {
        return { success: false, error: 'User not found' };
      }

      // Store old values for notification
      const oldPlan = currentUser.plan;
      const oldStatus = currentUser.subscription?.status;
      const oldEndDate = currentUser.subscription?.next_billing_at;
      const oldPaymentStatus = currentUser.subscription?.status === 'active' ? 'paid' : 'unpaid';

      // Calculate end date if not provided
      let calculatedEndDate = endDate || new Date();
      if (!endDate) {
        if (billingCycle === 'monthly') {
          calculatedEndDate.setMonth(calculatedEndDate.getMonth() + 1);
        } else if (billingCycle === 'yearly') {
          calculatedEndDate.setFullYear(calculatedEndDate.getFullYear() + 1);
        }
      }

      // Update user's plan
      await db.user.update({
        where: { id: userId },
        data: { plan }
      });

      // Create or update subscription
      const subscription = await SubscriptionService.createOrUpdateSubscription(
        userId,
        plan,
        status || 'active'
      );

      // Update subscription with custom end date and payment info
      if (subscription) {
        await db.subscription.update({
          where: { user_id: userId },
          data: {
            next_billing_at: calculatedEndDate,
            billing_cycle: billingCycle,
            status: status || 'active',
            amount: paymentAmount,
            currency: 'BDT', // Always BDT
            payment_method: paymentMethod,
            transaction_id: transactionId
          }
        });
      }

      // Get user details for notification using reusable service
      const user = await AuthService.getUserById(userId);

      // Create comprehensive notification for user
      await NotificationService.createSubscriptionUpdateNotification(userId, {
        oldPlan,
        newPlan: plan,
        oldStatus,
        newStatus: status || 'active',
        oldEndDate,
        newEndDate: calculatedEndDate,
        oldPaymentStatus,
        newPaymentStatus: status === 'active' ? 'paid' : 'unpaid',
        updatedBy: updatedBy || 'Admin',
        billingCycle,
        customerName: user?.name || user?.username || 'User',
        locale
      });

      return {
        success: true,
        data: { subscription }
      };

    } catch (error) {
      console.error('[ManagementService] Error updating user plan:', error);
      return { success: false, error: 'Failed to update user plan' };
    }
  }

  /**
   * Toggle user active status
   */
  static async toggleUserStatus(userId: number): Promise<ManagementResponse> {
    try {
      const user = await db.user.findUnique({
        where: { id: userId },
        select: { is_active: true }
      });

      if (!user) {
        return { success: false, error: 'User not found' };
      }

      await db.user.update({
        where: { id: userId },
        data: { is_active: !user.is_active }
      });

      return { success: true };

    } catch (error) {
      console.error('[ManagementService] Error toggling user status:', error);
      return { success: false, error: 'Failed to toggle user status' };
    }
  }

  /**
   * Delete user and all associated data
   */
  static async deleteUser(userId: number): Promise<ManagementResponse> {
    try {
      // Delete user (this will cascade delete all related data due to foreign key constraints)
      await db.user.delete({
        where: { id: userId }
      });

      return { success: true };

    } catch (error) {
      console.error('[ManagementService] Error deleting user:', error);
      return { success: false, error: 'Failed to delete user' };
    }
  }

  /**
   * Get users by role
   */
  static async getUsersByRole(role: string): Promise<ManagementResponse<UsersResponse>> {
    try {
      const users = await db.user.findMany({
        where: { role },
        include: {
          subscription: true,
          stores: {
            select: {
              id: true,
              name: true,
              url: true,
              is_verified: true,
              is_active: true
            }
          }
        },
        orderBy: { created_at: 'desc' }
      });

      const transformedUsers: UserWithSubscription[] = users.map((user: any) => ({
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        username: user.username,
        role: user.role,
        is_active: user.is_active,
        plan: user.plan,
        subscription_status: user.subscription?.status || 'no_subscription',
        payment_status: user.subscription?.status === 'active' ? 'paid' : 'unpaid',
        end_date: user.subscription?.next_billing_at?.toISOString() || null,
        created_at: user.created_at.toISOString(),
        stores_count: user.stores.length,
        stores: user.stores
      }));

      return {
        success: true,
        data: {
          users: transformedUsers,
          pagination: {
            page: 1,
            limit: users.length,
            total: users.length,
            totalPages: 1,
            hasNext: false,
            hasPrev: false
          }
        }
      };

    } catch (error) {
      console.error('[ManagementService] Error getting users by role:', error);
      return { success: false, error: 'Failed to fetch users by role' };
    }
  }

  /**
   * Get subscription statistics
   */
  static async getSubscriptionStats(): Promise<ManagementResponse> {
    try {
      const [
        totalSubscriptions,
        activeSubscriptions,
        pendingSubscriptions,
        expiredSubscriptions,
        monthlySubscriptions,
        yearlySubscriptions
      ] = await Promise.all([
        db.subscription.count(),
        db.subscription.count({ where: { status: 'active' } }),
        db.subscription.count({ where: { status: 'pending' } }),
        db.subscription.count({ where: { status: 'expired' } }),
        db.subscription.count({ where: { billing_cycle: 'monthly' } }),
        db.subscription.count({ where: { billing_cycle: 'yearly' } })
      ]);

      return {
        success: true,
        data: {
          totalSubscriptions,
          activeSubscriptions,
          pendingSubscriptions,
          expiredSubscriptions,
          monthlySubscriptions,
          yearlySubscriptions
        }
      };

    } catch (error) {
      console.error('[ManagementService] Error getting subscription stats:', error);
      return { success: false, error: 'Failed to fetch subscription statistics' };
    }
  }
} 