import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { StoreService } from "@/services/StoreService";

// POST regenerate API key
export async function POST(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return NextResponse.json({ error: "Authentication required." }, { status: 401 });
        }

        const storeId = parseInt(params.id, 10);
        const ownerId = parseInt(session.user.id, 10);

        if (isNaN(storeId)) {
            return NextResponse.json({ error: "Invalid store ID." }, { status: 400 });
        }

        const result = await StoreService.regenerateApiKey(storeId, ownerId);

        if (!result.success) {
            return NextResponse.json({ error: result.error }, { status: 400 });
        }

        return NextResponse.json(result.store);
    } catch (error) {
        console.error("[API_REGENERATE_KEY] Error:", error);
        return NextResponse.json({ error: "Failed to regenerate API key." }, { status: 500 });
    }
} 