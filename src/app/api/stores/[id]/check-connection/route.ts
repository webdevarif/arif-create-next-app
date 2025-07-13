import { NextRequest, NextResponse } from 'next/server';
import { ConnectionService, StoreService } from '@/app/[locale]/services/main';
import { createErrorResponse, createSuccessResponse, handleApiError } from '@/lib/utils';
import { auth } from '@/lib/auth';
import RESPONSE_CODE from '@/lib/response-code';

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return createErrorResponse(RESPONSE_CODE.UNAUTHORIZED, 'Not authenticated', 401);
    }

    const storeId = parseInt(params.id, 10);
    const store = await StoreService.getStoreByIdAndOwnerId(storeId, parseInt(session.user.id, 10));

    if (!store) {
      return createErrorResponse(RESPONSE_CODE.STORE_NOT_FOUND, 'Store not found or access denied', 404);
    }

    const result = await ConnectionService.checkStoreConnection(store, true);

    if (result.success) {
      return createSuccessResponse(result.data, 'Connection status checked successfully', 200);
    } else {
      return createErrorResponse(RESPONSE_CODE.CONNECTION_CHECK_FAILED, result.error || 'Failed to check connection', 500);
    }
  } catch (error) {
    return handleApiError(error, 'CHECK_CONNECTION');
  }
}