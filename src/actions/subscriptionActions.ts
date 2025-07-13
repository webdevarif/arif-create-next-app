'use server';

import { SubscriptionService } from '@/app/[locale]/services/subscription';
import { auth } from '@/lib/auth';

export async function getSubscriptionData() {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return {
        plan: null,
        planLimits: null,
        paymentStatus: null,
        endDate: null,
      };
    }

    const userId = parseInt(session.user.id);
    
    // Get subscription data
    const subscription = await SubscriptionService.getUserSubscription(userId);
    const usage = await SubscriptionService.getSubscriptionUsage(userId);
    const limits = await SubscriptionService.checkSubscriptionLimits(userId);

    if (!subscription) {
      return {
        plan: null,
        planLimits: null,
        paymentStatus: null,
        endDate: null,
      };
    }

    // Create serializable limits object without functions
    const serializableLimits = {
      can_create_store: limits.can_create_store,
      can_create_order: limits.can_create_order,
      can_create_customer: limits.can_create_customer,
      can_send_otp: limits.can_send_otp,
      can_use_ai_summary: limits.can_use_ai_summary,
      can_use_facebook_pixels: limits.can_use_facebook_pixels,
      can_use_duplicate_order_stop: limits.can_use_duplicate_order_stop,
      can_use_blacklist: limits.can_use_blacklist,
      can_use_abandoned_cart: limits.can_use_abandoned_cart,
      can_use_incomplete_order: limits.can_use_incomplete_order,
      can_use_fraud_check: limits.can_use_fraud_check,
      can_use_ai_chat: limits.can_use_ai_chat,
      can_use_ai_recommendations: limits.can_use_ai_recommendations,
      can_use_ai_risk_assessment: limits.can_use_ai_risk_assessment,
    };

    return {
      plan: subscription.plan_name,
      planLimits: {
        stores: usage?.stores || { current: 0, limit: 0 },
        orders: usage?.orders || { current: 0, limit: 0 },
        customers: usage?.customers || { current: 0, limit: 0 },
        duplicate_order_stop: usage?.duplicate_order_stop || { current: 0, limit: 0 },
        otps: usage?.otps || { current: 0, limit: 0 },
        limits: serializableLimits
      },
      paymentStatus: subscription.status,
      endDate: subscription.next_billing_at?.toISOString() || null,
    };
  } catch (error) {
    console.error('[getSubscriptionData] Error:', error);
    return {
      plan: null,
      planLimits: null,
      paymentStatus: null,
      endDate: null,
    };
  }
} 