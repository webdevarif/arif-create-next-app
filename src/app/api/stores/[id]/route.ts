// src/app/api/stores/[id]/route.ts

import { NextRequest, NextResponse } from "next/server";
import { StoreService } from "@/app/[locale]/services/main";
import RESPONSE_CODE from '@/app/[locale]/lib/response-code';
import {
  createErrorResponse,
  createSuccessResponse,
  handleApiError,
  parseAndValidateRequest
} from '@/app/[locale]/lib/utils';
import { auth } from '@/app/[locale]/lib/auth';

// GET store by ID
export async function GET(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const storeId = parseInt(params.id, 10);
        if (isNaN(storeId)) {
            return createErrorResponse('Invalid store ID', RESPONSE_CODE.STORE_INVALID_ID, 400);
        }

        // For dashboard requests, try session authentication first
        const session = await auth();
        if (session?.user?.id) {
            const ownerId = parseInt(session.user.id, 10);
            const store = await StoreService.getStoreByIdAndOwnerId(storeId, ownerId);
            if (store) {
                // Include API key for dashboard use
                return createSuccessResponse({ 
                    store: {
                        ...store,
                        api_key: store.api_key // Ensure API key is included
                    }
                });
            }
        }

        // Fallback to API key authentication for external requests
        const authResult = await StoreService.authenticateRequest(request, storeId);
        if (!authResult) {
            return createErrorResponse(
                'Authentication required',
                RESPONSE_CODE.AUTHENTICATION_REQUIRED,
                401
            );
        }

        // Get store details
        const store = await StoreService.getStoreById(storeId);
        if (!store) {
            return createErrorResponse(
                'Store not found',
                RESPONSE_CODE.STORE_NOT_FOUND,
                404
            );
        }

        return createSuccessResponse({ store });
    } catch (error) {
        return handleApiError(error, 'GET_STORE');
    }
}

// PUT update store
export async function PUT(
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
            return createErrorResponse(
                'Authentication required',
                RESPONSE_CODE.AUTHENTICATION_REQUIRED,
                401
            );
        }

        // Parse request body
        let body;
        try {
            body = await request.json();
        } catch (error) {
            return createErrorResponse('Invalid JSON in request body.', RESPONSE_CODE.ERROR, 400);
        }

        // Validate allowed fields for update
        const allowedFields = [
            'name', 'url', 'is_verified', 'is_active',
            // Steadfast Configuration
            'steadfast_apikey', 'steadfast_secretkey',
            // Pathao Configuration
            'pathao_client_id', 'pathao_client_secret', 'pathao_grant_type', 
            'pathao_username', 'pathao_password'
        ];

        const filteredBody: any = {};
        for (const field of allowedFields) {
            if (body.hasOwnProperty(field)) {
                filteredBody[field] = body[field];
            }
        }

        // Update store
        const result = await StoreService.updateStore(storeId, filteredBody, authResult.userId);
        if (!result.success) {
            return createErrorResponse(
                result.error!,
                RESPONSE_CODE.STORE_UPDATE_FAILED,
                400
            );
        }

        return createSuccessResponse(
            { store: result.store },
            RESPONSE_CODE.STORE_UPDATE_SUCCESS,
            200,
            result.message
        );
    } catch (error) {
        return handleApiError(error, 'UPDATE_STORE');
    }
}

// DELETE store
export async function DELETE(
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
            return createErrorResponse(
                'Authentication required',
                RESPONSE_CODE.AUTHENTICATION_REQUIRED,
                401
            );
        }

        // Delete store
        const result = await StoreService.deleteStore(storeId, authResult.userId);
        if (!result.success) {
            return createErrorResponse(
                result.error!,
                RESPONSE_CODE.STORE_DELETION_FAILED,
                400
            );
        }

        return createSuccessResponse(
            { message: result.message },
            RESPONSE_CODE.STORE_DELETION_SUCCESS,
            200
        );
    } catch (error) {
        return handleApiError(error, 'DELETE_STORE');
    }
}
