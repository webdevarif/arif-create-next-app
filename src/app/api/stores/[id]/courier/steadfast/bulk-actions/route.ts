import { NextRequest } from 'next/server';
import {
  createErrorResponse,
  createSuccessResponse,
  handleApiError,
  getCourierApiConfig,
  makeSteadfastRequest
} from '@/app/[locale]/lib/utils';
import { StoreService } from '@/app/[locale]/services/main';
import RESPONSE_CODE from '@/app/[locale]/lib/response-code';

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const storeId = parseInt(params.id, 10);
    if (isNaN(storeId)) {
      return createErrorResponse('Invalid store ID', RESPONSE_CODE.STORE_INVALID_ID, 400);
    }

    // Authenticate request
    const authResult = await StoreService.authenticateRequest(request, storeId);
    if (!authResult) {
      return createErrorResponse('Authentication required', RESPONSE_CODE.AUTHENTICATION_REQUIRED, 401);
    }

    // Parse request body
    let body;
    try {
      body = await request.json();
    } catch {
      return createErrorResponse('Invalid JSON in request body.', RESPONSE_CODE.ERROR, 400);
    }

    // Validate that body.data is an array and <= 500
    if (!body.data || !Array.isArray(body.data) || body.data.length === 0 || body.data.length > 500) {
      return createErrorResponse('data must be a non-empty array with a maximum of 500 items.', RESPONSE_CODE.ERROR, 400);
    }

    // Get courier API configuration
    let courierConfig;
    try {
      courierConfig = getCourierApiConfig('steadfast');
    } catch (error) {
      return createErrorResponse('Steadfast API credentials not configured', RESPONSE_CODE.ERROR, 500);
    }

    // Make request to Steadfast API
    const response = await makeSteadfastRequest('/create_order/bulk-order', { data: body.data }, courierConfig);

    if (!response.success) {
      return createErrorResponse(
        response.error || 'Failed to create bulk orders with Steadfast',
        RESPONSE_CODE.COURIER_BULK_ORDER_CREATED_FAILED,
        response.status || 500
      );
    }

    return createSuccessResponse({
      message: 'Bulk orders processed successfully',
      data: response.data?.data,
    });
  } catch (error) {
    return handleApiError(error, 'STEADFAST_BULK_CREATE_ORDER');
  }
}
