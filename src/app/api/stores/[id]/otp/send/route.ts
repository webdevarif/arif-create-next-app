import { NextRequest, NextResponse } from 'next/server';
import { OTPService } from '@/services/OTPService';
import { z } from 'zod';
import { StoreService } from '@/services/StoreService';
import { auth } from '@/lib/auth';
import { validateApiKey } from '@/lib/auth-api-key';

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

    const session = await auth();
    const apiKey = request.headers.get("X-API-Key");

    let ownerId: number | undefined;

    if (session?.user?.id) {
        ownerId = parseInt(session.user.id, 10);
    } else if (apiKey) {
        const validatedStore = await validateApiKey(apiKey);
        if (validatedStore && validatedStore.id === storeId) {
            ownerId = validatedStore.owner_id;
        } else {
            return NextResponse.json({ 
                success: false,
                message: 'Invalid API key for this store.',
                error: "INVALID_API_KEY"
            }, { status: 401 });
        }
    } else {
        return NextResponse.json({ 
            success: false,
            message: 'Authentication required.',
            error: "AUTHENTICATION_REQUIRED"
        }, { status: 401 });
    }

    if (!ownerId) {
        return NextResponse.json({ 
            success: false,
            message: 'Could not determine owner from session or API key.',
            error: "AUTHENTICATION_FAILED"
        }, { status: 401 });
    }

    // Verify store ownership
    const store = await StoreService.getStoreByIdAndOwnerId(storeId, ownerId);
    
    if (!store) {
      return NextResponse.json({
        success: false,
        storeId: storeId,
        message: "Store not found or access denied",
        error: "STORE_NOT_FOUND_OR_ACCESS_DENIED"
      }, { status: 403 });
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