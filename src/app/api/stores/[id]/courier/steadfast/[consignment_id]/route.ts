// GET /api/stores/[id]/courier/steadfast/[consignment_id] - Get delivery status by consignment ID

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
// import types if needed from '@/types/core' or '@/types/main'

// Helper to fetch Steadfast status by consignment ID using centralized route
async function fetchSteadfastStatusByConsignmentId(consignmentId: string) {
  const config = getCourierApiConfig('steadfast');
  return makeSteadfastRequest(`/status_by_cid/${consignmentId}`, undefined, config, 'GET');
}

// GET /api/stores/[id]/courier/steadfast/[consignment_id] - Get delivery status by consignment ID
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string; consignment_id: string } }
) {
  try {
    const storeId = parseInt(params.id, 10);
    const consignmentId = params.consignment_id;
    if (isNaN(storeId) || !consignmentId) {
      return createErrorResponse(
        'Invalid store ID or consignment ID',
        RESPONSE_CODE.STORE_INVALID_ID,
        400
      );
    }

    // Authenticate request
    const authResult = await StoreService.authenticateRequest(request, storeId);
    if (!authResult) {
      return createErrorResponse(
        'Authentication required',
        RESPONSE_CODE.AUTHENTICATION_REQUIRED,
        401
      );
    }

    // Call Steadfast API
    const response = await fetchSteadfastStatusByConsignmentId(consignmentId);
    const result = await response.json();

    if (!response.ok) {
      return createErrorResponse(
        result?.error || 'Failed to fetch delivery status from Steadfast',
        RESPONSE_CODE.COURIER_TRACKING_FETCHED_FAILED,
        response.status
      );
    }

    // Always return as array for consistency
    return createSuccessResponse([result]);
  } catch (error) {
    return handleApiError(error, 'STEADFAST_STATUS_BY_CONSIGNMENT_ID');
  }
} 