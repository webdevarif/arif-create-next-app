import { NextRequest, NextResponse } from 'next/server';
import { OrderService, StoreService } from '@/app/[locale]/services/main';
import RESPONSE_CODE from '@/app/[locale]/lib/response-code';
import {
  createErrorResponse,
  createSuccessResponse,
  handleApiError
} from '@/app/[locale]/lib/utils';

// GET - Get single order
export async function GET(
  request: NextRequest, 
  { params }: { params: { id: string; order_id: string } }
) {
  try {
    const storeId = parseInt(params.id, 10);
    const orderId = parseInt(params.order_id, 10);
    
    if (isNaN(storeId) || isNaN(orderId)) {
      return createErrorResponse(
        'Invalid store ID or order ID',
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

    // Get the order using service
    const result = await OrderService.getOrderById(orderId, storeId);
    if (!result.success) {
      return createErrorResponse(
        result.error!,
        result.code || RESPONSE_CODE.ORDER_NOT_FOUND,
        404
      );
    }

    return createSuccessResponse(
      { order: result.order },
      RESPONSE_CODE.SUCCESS,
      200
    );

  } catch (error) {
    return handleApiError(error, 'GET_ORDER');
  }
}

// PUT - Update order
export async function PUT(
  request: NextRequest, 
  { params }: { params: { id: string; order_id: string } }
) {
  try {
    const storeId = parseInt(params.id, 10);
    const orderId = parseInt(params.order_id, 10);
    
    if (isNaN(storeId) || isNaN(orderId)) {
      return createErrorResponse(
        'Invalid store ID or order ID',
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

    // Parse request body
    const body = await request.json();

    // Update order using service
    const result = await OrderService.updateOrder(orderId, storeId, body);
    if (!result.success) {
      return createErrorResponse(
        result.error!,
        result.code || RESPONSE_CODE.ORDER_UPDATED_FAILED,
        400
      );
    }

    return createSuccessResponse(
      { order: result.order },
      RESPONSE_CODE.ORDER_UPDATED_SUCCESS,
      200,
      'Order updated successfully'
    );

  } catch (error) {
    return handleApiError(error, 'UPDATE_ORDER');
  }
}

// DELETE - Delete order
export async function DELETE(
  request: NextRequest, 
  { params }: { params: { id: string; order_id: string } }
) {
  try {
    const storeId = parseInt(params.id, 10);
    const orderId = parseInt(params.order_id, 10);
    
    if (isNaN(storeId) || isNaN(orderId)) {
      return createErrorResponse(
        'Invalid store ID or order ID',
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

    // Delete order using service
    const result = await OrderService.deleteOrder(orderId, storeId, authResult.userId);
    if (!result.success) {
      return createErrorResponse(
        result.error!,
        result.code || RESPONSE_CODE.ORDER_DELETED_FAILED,
        400
      );
    }

    return createSuccessResponse(
      { message: 'Order deleted successfully' },
      RESPONSE_CODE.ORDER_DELETED_SUCCESS,
      200,
      'Order deleted successfully'
    );

  } catch (error) {
    return handleApiError(error, 'DELETE_ORDER');
  }
}

// PATCH - Partial update order
export async function PATCH(
  request: NextRequest, 
  { params }: { params: { id: string; order_id: string } }
) {
  try {
    const storeId = parseInt(params.id, 10);
    const orderId = parseInt(params.order_id, 10);
    
    if (isNaN(storeId) || isNaN(orderId)) {
      return createErrorResponse(
        'Invalid store ID or order ID',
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

    // Parse request body
    const body = await request.json();

    // Update order using service (same as PUT but for partial updates)
    const result = await OrderService.updateOrder(orderId, storeId, body);
    if (!result.success) {
      return createErrorResponse(
        result.error!,
        result.code || RESPONSE_CODE.ORDER_UPDATED_FAILED,
        400
      );
    }

    return createSuccessResponse(
      { order: result.order },
      RESPONSE_CODE.ORDER_UPDATED_SUCCESS,
      200,
      'Order updated successfully'
    );

  } catch (error) {
    return handleApiError(error, 'PATCH_ORDER');
  }
} 