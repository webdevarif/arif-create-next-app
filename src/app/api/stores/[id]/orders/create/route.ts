// src/app/api/stores/[id]/orders/create/route.ts

import { NextResponse, NextRequest } from 'next/server';
import { auth } from '@/lib/auth';
import { OrderService } from '@/services/OrderService';
import { OrderData } from '@/types/orderTypes';
import { StoreService } from '@/services/StoreService';

export async function POST(
    request: NextRequest,
    { params }: { params: { id:string } }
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
        
        const body: Partial<OrderData> = await request.json();

        // Ensure required fields are present
        if (!body.order_id || !body.billing_address || !body.billing_city || !body.billing_phone || !body.total_price) {
            return NextResponse.json({ 
                error: 'Missing required fields: order_id, billing_address, billing_city, billing_phone, total_price' 
            }, { status: 400 });
        }

        const result = await OrderService.createOrder(body, storeId, request);

        if (result.success) {
            return NextResponse.json({
                success: true,
                data: {
                    id: result.order?.id,
                    order_id: result.order?.order_id,
                    order_status: result.order?.order_status,
                    created_at: result.order?.created_at,
                    origin: result.order?.origin,
                    device_type: result.order?.device_type,
                },
            }, { status: 201 });
        } else {
            return NextResponse.json({ 
                success: false,
                message: result.error,
                existing_order: result.order
            }, { status: 409 });
        }

    } catch (error) {
        console.error('Error creating order:', error);
        if (error instanceof SyntaxError) {
             return NextResponse.json({ error: 'Invalid JSON in request body.' }, { status: 400 });
        }
        return NextResponse.json({ error: 'An internal error occurred.' }, { status: 500 });
    }
} 