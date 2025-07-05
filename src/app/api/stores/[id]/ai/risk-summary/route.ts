import { NextRequest, NextResponse } from 'next/server';
import { OpenAiService } from '@/services/external';
import {
  authenticateApiRequest,
  createErrorResponse,
  createSuccessResponse,
  handleApiError
} from '@/lib/utils';
import { courierDataSchema } from '@/types/schemas';

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const storeId = parseInt(params.id, 10);
    if (isNaN(storeId)) {
      return createErrorResponse('Invalid store ID', 'INVALID_STORE_ID', 400);
    }
    // Authenticate
    const authResult = await authenticateApiRequest(request, storeId);
    if (!authResult.success) {
      return createErrorResponse(authResult.error || 'Authentication failed', authResult.code || 'AUTHENTICATION_FAILED', authResult.status || 401);
    }
    // Parse and validate request body
    let body;
    try {
      body = await request.json();
    } catch (error) {
      return createErrorResponse('Invalid JSON in request body', 'VALIDATION_ERROR', 400);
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