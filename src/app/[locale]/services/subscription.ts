import { db } from '@/app/[locale]/lib/db';
import { 
  Subscription, 
  SubscriptionPlan, 
  SubscriptionUsage, 
  SubscriptionLimits,
  User 
} from '@/app/[locale]/types/core';
import { 
  SUBSCRIPTION_PLANS, 
  getPlanByName, 
  getDefaultPlan, 
  isUnlimited,
  calculateUsagePercentage 
} from '@/app/[locale]/lib/subscription-config';

// Temporary type assertion until Prisma client is regenerated
const dbWithSubscription = db as any;

export class SubscriptionService {
  /**
   * Get user's subscription
   */
  static async getUserSubscription(userId: number): Promise<Subscription | null> {
    try {
      console.log('[SubscriptionService] Getting subscription for user ID:', userId);
      
      const subscription = await dbWithSubscription.subscription.findUnique({
        where: { user_id: userId },
        include: { user: true }
      });
      
      console.log('[SubscriptionService] Found subscription:', subscription);
      return subscription;
    } catch (error) {
      console.error('[SubscriptionService] Error getting user subscription:', error);
      return null;
    }
  }

  /**
   * Get complete subscription data including user account status
   */
  static async getCompleteSubscriptionData(userId: number): Promise<{
    subscription: Subscription | null;
    userAccountStatus: boolean | null;
    subscriptionData: any;
  }> {
    try {
      console.log('[SubscriptionService] Getting complete subscription data for user ID:', userId);
      
      // Get user account status
      const user = await db.user.findUnique({
        where: { id: userId },
        select: { is_active: true }
      });
      
      const userAccountStatus = user?.is_active ?? null;
      console.log('[SubscriptionService] User account status:', userAccountStatus);
      
      // Get subscription
      const subscription = await this.getUserSubscription(userId);
      
      // Get usage and limits
      const usage = await this.getSubscriptionUsage(userId);
      const limits = await this.checkSubscriptionLimits(userId);
      
      const subscriptionData = {
        plan: subscription?.plan_name || 'FREE',
        planLimits: {
          stores: usage?.stores || { current: 0, limit: 0 },
          orders: usage?.orders || { current: 0, limit: 0 },
          customers: usage?.customers || { current: 0, limit: 0 },
          otps: usage?.otps || { current: 0, limit: 0 },
          limits: {
            can_create_store: limits.can_create_store,
            can_create_order: limits.can_create_order,
            can_create_customer: limits.can_create_customer,
            can_send_otp: limits.can_send_otp,
            can_use_ai_summary: limits.can_use_ai_summary,
            can_use_blacklist: limits.can_use_blacklist,
            can_use_abandoned_cart: limits.can_use_abandoned_cart,
          }
        },
        paymentStatus: subscription?.status || 'active',
        endDate: subscription?.next_billing_at?.toISOString() || null,
      };
      
      console.log('[SubscriptionService] Complete subscription data:', {
        subscription: !!subscription,
        userAccountStatus,
        subscriptionData
      });
      
      return {
        subscription,
        userAccountStatus,
        subscriptionData
      };
    } catch (error) {
      console.error('[SubscriptionService] Error getting complete subscription data:', error);
      return {
        subscription: null,
        userAccountStatus: null,
        subscriptionData: null
      };
    }
  }

