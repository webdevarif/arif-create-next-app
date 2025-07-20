/**
 * Subscription Status Utility Functions
 * Reusable functions for checking subscription status across the application
 */

export interface SubscriptionStatus {
  plan: string | null;
  planLimits: any | null;
  paymentStatus: string | null;
  endDate: string | null;
}

export interface SubscriptionCheckResult {
  isActive: boolean;
  isExpired: boolean;
  isPaymentExpired: boolean;
  hasValidSubscription: boolean;
  isExpiredByDate: boolean;
  isExpiredByPayment: boolean;
}

/**
 * Check subscription status and return detailed result
 */
export function checkSubscriptionStatus(subscription: SubscriptionStatus): SubscriptionCheckResult {
  const { plan, planLimits, paymentStatus, endDate } = subscription;

  // Basic checks
  const isActive = !!(plan && planLimits);
  const isExpiredByDate = isActive && !!endDate && new Date(endDate) < new Date();
  const isExpiredByPayment = paymentStatus === 'expired';
  const isExpired = isExpiredByDate || isExpiredByPayment;
  const hasValidSubscription = isActive && !!endDate && new Date(endDate) > new Date() && !isExpiredByPayment;

  return {
    isActive,
    isExpired,
    isPaymentExpired: isExpiredByPayment,
    hasValidSubscription,
    isExpiredByDate,
    isExpiredByPayment
  };
}

/**
 * Get subscription status message for display
 */
export function getSubscriptionStatusMessage(subscription: SubscriptionStatus, userAccountStatus?: boolean): {
  type: 'loading' | 'expired' | 'inactive' | 'active' | 'error' | 'pending_approval';
  title: string;
  message: string;
  action?: string;
  actionType?: 'whatsapp_renew' | 'whatsapp_support' | 'settings' | 'upgrade';
} {
  const status = checkSubscriptionStatus(subscription);

  // Check if user account is pending approval (is_active is false)
  if (userAccountStatus === false) {
    return {
      type: 'pending_approval',
      title: 'Account Pending',
      message: 'Your account is pending approval. Please contact support to activate your account.',
      action: 'Contact Support',
      actionType: 'whatsapp_support'
    };
  }

  // Loading state
  if (subscription.paymentStatus === null && subscription.plan === null) {
    return {
      type: 'loading',
      title: 'Loading...',
      message: 'Please wait while we verify your subscription.'
    };
  }

  // Expired by date
  if (status.isExpiredByDate) {
    return {
      type: 'expired',
      title: 'Plan Expired',
      message: 'Your plan has expired. Please renew to continue.',
      action: 'Renew Plan',
      actionType: 'whatsapp_renew'
    };
  }

  // Expired by payment
  if (status.isExpiredByPayment) {
    return {
      type: 'expired',
      title: 'Payment Expired',
      message: 'Your payment has expired. Please contact support.',
      action: 'Contact Support',
      actionType: 'whatsapp_support'
    };
  }

  // Inactive subscription
  if (!status.hasValidSubscription) {
    return {
      type: 'inactive',
      title: 'Account Not Active',
      message: 'Please contact support to activate your account.',
      action: 'Contact Support',
      actionType: 'whatsapp_support'
    };
  }

  // Active subscription
  return {
    type: 'active',
    title: `${subscription.plan} Plan`,
    message: 'Upgrade to unlock more features.',
    action: 'Upgrade Plan',
    actionType: 'upgrade'
  };
}

/**
 * Check if user can perform specific actions based on subscription
 */
export function canPerformAction(subscription: SubscriptionStatus, action: string): boolean {
  const status = checkSubscriptionStatus(subscription);
  
  if (!status.hasValidSubscription) {
    return false;
  }

  // Check specific action permissions based on plan limits
  if (subscription.planLimits?.limits) {
    const limits = subscription.planLimits.limits;
    
    switch (action) {
      case 'create_store':
        return limits.can_create_store;
      case 'create_order':
        return limits.can_create_order;
      case 'create_customer':
        return limits.can_create_customer;
      case 'send_otp':
        return limits.can_send_otp;
      case 'use_ai_summary':
        return limits.can_use_ai_summary;
      case 'use_blacklist':
        return limits.can_use_blacklist;
      case 'use_abandoned_cart':
        return limits.can_use_abandoned_cart;
      case 'use_fraud_check':
        return limits.can_use_fraud_check;
      case 'use_ai_chat':
        return limits.can_use_ai_chat;
      case 'use_ai_recommendations':
        return limits.can_use_ai_recommendations;
      case 'use_ai_risk_assessment':
        return limits.can_use_ai_risk_assessment;
      default:
        return true; // Default to allowed if action not specifically restricted
    }
  }

  return true;
}

/**
 * Get subscription usage percentage
 */
export function getUsagePercentage(subscription: SubscriptionStatus, type: 'stores' | 'orders' | 'customers' | 'otps'): number {
  if (!subscription.planLimits) return 0;

  const usage = subscription.planLimits[type];
  if (!usage || usage.limit === 0) return 0;

  return Math.round((usage.current / usage.limit) * 100);
}

/**
 * Check if usage is near limit (80% or more)
 */
export function isNearLimit(subscription: SubscriptionStatus, type: 'stores' | 'orders' | 'customers' | 'otps'): boolean {
  return getUsagePercentage(subscription, type) >= 80;
}

/**
 * Check if usage is at limit (100%)
 */
export function isAtLimit(subscription: SubscriptionStatus, type: 'stores' | 'orders' | 'customers' | 'otps'): boolean {
  return getUsagePercentage(subscription, type) >= 100;
} 