import { NextRequest, NextResponse } from 'next/server';
import { OTPService } from '@/app/[locale]/services/external';
import { SubscriptionService } from '@/app/[locale]/services/subscription';
import { authenticateApiRequest, createErrorResponse, createSuccessResponse, handleApiError } from '@/app/[locale]/lib/utils';
import { sendOtpSchema } from '@/app/[locale]/types/schemas';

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

    // Use the comprehensive authentication middleware
    const authResult = await authenticateApiRequest(request, storeId);
    if (!authResult.success) {
      return createErrorResponse(
        authResult.error || 'Authentication failed',
        authResult.code || 'AUTHENTICATION_REQUIRED',
        authResult.status || 401
      );
    }

    // Check subscription limits for OTP feature
    const subscriptionLimits = await SubscriptionService.checkSubscriptionLimits(authResult.ownerId!);
    if (!subscriptionLimits.can_send_otp) {
      return createErrorResponse(
        'OTP feature is not available in your current plan. Please upgrade your plan.',
        'SUBSCRIPTION_FEATURE_NOT_AVAILABLE',
        403
      );
    }

    const body = await request.json();

    // Validate request body
    const validation = sendOtpSchema.safeParse(body);
    if (!validation.success) {
      return createErrorResponse(
        validation.error.errors[0].message,
        'VALIDATION_ERROR',
        400
      );
    }

    const { phone } = validation.data;

    // Send OTP with store ID
    const result = await OTPService.sendOTP({
      phone,
      purpose: 'verification',
      storeId: storeId
    });

    if (result.success) {
      return createSuccessResponse(
        {
          message: result.message,
          expiresAt: result.expiresAt
        },
        'OTP_SENT_SUCCESS',
        200,
        result.message
      );
    } else {
      const statusCode = result.error === 'RATE_LIMITED' ? 429 : 500;
      return createErrorResponse(
        result.message,
        result.error || 'OTP_SEND_FAILED',
        statusCode
      );
    }

  } catch (error) {
    return handleApiError(error, 'SEND_OTP');
  }
} 