import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"
import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/app/[locale]/lib/auth';
import { db } from '@/app/[locale]/lib/db';
import RESPONSE_CODE from '@/app/[locale]/lib/response-code';
import { v4 as uuidv4 } from 'uuid';
import { locales } from '@/app/[locale]/lib/navigation';
import { parsePhoneNumberFromString } from 'libphonenumber-js';
import { StoreService } from '@/app/[locale]/services/main';

/**
 * Combines class names with Tailwind CSS merge
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// ===== GENERATOR UTILITIES =====

/**
 * Generates a unique identifier using uuid v4
 */
export function generateUUID(): string {
  return uuidv4();
}

/**
 * Generates a unique order ID with prefix
 */
export function generateOrderId(prefix: string = 'order'): string {
  return `${prefix}_${generateUUID()}`;
}

/**
 * Generates a unique tracking code with prefix
 */
export function generateTrackingCode(prefix: string = 'TRK'): string {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2, 8);
  return `${prefix}${timestamp}${random}`.toUpperCase();
}

/**
 * Generates a unique API key with prefix
 */
export function generateApiKey(prefix: string = 'fsc'): string {
  return `${prefix}_${generateUUID().replace(/-/g, '')}`;
}

/**
 * Generates a unique invoice ID with prefix
 */
export function generateInvoiceId(prefix: string = 'INV', storeId?: number, orderId?: number): string {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2, 8);
  
  if (storeId && orderId) {
    return `${prefix}-${storeId}-${orderId}-${timestamp}${random}`.toUpperCase();
  } else if (storeId) {
    return `${prefix}-${storeId}-${timestamp}${random}`.toUpperCase();
  } else {
    return `${prefix}-${timestamp}${random}`.toUpperCase();
  }
}

// ===== DOMAIN AND URL UTILITIES =====

/**
 * Extracts domain from URL
 */
