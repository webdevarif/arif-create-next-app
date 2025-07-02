import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { validateApiKey } from '@/lib/auth-api-key';
import { StoreService } from '@/services/StoreService';

// PATCH /api/stores/orders/courier - Update order courier information
export async function PATCH(request: NextRequest) {
  try {
    const session = await auth();
    const apiKey = request.headers.get('x-api-key');

    let ownerId: number | undefined;
    let finalStoreId: number | undefined;

    const body = await request.json();
    const { orderId, courierData, store_id: storeIdFromBody } = body;

    if (session?.user?.id) {
      ownerId = parseInt(session.user.id, 10);
      // For session-based authentication, store_id must be in the body
      if (!storeIdFromBody) {
        return NextResponse.json({ error: 'Store ID is required in body for session-based authentication.' }, { status: 400 });
      }
      finalStoreId = storeIdFromBody;
    } else if (apiKey) {
      const validatedStore = await validateApiKey(apiKey);
      if (validatedStore) {
        ownerId = validatedStore.owner_id;
        finalStoreId = validatedStore.id; // Store ID from the validated API key
        // If store_id is also provided in the body, it must match the API key's store ID
        if (storeIdFromBody && storeIdFromBody !== finalStoreId) {
          return NextResponse.json({ error: 'Store ID in body does not match API key\'s store.' }, { status: 400 });
        }
      } else {
        return NextResponse.json({ error: 'Invalid API key.' }, { status: 401 });
      }
    } else {
      return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
    }

    if (!ownerId || !finalStoreId) {
      return NextResponse.json({ error: 'Could not determine owner or store from session or API key.' }, { status: 401 });
    }

    // Verify store ownership
    const store = await StoreService.getStoreByIdAndOwnerId(finalStoreId, ownerId);
    if (!store) {
      return NextResponse.json({ error: 'Store not found or access denied.' }, { status: 403 });
    }

    if (!orderId || !courierData) {
      return NextResponse.json({ 
        error: 'Order ID and courier data are required' 
      }, { status: 400 });
    }

    // Update the order with courier information
    const updateData: any = {};
    if (courierData.courier_name === 'steadfast') {
      updateData.steadfast_status = courierData.status || 'Processing';
      updateData.steadfast_consignment_id = courierData.consignment_id;
      updateData.steadfast_tracking_code = courierData.tracking_code;
    } else if (courierData.courier_name === 'pathao') {
      updateData.pathao_status = courierData.status || 'Processing';
      updateData.pathao_consignment_id = courierData.consignment_id;
      updateData.pathao_tracking_code = courierData.tracking_code;
    }

    const updatedOrder = await db.orders.update({
      where: { id: orderId },
      data: updateData,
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