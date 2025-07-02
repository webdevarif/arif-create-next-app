
import { NextRequest, NextResponse } from 'next/server';
import { StoreService } from '@/services/StoreService';
import RESPONSE_CODE from '@/lib/response-code';

export async function validateApiKey(apiKey: string) {
    if (!apiKey) {
        return null;
    }

    const store = await StoreService.getStoreByApiKey(apiKey);

    if (!store) {
        return null;
    }

    return store;
}

export async function authenticate(req: NextRequest) {
    const apiKey = req.headers.get('x-api-key');

    if (!apiKey) {
        return NextResponse.json({
            success: false,
            code: RESPONSE_CODE.AUTHENTICATION_REQUIRED,
            error: 'Authentication required.',
        }, { status: 401 });
    }

    const store = await validateApiKey(apiKey);

    if (!store) {
        return NextResponse.json({
            success: false,
            code: RESPONSE_CODE.AUTHENTICATION_REQUIRED,
            error: 'Invalid API key.',
        }, { status: 401 });
    }

    return store;
}
