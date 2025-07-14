// GET /api/stores/[id]/courier/steadfast/track?trackingCode=xxx - Get delivery status by tracking code

import { NextRequest } from 'next/server';
import {
  createErrorResponse,
  createSuccessResponse,
  handleApiError
} from '@/app/[locale]/lib/utils';
import { StoreService } from '@/app/[locale]/services/main';
import RESPONSE_CODE from '@/app/[locale]/lib/response-code';
import { EXTERNAL_COURIER_URLS } from '@/app/[locale]/lib/routes';

// Helper to fetch Steadfast status by tracking code
async function fetchSteadfastStatusByTrackingCode(trackingCode: string) {
  // Use the direct Steadfast tracking URL
  const trackingUrl = `${EXTERNAL_COURIER_URLS.STEADFAST_TRACK}/${trackingCode}`;
  // const trackingUrl = `${EXTERNAL_COURIER_URLS.STEADFAST_TRACK}/943FE3186FF`;

  try {
    const response = await fetch(trackingUrl, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      },
    });
    
    return response;
  } catch (error) {
    throw new Error(`Failed to fetch tracking data: ${error}`);
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const storeId = parseInt(params.id, 10);
    const { searchParams } = new URL(request.url);
    const trackingCode = searchParams.get('trackingCode');

    if (isNaN(storeId) || !trackingCode) {
      return createErrorResponse(
        'Invalid store ID or tracking code',
        RESPONSE_CODE.STORE_INVALID_ID,
        400
      );
    }

    // Authenticate request and get store data
    const authResult = await StoreService.authenticateRequest(request, storeId);
    if (!authResult) {
      return createErrorResponse(
        'Authentication required',
        RESPONSE_CODE.AUTHENTICATION_REQUIRED,
        401
      );
    }

    // Call Steadfast public tracking API
    const response = await fetchSteadfastStatusByTrackingCode(trackingCode);
    const result = await response.json();

    console.log('[STEADFAST_TRACK] API response:', { status: response.status, result });

    if (!response.ok) {
      return createErrorResponse(
        result?.message || result?.error || 'Failed to fetch delivery status from Steadfast',
        RESPONSE_CODE.COURIER_TRACKING_FETCHED_FAILED,
        response.status
      );
    }

    // Check if the result contains an error status
    if (result && result.status && result.status !== 200) {
      let errorMessage = result.message || 'Failed to fetch tracking data';
      let errorCode = RESPONSE_CODE.COURIER_TRACKING_FETCHED_FAILED;
      
      if (result.status === 401) {
        errorMessage = 'Invalid Steadfast API credentials. Please check your API key and secret key in store settings.';
        errorCode = RESPONSE_CODE.UNAUTHORIZED;
      }
      
      return createErrorResponse(errorMessage, errorCode, result.status);
    }

    // Return the tracking data (should be in the format [consignmentDetails, events])
    return createSuccessResponse(result);
  } catch (error) {
    return handleApiError(error, 'STEADFAST_TRACK_BY_CODE');
  }
} 