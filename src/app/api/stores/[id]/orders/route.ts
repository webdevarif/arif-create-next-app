import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { auth } from '@/lib/auth';

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
    try {
        const session = await auth();
        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const storeId = parseInt(params.id);
        const userId = parseInt(session.user.id);

        // Verify user owns the store
        const store = await db.stores.findFirst({
            where: {
                id: storeId,
                owner_id: userId,
            },
        });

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