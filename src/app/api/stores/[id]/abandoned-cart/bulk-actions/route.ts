// src/app/api/stores/[id]/abandoned-cart/bulk-actions/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { AbandonedService, StoreService } from '@/services/main';
import { createErrorResponse } from '@/lib/utils';
import RESPONSE_CODE from '@/lib/response-code';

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