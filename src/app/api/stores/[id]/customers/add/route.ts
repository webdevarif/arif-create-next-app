import { NextRequest, NextResponse } from 'next/server';
import { addCustomerFormSchema } from '@/types/customerTypes';
import { CustomerService } from '@/services/CustomerService';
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
    const parsed = addCustomerFormSchema.safeParse(data);
    if (!parsed.success) {
      return NextResponse.json({ 
        success: false, 
        code: RESPONSE_CODE.CUSTOMER_ADDED_FAILED, 
        error: parsed.error.errors 
      }, { status: 400 });
    }
    const values = parsed.data;

    // Use CustomerService to add the customer with the store ID from URL
    const now = new Date().toISOString();
    const result = await CustomerService.addCustomerByStoreId({
      ...values,
      last_name: values.last_name ?? "",
      store_id: storeId, // Use store ID from URL path
      date_created: now,
      last_order_date: null,
    }, storeId);
    if (result.success) {
      return NextResponse.json({ 
        success: true, 
        code: RESPONSE_CODE.CUSTOMER_ADDED_SUCCESS, 
        message: result.message, 
        customer: result.customer 
      });
    } else {
      return NextResponse.json({ 
        success: false, 
        code: result.code, 
        error: result.error 
      }, { 
        status: 400 
      });
    }
  } catch (error) {
    return NextResponse.json({ 
      success: false, 
      code: RESPONSE_CODE.CUSTOMER_ADDED_FAILED, 
      error: 'Failed to add customer.' 
    }, { 
      status: 500 
    });
  }
} 