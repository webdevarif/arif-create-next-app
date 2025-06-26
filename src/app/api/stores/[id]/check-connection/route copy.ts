import { NextResponse } from "next/server";
import RESPONSE_CODE from "@/lib/response-code";
import { db } from "@/lib/db";

export async function GET(
  context: { params: { id: string } }
) {
  try {
    // Check if params and id exist
    if (!context?.params?.id) {
      return NextResponse.json({
        success: false,
        code: RESPONSE_CODE.STORE_INVALID_ID,
        error: "Store ID is missing from the request.",
      }, { status: 400 });
    }

    console.log("[API_CHECK_CONNECTION] Store ID:", context.params.id);

    // Validate store ID is a number
    const storeId = Number(context.params.id);
    if (isNaN(storeId)) {
      return NextResponse.json({
        success: false,
        code: RESPONSE_CODE.STORE_INVALID_ID,
        error: "Invalid store ID. Must be a number.",
      }, { status: 400 });
    }

    // Test direct database access
    let store;
    try {
      store = await db.stores.findFirst({
        where: {
          id: storeId,
        }
      });
      console.log("[API_CHECK_CONNECTION] Raw store data:", store);
    } catch (dbError) {
      console.error("[API_CHECK_CONNECTION] Database error:", dbError);
      return NextResponse.json({
        success: false,
        code: RESPONSE_CODE.STORE_NOT_FOUND,
        error: "Store system is not initialized. Please contact support.",
        details: dbError instanceof Error ? dbError.message : String(dbError)
      }, { status: 400 });
    }

    if (!store) {
        return NextResponse.json({
            success: false,
            code: RESPONSE_CODE.STORE_NOT_FOUND,
            error: "Store is not found.",
            storeId: context.params.id
        }, { status: 400 });
    }

    // Return basic store info for testing
    return NextResponse.json({
      success: true,
      code: RESPONSE_CODE.STORE_CONNECTION_SUCCESS,
      data: {
        connected: true,
        store_id: context.params.id,
        store_url: store.url,
        store_name: store.name,
        is_verified: store.is_verified,
        is_active: store.is_active,
        timestamp: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error("[API_CHECK_CONNECTION] Error:", error);
    
    // Check for Prisma table doesn't exist error
    if (
      typeof error === 'object' && error !== null &&
      'code' in error && (error as any).code === 'P2021'
    ) {
      return NextResponse.json({
        success: false,
        code: RESPONSE_CODE.STORE_NOT_FOUND,
        error: "Store system is not initialized. Please contact support."
      }, { status: 400 });
    }
    
    return NextResponse.json({
      success: false,
      error: "Check connection failed.",
      details: error instanceof Error ? error.message : String(error)
    }, { status: 500 });
  }
}