  /**
   * Create or update user subscription
   */
  static async createOrUpdateSubscription(
    userId: number, 
    planName: string, 
    status: string = 'active',
    nextBillingAt?: Date | null
  ): Promise<Subscription | null> {
    try {
      console.log('[SubscriptionService] Creating/updating subscription for user ID:', userId, 'plan:', planName);
      
      const plan = getPlanByName(planName);
      if (!plan) {
        console.error('[SubscriptionService] Invalid plan:', planName);
        throw new Error(`Invalid plan: ${planName}`);
      }

      console.log('[SubscriptionService] Plan details:', plan);

      const subscription = await dbWithSubscription.subscription.upsert({
        where: { user_id: userId },
        update: {
          plan_name: planName,
          status: status,
          max_stores: plan.max_stores,
          max_orders: plan.max_orders,
          max_customers: plan.max_customers,
          max_otps: plan.max_otps,
          ai_summary_enabled: plan.ai_summary_enabled,
          blacklist_enabled: plan.blacklist_enabled,
          abandoned_cart_enabled: plan.abandoned_cart_enabled,
          courier_integrations: plan.courier_integrations.join(','),
          next_billing_at: nextBillingAt !== undefined ? nextBillingAt : new Date(new Date().setMonth(new Date().getMonth() + 1)),
          // Removed: amount, currency, billing_cycle (not in SubscriptionPlan)
          updated_at: new Date()
        },
        create: {
          user_id: userId,
          plan_name: planName,
          status: status,
          billing_cycle: 'monthly', // Default or set as needed
          start_date: new Date(),
          next_billing_at: nextBillingAt !== undefined ? nextBillingAt : new Date(new Date().setMonth(new Date().getMonth() + 1)),
          max_stores: plan.max_stores,
          max_orders: plan.max_orders,
          max_customers: plan.max_customers,
          max_otps: plan.max_otps,
          ai_summary_enabled: plan.ai_summary_enabled,
          blacklist_enabled: plan.blacklist_enabled,
          abandoned_cart_enabled: plan.abandoned_cart_enabled,
          courier_integrations: plan.courier_integrations.join(','),
          current_orders: 0,
          current_customers: 0,
          current_otps: 0,
          // Removed: amount, currency (not in SubscriptionPlan)
        },
        include: { user: true }
      });

      console.log('[SubscriptionService] Created/updated subscription:', subscription);

      // Update user's plan field
      await db.user.update({
        where: { id: userId },
        data: { plan: planName }
      });

      console.log('[SubscriptionService] Updated user plan field');

      return subscription;
    } catch (error) {
      console.error('[SubscriptionService] Error creating/updating subscription:', error);
      return null;
    }
  }

  /**
   * Get subscription usage statistics
   */
  static async getSubscriptionUsage(userId: number): Promise<SubscriptionUsage | null> {
    try {
      const subscription = await this.getUserSubscription(userId);
      if (!subscription) {
        return null;
      }

      const orders_percentage = calculateUsagePercentage(subscription.current_orders, subscription.max_orders);
      const customers_percentage = calculateUsagePercentage(subscription.current_customers, subscription.max_customers);
      const otps_percentage = calculateUsagePercentage(subscription.current_otps, subscription.max_otps);

      // Return correct SubscriptionUsage structure
      return {
        stores: {
          current: await db.stores.count({ where: { owner_id: userId } }),
          limit: subscription.max_stores,
        },
        orders: {
          current: subscription.current_orders,
          limit: subscription.max_orders,
        },
        customers: {
          current: subscription.current_customers,
          limit: subscription.max_customers,
        },
        duplicate_order_stop: {
          current: 0, // Not tracked, set to 0
          limit: 0,   // Not tracked, set to 0
        },
        otps: {
          current: subscription.current_otps,
          limit: subscription.max_otps,
        },
      };
    } catch (error) {
      console.error('[SubscriptionService] Error getting subscription usage:', error);
      return null;
    }
  }

