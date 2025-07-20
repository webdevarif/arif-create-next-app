'use server';

import { SubscriptionService } from '@/app/[locale]/services/subscription';
import { auth } from '@/app/[locale]/lib/auth';
import { PlanChangeRequestService } from '@/app/[locale]/services/planChangeRequest';
import { db } from '@/app/[locale]/lib/db';

export async function getSubscriptionData() {
  try {
    console.log('[getSubscriptionData] Starting subscription data fetch...');
    
    // Test database connection
    try {
      const testQuery = await db.$queryRaw`SELECT 1 as test`;
      console.log('[getSubscriptionData] Database connection test:', testQuery);
      
      // Test if subscription table exists
      const tableTest = await db.$queryRaw`SHOW TABLES LIKE 'subscriptions'`;
      console.log('[getSubscriptionData] Subscription table test:', tableTest);
      
      // Test if users table exists and has data
      const userCount = await db.user.count();
      console.log('[getSubscriptionData] Total users in database:', userCount);
    } catch (dbError) {
      console.error('[getSubscriptionData] Database connection failed:', dbError);
      return {
        plan: null,
        planLimits: null,
        paymentStatus: null,
        endDate: null,
        userAccountStatus: null,
      };
    }
    
    const session = await auth();
    console.log('[getSubscriptionData] Session:', session?.user?.id);
    console.log('[getSubscriptionData] Full session user:', session?.user);
    
    if (!session?.user?.id) {
      console.log('[getSubscriptionData] No session or user ID, returning null data');
      return {
        plan: null,
        planLimits: null,
        paymentStatus: null,
        endDate: null,
        userAccountStatus: null,
      };
    }

    const userId = parseInt(session.user.id);
    console.log('[getSubscriptionData] User ID:', userId);
    
    // Get complete subscription data including user account status
    const { subscription, userAccountStatus, subscriptionData } = await SubscriptionService.getCompleteSubscriptionData(userId);
    console.log('[getSubscriptionData] Complete data:', { subscription: !!subscription, userAccountStatus, subscriptionData });
    
    // If no subscription exists, create a default FREE subscription
    if (!subscription) {
      console.log('[getSubscriptionData] No subscription found, creating default FREE subscription...');
      const newSubscription = await SubscriptionService.createOrUpdateSubscription(
        userId, 
        'FREE', 
        'active'
      );
      console.log('[getSubscriptionData] Created default subscription:', newSubscription);
      
      // Get updated data after creating subscription
      const updatedData = await SubscriptionService.getCompleteSubscriptionData(userId);
      return {
        ...updatedData.subscriptionData,
        userAccountStatus: updatedData.userAccountStatus
      };
    }

    console.log('[getSubscriptionData] Returning result:', { ...subscriptionData, userAccountStatus });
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

export async function requestPlanChangeAction({ requestedPlan, requestType, reason, currentPlan, language }: { requestedPlan: string; requestType: 'upgrade' | 'downgrade'; reason?: string; currentPlan: string; language: 'en' | 'bn' }) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: 'Not authenticated' };
    }
    const userId = parseInt(session.user.id);
    const result = await PlanChangeRequestService.createRequest({
      userId,
      currentPlan,
      requestedPlan,
      requestType,
      reason,
      language,
    });
    
    // Serialize the result data if successful
    if (result.success && result.data) {
      const serializedData = {
        ...result.data,
        created_at: result.data.created_at ? new Date(result.data.created_at).toISOString() : null,
        processed_at: result.data.processed_at ? new Date(result.data.processed_at).toISOString() : null,
        updated_at: result.data.updated_at ? new Date(result.data.updated_at).toISOString() : null,
      };
      return { ...result, data: serializedData };
    }
    
    return result;
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
  }
}

export async function fetchLatestPlanRequestAction() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: 'Not authenticated' };
    }
    const userId = parseInt(session.user.id);
    const result = await PlanChangeRequestService.getUserRequests(userId);
    if (result.success && Array.isArray(result.data) && result.data.length > 0) {
      // Serialize the most recent request to convert Date objects to strings
      const request = result.data[0];
      const serializedRequest = {
        ...request,
        created_at: request.created_at ? new Date(request.created_at).toISOString() : null,
        processed_at: request.processed_at ? new Date(request.processed_at).toISOString() : null,
        updated_at: request.updated_at ? new Date(request.updated_at).toISOString() : null,
      };
      return { success: true, data: serializedRequest };
    }
    return { success: true, data: null };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
  }
} 

export async function fetchAllPlanRequestsAction({ status, requestType, page, limit }: { status?: string; requestType?: string; page?: number; limit?: number } = {}) {
  try {
    // You may want to add an admin check here
    const result = await PlanChangeRequestService.getAllRequests({ status, requestType, page, limit });
    return result;
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
  }
} 

export async function processPlanRequestAction({ requestId, status, adminNotes, endDate, paymentAmount, paymentMethod, transactionId, language }: { requestId: number; status: 'approved' | 'rejected'; adminNotes?: string; endDate?: string; paymentAmount?: number; paymentMethod?: string; transactionId?: string; language: 'en' | 'bn' }) {
  try {
    // You may want to add an admin check here
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: 'Not authenticated' };
    }
    const adminId = parseInt(session.user.id); // Use current user as admin for now
    const result = await PlanChangeRequestService.processRequest({
      requestId,
      adminId,
      status,
      adminNotes,
      paymentStatus: status === 'approved' ? 'completed' : undefined,
      paymentAmount: paymentAmount,
      paymentMethod: paymentMethod,
      transactionId: transactionId,
      language, // Use the passed language parameter
      // Optionally handle endDate in the backend if needed
    });
    return result;
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
  }
} 

export async function cancelPlanRequestAction(requestId: number) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: 'Not authenticated' };
    }
    const userId = parseInt(session.user.id);
    const result = await PlanChangeRequestService.cancelRequest(requestId, userId);
    
    // Serialize the result data if successful
    if (result.success && result.data) {
      const serializedData = {
        ...result.data,
        created_at: result.data.created_at ? new Date(result.data.created_at).toISOString() : null,
        processed_at: result.data.processed_at ? new Date(result.data.processed_at).toISOString() : null,
        updated_at: result.data.updated_at ? new Date(result.data.updated_at).toISOString() : null,
      };
      return { ...result, data: serializedData };
    }
    
    return result;
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
  }
} 