import { NextRequest, NextResponse } from 'next/server';
import { OpenAiService } from '@/app/[locale]/services/external';
import {
  authenticateApiRequest,
  createErrorResponse,
  createSuccessResponse,
  handleApiError,
  validatePhoneNumber
} from '@/app/[locale]/lib/utils';
import { courierDataSchema } from '@/app/[locale]/types/schemas';
import RESPONSE_CODE from '@/app/[locale]/lib/response-code';
import { StoreService, BlacklistService, OrderService, CourierService } from '@/app/[locale]/services/main';
import { db } from '@/app/[locale]/lib/db';

// BDCourier API integration (copied from fraud-check route)
async function fetchBDCourierData(phone: string): Promise<any> {
  const apiKey = process.env.BDCOURIER_API_KEY;
  
  if (!apiKey) {
    console.error('[fetchBDCourierData] BDCOURIER_API_KEY is not configured');
    throw new Error('BDCOURIER_API_KEY is not configured in environment variables');
  }

  console.log('[fetchBDCourierData] Starting API call for phone:', phone);
  
  try {
    const response = await fetch(`https://bdcourier.com/api/courier-check?phone=${phone}`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      signal: AbortSignal.timeout(30000), // 30 seconds timeout
    });

    console.log('[fetchBDCourierData] API response status:', response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('[fetchBDCourierData] API error:', response.status, errorText);
      throw new Error(`BDCourier API error: ${response.status} - ${errorText}`);
    }

    const data = await response.json();
    console.log('[fetchBDCourierData] API response data received:', !!data);
    console.log('[fetchBDCourierData] Data structure:', Object.keys(data || {}));
    return data;
  } catch (error) {
    console.error('[fetchBDCourierData] Error:', error);
    if (error instanceof Error) {
      if (error.name === 'AbortError') {
        throw new Error('BDCourier API request timed out');
      }
      throw new Error(`BDCourier API request failed: ${error.message}`);
    }
    throw new Error('Unknown error occurred while fetching courier data');
  }
}

