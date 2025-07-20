import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/app/[locale]/lib/auth';
import { SubscriptionService } from '@/app/[locale]/services/subscription';
import { SUBSCRIPTION_PLANS } from '@/app/[locale]/lib/subscription-config';
import { createErrorResponse, createSuccessResponse } from '@/app/[locale]/lib/utils';
import RESPONSE_CODE from '@/app/[locale]/lib/response-code';

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const userId = Number(session.user.id);
    
    // Get user's subscription
    const subscription = await SubscriptionService.getUserSubscription(userId);
    
    // Determine payment status based on subscription
    let paymentStatus = null;
    if (subscription) {
      // Only set as PAID if there's a transaction_id (actual payment)
      if (subscription.status === 'active' && subscription.transaction_id) {
        paymentStatus = 'PAID';
      } else {
        // If no transaction_id, it means not paid yet, so keep as null
        paymentStatus = null;
      }
    }
    
    // Get plan limits based on subscription data, not session user plan
    const planName = subscription?.plan_name || 'FREE';
    const planLimits = SUBSCRIPTION_PLANS.find(plan => plan.handle === planName);
    
    return NextResponse.json({
      success: true,
      data: {
        plan: planName,
        planLimits: planLimits || null,
        paymentStatus: paymentStatus,
        endDate: subscription?.next_billing_at ? subscription.next_billing_at.toISOString() : null,
      }
    });
    
  } catch (error) {
    console.error('[Subscription API] Error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return createErrorResponse(
        'Authentication required',
        RESPONSE_CODE.AUTHENTICATION_REQUIRED,
        401
      );
    }

    const body = await request.json();
    const { planName, status = 'active' } = body;

    if (!planName) {
      return createErrorResponse(
        'Plan name is required',
        RESPONSE_CODE.ERROR,
        400
      );
    }

    const userId = Number(session.user.id);
    const subscription = await SubscriptionService.createOrUpdateSubscription(
      userId,
      planName,
      status
    );

    if (!subscription) {
      return createErrorResponse(
        'Failed to create subscription',
        RESPONSE_CODE.ERROR,
        500
      );
    }

    return createSuccessResponse(
      subscription,
      'Subscription created/updated successfully'
    );
  } catch (error) {
    console.error('[Subscription API] Error:', error);
    return createErrorResponse(
      'Failed to create subscription',
      RESPONSE_CODE.ERROR,
      500
    );
  }
} 