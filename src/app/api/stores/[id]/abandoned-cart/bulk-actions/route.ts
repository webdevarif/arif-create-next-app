// src/app/api/stores/[id]/abandoned-cart/bulk-actions/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { AbandonedService, StoreService } from '@/app/[locale]/services/main';
import { SubscriptionService } from '@/app/[locale]/services/subscription';
import { createErrorResponse } from '@/app/[locale]/lib/utils';
import RESPONSE_CODE from '@/app/[locale]/lib/response-code';

// DELETE /api/stores/[id]/abandoned-cart/bulk-actions - Delete multiple abandoned carts
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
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

    const body = await request.json();
    const { ids } = body;

    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json(
        { error: 'Invalid request. IDs array is required.' },
        { status: 400 }
      );
    }

    const result = await AbandonedService.removeAbandonedBulk(ids, storeId);
    
    if (!result.success) {
      return NextResponse.json(
        { error: result.error || 'Failed to delete abandoned carts' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      message: `Successfully deleted ${result.deletedCount} abandoned cart(s)`,
      deletedCount: result.deletedCount
    });
  } catch (error) {
    console.error('Error deleting abandoned carts in bulk:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST /api/stores/[id]/abandoned-cart/bulk-actions - Bulk create/upsert abandoned carts or convert to orders
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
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

    const body = await request.json();
    const { items, action, ids } = body;

    // Handle convert to order action
    if (action === 'convert_to_order' && ids && Array.isArray(ids)) {
      const result = await AbandonedService.convertToOrderBulk(ids, storeId);
      
      if (result.success) {
        return NextResponse.json({
          success: true,
          results: result.results,
          summary: result.summary,
          message: `Successfully converted ${result.summary?.successful} abandoned cart(s) to order(s)`
        });
      } else {
        return NextResponse.json({
          success: false,
          error: result.error,
          code: result.code,
          cartsWithMissingFields: result.cartsWithMissingFields,
          results: result.results,
          message: 'Please provide missing information for the selected abandoned carts'
        }, { status: 400 });
      }
    }

    // Handle bulk create/upsert (existing functionality)
    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { error: 'Invalid request. items array is required.' },
        { status: 400 }
      );
    }

    const results = [];
    let created = 0, updated = 0, skipped = 0, errors = 0;

    for (const item of items) {
      const { phone, name, email, cart_data, status = 'pending' } = item;
      if (!phone || !cart_data) {
        results.push({ phone, error: 'Missing required fields' });
        errors++;
        continue;
      }
      // Check if exists
      const existing = await AbandonedService.getAbandonedByStore(storeId, { search: phone, limit: 1 });
      let existingCart = null;
      if (existing.success && existing.abandoned && existing.abandoned.length > 0) {
        existingCart = existing.abandoned.find((cart: any) => cart.phone === phone);
      }
      if (existingCart) {
        const isSame =
          existingCart.name === name &&
          existingCart.email === email &&
          existingCart.cart_data === cart_data &&
          existingCart.status === status;
        if (isSame) {
          results.push({ phone, action: 'skipped', abandoned: existingCart });
          skipped++;
        } else {
          const updateResult = await AbandonedService.updateAbandoned(existingCart.id, storeId, { name, email, cart_data, status });
          if (updateResult.success) {
            results.push({ phone, action: 'updated', abandoned: updateResult.abandoned });
            updated++;
          } else {
            results.push({ phone, error: updateResult.error || 'Failed to update' });
            errors++;
          }
        }
      } else {
        const createResult = await AbandonedService.addAbandoned({ phone, name, email, cart_data, status }, storeId);
        if (createResult.success) {
          results.push({ phone, action: 'created', abandoned: createResult.abandoned });
          created++;
        } else {
          results.push({ phone, error: createResult.error || 'Failed to create' });
          errors++;
        }
      }
    }

    return NextResponse.json({
      summary: { created, updated, skipped, errors },
      results
    });
  } catch (error) {
    console.error('Error in bulk actions:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}