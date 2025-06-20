import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { StoreService } from '@/services/StoreService';

export async function GET(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        // Check authentication
        const session = await auth();
        if (!session?.user?.id) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            );
        }

        const storeId = parseInt(params.id);
        const ownerId = parseInt(session.user.id, 10);
        if (isNaN(storeId)) {
            return NextResponse.json(
                { error: 'Invalid store ID' },
                { status: 400 }
            );
        }

        // Get the store from database
        const store = await StoreService.getStoreById(storeId, ownerId);

        if (!store) {
            return NextResponse.json(
                { error: 'Store not found' },
                { status: 404 }
            );
        }

        // Fetch districts from the store's API
        const result = await StoreService.getDistricts(store);

        if (!result.success) {
            return NextResponse.json(
                { error: result.error || 'Failed to fetch districts' },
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
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
} 