// Store courier history in database (copied from fraud-check route)
async function storeCourierHistory(storeId: number, phone: string, courierData: any): Promise<void> {
  try {
    const existingCustomer = await db.customers.findUnique({
      where: {
        phone_store_id: {
          phone: phone,
          store_id: storeId
        }
      }
    });

    if (existingCustomer) {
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
  } catch (error) {
    console.error('Failed to store courier history:', error);
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const storeId = parseInt(params.id, 10);
    if (isNaN(storeId)) {
        return createErrorResponse(
            'Invalid store ID',
            'STORE_INVALID_ID',
            400
        );
    }

    // Authenticate request
    const authResult = await StoreService.authenticateRequest(request, storeId);
    if (!authResult) {
        return createErrorResponse(
            'Authentication required',
            'AUTHENTICATION_REQUIRED',
            401
        );
    }

    // Parse and validate request body
    let body;
    try {
      body = await request.json();
    } catch (error) {
      return createErrorResponse('Invalid JSON in request body', 'VALIDATION_ERROR', 400);
    }

    // Always collect all relevant data
    const phone = body.phone || body.courierData?.phone;
    const currentOrderId = body.currentOrderId;
    const result: any = {};

    // 1. Blacklist info
    if (phone) {
      const blacklistResult = await BlacklistService.getBlacklistsByStore(storeId, { search: phone, limit: 1 });
      if (blacklistResult.success && blacklistResult.blacklists && blacklistResult.blacklists.length > 0) {
        result.blacklist = blacklistResult.blacklists[0];
      } else {
        result.blacklist = null;
      }
    }

    // 2. Courier fraud-check data - Direct approach
    let courierData = body.courierData;
    console.log('[AI Risk Summary] Starting courier data fetch for phone:', phone);
    console.log('[AI Risk Summary] Initial courierData from body:', courierData);
    
    // Extract reports from request body if available
    if (courierData?.reports) {
      result.courierReports = courierData.reports;
      console.log('[AI Risk Summary] Reports from request body:', result.courierReports.length);
    }
    
    if (!courierData && phone) {
      try {
        // Validate phone number
        const phoneValidation = validatePhoneNumber(phone);
        console.log('[AI Risk Summary] Phone validation result:', phoneValidation);
        
        if (phoneValidation.isValid) {
          // Check for cached data first
          let cachedData = null;
          try {
            console.log('[AI Risk Summary] Checking cache for phone:', phoneValidation.normalizedPhone);
            const cached = await db.customers.findUnique({
              where: {
                phone_store_id: {
                  phone: phoneValidation.normalizedPhone!,
                  store_id: storeId
                }
              }
            });
            console.log('[AI Risk Summary] Cached customer found:', !!cached);

            // If cached data exists and is less than 24 hours old, use it
            if (cached && cached.updated_at && cached.courier_data) {
              const hoursSinceUpdate = (Date.now() - cached.updated_at.getTime()) / (1000 * 60 * 60);
              console.log('[AI Risk Summary] Hours since update:', hoursSinceUpdate);
              if (hoursSinceUpdate < 24) {
                try {
                  const parsedData = JSON.parse(cached.courier_data);
                  console.log('[AI Risk Summary] Parsed cached data:', !!parsedData);
                  if (parsedData && (parsedData.summary || parsedData.courierData)) {
                    cachedData = parsedData;
                    console.log('[AI Risk Summary] Using cached data');
                  }
                } catch (error) {
                  console.error('Error parsing cached courier data:', error);
                }
              }
            }
          } catch (error) {
            console.error('Error fetching cached data:', error);
          }

          if (cachedData) {
            courierData = cachedData;
            result.cached = true;
            console.log('[AI Risk Summary] Using cached courier data');
          } else {
            // Fetch fresh data from BDCourier API
            console.log('[AI Risk Summary] Fetching fresh data from BDCourier API for phone:', phoneValidation.normalizedPhone);
            courierData = await fetchBDCourierData(phoneValidation.normalizedPhone!);
            console.log('[AI Risk Summary] BDCourier API response:', !!courierData);
            if (courierData) {
              await storeCourierHistory(storeId, phoneValidation.normalizedPhone!, courierData);
              result.cached = false;
              console.log('[AI Risk Summary] Fresh courier data fetched and stored');
            }
          }
          
          // Extract reports from courier data if available (and not already set from request body)
          if (courierData?.reports && !result.courierReports) {
            result.courierReports = courierData.reports;
            console.log('[AI Risk Summary] Extracted reports from API:', result.courierReports.length);
          }
        } else {
          console.log('[AI Risk Summary] Phone validation failed:', phoneValidation.error);
        }
      } catch (e) {
        console.error('[AI Risk Summary] Error fetching courier data:', e);
      }
    } else {
      console.log('[AI Risk Summary] Using courier data from request body');
    }
    
    console.log('[AI Risk Summary] Final courierData:', !!courierData);
    if (courierData) {
      result.courierData = courierData;
    }

    // 3. Past orders
    if (phone) {
      const ordersResult = await OrderService.getOrdersByStore(storeId, { search: phone, limit: 100 });
      if (ordersResult.success && ordersResult.orders) {
        result.pastOrders = ordersResult.orders
          .filter((order: any) => !currentOrderId || order.id !== currentOrderId)
          .map((order: any) => ({
            id: order.id,
            status: order.order_status,
            courierReports: order.courier_reports || [],
            created_at: order.created_at,
            invoice: order.invoice,
          }));
      } else {
        result.pastOrders = [];
      }
    }

    // Debug logging to see what data we have
    console.log('=== AI RISK SUMMARY DEBUG ===');
    console.log('Phone:', phone);
    console.log('Blacklist:', result.blacklist);
    console.log('Courier Data:', JSON.stringify(result.courierData, null, 2));
    console.log('Past Orders:', result.pastOrders?.length || 0);
    console.log('Courier Reports:', result.courierReports?.length || 0);
    console.log('Cached:', result.cached);
    console.log('Complete Result Object:', JSON.stringify(result, null, 2));
    console.log('=== END DEBUG ===');

    // Always use AI for summary - pass complete data for comprehensive analysis
    const aiSummary = await OpenAiService.getRiskAssessmentSummary(result);
    
    // Calculate risk assessment for response
    const riskAssessment = OpenAiService.calculateRiskAssessment(result.courierData, result.courierReports);
    
    return createSuccessResponse({ 
      summary: aiSummary, 
      riskScore: riskAssessment.riskScore.toFixed(1),
      riskLevel: riskAssessment.riskLevel,
      otpRequired: riskAssessment.otpRequired,
      newCustomer: riskAssessment.newCustomer,
      ...result 
    });
  } catch (error) {
    return handleApiError(error, 'AI_RISK_SUMMARY');
  }
} 