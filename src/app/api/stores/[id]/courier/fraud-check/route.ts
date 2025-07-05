import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/lib/db';
import RESPONSE_CODE from '@/lib/response-code';
import { 
  authenticateUser, 
  verifyStoreOwnership, 
  createErrorResponse, 
  createSuccessResponse, 
  handleApiError,
  validateCourierCheckRequest,
  processCourierCheck,
  processBulkCourierCheck,
  getCourierApiConfig,
  parseAndValidateRequest
} from '@/lib/utils';
import { courierCheckSchema, bulkCourierCheckSchema } from '@/types/schemas';

// Type for courier check request
interface CourierCheckRequest {
  phone: string;
  storeId: number;
  [key: string]: any;
}

// POST /api/stores/[id]/courier/fraud-check
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const storeId = parseInt(params.id, 10);
    
    if (isNaN(storeId)) {
      return createErrorResponse(
        'Invalid store ID',
        'INVALID_STORE_ID',
        400
      );
    }

    // Authenticate user
    const authResult = await authenticateUser(request, storeId);
    if (!authResult.success) {
      return createErrorResponse(
        authResult.error || 'Authentication failed',
        'AUTHENTICATION_FAILED',
        authResult.status || 401
      );
    }

    // Get courier API configuration
    let courierConfig;
    try {
      courierConfig = getCourierApiConfig('bd');
    } catch (error) {
      return createErrorResponse(
        'Courier API key not configured',
        'CONFIGURATION_ERROR',
        500
      );
    }

    const body = await request.json();

    // Check if request is bulk (array) or single (object)
    let requests: CourierCheckRequest[] = [];
    
    if (Array.isArray(body)) {
      // Bulk request
      const validationResult = await parseAndValidateRequest(request, bulkCourierCheckSchema);
      if (!validationResult.success) {
        return createErrorResponse(
          'Bulk request validation failed',
          'VALIDATION_ERROR',
          validationResult.status!,
          validationResult.details
        );
      }
      requests = validationResult.data!;
    } else {
      // Single request
      const validationResult = await parseAndValidateRequest(request, courierCheckSchema);
      if (!validationResult.success) {
        return createErrorResponse(
          'Single request validation failed',
          'VALIDATION_ERROR',
          validationResult.status!,
          validationResult.details
        );
      }
      requests = [validationResult.data!];
    }

    // For session-based auth, validate store ownership
    if (!request.headers.get('x-api-key') && authResult.ownerId) {
      // Check if all requests are for the same store (for simplicity)
      const storeIds = Array.from(new Set(requests.map(req => req.storeId)));
      if (storeIds.length > 1) {
        return createErrorResponse(
          'All requests must be for the same store',
          'VALIDATION_ERROR',
          400
        );
      }

      const store = await db.stores.findFirst({
        where: {
          id: storeIds[0],
          owner_id: authResult.ownerId,
          is_active: true
        },
        select: {
          id: true,
          api_key: true,
          url: true,
        }
      });

      if (!store) {
        return createErrorResponse(
          'Store not found or unauthorized',
          'STORE_NOT_FOUND',
          404
        );
      }
    }

    // Process requests
    let results;
    if (requests.length === 1) {
      // Single request
      const result = await processCourierCheck(requests[0], courierConfig);
      results = [result];
    } else {
      // Bulk request
      const bulkResult = await processBulkCourierCheck(requests, courierConfig);
      results = bulkResult.results;
    }

    // Return appropriate response format
    if (requests.length === 1) {
      // Single request - return the result directly
      const result = results[0];
      if (result.success) {
        return createSuccessResponse({ data: result.data });
      } else {
        return createErrorResponse(
          result.error || 'Courier check failed',
          'COURIER_CHECK_FAILED',
          result.status || 500,
          result.details
        );
      }
    } else {
      // Bulk request - return array of results
      const successful = results.filter((r: any) => r.success);
      const failed = results.filter((r: any) => !r.success);

      return createSuccessResponse({
        summary: {
          total: results.length,
          successful: successful.length,
          failed: failed.length
        },
        results: results
      });
    }

  } catch (error) {
    return handleApiError(error, 'COURIER_FRAUD_CHECK');
  }
} 