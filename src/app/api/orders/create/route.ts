// api/orders/create
import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const apiKey = request.headers.get("X-API-Key")

    if (!apiKey) {
      return NextResponse.json(
        { success: false, message: "API key is required" },
        { status: 401 }
      )
    }

    // Get store from API key
    const store = await db.stores.findFirst({
      where: {
        api_key: apiKey,
        is_active: true
      }
    })

    if (!store) {
      return NextResponse.json(
        { success: false, message: "Invalid API key or store inactive" },
        { status: 401 }
      )
    }

    const order = await db.orders.create({
      data: {
        order_id: body.order_id,
        order_status: body.order_status,
        total_price: parseFloat(body.total_price),
        order_items: body.order_items,
        billing_address: body.billing_address_1,
        billing_district: body.billing_district,
        phone: body.phone,
        product_name: body.product_name,
        store_id: store.id,
        order_date: new Date(),
        origin: "api",
      },
    })

    return NextResponse.json({
      success: true,
      data: order,
    })
  } catch (error) {
    console.error("Error creating order:", error)
    return NextResponse.json(
      { success: false, message: "Failed to create order" },
      { status: 500 }
    )
  }
}