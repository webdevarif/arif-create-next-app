import { NextRequest, NextResponse } from 'next/server';
import { OTPService } from '@/services/OTPService';
import { z } from 'zod';

const sendOTPRequestSchema = z.object({
  phone: z.string().min(11, "Phone number must be at least 11 digits"),
  purpose: z.string().min(1, "Purpose is required"),
  storeId: z.number().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate request body
    const validation = sendOTPRequestSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json({
        success: false,
        message: "Invalid request data",
        error: validation.error.errors[0].message
      }, { status: 400 });
    }

    const { phone, purpose, storeId } = validation.data;

    // Send OTP
    const result = await OTPService.sendOTP({
      phone,
      purpose,
      storeId
    });

    if (result.success) {
      return NextResponse.json({
        success: true,
        message: result.message,
        expiresAt: result.expiresAt
      }, { status: 200 });
    } else {
      const statusCode = result.error === 'RATE_LIMITED' ? 429 : 500;
      return NextResponse.json({
        success: false,
        message: result.message,
        error: result.error
      }, { status: statusCode });
    }

  } catch (error) {
    console.error('Error in send OTP route:', error);
    return NextResponse.json({
      success: false,
      message: "An internal error occurred",
      error: "INTERNAL_ERROR"
    }, { status: 500 });
  }
} 