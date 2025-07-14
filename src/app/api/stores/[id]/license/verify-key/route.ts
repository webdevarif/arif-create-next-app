// src/app/api/stores/[id]/license/verify-key/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { authenticateApiRequest, createErrorResponse, createSuccessResponse, handleApiError } from '@/app/[locale]/lib/utils';
import { StoreService } from '@/app/[locale]/services/main';
import { StoreUtils } from '@/app/[locale]/services/core';

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const storeId = parseInt(params.id, 10);
    if (isNaN(storeId)) {
      return createErrorResponse('Invalid store ID', 'INVALID_STORE_ID', 400);
    }

    // Parse request body to get store URL/domain
    let body;
    try {
      body = await request.json();
    } catch (error) {
      return createErrorResponse('Invalid JSON in request body', 'INVALID_REQUEST_BODY', 400);
    }

    const { store_url, store_domain } = body;
    const storeUrl = store_url || store_domain;

    if (!storeUrl) {
      return createErrorResponse('Store URL or domain is required', 'STORE_URL_REQUIRED', 400);
    }

    // Get API key from headers
    const apiKey = request.headers.get('x-api-key');
    if (!apiKey) {
      return createErrorResponse('API key is required', 'API_KEY_REQUIRED', 400);
    }

    // Verify API key and get store
    const store = await StoreService.getStoreByApiKey(apiKey);
    if (!store) {
      return createSuccessResponse({ 
        valid: false, 
        message: 'Invalid API key' 
      });
    }

    // Check if store ID matches (if provided in URL)
    if (store.id !== storeId) {
      return createSuccessResponse({ 
        valid: false, 
        message: 'API key does not match the requested store' 
      });
    }

    // Verify store URL/domain exists in database
    const storeByDomain = await StoreUtils.storeExistsByDomain(storeUrl);
    if (!storeByDomain) {
      return createSuccessResponse({ 
        valid: false, 
        message: 'Store domain not found in database' 
      });
    }

    // Check if the found store matches the API key
    if (storeByDomain.id !== store.id) {
      return createSuccessResponse({ 
        valid: false, 
        message: 'Store domain does not match the API key' 
      });
    }

    // All checks passed
    return createSuccessResponse({ 
      valid: true, 
      message: 'Store API key and domain verified successfully',
      store: {
        id: store.id,
        name: store.name,
        url: store.url,
        is_verified: store.is_verified,
        is_active: store.is_active
      }
    });

  } catch (error) {
    return handleApiError(error, 'VERIFY_API_KEY');
  }
} 