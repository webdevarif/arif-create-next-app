import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { db } from '@/lib/db';

// PATCH /api/stores/orders/courier - Update order courier information
export async function PATCH(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
    }

    const body = await request.json();
    const { orderId, courierData } = body;

    if (!orderId || !courierData) {
      return NextResponse.json({ 
        error: 'Order ID and courier data are required' 
      }, { status: 400 });
    }

    // Update the order with courier information
    const updatedOrder = await db.orders.update({
      where: { id: orderId },
      data: {
        ...(courierData.courier_name === 'steadfast' && {
          steadfast_status: courierData.status || 'Processing',
          steadfast_consignment_id: courierData.consignment_id,
          steadfast_tracking_code: courierData.tracking_code,
        }),
        ...(courierData.courier_name === 'pathao' && {
          pathao_status: courierData.status || 'Processing',
          pathao_consignment_id: courierData.consignment_id,
          pathao_tracking_code: courierData.tracking_code,
        }),
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Order courier information updated successfully',
      order: updatedOrder,
    });

  } catch (error) {
    console.error('[UPDATE_ORDER_COURIER] Error:', error);
    return NextResponse.json({ 
      error: 'An unexpected error occurred while updating order courier information.' 
    }, { status: 500 });
  }
} 