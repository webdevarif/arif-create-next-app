// POST /api/stores/[id]/courier/steadfast/check-balance - Check balance for a store
import { NextRequest } from 'next/server';
import {
  createErrorResponse,
  createSuccessResponse,
  handleApiError,
  validateSteadfastCredentials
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

    // Parse body for api_key and secret_key
    let api_key: string | undefined;
    let secret_key: string | undefined;
    try {
      const body = await request.json();
      api_key = body.api_key;
      secret_key = body.secret_key;
    } catch {
      // ignore if no body or invalid JSON
    }

    // Fallback to store credentials if not provided
    const store = await StoreService.getStoreById(storeId);
    if (!api_key) api_key = store?.steadfast_apikey || undefined;
    if (!secret_key) secret_key = store?.steadfast_secretkey || undefined;

    if (!api_key || !secret_key) {
      return createErrorResponse('Steadfast credentials not provided or configured', RESPONSE_CODE.ERROR, 400);
    }

    // Validate Steadfast credentials by checking balance
    const validation = await validateSteadfastCredentials({
      steadfast_apikey: api_key,
      steadfast_secretkey: secret_key
    });

    if (!validation.success) {
      return createErrorResponse(
        validation.error || 'Invalid Steadfast credentials',
        RESPONSE_CODE.ERROR,
        400
      );
    }

    return createSuccessResponse(
      { 
        balance: validation.balance,
        message: 'Steadfast credentials are valid'
      },
      RESPONSE_CODE.SUCCESS,
      200
    );
  } catch (error) {
    return handleApiError(error, 'CHECK_STEADFAST_BALANCE');
  }
} 