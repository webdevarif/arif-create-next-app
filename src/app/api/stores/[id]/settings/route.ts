import { NextRequest, NextResponse } from 'next/server';
import { StoreService } from '@/app/[locale]/services/main';
import { createErrorResponse, createSuccessResponse, handleApiError } from '@/app/[locale]/lib/utils';

// Helper to get store's API key and base domain (fetch from DB)
async function getStoreApiInfo(storeId: number) {
  const store = await StoreService.getStoreById(storeId);
  // Use extractDomain to get the base domain (no protocol)
  const { extractDomain } = await import('@/app/[locale]/lib/utils');
  const baseDomain = store?.url ? extractDomain(store.url) : '';
  return { apiKey: store?.api_key, baseDomain };
}

async function fetchWithProtocolFallback({
  baseDomain,
  apiKey,
  method = 'GET',
  body = undefined,
  endpoint = '/wp-json/fast-courier/v1/settings',
}: {
  baseDomain: string;
  apiKey: string;
  method?: 'GET' | 'POST';
  body?: any;
  endpoint?: string;
}) {
  const protocols = ['https', 'http'];
  let lastError;
  for (const protocol of protocols) {
    const url = `${protocol}://${baseDomain}${endpoint}`;
    try {
      const res = await fetch(url, {
        method,
        headers: {
          'X-API-Key': apiKey,
          ...(method === 'POST' ? { 'Content-Type': 'application/json' } : {}),
        },
        ...(body ? { body: JSON.stringify(body) } : {}),
        cache: 'no-store',
      });
      const data = await res.json();
      console.log('WordPress response for', url, ':', { status: res.status, data });
      if (res.ok && data.success) {
        return { success: true, data: data.data };
      } else {
        lastError = { error: data.message || 'Failed', code: data.code, status: res.status };
      }
    } catch (err) {
      lastError = { error: err instanceof Error ? err.message : String(err) };
    }
  }
  return { success: false, ...lastError };
}

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const storeId = parseInt(params.id, 10);
    if (isNaN(storeId)) {
      return createErrorResponse('Invalid store ID', 'STORE_INVALID_ID', 400);
    }
    const { apiKey, baseDomain } = await getStoreApiInfo(storeId);
    if (!apiKey || !baseDomain) {
      return createErrorResponse('Store API key or site URL not found', 'STORE_API_INFO_MISSING', 400);
    }
    const result = await fetchWithProtocolFallback({ baseDomain, apiKey });
    if (!result.success) {
      const error = (result as any).error || 'Failed to fetch settings';
      const code = (result as any).code || 'SETTINGS_FETCH_FAILED';
      const status = (result as any).status || 400;
      return createErrorResponse(error, code, status);
    }
    return createSuccessResponse(result.data);
  } catch (error) {
    return handleApiError(error, 'STORE_SETTINGS_GET');
  }
}

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const storeId = parseInt(params.id, 10);
    if (isNaN(storeId)) {
      return createErrorResponse('Invalid store ID', 'STORE_INVALID_ID', 400);
    }
    const { apiKey, baseDomain } = await getStoreApiInfo(storeId);
    if (!apiKey || !baseDomain) {
      return createErrorResponse('Store API key or site URL not found', 'STORE_API_INFO_MISSING', 400);
    }
    
    // Parse and validate request body
    let body;
    try {
      body = await request.json();
      console.log('Received request body:', body);
      console.log('Body type:', typeof body);
      console.log('Body keys:', Object.keys(body));
      if (body.order_limit !== undefined) {
        console.log('Order limit details:', {
          value: body.order_limit,
          type: typeof body.order_limit,
          isNumber: typeof body.order_limit === 'number',
          isString: typeof body.order_limit === 'string',
          isInteger: Number.isInteger(body.order_limit),
          isNaN: isNaN(body.order_limit)
        });
      }
      if (body.phone_otp !== undefined) {
        console.log('Phone OTP details:', {
          value: body.phone_otp,
          type: typeof body.phone_otp,
          isArray: Array.isArray(body.phone_otp),
          length: Array.isArray(body.phone_otp) ? body.phone_otp.length : 'N/A',
          stringified: JSON.stringify(body.phone_otp)
        });
      }
    } catch (parseError) {
      return createErrorResponse(
        'Invalid JSON in request body',
        'INVALID_JSON',
        400,
        {
          message: 'Please provide a valid JSON object',
          required_fields: {
            phone_otp: { type: 'string', required: false, description: 'OTP setting (ALL_USER, NEW_CUSTOMER, HIGH_RISK, AI_ASSESSMENT)' },
            order_limit: { type: 'number', required: false, description: 'Order limit in seconds (positive integer)' }
          },
          example: {
            phone_otp: 'ALL_USER',
            order_limit: 86400
          }
        }
      );
    }

    // Validate body structure
    if (!body || typeof body !== 'object') {
      return createErrorResponse(
        'Request body must be a valid object',
        'INVALID_BODY',
        400,
        {
          message: 'Please provide a valid JSON object with settings',
          received: body
        }
      );
    }

    // Ensure we have at least one field to update
    if (Object.keys(body).length === 0) {
      return createErrorResponse(
        'Request body cannot be empty',
        'EMPTY_BODY',
        400,
        {
          message: 'Please provide at least one setting to update',
          available_fields: {
            phone_otp: { type: 'string', description: 'OTP setting (ALL_USER, NEW_CUSTOMER, HIGH_RISK, AI_ASSESSMENT)' },
            order_limit: { type: 'number', description: 'Order limit in seconds (positive integer)' }
          }
        }
      );
    }

    // Validate phone_otp if provided
    if (body.phone_otp !== undefined) {
      const validOtpValues = ['ALL_USER', 'NEW_CUSTOMER', 'HIGH_RISK', 'AI_ASSESSMENT'];
      
      // Handle both array and string formats
      if (Array.isArray(body.phone_otp)) {
        // Validate each item in the array
        for (const otpValue of body.phone_otp) {
          if (typeof otpValue !== 'string' || !validOtpValues.includes(otpValue)) {
            return createErrorResponse(
              `Invalid phone_otp value in array: ${otpValue}. Must be one of: ${validOtpValues.join(', ')}`,
              'INVALID_PHONE_OTP',
              400,
              {
                received: body.phone_otp,
                invalid_value: otpValue,
                valid_values: validOtpValues
              }
            );
          }
        }
      } else if (typeof body.phone_otp === 'string') {
        // Single string value
        if (!validOtpValues.includes(body.phone_otp)) {
          return createErrorResponse(
            `Invalid phone_otp value. Must be one of: ${validOtpValues.join(', ')}`,
            'INVALID_PHONE_OTP',
            400,
            {
              received: body.phone_otp,
              valid_values: validOtpValues
            }
          );
        }
      } else {
        return createErrorResponse(
          'Invalid phone_otp format. Must be a string or array of strings.',
          'INVALID_PHONE_OTP_FORMAT',
          400,
          {
            received: body.phone_otp,
            expected: 'string or array of strings'
          }
        );
      }
    }

    // Validate order_limit if provided
    if (body.order_limit !== undefined) {
      // Convert to number if it's a string
      const orderLimitValue = typeof body.order_limit === 'string' ? Number(body.order_limit) : body.order_limit;
      
      console.log('Validating order_limit:', {
        originalValue: body.order_limit,
        convertedValue: orderLimitValue,
        originalType: typeof body.order_limit,
        convertedType: typeof orderLimitValue,
        isNumber: typeof orderLimitValue === 'number',
        isPositive: orderLimitValue > 0,
        isInteger: Number.isInteger(orderLimitValue),
        isNaN: isNaN(orderLimitValue)
      });
      
      if (typeof orderLimitValue !== 'number' || isNaN(orderLimitValue) || orderLimitValue <= 0) {
        console.log('Order limit validation failed');
        return createErrorResponse(
          'Invalid order_limit value. Must be a positive integer.',
          'INVALID_ORDER_LIMIT',
          400,
          {
            received: body.order_limit,
            expected: 'positive integer (greater than 0)'
          }
        );
      }
      
      // Update the body with the converted value
      body.order_limit = orderLimitValue;
      console.log('Order limit validation passed');
    }

    console.log('Sending to WordPress backend:', { baseDomain, body });
    console.log('Body being sent to WordPress:', JSON.stringify(body));
    const result = await fetchWithProtocolFallback({ baseDomain, apiKey, method: 'POST', body });
    console.log('WordPress backend response:', result);
    if (!result.success) {
      const error = (result as any).error || 'Failed to save settings';
      const code = (result as any).code || 'SETTINGS_SAVE_FAILED';
      const status = (result as any).status || 400;
      console.log('Returning error response:', { error, code, status });
      return createErrorResponse(error, code, status);
    }
    return createSuccessResponse(result.data);
  } catch (error) {
    return handleApiError(error, 'STORE_SETTINGS_POST');
  }
} 