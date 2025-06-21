import { NextResponse, NextRequest } from "next/server";
import { OTPService } from "@/services/OTPService";
import { StoreService } from "@/services/StoreService";
import { z } from "zod";

const statusSchema = z.object({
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

    // Validate input
    const validation = statusSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json({
        success: false,
        error: "Invalid input data",
        details: validation.error.errors[0].message
      }, { status: 400 });
    }

    const { phone, purpose } = validation.data;

    // Get OTP status
    const status = await OTPService.getOTPStatus(phone, purpose);

    return NextResponse.json({
      success: true,
      data: status
    });

  } catch (error) {
    console.error("Error checking OTP status:", error);
    return NextResponse.json({
      success: false,
      error: "An error occurred while checking OTP status"
    }, { status: 500 });
  }
} 