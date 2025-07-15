import { NextRequest } from 'next/server';
import { StoreService } from '@/app/[locale]/services/main';
import RESPONSE_CODE from '@/app/[locale]/lib/response-code';
import {
  createErrorResponse,
  createSuccessResponse,
  handleApiError
} from '@/app/[locale]/lib/utils';


// GET STORE SETTINGS
export async function GET(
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
    const result = await StoreService.getStoreSettings(storeId);
    if (!result.success) {
      return createErrorResponse(
        result.error!,
        RESPONSE_CODE.STORE_SETTINGS_FETCH_FAILED,
        400
      );
    }

    return createSuccessResponse(
      result.data,
      RESPONSE_CODE.STORE_SETTINGS_FETCH_SUCCESS,
      200,
    );
  } catch (error) {
    return handleApiError(error, 'GET_STORE_SETTINGS');
  }
} 

// UPDATE STORE SETTINGS
export async function PUT(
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

    // Update store settings
    const result = await StoreService.updateStoreSettings(storeId, await request.json());
    if (!result.success) {
      return createErrorResponse(
        result.error!,
        RESPONSE_CODE.STORE_UPDATE_FAILED,
        400
      );
    }

    return createSuccessResponse(
      result.data,
      RESPONSE_CODE.STORE_UPDATE_SUCCESS,
      200,
    );
  } catch (error) {
    return handleApiError(error, 'UPDATE_STORE_SETTINGS');
  }
}