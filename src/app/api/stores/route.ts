import { NextResponse } from "next/server";
import { auth } from "@/app/[locale]/lib/auth";
import { StoreService } from "@/app/[locale]/services/main";
import RESPONSE_CODE from "@/app/[locale]/lib/response-code";

export const dynamic = 'force-dynamic'
// GET all stores for the authenticated user
export async function GET() {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return NextResponse.json({ 
                success: false,
                code: RESPONSE_CODE.AUTHENTICATION_REQUIRED,
                error: "Authentication required." 
            }, { status: 401 });
        }
        
        const ownerId = parseInt(session.user.id, 10);
        const stores = await StoreService.getStoresByOwner(ownerId);
        
        return NextResponse.json(stores);
    } catch (error) {
        console.error("[API_GET_STORES] Error:", error);
        return NextResponse.json({ 
            success: false,
            code: RESPONSE_CODE.STORE_FETCH_FAILED,
            error: "Failed to fetch stores." 
        }, { status: 500 });
    }
} 