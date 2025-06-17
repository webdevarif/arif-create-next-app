// api/orders/create
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const session = await auth();
    const body = await request.json();
    const apiKey = request.headers.get("X-API-Key");

    // Check if user is authenticated via session
    if (!session?.user) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    // If API key is provided, verify it matches the store
    if (apiKey) {
      const store = await db.stores.findFirst({
        where: {
          api_key: apiKey,
          is_active: true
        }
      });

      if (!store) {
        return NextResponse.json(
          { success: false, message: "Invalid API key or store inactive" },
          { status: 401 }
        );
      }
    }

    const order = await db.orders.create({
      data: {
        order_id: body.order_id,
        order_status: body.order_status,
        order_date: new Date(body.order_date),
        customer_name: body.customer_name,
        billing_address: body.billing_address,
        billing_city: body.billing_city,
        billing_phone: body.billing_phone,
        order_items: body.order_items,
        subtotal: body.subtotal,
        total_price: body.total_price,
        discount_total: body.discount_total,
        shipping_total: body.shipping_total,
        store_id: body.store_id,
        origin: "api",
      },
    });

    return NextResponse.json({
      success: true,
      data: order,
    });
  } catch (error) {
    console.error("Error creating order:", error);
    return NextResponse.json(
      { success: false, message: "Failed to create order" },
      { status: 500 }
    );
  }
}