export function extractDomain(url: string): string {
  try {
    let domain = url.replace(/^https?:\/\//, '');
    domain = domain.split('/')[0];
    domain = domain.split(':')[0];
    return domain.toLowerCase();
  } catch (error) {
    console.error('Error extracting domain:', error);
    return url;
  }
}

// ===== COMMON UTILITIES =====

/**
 * Removes locale prefix from pathname
 */
export const removeLocalePrefix = (pathname: string) => {
  for (const locale of locales) {
    if (pathname.startsWith(`/${locale}`)) {
      return pathname.replace(`/${locale}`, '') || '/';
    }
  }
  return pathname;
};

/**
 * Gets device type from user agent
 */
export function getDeviceType(userAgent?: string): { device_type: 'Mobile' | 'Tablet' | 'Desktop'; browser?: string; os?: string } {
  if (!userAgent) {
    return { device_type: 'Desktop' };
  }

  const ua = userAgent.toLowerCase();
  
  if (/(android|webos|iphone|ipad|ipod|blackberry|iemobile|opera mini)/i.test(ua)) {
    if (/(ipad|tablet|playbook|silk)|(android(?!.*mobile))/i.test(ua)) {
      return { device_type: 'Tablet' };
    }
    return { device_type: 'Mobile' };
  }
  
  return { device_type: 'Desktop' };
}

/**
 * Gets browser and OS information from user agent
 */
export function getBrowserAndOS(userAgent?: string): { browser?: string; os?: string } {
  if (!userAgent) {
    return {};
  }

  const ua = userAgent.toLowerCase();
  let browser = '';
  let os = '';

  if (ua.includes('chrome')) browser = 'Chrome';
  else if (ua.includes('firefox')) browser = 'Firefox';
  else if (ua.includes('safari')) browser = 'Safari';
  else if (ua.includes('edge')) browser = 'Edge';
  else if (ua.includes('opera')) browser = 'Opera';

  if (ua.includes('windows')) os = 'Windows';
  else if (ua.includes('mac')) os = 'macOS';
  else if (ua.includes('linux')) os = 'Linux';
  else if (ua.includes('android')) os = 'Android';
  else if (ua.includes('ios')) os = 'iOS';

  return { browser, os };
}

/**
 * Processes order attribution data
 */
export function processOrderAttribution(data: any, request?: Request): any { 
  if (!request) return data;
  
  const userAgent = request.headers.get('user-agent') || '';
  const referer = request.headers.get('referer') || '';
  
  const deviceInfo = getDeviceType(userAgent);
  const browserInfo = getBrowserAndOS(userAgent);
  
  return {
    ...data,
    device_type: deviceInfo.device_type,
    browser: browserInfo.browser,
    os: browserInfo.os,
    user_agent: userAgent,
    referrer: referer
  };
}

// ===== VALIDATION UTILITIES =====

/**
 * Validates Bangladeshi phone number using libphonenumber-js
 */
export function validatePhoneNumber(phone: string): { isValid: boolean; error?: string; normalizedPhone?: string } {
  if (!phone || typeof phone !== 'string') {
    return { isValid: false, error: 'Phone number is required' };
  }
  const parsed = parsePhoneNumberFromString(phone, 'BD');
  if (parsed && parsed.isValid() && parsed.country === 'BD') {
    // Return normalized in local format (01XXXXXXXXX)
    let normalized = String(parsed.nationalNumber);
    if (!normalized.startsWith('0')) {
      normalized = '0' + normalized;
    }
    return { isValid: true, normalizedPhone: normalized };
  }
  return {
    isValid: false,
    error: 'Invalid Bangladesh phone number format. Use: 01XXXXXXXXX or +8801XXXXXXXXX'
  };
}

/**
 * Normalizes phone number to standard format using libphonenumber-js
 */
export function normalizePhoneNumber(phone: string): string | null {
  const validation = validatePhoneNumber(phone);
  return validation.isValid ? validation.normalizedPhone || null : null;
}

// ===== PASSWORD UTILITIES (Browser-compatible) =====

export class PasswordUtils {
  private static readonly saltRounds = 10;

  /**
   * Hashes a password using a simple hash function (for demo purposes)
   * In production, use a proper password hashing library
   */
  static async hashPassword(password: string): Promise<string> {
    // Simple hash function - in production, use bcrypt or similar
    const encoder = new TextEncoder();
    const data = encoder.encode(password + 'salt');
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    return hashHex;
  }

  /**
   * Compares a password with a hash
   */
  static async comparePassword(password: string, hashedPassword: string): Promise<boolean> {
    const hashedInput = await this.hashPassword(password);
    return hashedInput === hashedPassword;
  }

  /**
   * Gets the salt rounds used for hashing
   */
  static getSaltRounds(): number {
    return this.saltRounds;
  }
}

// ===== COURIER UTILITIES =====

/**
 * Gets courier API configuration
 */
export function getCourierApiConfig(provider: 'bd' | 'steadfast'): any {
  const configs = {
    bd: {
      apiKey: process.env.BD_COURIER_API_KEY,
      baseUrl: process.env.BD_COURIER_BASE_URL,
      headers: {}
    },
    steadfast: {
      apiKey: process.env.STEADFAST_API_KEY,
      secretKey: process.env.STEADFAST_SECRET_KEY,
      baseUrl: process.env.STEADFAST_COURIER_BASE_URL,
      headers: {}
    }
  };

  return configs[provider];
}

/**
 * Makes request to Steadfast API using store credentials
 */
export async function makeSteadfastRequest(
  endpoint: string,
  data: any = undefined,
  config: any,
  method: 'GET' | 'POST' = 'POST'
): Promise<any> {
  const url = `${config.baseUrl}${endpoint}`;
  const options: RequestInit = {
    method,
    headers: {
      'Content-Type': 'application/json',
      'Api-Key': config.apiKey,
      'Secret-Key': config.secretKey,
      ...config.headers,
    },
  };
  if (method === 'POST' && data) {
    options.body = JSON.stringify(data);
  }
  return fetch(url, options);
}

/**
 * Validates Steadfast API credentials by checking balance
 */
export async function validateSteadfastCredentials(
  storeCredentials: { steadfast_apikey: string; steadfast_secretkey: string }
): Promise<{ success: boolean; balance?: number; error?: string }> {
  try {
    const config = getCourierApiConfig('steadfast');
    const balanceUrl = `${config.baseUrl}/get_balance`;

    const response = await fetch(balanceUrl, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Api-Key': storeCredentials.steadfast_apikey,
        'Secret-Key': storeCredentials.steadfast_secretkey,
      }
    });

    if (!response.ok) {
      const errorText = await response.text();
      return {
        success: false,
        error: `Authentication failed: ${response.status} - ${errorText}`
      };
    }

    const result = await response.json();
    
    if (result.status === 200 && typeof result.current_balance === 'number') {
      return {
        success: true,
        balance: result.current_balance
      };
    } else {
      return {
        success: false,
        error: 'Invalid response format from Steadfast API'
      };
    }
  } catch (error) {
    console.error('Steadfast credentials validation failed:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Network error occurred'
    };
  }
}

