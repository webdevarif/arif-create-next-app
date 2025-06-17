import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";

export async function GET(request: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const storeId = searchParams.get("storeId");

    if (!storeId) {
      return NextResponse.json(
        { success: false, message: "Store ID is required" },
        { status: 400 }
      );
    }

    const orders = await db.orders.findMany({
      where: {
        store_id: parseInt(storeId),
      },
      orderBy: {
        order_date: 'desc',
      },
      select: {
        id: true,
        order_id: true,
        order_date: true,
        order_status: true,
        customer_name: true,
        total_price: true,
        shipping_total: true,
        discount_total: true,
        billing_phone: true,
        billing_city: true,
        billing_address: true,
        order_items: true,
        subtotal: true,
        steadfast_status: true,
        pathao_status: true,
        origin: true,
      },
    });

    return NextResponse.json(orders);
  } catch (error) {
    console.error("Error fetching orders:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch orders" },
      { status: 500 }
    );
  }
} 