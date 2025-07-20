// GET/PUT/DELETE/PATCH /api/stores/[id]/blacklist/[phone]
import { NextRequest, NextResponse } from 'next/server';
import { BlacklistService, StoreService } from '@/app/[locale]/services/main';
import { SubscriptionService } from '@/app/[locale]/services/subscription';
import RESPONSE_CODE from '@/app/[locale]/lib/response-code';
import {
  createErrorResponse,
  createSuccessResponse,
  handleApiError,
  parseAndValidateRequest
} from '@/app/[locale]/lib/utils';
import { updateBlacklistSchema } from '@/app/[locale]/types/schemas';

// GET - Get single blacklist
export async function GET(
  request: NextRequest, 
  { params }: { params: { id: string; phone: string } }
) {
  try {
    const storeId = parseInt(params.id, 10);
    const phone = params.phone;
    
    if (isNaN(storeId) || !phone) {
      return createErrorResponse(
        'Invalid store ID or phone',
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

    // Check subscription limits for blacklist feature
    const subscriptionLimits = await SubscriptionService.checkSubscriptionLimits(authResult.userId);
    if (!subscriptionLimits.can_use_blacklist) {
      return createErrorResponse(
        'Blacklist feature is not available in your current plan. Please upgrade to BASIC, PRO, or ENTERPRISE plan.',
        RESPONSE_CODE.SUBSCRIPTION_FEATURE_NOT_AVAILABLE,
        403
      );
    }

    // Get the blacklist using service
    const result = await BlacklistService.getBlacklist(phone, storeId);
    if (!result.success) {
      return createErrorResponse(
        result.error!,
        result.code || RESPONSE_CODE.BLACKLIST_NOT_FOUND,
        404
      );
    }

    return createSuccessResponse(
      { blacklist: result.blacklist },
      RESPONSE_CODE.SUCCESS,
      200
    );

  } catch (error) {
    return handleApiError(error, 'GET_BLACKLIST');
  }
}

// PUT - Update blacklist
export async function PUT(
  request: NextRequest, 
  { params }: { params: { id: string; phone: string } }
) {
  try {
    const storeId = parseInt(params.id, 10);
    const phone = params.phone;
    
    if (isNaN(storeId) || !phone) {
      return createErrorResponse(
        'Invalid store ID or phone',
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

    // Check subscription limits for blacklist feature
    const subscriptionLimits = await SubscriptionService.checkSubscriptionLimits(authResult.userId);
    if (!subscriptionLimits.can_use_blacklist) {
      return createErrorResponse(
        'Blacklist feature is not available in your current plan. Please upgrade to BASIC, PRO, or ENTERPRISE plan.',
        RESPONSE_CODE.SUBSCRIPTION_FEATURE_NOT_AVAILABLE,
        403
      );
    }

    // Parse and validate request body
    const validationResult = await parseAndValidateRequest(request, updateBlacklistSchema);
    if (!validationResult.success) {
      return createErrorResponse(
        validationResult.error!,
        RESPONSE_CODE.BLACKLIST_UPDATED_FAILED,
        validationResult.status!,
        validationResult.details
      );
    }
    const values = validationResult.data!;

    // Update blacklist using service
    const result = await BlacklistService.updateBlacklist(phone, storeId, values);
    if (!result.success) {
      return createErrorResponse(
        result.error!,
        result.code || RESPONSE_CODE.BLACKLIST_UPDATED_FAILED,
        400
      );
    }

    return createSuccessResponse(
      { blacklist: result.blacklist },
      RESPONSE_CODE.BLACKLIST_UPDATED_SUCCESS,
      200,
      'Blacklist updated successfully'
    );

  } catch (error) {
    return handleApiError(error, 'UPDATE_BLACKLIST');
  }
}

// DELETE - Remove from blacklist
export async function DELETE(
  request: NextRequest, 
  { params }: { params: { id: string; phone: string } }
) {
  try {
    const storeId = parseInt(params.id, 10);
    const phone = params.phone;
    
    if (isNaN(storeId) || !phone) {
      return createErrorResponse(
        'Invalid store ID or phone',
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

    // Check subscription limits for blacklist feature
    const subscriptionLimits = await SubscriptionService.checkSubscriptionLimits(authResult.userId);
    if (!subscriptionLimits.can_use_blacklist) {
      return createErrorResponse(
        'Blacklist feature is not available in your current plan. Please upgrade to BASIC, PRO, or ENTERPRISE plan.',
        RESPONSE_CODE.SUBSCRIPTION_FEATURE_NOT_AVAILABLE,
        403
      );
    }

    // Remove from blacklist using service
    const result = await BlacklistService.removeFromBlacklist(phone, storeId);
    if (!result.success) {
      return createErrorResponse(
        result.error!,
        result.code || RESPONSE_CODE.BLACKLIST_REMOVED_FAILED,
        400
      );
    }

    return createSuccessResponse(
      { message: 'Customer removed from blacklist successfully' },
      RESPONSE_CODE.BLACKLIST_REMOVED_SUCCESS,
      200,
      'Customer removed from blacklist successfully'
    );

  } catch (error) {
    return handleApiError(error, 'DELETE_BLACKLIST');
  }
}

// PATCH - Partial update blacklist
export async function PATCH(
  request: NextRequest, 
  { params }: { params: { id: string; phone: string } }
) {
  try {
    const storeId = parseInt(params.id, 10);
    const phone = params.phone;
    
    if (isNaN(storeId) || !phone) {
      return createErrorResponse(
        'Invalid store ID or phone',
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

    // Check subscription limits for blacklist feature
    const subscriptionLimits = await SubscriptionService.checkSubscriptionLimits(authResult.userId);
    if (!subscriptionLimits.can_use_blacklist) {
      return createErrorResponse(
        'Blacklist feature is not available in your current plan. Please upgrade to BASIC, PRO, or ENTERPRISE plan.',
        RESPONSE_CODE.SUBSCRIPTION_FEATURE_NOT_AVAILABLE,
        403
      );
    }

    // Parse and validate request body
    const validationResult = await parseAndValidateRequest(request, updateBlacklistSchema);
    if (!validationResult.success) {
      return createErrorResponse(
        validationResult.error!,
        RESPONSE_CODE.BLACKLIST_UPDATED_FAILED,
        validationResult.status!,
        validationResult.details
      );
    }
    const values = validationResult.data!;

    // Update blacklist using service (same as PUT but for partial updates)
    const result = await BlacklistService.updateBlacklist(phone, storeId, values);
    if (!result.success) {
      return createErrorResponse(
        result.error!,
        result.code || RESPONSE_CODE.BLACKLIST_UPDATED_FAILED,
        400
      );
    }

    return createSuccessResponse(
      { blacklist: result.blacklist },
      RESPONSE_CODE.BLACKLIST_UPDATED_SUCCESS,
      200,
      'Blacklist updated successfully'
    );

  } catch (error) {
    return handleApiError(error, 'PATCH_BLACKLIST');
  }
} 