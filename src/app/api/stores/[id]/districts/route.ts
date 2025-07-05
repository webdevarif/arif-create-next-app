import { NextRequest, NextResponse } from 'next/server';
import { StoreService } from '@/services/main';
import RESPONSE_CODE from '@/lib/response-code';
import { authenticateApiRequest, createErrorResponse, createSuccessResponse, handleApiError } from '@/lib/utils';

export async function GET(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        console.log('[DISTRICTS_API] Request received for store ID:', params?.id);
        
        const storeId = params?.id ? parseInt(params.id) : NaN;
        if (!params?.id || isNaN(storeId)) {
            console.log('[DISTRICTS_API] Invalid store ID:', params?.id);
            return createErrorResponse(
                'Invalid store ID',
                RESPONSE_CODE.STORE_INVALID_ID,
                400
            );
        }

        console.log('[DISTRICTS_API] Authenticating request for store ID:', storeId);
        
        // Use the comprehensive authentication middleware
        const authResult = await authenticateApiRequest(request, storeId);
        if (!authResult.success) {
            console.log('[DISTRICTS_API] Authentication failed:', authResult.error);
            return createErrorResponse(
                authResult.error || 'Authentication failed', 
                authResult.code || RESPONSE_CODE.AUTHENTICATION_REQUIRED, 
                authResult.status || 401
            );
        }

        const store = authResult.store;
        if (!store) {
            console.log('[DISTRICTS_API] Store not found after authentication');
            return createErrorResponse(
                'Store not found',
                RESPONSE_CODE.STORE_NOT_FOUND,
                404
            );
        }

        console.log('[DISTRICTS_API] Store found:', { id: store.id, name: store.name, url: store.url });

        // Fetch districts from the store's API
        console.log('[DISTRICTS_API] Fetching districts from store API...');
        const result = await StoreService.getDistricts(store);

        console.log('[DISTRICTS_API] Districts result:', { 
            success: result.success, 
            districtsCount: result.districts?.length || 0,
            total: result.total,
            error: result.error 
        });

        if (!result.success) {
            console.log('[DISTRICTS_API] Failed to fetch districts:', result.error);
            return createErrorResponse(
                result.error || 'Failed to fetch districts',
                RESPONSE_CODE.DISTRICT_FETCH_FAILED,
                500
            );
        }

        // Extract districts from the result
        const districts = result.districts || [];
        const total = result.total || districts.length;

        console.log('[DISTRICTS_API] Returning districts:', { districtsCount: districts.length, total });

        return createSuccessResponse(
            {
                districts: districts,
                total: total,
            },
            RESPONSE_CODE.DISTRICT_FETCHED,
            200,
            'Districts fetched successfully'
        );

    } catch (error) {
        console.error('[DISTRICTS_API] Unexpected error:', error);
        return handleApiError(error, 'DISTRICTS_API');
    }
} 