// POST /api/stores/[id]/courier/steadfast - Create single order
import { NextRequest } from 'next/server';
import { steadfastOrderSchema } from '@/app/[locale]/types/schemas';
import {
  parseAndValidateRequest,
  createErrorResponse,
  createSuccessResponse,
  handleApiError,
  getCourierApiConfig,
  makeSteadfastRequest
} from '@/app/[locale]/lib/utils';
import { StoreService, OrderService } from '@/app/[locale]/services/main';
import RESPONSE_CODE from '@/app/[locale]/lib/response-code';

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const storeId = parseInt(params.id, 10);
    if (isNaN(storeId)) {
      return createErrorResponse(
        'Invalid store ID',
        RESPONSE_CODE.STORE_INVALID_ID,
        400
      );
    }

    // Authenticate request
    console.log('[STEADFAST_API] Starting authentication for store:', storeId);
    const authResult = await StoreService.authenticateRequest(request, storeId);
    console.log('[STEADFAST_API] Authentication result:', authResult);
    if (!authResult) {
      console.log('[STEADFAST_API] Authentication failed - no auth result');
      return createErrorResponse(
        'Authentication required',
        RESPONSE_CODE.AUTHENTICATION_REQUIRED,
        401
      );
    }

    // Parse and validate request body
    const validationResult = await parseAndValidateRequest<typeof steadfastOrderSchema._type>(request, steadfastOrderSchema);
    if (!validationResult.success) {
      return createErrorResponse(
        'Validation failed',
        RESPONSE_CODE.ERROR,
        validationResult.status!,
        validationResult.details
      );
    }

    const body = validationResult.data!;

    // Get store credentials from authenticated store
    const store = authResult.store;
    if (!store.steadfast_apikey || !store.steadfast_secretkey) {
      return createErrorResponse(
        'Steadfast credentials not configured for this store',
        RESPONSE_CODE.ERROR,
        400
      );
    }

    // Create courier config using store credentials
    const courierConfig = {
      apiKey: store.steadfast_apikey,
      secretKey: store.steadfast_secretkey,
      baseUrl: process.env.STEADFAST_COURIER_BASE_URL,
      headers: {}
    };

    if (!courierConfig.baseUrl) {
      return createErrorResponse(
        'Steadfast API base URL not configured',
        RESPONSE_CODE.ERROR,
        500
      );
    }

    // Make request to Steadfast API
    console.log('[STEADFAST_API] Making request to Steadfast with config:', {
      baseUrl: courierConfig.baseUrl,
      endpoint: '/create_order',
      hasApiKey: !!courierConfig.apiKey,
      hasSecretKey: !!courierConfig.secretKey
    });
    
    const response = await makeSteadfastRequest('/create_order', body, courierConfig);
    console.log('[STEADFAST_API] Steadfast response status:', response.status);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.log('[STEADFAST_API] Steadfast error response:', errorText);
      return createErrorResponse(
        `Steadfast API error: ${response.status} - ${errorText}`,
        RESPONSE_CODE.COURIER_ORDER_CREATED_FAILED,
        response.status
      );
    }

    const result = await response.json();
    console.log('[STEADFAST_API] Steadfast success response:', result);

    // Update the order in the database with consignment information
    if (result?.consignment?.consignment_id) {
      try {
        // Try to get orderId from the request body
        const orderId = body.id || body.order_id;
        
        // DEBUG: Log the values being used for the update
        console.log('[STEADFAST_API] DEBUG - Update values:', {
          orderId,
          orderIdType: typeof orderId,
          storeId,
          storeIdType: typeof storeId,
          consignmentId: result.consignment.consignment_id,
          body: {
            id: body.id,
            order_id: body.order_id,
            invoice: body.invoice
          }
        });
        
        let updateResult;
        if (orderId) {
          console.log('[STEADFAST_API] DEBUG - Attempting update by order ID:', Number(orderId));
          updateResult = await OrderService.updateOrderCourierInfoById(
            Number(orderId),
            storeId,
            {
              steadfast_consignment_id: result.consignment.consignment_id.toString(),
              steadfast_status: result.consignment.status || 'created',
              steadfast_tracking_code: result.consignment.tracking_code || null
            }
          );
        } else {
          console.log('[STEADFAST_API] DEBUG - No order ID found, falling back to invoice:', body.invoice);
          // Fallback to invoice if orderId is not present
          updateResult = await OrderService.updateOrderCourierInfo(
            body.invoice,
            storeId,
            {
              steadfast_consignment_id: result.consignment.consignment_id.toString(),
              steadfast_status: result.consignment.status || 'created',
              steadfast_tracking_code: result.consignment.tracking_code || null
            }
          );
        }
        
        if (updateResult.success) {
          console.log('[STEADFAST_API] Order updated in database successfully');
        } else {
          console.error('[STEADFAST_API] Failed to update order in database:', updateResult.error);
          console.error('[STEADFAST_API] Update result details:', updateResult);
        }
      } catch (dbError) {
        console.error('[STEADFAST_API] Database update error:', dbError);
        // Don't fail the request if database update fails, just log it
      }
    }

    return createSuccessResponse({
      message: result?.message || 'Order created successfully',
      consignment: result?.consignment,
    });

  } catch (error) {
    return handleApiError(error, 'STEADFAST_CREATE_ORDER');
  }
} 