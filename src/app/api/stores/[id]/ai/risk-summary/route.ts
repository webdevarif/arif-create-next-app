import { NextRequest, NextResponse } from 'next/server';
import { OpenAiService } from '@/services/external';
import {
  authenticateApiRequest,
  createErrorResponse,
  createSuccessResponse,
  handleApiError
} from '@/lib/utils';
import { courierDataSchema } from '@/types/schemas';
import RESPONSE_CODE from '@/lib/response-code';
import { StoreService, BlacklistService } from '@/services/main';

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

    // Debug: Log the incoming request body
    console.log('AI Risk Summary request body:', body);

    // --- Blacklist check for all stores ---
    const phone = body.phone || body.courierData?.phone;
    console.log('Checking blacklist for phone:', phone);
    if (phone) {
      const blacklistResult = await BlacklistService.getAllBlacklistsByPhone(phone);
      console.log('Blacklist query result:', blacklistResult);
      if (blacklistResult.success && blacklistResult.blacklists && blacklistResult.blacklists.length > 0) {
        // Aggregate reasons and store info
        const reasons = blacklistResult.blacklists.map(entry => {
          const storeName = entry.stores?.name || `Store #${entry.store_id}`;
          const reason = entry.reason || 'No reason provided';
          return `- ${storeName}: ${reason}`;
        }).join('\n');
        return createSuccessResponse({
          summary: `⚠️ This number is blacklisted in the following store(s):\n${reasons}\nWe strongly recommend NOT processing this order.`
        });
      }
    }

    // Blacklist detection logic (legacy, single store)
    if (body.blacklistInfo?.isBlacklisted) {
      const reason = body.blacklistInfo.reason || 'No reason provided';
      const notes = body.blacklistInfo.notes ? ` | Notes: ${body.blacklistInfo.notes}` : '';
      return createSuccessResponse({
        summary: `⚠️ This customer is blacklisted. We strongly recommend NOT processing this order. Reason: ${reason}${notes}`
      });
    }

    const { courierData } = body;
    if (!courierData || !courierData.summary || !courierData.couriers) {
      return createErrorResponse('Missing or invalid courier data', 'VALIDATION_ERROR', 400);
    }
    const summary = await OpenAiService.getRiskAssessmentSummary(courierData);
    return createSuccessResponse({ summary });
  } catch (error) {
    return handleApiError(error, 'AI_RISK_SUMMARY');
  }
} 