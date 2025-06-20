import { NextResponse, NextRequest } from 'next/server';
import { auth } from '@/lib/auth';
import { OrderService } from '@/services/OrderService';
import { StoreService } from '@/services/StoreService';

export async function GET(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
        }

        const storeId = parseInt(params.id, 10);
        const ownerId = parseInt(session.user.id, 10);

        // Verify that the user owns the store
        const store = await StoreService.getStoreById(storeId, ownerId);

        if (!store) {
            return NextResponse.json({ error: 'Store not found or access denied.' }, { status: 404 });
        }

        // Get query parameters
        const { searchParams } = new URL(request.url);
        const page = parseInt(searchParams.get('page') || '1', 10);
        const limit = parseInt(searchParams.get('limit') || '20', 10);
        const search = searchParams.get('search') || '';

        // Calculate pagination
        const skip = (page - 1) * limit;

        // Get orders from database with pagination and search
        const orders = await OrderService.getOrdersByStoreIdWithPagination(storeId, {
            page,
            limit,
            skip,
            search,
        });

        return NextResponse.json({
            orders: orders.data,
            total: orders.total,
            page,
            limit,
        });

    } catch (error) {
        console.error('Error fetching orders:', error);
        return NextResponse.json({ error: 'An internal error occurred.' }, { status: 500 });
    }
} 