import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { OrderService } from "@/services/OrderService";
import { z } from "zod";
import { generateOrderId } from "@/lib/utils";
import { auth } from '@/lib/auth';
import { validateApiKey } from '@/lib/auth-api-key';
import { StoreService } from '@/services/StoreService';

// Define the schema for a single order in the bulk request
const orderSchema = z.object({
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

// Define the schema for the bulk order request body
const bulkOrderSchema = z.array(orderSchema);

export async function POST(req: Request) {
    try {
        const apiKey = req.headers.get("X-API-Key");

        if (!apiKey) {
            return NextResponse.json({ error: "API Key is required in X-API-Key header." }, { status: 401 });
        }

        const store = await db.stores.findUnique({
            where: { api_key: apiKey },
        });

        if (!store) {
            return NextResponse.json({ error: "Invalid API Key." }, { status: 401 });
        }

        const body = await req.json();

        // Validate the incoming array of orders
        const validationResult = bulkOrderSchema.safeParse(body);

        if (!validationResult.success) {
            return NextResponse.json({ error: "Invalid order data.", details: validationResult.error.flatten() }, { status:400 });
        }
        
        const ordersData = validationResult.data;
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

            // If authenticated by API key, ensure the storeId in the order matches the authenticated storeId
            if (storeIdFromAuth && storeId !== storeIdFromAuth) {
                failedOrdersInfo.push({ 
                    provided_order_id: orderData.order_id, 
                    error: "Store ID in order data does not match authenticated API key's store ID." 
                });
                continue;
            }

            // Verify that the user owns the store (if session-based) or the API key is valid for this store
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
            
            const result = await OrderService.createOrder(payload, store.id);
            creationResults.push(result);

            if (result.success && result.order) {
              createdOrdersInfo.push({ order_id: result.order.order_id, id: result.order.id });
            } else {
              failedOrdersInfo.push({ provided_order_id: orderData.order_id, error: result.error });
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

    } catch (error) {
        console.error("[API_BULK_CREATE_ORDER] Error:", error);
        return NextResponse.json({ error: "An unexpected error occurred." }, { status: 500 });
    }
}
