import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { StoreService } from "@/services/StoreService";
import { validateApiKey } from '@/lib/auth-api-key';

// POST regenerate API key
export async function POST(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
        const session = await auth();
        const apiKey = request.headers.get('x-api-key');

        let ownerId;

        const storeId = parseInt(params.id, 10);
        if (isNaN(storeId)) {
            return NextResponse.json({ error: "Invalid store ID." }, { status: 400 });
        }

        if (session?.user?.id) {
            ownerId = parseInt(session.user.id, 10);
        } else if (apiKey) {
            const validatedStore = await validateApiKey(apiKey);
            if (validatedStore && validatedStore.id === storeId) {
                ownerId = validatedStore.owner_id;
            } else {
                return NextResponse.json({ error: 'Invalid API key for this store.' }, { status: 401 });
            }
        } else {
            return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
        }

        if (!ownerId) {
            return NextResponse.json({ error: 'Could not determine owner from session or API key.' }, { status: 401 });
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