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
        order_items: true,
      },
    });
    // Aggregate unique products by name or SKU
    const productMap = new Map();
    for (const order of orders) {
      if (!order.order_items) continue;
      let items: any[] = [];
      try {
        items = JSON.parse(order.order_items);
      } catch {}
      for (const item of items) {
        const key = item.sku || item.name;
        if (!key) continue;
        if (!productMap.has(key)) {
          productMap.set(key, item);
        }
      }
    }
    const products = Array.from(productMap.values());
    return NextResponse.json({ success: true, data: products });
  } catch (error) {
    console.error('Error fetching products:', error);
    return NextResponse.json({ success: false, message: 'Failed to fetch products' }, { status: 500 });
  }
} 