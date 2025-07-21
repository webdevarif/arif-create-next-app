'use server';

import { SubscriptionService } from '@/app/[locale]/services/subscription';
import { auth } from '@/app/[locale]/lib/auth';

export async function getSubscriptionData() {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return {
        plan: null,
        planLimits: null,
        paymentStatus: null,
        endDate: null,
        userAccountStatus: null,
      };
    }

    const userId = parseInt(session.user.id);
    
    // Get complete subscription data including user account status
    const { subscription, userAccountStatus, subscriptionData } = await SubscriptionService.getCompleteSubscriptionData(userId);
    
    // If no subscription exists, create a default FREE subscription
    if (!subscription) {
      const newSubscription = await SubscriptionService.createOrUpdateSubscription(
        userId, 
        'FREE', 
        'active'
      );
      
      // Get updated data after creating subscription
      const updatedData = await SubscriptionService.getCompleteSubscriptionData(userId);
      return {
        ...updatedData.subscriptionData,
        userAccountStatus: updatedData.userAccountStatus
      };
    }

    return {
      ...subscriptionData,
      userAccountStatus
    };
  } catch (error) {
    console.error('[getSubscriptionData] Error:', error);
    return {
      plan: null,
      planLimits: null,
      paymentStatus: null,
      endDate: null,
      userAccountStatus: null,
    };
  }
} 