import { NextRequest } from 'next/server';
import { auth } from '@/lib/auth';
import { SubscriptionService } from '@/services/subscription';
import { createErrorResponse, createSuccessResponse } from '@/lib/utils';
import RESPONSE_CODE from '@/lib/response-code';

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return createErrorResponse(
        'Authentication required',
        RESPONSE_CODE.AUTHENTICATION_REQUIRED,
        401
      );
    }

    const userId = Number(session.user.id);
    const subscription = await SubscriptionService.getUserSubscription(userId);
    const usage = await SubscriptionService.getSubscriptionUsage(userId);
    const limits = await SubscriptionService.checkSubscriptionLimits(userId);

    return createSuccessResponse({
      subscription,
      usage,
      limits
    }, 'Subscription data retrieved successfully');
  } catch (error) {
    console.error('[Subscription API] Error:', error);
    return createErrorResponse(
      'Failed to retrieve subscription data',
      RESPONSE_CODE.ERROR,
      500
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