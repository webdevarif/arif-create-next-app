// src/app/api/stores/add/route.ts
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { StoreService } from "@/services/StoreService";
import RESPONSE_CODE from "@/lib/response-code";

export async function POST(req: Request) {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return NextResponse.json({ error: "Authentication required." }, { status: 401 });
        }
        
        const ownerId = parseInt(session.user.id, 10);
        const body = await req.json();
        const { url, name: providedName } = body;

        if (!url) {
            return NextResponse.json({ error: "Site URL is required." }, { status: 400 });
        }

        // Use StoreService to extract domain for better name generation
        const domain = StoreService.extractDomain(url);
        const name = providedName || domain;
        
        const result = await StoreService.createStore({ name, url }, ownerId);

        if (!result.success) {
            return NextResponse.json({ 
                success: false,
                code: RESPONSE_CODE.STORE_CREATION_FAILED,
                error: result.error 
            }, { status: 400 });
        }

        return NextResponse.json({
            success: true,
            code: RESPONSE_CODE.STORE_CREATION_SUCCESS,
            message: "Store created successfully!",
            store: result.store
        }, { status: 201 });

    } catch (error) {
        console.error("[API_ADD_STORE] Error:", error);
        if (error instanceof Error && error.message.includes('Invalid URL')) {
            return NextResponse.json({ 
                success: false,
                code: RESPONSE_CODE.STORE_INVALID_URL,
                error: "Invalid URL provided." 
            }, { status: 400 });
        }
        return NextResponse.json({ 
            success: false,
            code: RESPONSE_CODE.UNEXPECTED_ERROR,
            error: "An unexpected error occurred." 
        }, { status: 500 });
    }
} 