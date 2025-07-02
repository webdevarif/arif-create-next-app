import { NextResponse } from "next/server";
import { StoreService } from "@/services/StoreService";
import RESPONSE_CODE from "@/lib/response-code";

// POST regenerate API key
export async function POST(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
        const storeId = parseInt(params.id, 10); // store id
        const apiKey = request.headers.get("X-API-Key");

        if (isNaN(storeId)) {
            return NextResponse.json({ 
                success: false,
                code: RESPONSE_CODE.STORE_INVALID_ID,
                error: "Invalid store ID." 
            }, { status: 400 });
        }

        if (!apiKey) {
            return NextResponse.json({ 
                success: false,
                code: RESPONSE_CODE.STORE_API_KEY_REQUIRED,
                error: "API key is required." 
            }, { status: 400 });
        }

        const storeResult = await StoreService.storeExistsByIdAndApiKey(storeId, apiKey);

        if (!storeResult) {
            return NextResponse.json({ 
                success: false,
                code: RESPONSE_CODE.AUTHENTICATION_REQUIRED,
                error: "Invalid API key for this store." 
            }, { status: 401 });
        }

        return NextResponse.json(storeResult);
    } catch (error) {
        console.error("[API_VERIFY_API_KEY] Error:", error);
        return NextResponse.json({ 
            success: false,
            code: RESPONSE_CODE.STORE_API_KEY_VERIFICATION_FAILED,
            error: "Failed to verify API key." 
        }, { status: 500 });
    }
} 