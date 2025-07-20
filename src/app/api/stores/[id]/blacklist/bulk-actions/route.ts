import { NextRequest, NextResponse } from 'next/server';
import { BlacklistService, StoreService } from '@/app/[locale]/services/main';
import { SubscriptionService } from '@/app/[locale]/services/subscription';
import RESPONSE_CODE from '@/app/[locale]/lib/response-code';
import { createErrorResponse, createSuccessResponse, handleApiError } from '@/app/[locale]/lib/utils';

// DELETE /api/stores/[id]/blacklist/bulk-actions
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

        // Check subscription limits for blacklist feature
        const subscriptionLimits = await SubscriptionService.checkSubscriptionLimits(authResult.userId);
        if (!subscriptionLimits.can_use_blacklist) {
            return createErrorResponse(
                'Blacklist feature is not available in your current plan. Please upgrade to BASIC, PRO, or ENTERPRISE plan.',
                RESPONSE_CODE.SUBSCRIPTION_FEATURE_NOT_AVAILABLE,
                403
            );
        }
        
        // Parse JSON body for blacklist IDs
        const body = await request.json();
        const ids = Array.isArray(body.ids) ? body.ids : [];
        if (!ids.length) {
            return createErrorResponse(
                'No blacklist IDs provided',
                RESPONSE_CODE.BLACKLIST_BULK_IDS_REQUIRED,
                400
            );
        }

        // Bulk delete
        const result = await BlacklistService.removeBlacklistsBulk(ids, storeId);
        
        if (result.success) {
            return createSuccessResponse(
                { deletedCount: result.deletedCount },
                RESPONSE_CODE.BLACKLIST_BULK_REMOVED_SUCCESS,
                200,
                `Successfully removed ${result.deletedCount} blacklist entries`
            );
        } else {
            return createErrorResponse(
                result.error || 'Failed to remove blacklist entries',
                result.code || RESPONSE_CODE.BLACKLIST_BULK_REMOVED_FAILED,
                400
            );
        }
    } catch (error) {
        return handleApiError(error, 'BULK_DELETE_BLACKLISTS');
    }
} 