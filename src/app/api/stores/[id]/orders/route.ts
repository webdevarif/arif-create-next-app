// src/app/api/stores/[id]/orders/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { addOrderFormSchema } from '@/app/[locale]/types/schemas';
import { OrderService, StoreService } from '@/app/[locale]/services/main';
import { SubscriptionService } from '@/app/[locale]/services/subscription';
import RESPONSE_CODE from '@/app/[locale]/lib/response-code';
import {
  extractPaginationParams,
  createErrorResponse,
  createSuccessResponse,
  handleApiError,
  parseAndValidateRequest
} from '@/app/[locale]/lib/utils';
import { auth } from '@/app/[locale]/lib/auth';

// GET - List orders
export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
    try {
        const storeId = parseInt(params.id, 10);
        if (isNaN(storeId)) {
            return createErrorResponse(
                'Invalid store ID',
                'STORE_INVALID_ID',
                400
            );
        }

        // For dashboard requests, try session authentication first
        const session = await auth();
        let authResult = null;
        
        if (session?.user?.id) {
            const ownerId = parseInt(session.user.id, 10);
            const store = await StoreService.getStoreByIdAndOwnerId(storeId, ownerId);
            if (store) {
                authResult = { store, userId: ownerId };
            }
        }

        // Fallback to API key authentication for external requests
        if (!authResult) {
            authResult = await StoreService.authenticateRequest(request, storeId);
        }

        if (!authResult) {
            return createErrorResponse(
                'Authentication required',
                'AUTHENTICATION_REQUIRED',
                401
            );
        }

        // Check subscription limits for order creation
        const subscriptionLimits = await SubscriptionService.checkSubscriptionLimits(authResult.userId);
        if (!subscriptionLimits.can_create_order) {
            return createErrorResponse(
                'Order creation is not available in your current plan. Please upgrade your plan.',
                RESPONSE_CODE.SUBSCRIPTION_FEATURE_NOT_AVAILABLE,
                403
            );
        }

        // Extract pagination parameters
        const { page, limit, search } = extractPaginationParams(request);

        // Get orders using service
        const result = await OrderService.getOrdersByStore(storeId, {
            page,
            limit,
            search
        });

        if (!result.success) {
            return createErrorResponse(
                result.error!,
                result.code || RESPONSE_CODE.ORDER_FETCH_FAILED,
                400
            );
        }

        // Access the orders and total from the result (OrderService now returns them directly)
        const orders = result.orders || [];
        const total = result.total || 0;

        return NextResponse.json({
            success: true,
            orders,
            total,
            page,
            limit,
            code: RESPONSE_CODE.ORDER_FETCH_SUCCESS
        });

    } catch (error) {
        return handleApiError(error, 'GET_ORDERS');
    }
}

// POST - Create order
export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
    try {
        const storeId = parseInt(params.id, 10);
        if (isNaN(storeId)) {
            return createErrorResponse(
                'Invalid store ID',
                RESPONSE_CODE.STORE_INVALID_ID,
                400
            );
        }

        // For dashboard requests, try session authentication first
        const session = await auth();
        let authResult = null;
        
        if (session?.user?.id) {
            const ownerId = parseInt(session.user.id, 10);
            const store = await StoreService.getStoreByIdAndOwnerId(storeId, ownerId);
            if (store) {
                authResult = { store, userId: ownerId };
            }
        }

        // Fallback to API key authentication for external requests
        if (!authResult) {
            authResult = await StoreService.authenticateRequest(request, storeId);
        }

        if (!authResult) {
            return createErrorResponse(
                'Authentication required',
                RESPONSE_CODE.AUTHENTICATION_REQUIRED,
                401
            );
        }

        // Check subscription limits for order creation
        const subscriptionLimits = await SubscriptionService.checkSubscriptionLimits(authResult.userId);
        if (!subscriptionLimits.can_create_order) {
            return createErrorResponse(
                'Order creation is not available in your current plan. Please upgrade your plan.',
                RESPONSE_CODE.SUBSCRIPTION_FEATURE_NOT_AVAILABLE,
                403
            );
        }

        // Parse and validate request body
        const validationResult = await parseAndValidateRequest(request, addOrderFormSchema);
        if (!validationResult.success) {
            return createErrorResponse(
                validationResult.error!,
                RESPONSE_CODE.ORDER_ADDED_FAILED,
                validationResult.status!,
                validationResult.details
            );
        }
        const values = validationResult.data!;

        // Create order
        const result = await OrderService.createOrder(values, storeId, request);
        if (result.success) {
            return NextResponse.json({
                success: true,
                order: result.order,
                code: RESPONSE_CODE.ORDER_ADDED_SUCCESS,
                message: result.message
            });
        } else {
            return createErrorResponse(
                result.error!,
                RESPONSE_CODE.ORDER_ADDED_FAILED,
                400
            );
        }
    } catch (error) {
        return handleApiError(error, 'ORDER_CREATION');
    }
} 