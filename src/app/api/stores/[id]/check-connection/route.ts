import { NextRequest, NextResponse } from 'next/server';
import { ConnectionService, StoreService } from '@/app/[locale]/services/main';
import { createErrorResponse, createSuccessResponse, handleApiError } from '@/app/[locale]/lib/utils';
import { auth } from '@/app/[locale]/lib/auth';
import RESPONSE_CODE from '@/app/[locale]/lib/response-code';

async function handleConnectionCheck(request: NextRequest, params: { id: string }) {
  try {
    const storeId = parseInt(params.id, 10);
    if (isNaN(storeId)) {
      return createErrorResponse(RESPONSE_CODE.STORE_INVALID_ID, 'Invalid store ID', 400);
    }

    // Authenticate request (supports both session and API key)
    const authResult = await StoreService.authenticateRequest(request, storeId);
    if (!authResult) {
      return createErrorResponse(RESPONSE_CODE.UNAUTHORIZED, 'Not authenticated', 401);
    }

    const result = await ConnectionService.checkStoreConnection(authResult.store, true);

    if (result.success) {
      return createSuccessResponse(result.data, 'Connection status checked successfully', 200);
    } else {
      return createErrorResponse(RESPONSE_CODE.CONNECTION_CHECK_FAILED, result.error || 'Failed to check connection', 500);
    }
  } catch (error) {
    return handleApiError(error, 'CHECK_CONNECTION');
  }
}

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  return handleConnectionCheck(request, params);
}

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  return handleConnectionCheck(request, params);
}