// ===== VALIDATION TYPES =====

/**
 * Phone validation result interface
 */
export interface PhoneValidationResult {
    isValid: boolean;
    error?: string;
    normalizedPhone?: string;
}

// ===== COURIER TYPES =====

/**
 * Courier API configuration interface
 */
export interface CourierApiConfig {
  apiKey: string;
  secretKey?: string;
  baseUrl: string;
  timeout?: number;
}

/**
 * Courier API response interface
 */
export interface CourierApiResponse {
  success: boolean;
  data?: any;
  error?: string;
  status?: number;
  message?: string;
  details?: string;
}

/**
 * Courier check request interface
 */
export interface CourierCheckRequest {
  phone: string;
  storeId: number;
}

/**
 * Bulk courier check request interface
 */
export interface BulkCourierCheckRequest {
  data: CourierCheckRequest[];
}

/**
 * Courier check result interface
 */
export interface CourierCheckResult {
  success: boolean;
  phone: string;
  data?: any;
  error?: string;
  details?: string;
  status?: number;
}

/**
 * Bulk courier check result interface
 */
export interface BulkCourierCheckResult {
  success: boolean;
  summary: {
    total: number;
    successful: number;
    failed: number;
  };
  results: CourierCheckResult[];
}

// ===== API TYPES =====

/**
 * Authentication result interface
 */
export interface AuthResult {
  success: boolean;
  ownerId?: number;
  storeId?: number;
  error?: string;
  status?: number;
  code?: string;
}

/**
 * Store ownership verification result
 */
export interface StoreOwnershipResult {
  success: boolean;
  store?: any;
  error?: string;
  status?: number;
  code?: string;
}

/**
 * Request parsing result
 */
export interface RequestParseResult<T> {
  success: boolean;
  data?: T;
  error?: string;
  status?: number;
  code?: string;
  details?: any;
} 