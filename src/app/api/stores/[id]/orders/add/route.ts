// src/app/api/stores/[id]/orders/add/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { addOrderFormSchema } from '@/types/orderTypes';
import { OrderService } from '@/services/OrderService';
import { auth } from '@/lib/auth';
import { StoreService } from '@/services/StoreService';
import RESPONSE_CODE from '@/lib/response-code';
import { validateApiKey } from '@/lib/auth-api-key';

// POST
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth();
    const apiKey = request.headers.get('x-api-key');

    let ownerId;

    const storeId = parseInt(params.id);
    if (isNaN(storeId)) {
      return NextResponse.json({ 
        success: false, 
        code: RESPONSE_CODE.STORE_INVALID_ID, 
        error: 'Invalid store ID' 
      }, { status: 400 });
    }

    if (session?.user?.id) {
        ownerId = parseInt(session.user.id, 10);
    } else if (apiKey) {
        const validatedStore = await validateApiKey(apiKey);
        if (validatedStore && validatedStore.id === storeId) {
            ownerId = validatedStore.owner_id;
        } else {
            return NextResponse.json({ 
                success: false,
                code: RESPONSE_CODE.UNAUTHORIZED,
                error: 'Invalid API key for this store.' 
            }, { status: 401 });
        }
    } else {
        return NextResponse.json({ 
            success: false,
            code: RESPONSE_CODE.UNAUTHORIZED,
            error: 'Authentication required.' 
        }, { status: 401 });
    }

    if (!ownerId) {
        return NextResponse.json({ 
            success: false,
            code: RESPONSE_CODE.UNAUTHORIZED,
            error: 'Could not determine owner from session or API key.' 
        }, { status: 401 });
    }

    // Verify store ownership
    const store = await StoreService.getStoreByIdAndOwnerId(storeId, ownerId);
    if (!store) {
      return NextResponse.json({ 
        success: false, 
        code: RESPONSE_CODE.STORE_NOT_OWNER, 
        error: 'Store not found or access denied.' 
      }, { status: 404 });
    }

    const data = await request.json();
    // Validate input using your Zod schema
    const parsed = addOrderFormSchema.safeParse(data);
    if (!parsed.success) {
      return NextResponse.json({ 
        success: false, 
        code: RESPONSE_CODE.ORDER_ADDED_FAILED, 
        error: parsed.error.errors 
      }, { status: 400 });
    }
    const values = parsed.data;

    // Use OrderService to add the order with the store ID from URL
    const result = await OrderService.createOrder(values, storeId, request);
    if (result.success) {
      return NextResponse.json({ 
        success: true, 
        code: RESPONSE_CODE.ORDER_ADDED_SUCCESS, 
        message: result.message, 
        order: result.order 
      });
    } else {
      return NextResponse.json({ 
        success: false, 
        code: RESPONSE_CODE.ORDER_ADDED_FAILED, 
        error: result.error 
      }, { 
        status: 400 
      });
    }
  } catch (error) {
    return NextResponse.json({ 
      success: false, 
      code: RESPONSE_CODE.ORDER_ADDED_FAILED, 
      error: 'Failed to add order.' 
    }, { 
      status: 500 
    });
  }
}