'use server';

import { SubscriptionService } from '@/app/[locale]/services/subscription';
import { auth } from '@/app/[locale]/lib/auth';
import { PlanChangeRequestService } from '@/app/[locale]/services/planChangeRequest';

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
    const adminId = 1; // TODO: get from session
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