/**
 * Processes courier check request
 */
export async function processCourierCheck(
  requestData: any,
  config: any
): Promise<any> {
  try {
    const { phone, courier } = requestData;
    
    if (!phone || !courier) {
      throw new Error('Phone and courier are required');
    }

    // Validate phone number
    const phoneValidation = validatePhoneNumber(phone);
    if (!phoneValidation.isValid) {
      throw new Error(phoneValidation.error || 'Invalid phone number');
    }

    // Make API request based on courier
    let result;
    switch (courier.toLowerCase()) {
      case 'steadfast':
        result = await makeSteadfastRequest('/api/courier/steadfast', requestData, config);
        break;
      default:
        throw new Error(`Unsupported courier: ${courier}`);
    }

    return result;
  } catch (error) {
    console.error('Courier check failed:', error);
    throw error;
  }
}

/**
 * Processes bulk courier check
 */
export async function processBulkCourierCheck(
  requests: any[],
  config: any
): Promise<any> {
  try {
    const results = [];
    
    for (const request of requests) {
      try {
        const result = await processCourierCheck(request, config);
        results.push({ ...request, success: true, data: result });
      } catch (error) {
        results.push({ 
          ...request, 
          success: false, 
          error: error instanceof Error ? error.message : 'Unknown error' 
        });
      }
    }

    return results;
  } catch (error) {
    console.error('Bulk courier check failed:', error);
    throw error;
  }
}

// ===== AUTHENTICATION UTILITIES =====

/**
 * Authenticates user
 */
export async function authenticateUser(
  request: NextRequest,
  storeId?: number,
  getStoreByApiKey?: (apiKey: string) => Promise<any>
): Promise<any> {
  try {
    const session = await auth();
    
    if (session?.user) {
      return {
        success: true,
        user: session.user,
        ownerId: session.user.id
      };
    }

    if (getStoreByApiKey) {
      const apiKey = request.headers.get('x-api-key') || request.headers.get('authorization')?.replace('Bearer ', '');
      
      if (!apiKey) {
        throw new Error('API key is required');
      }

      const store = await getStoreByApiKey(apiKey);
      if (!store) {
        throw new Error('Invalid API key');
      }

      return {
        success: true,
        store,
        ownerId: store.owner_id
      };
    }

    return {
      success: false,
      error: 'Authentication required',
      status: 401
    };
  } catch (error) {
    console.error('Authentication error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Authentication failed',
      status: 401
    };
  }
}

/**
 * Authenticates API request
 */
