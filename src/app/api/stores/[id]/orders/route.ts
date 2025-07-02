import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { StoreService } from '@/services/StoreService';
import { auth } from '@/lib/auth';
import { validateApiKey } from '@/lib/auth-api-key';

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
    try {
        const session = await auth();
        const apiKey = request.headers.get('x-api-key');

        let ownerId;

        const storeId = parseInt(params.id);
        if (isNaN(storeId)) {
            return NextResponse.json({ error: 'Invalid store ID.' }, { status: 400 });
        }

        if (session?.user?.id) {
            ownerId = parseInt(session.user.id, 10);
        } else if (apiKey) {
            const validatedStore = await validateApiKey(apiKey);
            if (validatedStore && validatedStore.id === storeId) {
                ownerId = validatedStore.owner_id;
            } else {
                return NextResponse.json({ error: 'Invalid API key for this store.' }, { status: 401 });
            }
        } else {
            return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
        }

        if (!ownerId) {
            return NextResponse.json({ error: 'Could not determine owner from session or API key.' }, { status: 401 });
        }

        // Verify user owns the store
        const store = await StoreService.getStoreByIdAndOwnerId(storeId, ownerId);

        if (!store) {
            return NextResponse.json({ error: 'Store not found or access denied' }, { status: 404 });
        }

        const { searchParams } = new URL(request.url);
        const page = parseInt(searchParams.get('page') || '1');
        const limit = parseInt(searchParams.get('limit') || '20');
        const search = searchParams.get('q') || '';

        const whereClause: any = {
            store_id: storeId,
        };

        if (search) {
            whereClause.OR = [
                { billing_phone: { contains: search } },
                { billing_first_name: { contains: search } },
                { billing_last_name: { contains: search } },
                { order_id: { contains: search } },
            ];
        }

        const [orders, total] = await db.$transaction([
            db.orders.findMany({
                where: whereClause,
                include: {
                    customers: true, // Include the related customer data
                },
                orderBy: {
                    order_date: 'desc',
                },
                skip: (page - 1) * limit,
                take: limit,
            }),
            db.orders.count({ where: whereClause }),
        ]);

        return NextResponse.json({
            orders,
            total,
            page,
            limit,
        });

    } catch (error) {
        console.error("Error fetching orders:", error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
} 