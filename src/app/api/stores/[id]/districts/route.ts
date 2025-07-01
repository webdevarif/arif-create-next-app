import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { StoreService } from '@/services/StoreService';
import RESPONSE_CODE from '@/lib/response-code';

export async function GET(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        // Check authentication
        const session = await auth();
        if (!session?.user?.id) {
            return NextResponse.json(
                { 
                    success: false,
                    code: RESPONSE_CODE.UNAUTHORIZED,
                    error: 'Unauthorized' 
                },
                { status: 401 }
            );
        }

        const storeId = params?.id ? parseInt(params.id) : NaN;
        if (!params?.id || isNaN(storeId)) {
            return NextResponse.json(
                { 
                    success: false,
                    code: RESPONSE_CODE.STORE_INVALID_ID,
                    error: 'Invalid store ID' 
                },
                { status: 400 }
            );
        }

        // Get the store from database
        const store = await StoreService.getStoreById(storeId);

        if (!store) {
            return NextResponse.json(
                { 
                    success: false,
                    code: RESPONSE_CODE.STORE_NOT_FOUND,
                    error: 'Store not found' 
                },
                { status: 404 }
            );
        }

        // Fetch districts from the store's API
        const result = await StoreService.getDistricts(store, request);

        if (!result.success) {
            return NextResponse.json(
                { 
                    success: false,
                    code: RESPONSE_CODE.DISTRICT_FETCH_FAILED,
                    error: result.error || 'Failed to fetch districts' 
                },
                { status: 500 }
            );
        }

        return NextResponse.json({
            districts: result.districts || [],
            total: result.total || 0,
        });

    } catch (error) {
        console.error('[DISTRICTS_API] Error:', error);
        return NextResponse.json(
            { 
                success: false,
                code: RESPONSE_CODE.UNEXPECTED_ERROR,
                error: 'Internal server error' 
            },
            { status: 500 }
        );
    }
} 