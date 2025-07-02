import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { StoreService } from '@/services/StoreService';
import RESPONSE_CODE from '@/lib/response-code';
import { validateApiKey } from '@/lib/auth-api-key';

export async function GET(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const session = await auth();
        const apiKey = request.headers.get('x-api-key');

        let ownerId;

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

        if (session?.user?.id) {
            ownerId = parseInt(session.user.id, 10);
        } else if (apiKey) {
            const validatedStore = await validateApiKey(apiKey);
            if (validatedStore && validatedStore.id === storeId) {
                ownerId = validatedStore.owner_id;
            } else {
                return NextResponse.json({ 
                    success: false,
                    code: RESPONSE_CODE.UNAUTHORIZED,
                    error: 'Invalid API key for this store.' 
                }, { status: 401 });
            }
        } else {
            return NextResponse.json({ 
                success: false,
                code: RESPONSE_CODE.UNAUTHORIZED,
                error: 'Authentication required.' 
            }, { status: 401 });
        }

        if (!ownerId) {
            return NextResponse.json({ 
                success: false,
                code: RESPONSE_CODE.UNAUTHORIZED,
                error: 'Could not determine owner from session or API key.' 
            }, { status: 401 });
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