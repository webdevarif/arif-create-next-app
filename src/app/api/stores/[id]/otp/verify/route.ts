import { NextRequest, NextResponse } from 'next/server';
import { OTPService } from '@/app/[locale]/services/external';
import { SubscriptionService } from '@/app/[locale]/services/subscription';
import { authenticateApiRequest, createErrorResponse, createSuccessResponse, handleApiError } from '@/app/[locale]/lib/utils';
import { verifyOtpSchema } from '@/app/[locale]/types/schemas';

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
    const validation = verifyOtpSchema.safeParse(body);
    if (!validation.success) {
      return createErrorResponse(
        validation.error.errors[0].message,
        'VALIDATION_ERROR',
        400
      );
    }

    const { phone, otp } = validation.data;

    // Verify OTP
    const result = await OTPService.verifyOTP({
      phone,
      code: otp,
      purpose: 'verification' // Default purpose
    });

    if (result.success) {
      return createSuccessResponse(
        {
          message: result.message,
          isValid: result.isValid
        },
        'OTP_VERIFIED_SUCCESS',
        200,
        result.message
      );
    } else {
      return createErrorResponse(
        result.message,
        result.error || 'OTP_VERIFICATION_FAILED',
        400
      );
    }

  } catch (error) {
    return handleApiError(error, 'VERIFY_OTP');
  }
} 