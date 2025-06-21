import { NextRequest, NextResponse } from 'next/server';
import { OTPService } from '@/services/OTPService';
import { z } from 'zod';
import { StoreService } from '@/services/StoreService';

const sendOTPRequestSchema = z.object({
  phone: z.string().min(11, "Phone number must be at least 11 digits"),
  purpose: z.string().min(1, "Purpose is required"),
});

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const storeId = parseInt(params.id, 10);
    
    if (isNaN(storeId)) {
      return NextResponse.json({
        success: false,
        message: "Invalid store ID",
        error: "INVALID_STORE_ID"
      }, { status: 400 });
    }

    // Get API key from headers
    const apiKey = request.headers.get("X-API-Key");
    
    if (!apiKey) {
      return NextResponse.json({
        success: false,
        message: "API Key is required in X-API-Key header",
        error: "MISSING_API_KEY"
      }, { status: 401 });
    }

    // Verify store and API key - check if store exists and api_key matches
    const store = await StoreService.storeExistsByIdAndApiKey(storeId, apiKey);
    
    if (!store) {
      return NextResponse.json({
        success: false,
        storeId: storeId,
        apiKey: apiKey,
        message: "Invalid API Key or Store not found",
        error: "INVALID_API_KEY"
      }, { status: 401 });
    }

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

    const { phone, purpose } = validation.data;

    // Send OTP with store ID
    const result = await OTPService.sendOTP({
      phone,
      purpose,
      storeId: store.id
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