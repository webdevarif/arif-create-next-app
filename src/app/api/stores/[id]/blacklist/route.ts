// POST /api/stores/[id]/blacklist
import { NextRequest, NextResponse } from 'next/server';
import { BlacklistService, StoreService } from '@/app/[locale]/services/main';
import { SubscriptionService } from '@/app/[locale]/services/subscription';
import RESPONSE_CODE from '@/app/[locale]/lib/response-code';
import {
  extractPaginationParams,
  createErrorResponse,
  createSuccessResponse,
  handleApiError,
  parseAndValidateRequest
} from '@/app/[locale]/lib/utils';
import { addBlacklistSchema } from '@/app/[locale]/types/schemas';
import { auth } from '@/app/[locale]/lib/auth';

// GET - List blacklist
export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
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

        // Check subscription limits for blacklist feature
        const subscriptionLimits = await SubscriptionService.checkSubscriptionLimits(authResult.userId);
        if (!subscriptionLimits.can_use_blacklist) {
            return createErrorResponse(
                'Blacklist feature is not available in your current plan. Please upgrade to BASIC, PRO, or ENTERPRISE plan.',
                RESPONSE_CODE.SUBSCRIPTION_FEATURE_NOT_AVAILABLE,
                403
            );
        }

        // Extract pagination parameters
        const { page, limit, search } = extractPaginationParams(request);

        // Get blacklists using service
        const result = await BlacklistService.getBlacklistsByStore(storeId, {
            page,
            limit,
            search
        });

        if (!result.success) {
            return createErrorResponse(
                result.error!,
                result.code || RESPONSE_CODE.BLACKLIST_FETCH_FAILED,
                400
            );
        }

        // Access the blacklists and total from the result
        const blacklists = result.blacklists || [];
        const total = result.total || 0;

        return createSuccessResponse({
            blacklists,
            total,
            page,
            limit,
        });

    } catch (error) {
        return handleApiError(error, 'GET_BLACKLISTS');
    }
}

// POST - Add to blacklist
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
        const validationResult = await parseAndValidateRequest(request, addBlacklistSchema);
        if (!validationResult.success) {
            // Dynamically extract field info from the schema
            const shape = addBlacklistSchema.shape;
            const requiredFields = Object.entries(shape)
              .filter(([_, v]: any) => !(v.isOptional && v.isOptional()))
              .map(([k, v]: any) => ({
                name: k,
                type: v._def.typeName,
                example: v._def.example ?? undefined
              }));
            const optionalFields = Object.entries(shape)
              .filter(([_, v]: any) => v.isOptional && v.isOptional())
              .map(([k, v]: any) => ({
                name: k,
                type: v._def.typeName,
                example: v._def.example ?? undefined
              }));

            return createErrorResponse(
              "Validation failed. Required fields: " +
                requiredFields.map(f => `${f.name} (${f.type})`).join(", ") +
                (optionalFields.length
                  ? ". Optional fields: " +
                    optionalFields.map(f => `${f.name} (${f.type})`).join(", ")
                  : "") +
                ".",
              RESPONSE_CODE.BLACKLIST_ADDED_FAILED,
              validationResult.status!,
              {
                requiredFields,
                optionalFields,
                zodErrors: validationResult.details,
              }
            );
        }
        const values = validationResult.data!;

        // Add to blacklist
        const result = await BlacklistService.addToBlacklist(values, storeId);
        if (result.success) {
            return createSuccessResponse(
                { blacklist: result.blacklist },
                RESPONSE_CODE.BLACKLIST_ADDED_SUCCESS,
                200,
                'Customer added to blacklist successfully'
            );
        } else {
            return createErrorResponse(
                result.error!,
                result.code || RESPONSE_CODE.BLACKLIST_ADDED_FAILED,
                400
            );
        }
    } catch (error) {
        return handleApiError(error, 'ADD_BLACKLIST');
    }
} 