import { NextRequest, NextResponse } from 'next/server';
import { StoreService } from '@/services/main';
import { createErrorResponse, createSuccessResponse, handleApiError } from '@/lib/utils';

// Helper to get store's API key and base domain (fetch from DB)
async function getStoreApiInfo(storeId: number) {
  const store = await StoreService.getStoreById(storeId);
  // Use extractDomain to get the base domain (no protocol)
  const { extractDomain } = await import('@/lib/utils');
  const baseDomain = store?.url ? extractDomain(store.url) : '';
  return { apiKey: store?.api_key, baseDomain };
}

async function fetchWithProtocolFallback({
  baseDomain,
  apiKey,
  method = 'GET',
  body = undefined,
  endpoint = '/wp-json/fast-courier/v1/settings',
}: {
  baseDomain: string;
  apiKey: string;
  method?: 'GET' | 'POST';
  body?: any;
  endpoint?: string;
}) {
  const protocols = ['https', 'http'];
  let lastError;
  for (const protocol of protocols) {
    const url = `${protocol}://${baseDomain}${endpoint}`;
    try {
      const res = await fetch(url, {
        method,
        headers: {
          'X-API-Key': apiKey,
          ...(method === 'POST' ? { 'Content-Type': 'application/json' } : {}),
        },
        ...(body ? { body: JSON.stringify(body) } : {}),
        cache: 'no-store',
      });
      const data = await res.json();
      if (res.ok && data.success) {
        return { success: true, data: data.data };
      } else {
        lastError = { error: data.message || 'Failed', code: data.code, status: res.status };
      }
    } catch (err) {
      lastError = { error: err instanceof Error ? err.message : String(err) };
    }
  }
  return { success: false, ...lastError };
}

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const storeId = parseInt(params.id, 10);
    if (isNaN(storeId)) {
      return createErrorResponse('Invalid store ID', 'STORE_INVALID_ID', 400);
    }
    const { apiKey, baseDomain } = await getStoreApiInfo(storeId);
    if (!apiKey || !baseDomain) {
      return createErrorResponse('Store API key or site URL not found', 'STORE_API_INFO_MISSING', 400);
    }
    const result = await fetchWithProtocolFallback({ baseDomain, apiKey });
    if (!result.success) {
      const error = (result as any).error || 'Failed to fetch settings';
      const code = (result as any).code || 'SETTINGS_FETCH_FAILED';
      const status = (result as any).status || 400;
      return createErrorResponse(error, code, status);
    }
    return createSuccessResponse(result.data);
  } catch (error) {
    return handleApiError(error, 'STORE_SETTINGS_GET');
  }
}

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const storeId = parseInt(params.id, 10);
    if (isNaN(storeId)) {
      return createErrorResponse('Invalid store ID', 'STORE_INVALID_ID', 400);
    }
    const { apiKey, baseDomain } = await getStoreApiInfo(storeId);
    if (!apiKey || !baseDomain) {
      return createErrorResponse('Store API key or site URL not found', 'STORE_API_INFO_MISSING', 400);
    }
    const body = await request.json();
    const result = await fetchWithProtocolFallback({ baseDomain, apiKey, method: 'POST', body });
    if (!result.success) {
      const error = (result as any).error || 'Failed to save settings';
      const code = (result as any).code || 'SETTINGS_SAVE_FAILED';
      const status = (result as any).status || 400;
      return createErrorResponse(error, code, status);
    }
    return createSuccessResponse(result.data);
  } catch (error) {
    return handleApiError(error, 'STORE_SETTINGS_POST');
  }
} 