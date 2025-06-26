import { NextResponse } from "next/server";
import { StoreService } from "@/services/StoreService";
import RESPONSE_CODE from "@/lib/response-code";

export async function POST(
  request: Request,
  context: { params: { id: string } }
) {
  try {
    const contentType = request.headers.get('content-type') || '';
    console.log("[API_ACCEPT_CONNECTION] Content-Type:", contentType);
    console.log("[API_ACCEPT_CONNECTION] Store ID:", context.params.id);

    let url: string | undefined;
    let apiKey: string | undefined;

    if (contentType.includes('application/json')) {
      // Handle JSON request
      const body = await request.json();
      url = body.url;
      apiKey = body.apiKey;
    } else if (contentType.includes('multipart/form-data')) {
      // Handle form-data request
      const formData = await request.formData();
      url = formData.get('url') as string;
      apiKey = formData.get('apiKey') as string;
    } else {
      return NextResponse.json({
        success: false,
        error: "Unsupported content type. Use application/json or multipart/form-data",
        receivedContentType: contentType
      }, { status: 400 });
    }

    // Validate required fields
    if (!url || !apiKey) {
      return NextResponse.json({
        success: false,
        code: RESPONSE_CODE.STORE_URL_OR_API_KEY_MISSING,
        error: "Store URL or API key is missing.",
      }, { status: 400 });
    }

    // Validate store ID
    const storeId = Number(context.params.id);
    if (isNaN(storeId)) {
      return NextResponse.json({
        success: false,
        code: RESPONSE_CODE.STORE_INVALID_ID,
        error: "Invalid store ID.",
      }, { status: 400 });
    }

    // Verify store exists with provided credentials
    const domain = StoreService.extractDomain(url);
    const store = await StoreService.storeExistsByIdAndUrlAndApiKey(storeId, domain, apiKey);

    if (!store) {
      return NextResponse.json({
        success: false,
        code: RESPONSE_CODE.STORE_INVALID_URL_OR_API_KEY,
        url: domain,
        apiKey: apiKey,
        storeId: storeId,
        error: "Invalid store URL or API key.",
      }, { status: 400 });
    }

    // Return successful connection
    return NextResponse.json({
      success: true,
      code: RESPONSE_CODE.STORE_CONNECTION_SUCCESS,
      data: store
    });

  } catch (error) {
    console.error("[API_ACCEPT_CONNECTION] Error:", error);
    // Prisma error for missing table: P2021
    if (
      typeof error === 'object' && error !== null &&
      'code' in error && (error as any).code === 'P2021'
    ) {
      return NextResponse.json({
        success: false,
        code: RESPONSE_CODE.STORE_NOT_FOUND,
        error: "Store system is not initialized or this store is not registered. Please contact support or check your API key and URL."
      }, { status: 400 });
    }
    return NextResponse.json({
      success: false,
      code: RESPONSE_CODE.STORE_CONNECTION_FAILED,
      error: "Store connection failed.",
      details: error instanceof Error ? error.message : String(error)
    }, { status: 500 });
  }
}
