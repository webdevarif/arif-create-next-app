import { NextRequest } from 'next/server';
import { StoreService } from '@/app/[locale]/services/main';
import RESPONSE_CODE from '@/app/[locale]/lib/response-code';
import {
  createErrorResponse,
  createSuccessResponse,
  handleApiError
} from '@/app/[locale]/lib/utils';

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
    const authResult = await StoreService.authenticateRequest(request, storeId);
    if (!authResult) {
      return createErrorResponse(
        'Authentication required',
        RESPONSE_CODE.AUTHENTICATION_REQUIRED,
        401
      );
    }

    // Regenerate API key
    const result = await StoreService.regenerateApiKey(storeId, authResult.userId);
    if (!result.success) {
      return createErrorResponse(
        result.error!,
        RESPONSE_CODE.STORE_UPDATE_FAILED,
        400
      );
    }

    return createSuccessResponse(
      { api_key: result.store?.api_key },
      RESPONSE_CODE.STORE_UPDATE_SUCCESS,
      200,
      result.message
    );
  } catch (error) {
    return handleApiError(error, 'REGENERATE_API_KEY');
  }
} 