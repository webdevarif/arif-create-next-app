import { NextRequest, NextResponse } from 'next/server';
import { OrderService, StoreService } from '@/app/[locale]/services/main';
import { SubscriptionService } from '@/app/[locale]/services/subscription';
import RESPONSE_CODE from '@/app/[locale]/lib/response-code';
import { createErrorResponse, createSuccessResponse, handleApiError } from '@/app/[locale]/lib/utils';

// DELETE /api/stores/[id]/orders/bulk-actions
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

        // Check subscription limits for order access
        const subscriptionLimits = await SubscriptionService.checkSubscriptionLimits(authResult.userId);
        if (!subscriptionLimits.can_create_order) {
            return createErrorResponse(
                'Order access is not available in your current plan. Please upgrade your plan.',
                RESPONSE_CODE.SUBSCRIPTION_FEATURE_NOT_AVAILABLE,
                403
            );
        }
        
        // Parse JSON body for order IDs
        const body = await request.json();
        const ids = Array.isArray(body.ids) ? body.ids : [];
        if (!ids.length) {
            return createErrorResponse(
                'No order IDs provided',
                RESPONSE_CODE.ORDER_BULK_IDS_REQUIRED,
                400
            );
        }

        // Bulk delete
        const result = await OrderService.deleteOrdersBulkByStoreId(ids, storeId, authResult.userId);
        
        if (result.success) {
            return createSuccessResponse(
                { deletedCount: result.deletedCount },
                RESPONSE_CODE.ORDER_BULK_DELETED_SUCCESS,
                200,
                `Successfully deleted ${result.deletedCount} orders`
            );
        } else {
            return createErrorResponse(
                result.error || 'Failed to delete orders',
                RESPONSE_CODE.ORDER_BULK_DELETED_FAILED,
                400
            );
        }
    } catch (error) {
        return handleApiError(error, 'BULK_DELETE_ORDERS');
    }
} 