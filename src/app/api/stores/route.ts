import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { StoreService } from "@/services/StoreService";

// GET all stores for the authenticated user
export async function GET() {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return NextResponse.json({ error: "Authentication required." }, { status: 401 });
        }
        
        const ownerId = parseInt(session.user.id, 10);
        const stores = await StoreService.getStoresByOwner(ownerId);
        
        return NextResponse.json(stores);
    } catch (error) {
        console.error("[API_GET_STORES] Error:", error);
        return NextResponse.json({ error: "Failed to fetch stores." }, { status: 500 });
    }
} 