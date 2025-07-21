// src/app/api/stores/[id]/abandoned-cart/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { AbandonedService, StoreService } from '@/app/[locale]/services/main';
import { SubscriptionService } from '@/app/[locale]/services/subscription';
import RESPONSE_CODE from '@/app/[locale]/lib/response-code';
import {
  extractPaginationParams,
  createErrorResponse,
  createSuccessResponse,
  handleApiError,
  parseAndValidateRequest
} from '@/app/[locale]/lib/utils';
import { addAbandonedCartSchema } from '@/app/[locale]/types/schemas';
import { auth } from '@/app/[locale]/lib/auth';

// GET - List abandoned carts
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

        // Check subscription limits for abandoned cart feature
        const subscriptionLimits = await SubscriptionService.checkSubscriptionLimits(authResult.userId);
        if (!subscriptionLimits.can_use_abandoned_cart) {
            return createErrorResponse(
                'Abandoned cart feature is not available in your current plan. Please upgrade to BASIC, PRO, or ENTERPRISE plan.',
                RESPONSE_CODE.SUBSCRIPTION_FEATURE_NOT_AVAILABLE,
                403
            );
        }

        // Extract pagination parameters
        const { page, limit, search } = extractPaginationParams(request);

        // Get abandoned carts using service
        const result = await AbandonedService.getAbandonedByStore(storeId, {
            page,
            limit,
            search
        });

        if (!result.success) {
            return createErrorResponse(
              result.error!,
              result.code || RESPONSE_CODE.ABANDONED_CART_FETCH_FAILED,
              400
            );
        }

        // Access the abandoned carts and total from the result
        const abandoned = result.abandoned || [];
        const total = result.total || 0;

        return createSuccessResponse({
            abandoned,
            total,
            page,
            limit,
        });

    } catch (error) {
        return handleApiError(error, 'GET_ABANDONED_CARTS');
    }
}


// POST - Create new abandoned cart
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

      // Check subscription limits for abandoned cart feature
      const subscriptionLimits = await SubscriptionService.checkSubscriptionLimits(authResult.userId);
      if (!subscriptionLimits.can_use_abandoned_cart) {
          return createErrorResponse(
              'Abandoned cart feature is not available in your current plan. Please upgrade to BASIC, PRO, or ENTERPRISE plan.',
              RESPONSE_CODE.SUBSCRIPTION_FEATURE_NOT_AVAILABLE,
              403
          );
      }

      // Parse and validate request body
      const validationResult = await parseAndValidateRequest(request, addAbandonedCartSchema);
      if (!validationResult.success) {
          // Dynamically extract field info from the schema
          const shape = addAbandonedCartSchema.shape;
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
            RESPONSE_CODE.ABANDONED_CART_CREATED_FAILED,
            validationResult.status!,
            {
              requiredFields,
              optionalFields,
              zodErrors: validationResult.details,
            }
          );
      }
      const values = validationResult.data!;

      // Create abandoned cart
      const result = await AbandonedService.createAbandonedCart(values, storeId);
      if (result.success) {
          return createSuccessResponse(
              { 
                ...result.abandoned,
                message: 'Abandoned cart created successfully',
              },
              RESPONSE_CODE.ABANDONED_CART_CREATED_SUCCESS,
              200,
          );
      } else {
          return createErrorResponse(
              result.error!,
              result.code || RESPONSE_CODE.ABANDONED_CART_CREATED_FAILED,
              400
          );
      }
  } catch (error) {
      return handleApiError(error, 'CREATE_ABANDONED_CART');
  }
} 