  /**
   * Check if user can perform specific actions based on subscription limits
   */
  static async checkSubscriptionLimits(userId: number): Promise<SubscriptionLimits> {
    try {
      const subscription = await this.getUserSubscription(userId);
      if (!subscription || subscription.status !== 'active') {
        // Return default limits for inactive/no subscription
        return {
          can_create_store: false,
          can_create_order: false,
          can_create_customer: false,
          can_send_otp: false,
          can_use_ai_summary: false,
          can_use_facebook_pixels: false,
          can_use_courier: () => false,
          can_use_duplicate_order_stop: false,
          can_use_blacklist: false,
          can_use_abandoned_cart: false,
          can_use_incomplete_order: false,
          can_use_fraud_check: false,
          can_use_ai_chat: false,
          can_use_ai_recommendations: false,
          can_use_ai_risk_assessment: false,
        };
      }

      // Get current store count
      const storeCount = await db.stores.count({
        where: { owner_id: userId }
      });

      // Get current month's usage
      const currentMonth = new Date();
      const startOfMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1);
      
      const currentMonthOrders = await db.orders.count({
        where: {
          stores: { owner_id: userId },
          created_at: { gte: startOfMonth }
        }
      });

      const currentMonthCustomers = await db.customers.count({
        where: {
          stores: { owner_id: userId },
          created_at: { gte: startOfMonth }
        }
      });

      const currentMonthOtps = await db.oTP.count({
        where: {
          stores: { owner_id: userId },
          created_at: { gte: startOfMonth }
        }
      });

      const allowedCouriers = subscription.courier_integrations.split(',');

      return {
        can_create_store: isUnlimited(subscription.max_stores) || storeCount < subscription.max_stores,
        can_create_order: isUnlimited(subscription.max_orders) || currentMonthOrders < subscription.max_orders,
        can_create_customer: isUnlimited(subscription.max_customers) || currentMonthCustomers < subscription.max_customers,
        can_send_otp: isUnlimited(subscription.max_otps) || currentMonthOtps < subscription.max_otps,
        can_use_ai_summary: subscription.ai_summary_enabled,
        can_use_facebook_pixels: false, // Not implemented
        can_use_courier: (courier: string) => allowedCouriers.includes(courier),
        can_use_duplicate_order_stop: false, // Not implemented
        can_use_blacklist: subscription.blacklist_enabled,
        can_use_abandoned_cart: subscription.abandoned_cart_enabled,
        can_use_incomplete_order: false, // Not implemented
        can_use_fraud_check: false, // Not implemented
        can_use_ai_chat: false, // Not implemented
        can_use_ai_recommendations: false, // Not implemented
        can_use_ai_risk_assessment: false, // Not implemented
      };
    } catch (error) {
      console.error('[SubscriptionService] Error checking subscription limits:', error);
      return {
        can_create_store: false,
        can_create_order: false,
        can_create_customer: false,
        can_send_otp: false,
        can_use_ai_summary: false,
        can_use_facebook_pixels: false,
        can_use_courier: () => false,
        can_use_duplicate_order_stop: false,
        can_use_blacklist: false,
        can_use_abandoned_cart: false,
        can_use_incomplete_order: false,
        can_use_fraud_check: false,
        can_use_ai_chat: false,
        can_use_ai_recommendations: false,
        can_use_ai_risk_assessment: false,
      };
    }
  }

  /**
   * Increment usage counters
   */
  static async incrementUsage(userId: number, type: 'orders' | 'customers' | 'otps'): Promise<boolean> {
    try {
      const subscription = await this.getUserSubscription(userId);
      if (!subscription || subscription.status !== 'active') {
        return false;
      }

      const updateData: any = {};
      if (type === 'orders') {
        updateData.current_orders = { increment: 1 };
      } else if (type === 'customers') {
        updateData.current_customers = { increment: 1 };
      } else if (type === 'otps') {
        updateData.current_otps = { increment: 1 };
      }

      await db.subscription.update({
        where: { user_id: userId },
        data: updateData
      });

      return true;
    } catch (error) {
      console.error('[SubscriptionService] Error incrementing usage:', error);
      return false;
    }
  }

  /**
   * Reset monthly usage counters
   */
  static async resetMonthlyUsage(): Promise<void> {
    try {
      const activeSubscriptions = await db.subscription.findMany({
        where: { status: 'active' }
      });

      for (const subscription of activeSubscriptions) {
        await db.subscription.update({
          where: { id: subscription.id },
          data: {
            current_orders: 0,
            current_customers: 0,
            current_otps: 0,
            last_renewed_at: new Date(),
            next_billing_at: new Date(new Date().setMonth(new Date().getMonth() + 1))
          }
        });
      }

      console.log(`[SubscriptionService] Reset usage for ${activeSubscriptions.length} subscriptions`);
    } catch (error) {
      console.error('[SubscriptionService] Error resetting monthly usage:', error);
    }
  }

  /**
   * Get all available plans
   */
  static async getAvailablePlans(): Promise<SubscriptionPlan[]> {
    return SUBSCRIPTION_PLANS;
  }

  /**
   * Cancel user subscription
   */
  static async cancelSubscription(userId: number): Promise<boolean> {
    try {
      await db.subscription.update({
        where: { user_id: userId },
        data: {
          status: 'canceled',
          end_date: new Date()
        }
      });

      return true;
    } catch (error) {
      console.error('[SubscriptionService] Error canceling subscription:', error);
      return false;
    }
  }

  /**
   * Check if user has access to a specific feature
   */
  static async hasFeatureAccess(userId: number, feature: string): Promise<boolean> {
    try {
      const subscription = await this.getUserSubscription(userId);
      if (!subscription || subscription.status !== 'active') {
        return false;
      }

      switch (feature) {
        case 'ai_summary':
          return subscription.ai_summary_enabled;
        case 'blacklist':
          return subscription.blacklist_enabled;
        case 'abandoned_cart':
          return subscription.abandoned_cart_enabled;
        default:
          return false;
      }
    } catch (error) {
      console.error('[SubscriptionService] Error checking feature access:', error);
      return false;
    }
  }
} 