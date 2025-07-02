// src/app/api/stores/orders/add/route.ts
import { NextResponse, NextRequest } from 'next/server';
import { auth } from '@/lib/auth';
import { OrderService } from '@/services/OrderService';
import { OrderData } from '@/types/orderTypes';
import { StoreService } from '@/services/StoreService';
import { z } from "zod";
import { generateOrderId } from "@/lib/utils";
import { validateApiKey } from '@/lib/auth-api-key';

// Schema for single order
const singleOrderSchema = z.object({
  order_id: z.string().optional(),
  customer_id: z.number().optional().nullable(),
  billing_first_name: z.string().min(1, "First name is required."),
  billing_last_name: z.string().optional(),
  billing_address: z.string().min(1, "Billing address is required."),
  billing_city: z.string().min(1, "Billing city is required."),
  billing_phone: z.string().min(1, "Billing phone is required."),
  order_items: z.array(z.object({
    name: z.string(),
    quantity: z.number(),
    price: z.number(),
    sku: z.string().optional(),
  })).min(1, "Order must have at least one item."),
  subtotal: z.number().min(0),
  total_price: z.number().min(0),
  discount_total: z.number().optional().default(0),
  shipping_total: z.number().optional().default(0),
  order_status: z.string().optional().default("processing"),
  origin: z.string().optional().default("api"),
});

// Schema for bulk orders
const bulkOrderSchema = z.array(singleOrderSchema);

// Schema for the request body (can be single order or array of orders)
const requestSchema = z.union([singleOrderSchema, bulkOrderSchema]);

export async function POST(request: NextRequest) {
    try {
        const session = await auth();
        const apiKey = request.headers.get('x-api-key');

        let ownerId: number | undefined;

        if (session?.user?.id) {
            ownerId = parseInt(session.user.id, 10);
        } else if (apiKey) {
            const validatedStore = await validateApiKey(apiKey);
            if (validatedStore) {
                ownerId = validatedStore.owner_id;
            } else {
                return NextResponse.json({ error: 'Invalid API key.' }, { status: 401 });
            }
        } else {
            return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
        }

        if (!ownerId) {
            return NextResponse.json({ error: 'Could not determine owner from session or API key.' }, { status: 401 });
        }
        const body = await request.json();

        // Validate the request body
        const validationResult = requestSchema.safeParse(body);

        if (!validationResult.success) {
            return NextResponse.json({ 
                error: "Invalid order data.", 
                details: validationResult.error.flatten() 
            }, { status: 400 });
        }

        const ordersData = validationResult.data;
        const isBulk = Array.isArray(ordersData);

        if (isBulk) {
            // Handle bulk order creation
            return await handleBulkOrders(ordersData, ownerId, request);
        } else {
            // Handle single order creation
            return await handleSingleOrder(ordersData, ownerId, request);
        }

    } catch (error) {
        console.error('Error in add order route:', error);
        if (error instanceof SyntaxError) {
             return NextResponse.json({ error: 'Invalid JSON in request body.' }, { status: 400 });
        }
        return NextResponse.json({ error: 'An internal error occurred.' }, { status: 500 });
    }
}

async function handleSingleOrder(orderData: any, ownerId: number, request: NextRequest) {
    // For single order, we need to determine the store from the request
    // This could be from query params, headers, or the order data itself
    const storeId = orderData.store_id;
    
    if (!storeId) {
        return NextResponse.json({ error: 'Store ID is required for single order creation.' }, { status: 400 });
    }

    // Verify that the user owns the store
    const store = await StoreService.getStoreByIdAndOwnerId(storeId, ownerId);

    if (!store) {
        return NextResponse.json({ error: 'Store not found or access denied.' }, { status: 404 });
    }

    const payload = {
        ...orderData,
        order_id: orderData.order_id || generateOrderId(),
        order_date: new Date(),
        order_items: JSON.stringify(orderData.order_items),
    };

    const result = await OrderService.createOrder(payload, storeId, request);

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
}

async function handleBulkOrders(ordersData: any[], ownerId: number, request: NextRequest) {
    const creationResults = [];
    const createdOrdersInfo = [];
    const failedOrdersInfo = [];

    for (const orderData of ordersData) {
        const storeId = orderData.store_id;
        
        if (!storeId) {
            failedOrdersInfo.push({ 
                provided_order_id: orderData.order_id, 
                error: "Store ID is required for each order." 
            });
            continue;
        }

        // Verify that the user owns the store
        const store = await StoreService.getStoreByIdAndOwnerId(storeId, ownerId);

        if (!store) {
            failedOrdersInfo.push({ 
                provided_order_id: orderData.order_id, 
                error: "Store not found or access denied." 
            });
            continue;
        }

        const payload = {
            ...orderData,
            order_id: orderData.order_id || generateOrderId(),
            order_date: new Date(),
            order_items: JSON.stringify(orderData.order_items),
        };
        
        const result = await OrderService.createOrder(payload, storeId, request);
        creationResults.push(result);

        if (result.success && result.order) {
            createdOrdersInfo.push({ 
                order_id: result.order.order_id, 
                id: result.order.id 
            });
        } else {
            failedOrdersInfo.push({ 
                provided_order_id: orderData.order_id, 
                error: result.error 
            });
        }
    }

    const successfulCount = createdOrdersInfo.length;
    const failedCount = failedOrdersInfo.length;

    return NextResponse.json({
        message: "Bulk order processing complete.",
        successful_count: successfulCount,
        failed_count: failedCount,
        successful_orders: createdOrdersInfo,
        failed_orders: failedOrdersInfo,
    }, { status: 201 });
}