export async function authenticateApiRequest(
  request: NextRequest,
  storeId?: number
): Promise<{
  success: boolean;
  ownerId?: number;
  store?: any;
  error?: string;
  status?: number;
  code?: string;
}> {
  try {
    // Validate store ID if provided
    if (storeId) {
      const storeIdValidation = validateStoreId(storeId.toString());
      if (!storeIdValidation.success) {
        return {
          success: false,
          error: storeIdValidation.error || 'Invalid store ID',
          status: 400,
          code: 'INVALID_STORE_ID'
        };
      }
    }

    // Try to authenticate user
    const authResult = await authenticateUser(request, storeId, StoreService.getStoreByApiKey);
    
    if (!authResult.success) {
      return {
        success: false,
        error: authResult.error || 'Authentication failed',
        status: authResult.status || 401,
        code: 'AUTHENTICATION_FAILED'
      };
    }

    // If storeId is provided, fetch the store and verify ownership
    if (storeId && authResult.ownerId) {
      try {
        const ownerId = typeof authResult.ownerId === 'string' ? parseInt(authResult.ownerId, 10) : authResult.ownerId;
        
        const store = await db.stores.findFirst({
          where: {
            id: storeId,
            owner_id: ownerId
          }
        });

        if (!store) {
          return {
            success: false,
            error: 'Store not found or you don\'t have permission to access it',
            status: 404,
            code: 'STORE_NOT_FOUND'
          };
        }

        return {
          success: true,
          ownerId: ownerId,
          store: store
        };
      } catch (dbError) {
        console.error('Database error fetching store:', dbError);
        return {
          success: false,
          error: 'Failed to fetch store',
          status: 500,
          code: 'DATABASE_ERROR'
        };
      }
    }

    return {
      success: true,
      ownerId: authResult.ownerId,
      store: authResult.store
    };
  } catch (error) {
    console.error('API authentication error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Authentication failed',
      status: 500,
      code: 'AUTHENTICATION_ERROR'
    };
  }
}

/**
 * Verifies store ownership
 */
export async function verifyStoreOwnership(
  storeId: number,
  ownerId: number,
  getStoreByIdAndOwnerId: (storeId: number, ownerId: number) => Promise<any>
): Promise<any> {
  try {
    const store = await getStoreByIdAndOwnerId(storeId, ownerId);
    
    if (!store) {
      return {
        success: false,
        error: 'Store not found or you don\'t have permission to access it',
        status: 404
      };
    }

    return {
      success: true,
      store
    };
  } catch (error) {
    console.error('Store ownership verification error:', error);
    return {
      success: false,
      error: 'Failed to verify store ownership',
      status: 500
    };
  }
}

/**
 * Parses and validates request
 */
export async function parseAndValidateRequest<T>(
  request: NextRequest,
  schema: { safeParse: (data: any) => { success: boolean; data?: T; error?: any } }
): Promise<any> {
  try {
    let data;
    
    const contentType = request.headers.get('content-type');
    if (contentType?.includes('application/json')) {
      data = await request.json();
    } else {
      data = Object.fromEntries(await request.formData());
    }

    const validation = schema.safeParse(data);
    
    if (!validation.success) {
      return {
        success: false,
        error: 'Validation failed',
        details: validation.error?.errors || []
      };
    }

    return {
      success: true,
      data: validation.data
    };
  } catch (error) {
    console.error('Request parsing error:', error);
    return {
      success: false,
      error: 'Failed to parse request'
    };
  }
}

// ===== RESPONSE UTILITIES =====

/**
 * Creates error response
 */
export function createErrorResponse(
  error: string,
  code: string = RESPONSE_CODE.ERROR,
  status: number = 400,
  details?: any
): NextResponse {
  return NextResponse.json(
    {
      success: false,
      error,
      code,
      details
    },
    { status }
  );
}

/**
 * Creates success response
 */
export function createSuccessResponse(
  data: any,
  code: string = RESPONSE_CODE.SUCCESS,
  status: number = 200,
  message?: string
): NextResponse {
  return NextResponse.json(
    {
      success: true,
      data,
      code,
      message
    },
    { status }
  );
}

/**
 * Handles API errors
 */
export function handleApiError(error: any, context: string = 'API'): NextResponse {
  console.error(`[${context}] Error:`, error);
  
  if (error instanceof Error) {
    return createErrorResponse(error.message, RESPONSE_CODE.ERROR, 500);
  }
  
  return createErrorResponse('An unexpected error occurred', RESPONSE_CODE.ERROR, 500);
}

/**
 * Extracts pagination parameters from request
 */
