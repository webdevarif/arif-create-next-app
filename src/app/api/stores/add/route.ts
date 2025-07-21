// src/app/api/stores/add/route.ts
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/app/[locale]/lib/auth";
import { StoreService } from "@/app/[locale]/services/main";
import { SubscriptionService } from "@/app/[locale]/services/subscription";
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

        // Check user account status first
        const user = await import('@/app/[locale]/lib/db').then(({ db }) => 
            db.user.findUnique({
                where: { id: ownerId },
                select: { 
                    is_active: true,
                    subscription: {
                        select: {
                            status: true
                        }
                    }
                }
            })
        );

        // Check if user has an active subscription
        const hasActiveSubscription = user?.subscription?.status === 'active';
        
        // User is considered active if either is_active is true OR they have an active subscription
        if (!user?.is_active && !hasActiveSubscription) {
            return createErrorResponse(
                "Your account is pending approval. Please contact support to activate your account.",
                RESPONSE_CODE.ACCOUNT_PENDING_APPROVAL,
                403
            );
        }

        // Check subscription limits
        const subscriptionLimits = await SubscriptionService.checkSubscriptionLimits(ownerId);
        if (!subscriptionLimits.can_create_store) {
            return createErrorResponse(
                "You have reached your store creation limit. Please upgrade your plan to create more stores.",
                RESPONSE_CODE.SUBSCRIPTION_LIMIT_EXCEEDED,
                403
            );
        }

        // Get current store count
        const currentStoreCount = await import('@/app/[locale]/lib/db').then(({ db }) => 
            db.stores.count({
                where: { owner_id: ownerId }
            })
        );

        // Get subscription to check max stores limit
        const subscription = await SubscriptionService.getUserSubscription(ownerId);
        if (subscription && currentStoreCount >= subscription.max_stores) {
            return createErrorResponse(
                `You have reached your maximum store limit (${subscription.max_stores}). Please upgrade your plan to create more stores.`,
                RESPONSE_CODE.STORE_LIMIT_EXCEEDED,
                403
            );
        }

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