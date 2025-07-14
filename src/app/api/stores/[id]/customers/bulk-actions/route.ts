// /api/stores/[id]/customers/bulk-actions
import { NextRequest, NextResponse } from 'next/server';
import { CustomerService } from '@/app/[locale]/services/main';
import RESPONSE_CODE from '@/app/[locale]/lib/response-code';
import { authenticateApiRequest, createErrorResponse, createSuccessResponse, handleApiError } from '@/app/[locale]/lib/utils';

// DELETE /api/stores/[id]/customers/bulk-actions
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

        // Use the comprehensive authentication middleware
        const authResult = await authenticateApiRequest(request, storeId);
        if (!authResult.success) {
            return createErrorResponse(
                authResult.error || 'Authentication failed', 
                authResult.code || RESPONSE_CODE.AUTHENTICATION_REQUIRED, 
                authResult.status || 401
            );
        }
        
        // Parse JSON body for customer IDs
        const body = await request.json();
        const ids = Array.isArray(body.ids) ? body.ids : [];
        if (!ids.length) {
            return createErrorResponse(
                'No customer IDs provided',
                RESPONSE_CODE.CUSTOMER_BULK_DELETED_FAILED,
                400
            );
        }

        // Bulk delete
        const result = await CustomerService.deleteCustomersBulkByStoreId(ids, storeId);
        
        if (result.success) {
            return createSuccessResponse(
                { deletedCount: result.deletedCount },
                RESPONSE_CODE.CUSTOMER_BULK_DELETED_SUCCESS,
                200,
                `Successfully deleted ${result.deletedCount} customers`
            );
        } else {
            return createErrorResponse(
                result.error || 'Failed to delete customers',
                RESPONSE_CODE.CUSTOMER_BULK_DELETED_FAILED,
                400
            );
        }
    } catch (error) {
        return handleApiError(error, 'BULK_DELETE_CUSTOMERS');
    }
}