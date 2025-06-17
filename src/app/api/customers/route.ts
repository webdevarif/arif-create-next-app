// /api/customers/route.ts
import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const storeId = searchParams.get('storeId');
    if (!storeId) {
      return NextResponse.json({ success: false, message: 'Missing storeId' }, { status: 400 });
    }
    // Get all orders for this store
    const orders = await db.orders.findMany({
      where: { store_id: parseInt(storeId) },
      select: {
        customer_name: true,
        customer_email: true,
        order_id: true,
      },
    });
    // Aggregate unique customers by email
    const uniqueMap = new Map();
    for (const order of orders) {
      const key = order.customer_email;
      if (!key) continue;
      if (!uniqueMap.has(key)) {
        uniqueMap.set(key, order);
      }
    }
    const customers = Array.from(uniqueMap.values());
    return NextResponse.json({ success: true, data: customers });
  } catch (error) {
    console.error('Error fetching customers:', error);
    return NextResponse.json({ success: false, message: 'Failed to fetch customers' }, { status: 500 });
  }
}