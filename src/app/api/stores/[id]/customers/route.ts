import { NextResponse, NextRequest } from 'next/server';
import { auth } from '@/lib/auth';
import { StoreService } from '@/services/StoreService';
import { CustomerService } from '@/services/CustomerService';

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

        if (isNaN(storeId)) {
            return NextResponse.json({ error: 'Invalid store ID.' }, { status: 400 });
        }

        // Get search query from URL
        const { searchParams } = new URL(request.url);
        const query = searchParams.get('q') || '';
        const limit = parseInt(searchParams.get('limit') || '10', 10);

        // 1. Get store details to retrieve URL and API key
        const store = await StoreService.getStoreById(storeId, ownerId);
        if (!store) {
            return NextResponse.json({ error: 'Store not found or access denied.' }, { status: 404 });
        }

        // 2. Use CustomerService to search for customers in the external store
        const customerResult = await CustomerService.searchCustomers(store, query, limit);

        if (!customerResult.success) {
            return NextResponse.json({ error: customerResult.error }, { status: 400 });
        }

        return NextResponse.json(customerResult);

    } catch (error) {
        console.error('[API_SEARCH_CUSTOMERS] Error:', error);
        return NextResponse.json({ error: 'An unexpected error occurred.' }, { status: 500 });
    }
} 