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

    const limit = parseInt(searchParams.get("limit") || "20");
    const page = parseInt(searchParams.get("page") || "1");
    const skip = (page - 1) * limit;

    const [orders, total] = await Promise.all([
      db.orders.findMany({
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
          total_price: true,
          shipping_total: true,
          discount_total: true,
          billing_phone: true,
          billing_city: true,
          billing_address: true,
          billing_first_name: true,
          billing_last_name: true,
          order_items: true,
          subtotal: true,
          steadfast_status: true,
          pathao_status: true,
          origin: true,
          customers: {
            select: {
              name: true,
              phone: true,
              email: true
            }
          }
        },
        skip,
        take: limit,
      }),
      db.orders.count({ where: { store_id: parseInt(storeId) } }),
    ]);

    return NextResponse.json({ orders, total });
  } catch (error) {
    console.error("Error fetching orders:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch orders" },
      { status: 500 }
    );
  }
} 