export function extractPaginationParams(request: NextRequest): {
  page: number;
  limit: number;
  search?: string;
  sort?: string;
} {
  const searchParams = request.nextUrl.searchParams;
  
  const page = parseInt(searchParams.get('page') || '1');
  const limit = parseInt(searchParams.get('limit') || '10');
  const search = searchParams.get('search') || undefined;
  const sort = searchParams.get('sort') || undefined;
  
  return {
    page: isNaN(page) ? 1 : Math.max(1, page),
    limit: isNaN(limit) ? 10 : Math.max(1, Math.min(100, limit)),
    search,
    sort
  };
}

/**
 * Creates pagination response
 */
export function createPaginationResponse(
  data: any[],
  total: number,
  page: number,
  limit: number,
  search?: string,
  sort?: string
) {
  const totalPages = Math.ceil(total / limit);
  const hasNext = page < totalPages;
  const hasPrev = page > 1;
  
  return {
    success: true,
    data,
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasNext,
      hasPrev
    },
    search,
    sort
  };
}

/**
 * Converts hex color to HSL format
 */
export const hexToHSL = (hex: string): string => {
  hex = hex.replace(/^#/, '');
  if (hex.length !== 6) throw new Error('Invalid hex code');
  const r = parseInt(hex.substring(0, 2), 16) / 255;
  const g = parseInt(hex.substring(2, 4), 16) / 255;
  const b = parseInt(hex.substring(4, 6), 16) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0, l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h /= 6;
  }
  return `${Math.round(h * 360)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%`;
};

/**
 * Validates store ID
 */
export function validateStoreId(storeIdParam: string): { success: boolean; storeId?: number; error?: string } {
  if (!storeIdParam) {
    return { success: false, error: 'Store ID is required' };
  }

  const storeId = parseInt(storeIdParam);
  if (isNaN(storeId) || storeId <= 0) {
    return { success: false, error: 'Invalid store ID format' };
  }

  return { success: true, storeId };
}

/**
 * Formats a date to a readable string
 */
export function formatDate(date: Date | string | number): string {
  const dateObj = new Date(date);
  
  if (isNaN(dateObj.getTime())) {
    return 'Invalid date';
  }
  
  const now = new Date();
  const diffInMs = now.getTime() - dateObj.getTime();
  const diffInMinutes = Math.floor(diffInMs / (1000 * 60));
  const diffInHours = Math.floor(diffInMinutes / 60);
  const diffInDays = Math.floor(diffInHours / 24);
  
  // If it's within the last minute
  if (diffInMinutes < 1) {
    return 'just now';
  }
  
  // If it's within the last hour
  if (diffInMinutes < 60) {
    return `${diffInMinutes}m ago`;
  }
  
  // If it's within the last day
  if (diffInHours < 24) {
    return `${diffInHours}h ago`;
  }
  
  // If it's within the last week
  if (diffInDays < 7) {
    return `${diffInDays}d ago`;
  }
  
  // Otherwise, show the full date
  return dateObj.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
} 

// ===== INPUT HANDLERS FOR FORMS =====

/**
 * Restricts input to letters, numbers, and underscores (for usernames)
 */
export function handleUsernameInput(field: any) {
  return (e: React.FormEvent<HTMLInputElement>) => {
    const input = e.target as HTMLInputElement;
    input.value = input.value.replace(/[^a-zA-Z0-9_]/g, '');
    field.onChange(e);
  };
}

/**
 * Restricts input to digits and plus sign (for phone numbers)
 */
export function handlePhoneInput(field: any) {
  return (e: React.FormEvent<HTMLInputElement>) => {
    const input = e.target as HTMLInputElement;
    input.value = input.value.replace(/[^0-9+]/g, '');
    field.onChange(e);
  };
}

/**
 * Restricts input to no spaces (for email, website, etc.)
 */
export function handleNoSpacesInput(field: any) {
  return (e: React.FormEvent<HTMLInputElement>) => {
    const input = e.target as HTMLInputElement;
    input.value = input.value.replace(/\s/g, '');
    field.onChange(e);
  };
} 