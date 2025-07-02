import { NextRequest, NextResponse } from 'next/server';
import { StoreService } from '@/services/StoreService';
import RESPONSE_CODE from "@/lib/response-code";
import { auth } from '@/lib/auth';
import { validateApiKey } from '@/lib/auth-api-key';

export async function GET(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const storeId = Number(params?.id);
        if (!params?.id || isNaN(storeId)) {
            return NextResponse.json({
                success: false,
                code: RESPONSE_CODE.STORE_INVALID_ID,
                error: "Invalid or missing store ID.",
            }, { status: 400 });
        }

        const session = await auth();
        const apiKey = request.headers.get('x-api-key');

        let ownerId;

        if (session?.user?.id) {
            ownerId = parseInt(session.user.id, 10);
        } else if (apiKey) {
            const validatedStore = await validateApiKey(apiKey);
            if (validatedStore && validatedStore.id === storeId) {
                ownerId = validatedStore.owner_id;
            } else {
                return NextResponse.json({ 
                    success: false,
                    code: RESPONSE_CODE.UNAUTHORIZED,
                    error: 'Invalid API key for this store.' 
                }, { status: 401 });
            }
        } else {
            return NextResponse.json({ 
                success: false,
                code: RESPONSE_CODE.UNAUTHORIZED,
                error: 'Authentication required.' 
            }, { status: 401 });
        }

        if (!ownerId) {
            return NextResponse.json({ 
                success: false,
                code: RESPONSE_CODE.UNAUTHORIZED,
                error: 'Could not determine owner from session or API key.' 
            }, { status: 401 });
        }

        console.log("[API_CHECK_CONNECTION] Store ID:", storeId);

        const store = await StoreService.getStoreById(storeId);
        
        if (!store) {
            return NextResponse.json({
                success: false, code: RESPONSE_CODE.STORE_NOT_FOUND, error: "Store not found.", storeId,
            }, { status: 400 });
        }

        console.log("[API_CHECK_CONNECTION] Store data:", store);

        if (!store.is_verified) {
            return NextResponse.json({
                success: false, code: RESPONSE_CODE.STORE_NOT_VERIFIED, error: "Store is not verified.",
            }, { status: 400 });
        }

        if (!store.api_key) {
            return NextResponse.json({
                success: false, code: RESPONSE_CODE.STORE_API_KEY_REQUIRED, error: "Store API key is missing.", storeId, storeUrl: store.url
            }, { status: 400 });
        }

        if (!store.url) {
            return NextResponse.json({
                success: false, code: RESPONSE_CODE.STORE_INVALID_URL, error: "Store URL is missing.", storeId
            }, { status: 400 });
        }

        // Check store connection status by making API call to WordPress
        try {
            const protocol = request.headers.get("x-forwarded-proto") || "http";
            const statusUrl = `${protocol}://${store.url}/wp-json/fast-courier/v1/store/status`;
            console.log(`[API_CHECK_CONNECTION] Trying POST ${statusUrl}`);
            
            const response = await fetch(statusUrl, {
                method: 'POST',
                headers: {
                    'x-api-key': store.api_key,
                    'Content-Type': 'application/json',
                },
                signal: AbortSignal.timeout(15000), // 15 seconds timeout
            });

            if (!response.ok) {
                return NextResponse.json({
                    success: false,
                    code: RESPONSE_CODE.STORE_CONNECTION_FAILED,
                    error: `Store responded with status ${response.status}`,
                    storeId,
                    storeUrl: store.url
                }, { status: 400 });
            }
            const statusData = await response.json();
            return NextResponse.json({
                success: true,
                code: RESPONSE_CODE.STORE_CONNECTION_SUCCESS,
                connected: statusData.success && statusData.data?.connected,
                store_id: statusData.data?.store_id || storeId,
                store_url: statusData.data?.store_url || store.url,
                timestamp: statusData.data?.timestamp || new Date().toISOString()
            });

        } catch (fetchError) {
            console.error("[API_CHECK_CONNECTION] Fetch error:", fetchError);
            const message = fetchError instanceof Error ? fetchError.message : String(fetchError);
            return NextResponse.json({
                success: false,
                code: RESPONSE_CODE.STORE_CONNECTION_FAILED,
                error: "Failed to connect to store. Please check the store URL and API key.",
                storeId,
                storeUrl: store.url,
                details: message.includes('TimeoutError') ? 'Request timed out after 15 seconds.' : message,
            }, { status: 400 });
        }

    } catch (error) {
        console.error("[API_CHECK_CONNECTION] Error:", error);
        
        if (error instanceof Error && (error as any).code === 'P2021') {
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