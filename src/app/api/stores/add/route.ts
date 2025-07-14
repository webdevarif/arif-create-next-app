// src/app/api/stores/add/route.ts
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/app/[locale]/lib/auth";
import { StoreService } from "@/app/[locale]/services/main";
import { extractDomain, createErrorResponse, createSuccessResponse, handleApiError } from "@/app/[locale]/lib/utils";
import RESPONSE_CODE from "@/app/[locale]/lib/response-code";

export async function POST(request: NextRequest) {
    try {
        // Authenticate user (session only for store creation)
        const session = await auth();
        if (!session?.user?.id) {
            return createErrorResponse(
                "Authentication required.",
                RESPONSE_CODE.AUTHENTICATION_REQUIRED,
                401
            );
        }
        
        const ownerId = parseInt(session.user.id, 10);

        // Parse request body
        let body;
        try {
            body = await request.json();
        } catch (error) {
            return createErrorResponse(
                "Invalid JSON in request body.",
                RESPONSE_CODE.ERROR,
                400
            );
        }

        const { url, name: providedName } = body;

        if (!url) {
            return createErrorResponse(
                "Site URL is required.",
                RESPONSE_CODE.STORE_INVALID_URL,
                400
            );
        }

        // Extract domain for better name generation
        const domain = extractDomain(url);
        const name = providedName || domain;
        
        const result = await StoreService.createStore({ name, url }, ownerId);

        if (!result.success) {
            return createErrorResponse(
                result.error!,
                RESPONSE_CODE.STORE_CREATION_FAILED,
                400
            );
        }

        return createSuccessResponse(
            { store: result.store },
            RESPONSE_CODE.STORE_CREATION_SUCCESS,
            201,
            "Store created successfully!"
        );

    } catch (error) {
        return handleApiError(error, 'CREATE_STORE');
    }
} 