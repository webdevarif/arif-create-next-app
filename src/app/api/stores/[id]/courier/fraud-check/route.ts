import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/app/[locale]/lib/db';
import RESPONSE_CODE from '@/app/[locale]/lib/response-code';
import { 
  createErrorResponse, 
  createSuccessResponse, 
  handleApiError,
  validatePhoneNumber
} from '@/app/[locale]/lib/utils';
import { StoreService } from '@/app/[locale]/services/main';
import { OpenAiService } from '@/app/[locale]/services/external';

// BDCourier API integration
async function fetchBDCourierData(phone: string): Promise<any> {
  const apiKey = process.env.BDCOURIER_API_KEY;
  
  if (!apiKey) {
    throw new Error('BDCOURIER_API_KEY is not configured in environment variables');
  }

  try {
    const response = await fetch(`https://bdcourier.com/api/courier-check?phone=${phone}`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      // Add timeout
      signal: AbortSignal.timeout(30000), // 30 seconds timeout
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`BDCourier API error: ${response.status} - ${errorText}`);
    }

    const data = await response.json();
    console.log('BDCourier API response:', data);
    return data;
  } catch (error) {
    if (error instanceof Error) {
      if (error.name === 'AbortError') {
        throw new Error('BDCourier API request timed out');
      }
      throw new Error(`BDCourier API request failed: ${error.message}`);
    }
    throw new Error('Unknown error occurred while fetching courier data');
  }
}

// Store courier history in database
async function storeCourierHistory(storeId: number, phone: string, courierData: any): Promise<void> {
  try {
    // Only update existing customer records with courier data
    // Don't create new customer records just for courier data
    const existingCustomer = await db.customers.findUnique({
      where: {
        phone_store_id: {
          phone: phone,
          store_id: storeId
        }
      }
    });

    if (existingCustomer) {
      // Update existing customer with courier data
      await db.customers.update({
        where: {
          phone_store_id: {
            phone: phone,
            store_id: storeId
          }
        },
        data: {
          courier_data: JSON.stringify(courierData),
          updated_at: new Date()
        }
      });
    }
    // If customer doesn't exist, we don't create a new record
    // The courier data will be fetched fresh when needed
  } catch (error) {
    console.error('Failed to store courier history:', error);
    // Don't throw error here, just log it
  }
}

// GET /api/stores/[id]/courier/fraud-check?phone=01857323271
export async function GET(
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

    // Get phone from query parameters
    const { searchParams } = new URL(request.url);
    const phone = searchParams.get('phone');

    if (!phone) {
      return createErrorResponse(
        'Phone number is required',
        RESPONSE_CODE.VALIDATION_ERROR,
        400
      );
    }

    // Validate phone number format
    const phoneValidation = validatePhoneNumber(phone);
    if (!phoneValidation.isValid) {
      return createErrorResponse(
        phoneValidation.error || 'Invalid phone number format',
        RESPONSE_CODE.VALIDATION_ERROR,
        400
      );
    }

    // Authenticate request using StoreService
    const authResult = await StoreService.authenticateRequest(request, storeId);
    if (!authResult) {
      return createErrorResponse(
        'Authentication required',
        RESPONSE_CODE.AUTHENTICATION_REQUIRED,
        401
      );
    }

    // Check if we have cached data (optional - check database first)
    let cachedData = null;
    try {
      const cached = await db.customers.findUnique({
        where: {
          phone_store_id: {
            phone: phoneValidation.normalizedPhone!,
            store_id: storeId
          }
        }
      });

      // If cached data exists and is less than 24 hours old, return it
      if (cached && cached.updated_at && cached.courier_data) {
        const hoursSinceUpdate = (Date.now() - cached.updated_at.getTime()) / (1000 * 60 * 60);
        if (hoursSinceUpdate < 24) {
          try {
            const parsedData = JSON.parse(cached.courier_data);
            // Validate that the parsed data has meaningful content
            if (parsedData && (parsedData.summary || parsedData.courierData)) {
              cachedData = parsedData;
            }
          } catch (error) {
            console.error('Error parsing cached courier data:', error);
            // Continue without cached data if parsing fails
          }
        }
      }
    } catch (error) {
      console.error('Error fetching cached data:', error);
      // Continue without cached data
    }

    let courierData;
    
    if (cachedData) {
      // Return cached data
      courierData = cachedData;
    } else {
      // Fetch fresh data from BDCourier API
      try {
        courierData = await fetchBDCourierData(phoneValidation.normalizedPhone!);
        
        // Store in database for future use
        await storeCourierHistory(storeId, phoneValidation.normalizedPhone!, courierData);
      } catch (error) {
        return createErrorResponse(
          error instanceof Error ? error.message : 'Failed to fetch courier data',
          RESPONSE_CODE.EXTERNAL_API_ERROR,
          500
        );
      }
    }

    // Calculate risk assessment
    const courierReports = courierData?.reports || [];
    const riskAssessment = OpenAiService.calculateRiskAssessment(courierData, courierReports);

    return createSuccessResponse({
      phone: phoneValidation.normalizedPhone,
      courierData: courierData.courierData,
      reports: courierData.reports || [],
      cached: !!cachedData,
      riskScore: riskAssessment.riskScore.toFixed(1),
      riskLevel: riskAssessment.riskLevel,
      otpRequired: riskAssessment.otpRequired,
      newCustomer: riskAssessment.newCustomer,
      timestamp: new Date().toISOString()
    }, RESPONSE_CODE.SUCCESS);

  } catch (error) {
    return handleApiError(error, 'COURIER_FRAUD_CHECK_GET');
  }
}

