import { NextRequest, NextResponse } from 'next/server';
import { addCustomerFormSchema } from '@/app/[locale]/types/schemas';
import { CustomerService } from '@/app/[locale]/services/main';
import RESPONSE_CODE from '@/app/[locale]/lib/response-code';
import {
  authenticateApiRequest,
  parseAndValidateRequest,
  createErrorResponse,
  createSuccessResponse,
  handleApiError
} from '@/app/[locale]/lib/utils';

// POST
export async function POST(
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

    // Use the comprehensive authentication middleware
    const authResult = await authenticateApiRequest(request, storeId);
    if (!authResult.success) {
      return createErrorResponse(
        authResult.error || 'Authentication failed', 
        authResult.code || RESPONSE_CODE.AUTHENTICATION_REQUIRED, 
        authResult.status || 401
      );
    }

    // Parse and validate request body
    const validationResult = await parseAndValidateRequest<typeof addCustomerFormSchema._type>(request, addCustomerFormSchema);
    if (!validationResult.success) {
      // Extract the first error message for better user experience
      const firstError = validationResult.details?.[0];
      const errorMessage = firstError?.message || 'Validation failed';
      
      return createErrorResponse(
        errorMessage,
        RESPONSE_CODE.CUSTOMER_ADDED_FAILED,
        validationResult.status!
      );
    }
    const values = validationResult.data!;

    // Add customer
    const now = new Date().toISOString();
    const customerData = {
      name: values.name,
      email: values.email,
      phone: values.phone,
      billing_address: values.billing_address,
      billing_state: values.billing_state,
      store_id: storeId,
      date_created: now,
      last_order_date: null,
    };

    const result = await CustomerService.addCustomerByStoreId(customerData, storeId);

    if (result.success) {
      return createSuccessResponse(
        { customer: result.customer },
        RESPONSE_CODE.CUSTOMER_ADDED_SUCCESS,
        200,
        result.message
      );
    } else {
      return createErrorResponse(
        result.error!,
        result.code || RESPONSE_CODE.CUSTOMER_ADDED_FAILED,
        400
      );
    }
  } catch (error) {
    return handleApiError(error, 'CUSTOMER_CREATION');
  }
} 