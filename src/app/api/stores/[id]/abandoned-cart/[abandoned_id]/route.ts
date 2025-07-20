// src/app/api/stores/[id]/abandoned-cart/[abandoned_id]/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { AbandonedService, StoreService } from '@/app/[locale]/services/main';
import { SubscriptionService } from '@/app/[locale]/services/subscription';
import { createErrorResponse } from '@/app/[locale]/lib/utils';
import RESPONSE_CODE from '@/app/[locale]/lib/response-code';

// GET /api/stores/[id]/abandoned-cart/[abandoned_id] - Get specific abandoned cart
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string; abandoned_id: string } }
) {
  try {
    const storeId = parseInt(params.id, 10);
    if (isNaN(storeId)) {
        return createErrorResponse(
            'Invalid store ID',
            RESPONSE_CODE.STORE_INVALID_ID,
            400
        );
    }

    // Authenticate request
    const authResult = await StoreService.authenticateRequest(request, storeId);
    if (!authResult) {
        return createErrorResponse(
            'Authentication required',
            RESPONSE_CODE.AUTHENTICATION_REQUIRED,
            401
        );
    }

    // Check subscription limits for abandoned cart feature
    const subscriptionLimits = await SubscriptionService.checkSubscriptionLimits(authResult.userId);
    if (!subscriptionLimits.can_use_abandoned_cart) {
        return createErrorResponse(
            'Abandoned cart feature is not available in your current plan. Please upgrade to BASIC, PRO, or ENTERPRISE plan.',
            RESPONSE_CODE.SUBSCRIPTION_FEATURE_NOT_AVAILABLE,
            403
        );
    }

    const abandonedId = parseInt(params.abandoned_id, 10);

    const result = await AbandonedService.getAbandonedByStore(storeId, { limit: 1, search: abandonedId.toString() });
    const abandoned = result.abandoned?.[0];
    
    if (!abandoned) {
      return NextResponse.json({ error: 'Abandoned cart not found' }, { status: 404 });
    }

    return NextResponse.json(abandoned);
  } catch (error) {
    console.error('Error fetching abandoned cart:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// PUT /api/stores/[id]/abandoned-cart/[abandoned_id] - Update abandoned cart
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string; abandoned_id: string } }
) {
  try {
    const storeId = parseInt(params.id, 10);
    if (isNaN(storeId)) {
        return createErrorResponse(
            'Invalid store ID',
            RESPONSE_CODE.STORE_INVALID_ID,
            400
        );
    }

    // Authenticate request
    const authResult = await StoreService.authenticateRequest(request, storeId);
    if (!authResult) {
        return createErrorResponse(
            'Authentication required',
            RESPONSE_CODE.AUTHENTICATION_REQUIRED,
            401
        );
    }

    // Check subscription limits for abandoned cart feature
    const subscriptionLimits = await SubscriptionService.checkSubscriptionLimits(authResult.userId);
    if (!subscriptionLimits.can_use_abandoned_cart) {
        return createErrorResponse(
            'Abandoned cart feature is not available in your current plan. Please upgrade to BASIC, PRO, or ENTERPRISE plan.',
            RESPONSE_CODE.SUBSCRIPTION_FEATURE_NOT_AVAILABLE,
            403
        );
    }

    const abandonedId = parseInt(params.abandoned_id, 10);
    const body = await request.json();

    const updated = await AbandonedService.updateAbandoned(abandonedId, storeId, body);
    
    if (!updated) {
      return NextResponse.json({ error: 'Abandoned cart not found' }, { status: 404 });
    }

    return NextResponse.json(updated);
  } catch (error) {
    console.error('Error updating abandoned cart:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// DELETE /api/stores/[id]/abandoned-cart/[abandoned_id] - Delete abandoned cart
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string; abandoned_id: string } }
) {
  try {
    const storeId = parseInt(params.id, 10);
    if (isNaN(storeId)) {
        return createErrorResponse(
            'Invalid store ID',
            RESPONSE_CODE.STORE_INVALID_ID,
            400
        );
    }

    // Authenticate request
    const authResult = await StoreService.authenticateRequest(request, storeId);
    if (!authResult) {
        return createErrorResponse(
            'Authentication required',
            RESPONSE_CODE.AUTHENTICATION_REQUIRED,
            401
        );
    }

    // Check subscription limits for abandoned cart feature
    const subscriptionLimits = await SubscriptionService.checkSubscriptionLimits(authResult.userId);
    if (!subscriptionLimits.can_use_abandoned_cart) {
        return createErrorResponse(
            'Abandoned cart feature is not available in your current plan. Please upgrade to BASIC, PRO, or ENTERPRISE plan.',
            RESPONSE_CODE.SUBSCRIPTION_FEATURE_NOT_AVAILABLE,
            403
        );
    }

    const abandonedId = parseInt(params.abandoned_id, 10);

    const deleted = await AbandonedService.removeAbandoned(abandonedId, storeId);
    
    if (!deleted) {
      return NextResponse.json({ error: 'Abandoned cart not found' }, { status: 404 });
    }

    return NextResponse.json({ message: 'Abandoned cart deleted successfully' });
  } catch (error) {
    console.error('Error deleting abandoned cart:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}