// POST /api/stores/[id]/courier/fraud-check - For bulk requests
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

    // Authenticate request using StoreService
    const authResult = await StoreService.authenticateRequest(request, storeId);
    if (!authResult) {
      return createErrorResponse(
        'Authentication required',
        RESPONSE_CODE.AUTHENTICATION_REQUIRED,
        401
      );
    }

    // Parse request body with error handling
    let body;
    try {
      const bodyText = await request.text();
      if (!bodyText || bodyText.trim() === '') {
        return createErrorResponse(
          'Request body is required for POST requests. Use GET method with ?phone=<number> for single phone lookup.',
          RESPONSE_CODE.VALIDATION_ERROR,
          400
        );
      }
      body = JSON.parse(bodyText);
    } catch (error) {
      return createErrorResponse(
        'Invalid JSON in request body',
        RESPONSE_CODE.VALIDATION_ERROR,
        400
      );
    }

    // Validate request body
    const requestSchema = z.object({
      phones: z.array(z.string()).min(1, 'At least one phone number is required').max(50, 'Maximum 50 phone numbers allowed'),
    });

    const validation = requestSchema.safeParse(body);
    if (!validation.success) {
      return createErrorResponse(
        'Invalid request format. Expected: {"phones": ["phone1", "phone2", ...]}',
        RESPONSE_CODE.VALIDATION_ERROR,
        400,
        validation.error?.errors || []
      );
    }

    const { phones } = validation.data;

    // Validate all phone numbers
    const validatedPhones = [];
    const invalidPhones = [];

    for (const phone of phones) {
      const phoneValidation = validatePhoneNumber(phone);
      if (phoneValidation.isValid) {
        validatedPhones.push({
          original: phone,
          normalized: phoneValidation.normalizedPhone!
        });
      } else {
        invalidPhones.push({
          phone: phone,
          error: phoneValidation.error
        });
      }
    }

    if (validatedPhones.length === 0) {
      return createErrorResponse(
        'No valid phone numbers provided',
        RESPONSE_CODE.VALIDATION_ERROR,
        400,
        { invalidPhones }
      );
    }

    // Process each phone number
    const results = [];
    
    for (const phoneData of validatedPhones) {
      try {
        const courierData = await fetchBDCourierData(phoneData.normalized);
        
        // Store in database
        await storeCourierHistory(storeId, phoneData.normalized, courierData);
        
        // Calculate risk assessment for this phone
        const courierReports = courierData?.reports || [];
        const riskAssessment = OpenAiService.calculateRiskAssessment(courierData, courierReports);
        
        results.push({
          phone: phoneData.original,
          normalized: phoneData.normalized,
          success: true,
          courierData: courierData.courierData,
          reports: courierData.reports || [],
          riskScore: riskAssessment.riskScore.toFixed(1),
          riskLevel: riskAssessment.riskLevel,
          otpRequired: riskAssessment.otpRequired,
          newCustomer: riskAssessment.newCustomer
        });
      } catch (error) {
        results.push({
          phone: phoneData.original,
          normalized: phoneData.normalized,
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error'
        });
      }
    }

    const successful = results.filter(r => r.success);
    const failed = results.filter(r => !r.success);

    return createSuccessResponse({
      summary: {
        total: results.length,
        successful: successful.length,
        failed: failed.length,
        invalidPhones: invalidPhones.length
      },
      results: results,
      invalidPhones: invalidPhones.length > 0 ? invalidPhones : undefined,
      timestamp: new Date().toISOString()
    }, RESPONSE_CODE.SUCCESS);

  } catch (error) {
    return handleApiError(error, 'COURIER_FRAUD_CHECK_POST');
  }
} 