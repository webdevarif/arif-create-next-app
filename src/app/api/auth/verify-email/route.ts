import { NextRequest, NextResponse } from 'next/server';
import { createErrorResponse, createSuccessResponse, handleApiError } from '@/app/[locale]/lib/utils';
import RESPONSE_CODE from '@/app/[locale]/lib/response-code';
import { EmailVerificationService } from '@/app/[locale]/services/auth';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { token } = body;

    if (!token) {
      return createErrorResponse(
        'Verification token is required',
        'TOKEN_REQUIRED',
        400
      );
    }

    // Use the EmailVerificationService to verify the token
    const result = await EmailVerificationService.verifyEmailToken(token);

    if (!result.success) {
      return createErrorResponse(
        result.error || 'Verification failed',
        result.code || 'VERIFICATION_FAILED',
        400
      );
    }

    return createSuccessResponse(
      { 
        message: 'Email verified successfully',
        user: result.user
      },
      result.code || 'EMAIL_VERIFIED_SUCCESS',
      200,
      'Email verified successfully! You can now log in to your account.'
    );

  } catch (error) {
    console.error('[VERIFY_EMAIL] Error:', error);
    return handleApiError(error, 'VERIFY_EMAIL');
  }
} 