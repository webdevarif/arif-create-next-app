// src/app/api/stores/[id]/route.ts

import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { StoreService } from "@/services/StoreService";

// GET store by ID
export async function GET(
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

        const store = await StoreService.getStoreByIdAndOwnerId(storeId, ownerId);
        
        if (!store) {
            return NextResponse.json({ error: "Store not found." }, { status: 404 });
        }

        return NextResponse.json(store);
    } catch (error) {
        console.error("[API_GET_STORE] Error:", error);
        return NextResponse.json({ error: "Failed to fetch store." }, { status: 500 });
    }
}

// PUT update store
export async function PUT(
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
        const body = await request.json();

        if (isNaN(storeId)) {
            return NextResponse.json({ error: "Invalid store ID." }, { status: 400 });
        }

        const result = await StoreService.updateStore(storeId, body, ownerId);

        if (!result.success) {
            return NextResponse.json({ error: result.error }, { status: 400 });
        }

        return NextResponse.json(result.store);
    } catch (error) {
        console.error("[API_UPDATE_STORE] Error:", error);
        return NextResponse.json({ error: "Failed to update store." }, { status: 500 });
    }
}

// DELETE store
export async function DELETE(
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

        const result = await StoreService.deleteStore(storeId, ownerId);

        if (!result.success) {
            return NextResponse.json({ error: result.error }, { status: 400 });
        }

        return NextResponse.json({ message: result.message });
    } catch (error) {
        console.error("[API_DELETE_STORE] Error:", error);
        return NextResponse.json({ error: "Failed to delete store." }, { status: 500 });
    }
}
