import { z } from "zod";
import { parsePhoneNumberFromString } from 'libphonenumber-js';

// ===== VALIDATION UTILITIES =====

/**
 * Validates Bangladeshi phone number using libphonenumber-js
 * @param phone - Phone number to validate
 * @returns Object with validation result, error message, and normalized phone number
 */
function validatePhoneNumber(phone: string): { isValid: boolean; error?: string; normalizedPhone?: string } {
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

// ===== PRISMA RE-EXPORTS =====
/**
 * Core database entity interfaces that mirror Prisma schema
 * Using interface definitions instead of Prisma generated types to avoid import issues
 */

/**
 * Customer entity representing a customer in the system
 */
export interface Customer {
  /** Unique identifier */
  id: number;
  /** Customer's full name */
  name: string;
  /** Customer's email address (optional) */
  email?: string;
  /** Customer's phone number (Bangladesh format) */
  phone: string;
  /** Customer's billing address */
  billing_address: string;
  /** Customer's billing state/district */
  billing_state: string;
  /** Associated store ID */
  store_id: number;
  /** Total number of orders placed by this customer */
  total_orders: number;
  /** Total amount spent by this customer */
  total_spent: number;
  /** Date of the last order placed */
  last_order_date?: Date;
  /** JSON string containing courier history data */
  courier_data?: string | null;
  /** Record creation timestamp */
  created_at?: Date;
  /** Record last update timestamp */
  updated_at?: Date;
}

/**
 * Order entity representing an order in the system
 */
export interface Order {
  /** Unique identifier */
  id: number;
  /** Customer's name for this order */
  name: string;
  /** Customer's phone number */
  phone: string;
  /** Delivery address */
  address: string;
  /** Delivery district */
  district: string;
  /** Alternative phone number for delivery */
  alternative_phone?: string;
  /** Customer's email address */
  email?: string;
  /** Order invoice number */
  invoice?: string;
  /** Description of items in the order */
  item_description: string;
  /** Additional notes for the order */
  order_notes?: string;
  /** Current status of the order */
  order_status: string;
  /** Date when the order was placed */
  order_date: Date;
  /** Steadfast courier status */
  steadfast_status?: string;
  /** Steadfast consignment ID */
  steadfast_consignment_id?: string;
  /** Steadfast tracking code */
  steadfast_tracking_code?: string;
  /** Pathao courier status */
  pathao_status?: string;
  /** Pathao consignment ID */
  pathao_consignment_id?: string;
  /** Pathao tracking code */
  pathao_tracking_code?: string;
  /** Order origin (e.g., website, mobile app) */
  origin?: string;
  /** Visitor information (JSON string) */
  visitor_info?: string;
  /** Payment method used */
  payment_method?: string;
  /** Payment transaction ID */
  transaction_id?: string;
  /** Payment status */
  payment_status?: string;
  /** Applied coupon codes */
  coupon_codes?: string;
  /** Total discount amount */
  discount_total?: number;
  /** Total tax amount */
  tax_total?: number;
  /** Associated store ID */
  store_id: number;
  /** Associated customer ID */
  customer_id?: number;
  /** Record creation timestamp */
  created_at?: Date;
  /** Record last update timestamp */
  updated_at?: Date;
}

/**
 * Store entity representing a connected store in the system
 */
export interface Store {
  /** Unique identifier */
  id: number;
  /** Store name */
  name: string;
  /** Store website URL */
  url: string;
  /** Whether the store is verified */
  is_verified: boolean | null;
  /** Whether the store is active */
  is_active: boolean | null;
  /** ID of the store owner */
  owner_id: number;
  /** API key for store integration */
  api_key: string;
  /** Record creation timestamp */
  created_at?: Date;
  /** Record last update timestamp */
  updated_at?: Date;
}

/**
 * User entity representing a system user
 */
export interface User {
  /** Unique identifier */
  id: number;
  /** User's full name */
  name: string;
  /** Unique username */
  username: string;
  /** User's email address */
  email?: string | null;
  /** User's phone number */
  phone: string;
  /** User's profile image URL */
  image?: string | null;
  /** Whether the user account is active */
  is_active: boolean | null;
  /** Whether the user is a superuser */
  is_superuser: boolean | null;
  /** User's subscription plan */
  plan: string;
  /** User's role in the system */
  role: string;
  /** Record creation timestamp */
  created_at?: Date;
  /** Record last update timestamp */
  updated_at?: Date;
}

// ===== TYPE ALIASES FOR BACKWARD COMPATIBILITY =====
/**
 * Legacy type aliases for backward compatibility
 * These should be gradually replaced with the actual interface names
 */
export type CustomerData = Customer;
export type StoreData = Store;
export type OrderData = Order;
export type UserData = User;
export type BlacklistData = BlacklistEntity;

// ===== BASE INTERFACES =====
/**
 * Base interfaces that are extended by other interfaces
 */

/**
 * Base result interface for API responses
 */
export interface BaseResult {
  /** Whether the operation was successful */
  success: boolean;
  /** Success message */
  message?: string;
  /** Error message */
  error?: string;
  /** Error code */
  code?: string;
}

/**
 * Pagination information for list results
 */
export interface PaginationInfo {
  /** Current page number (1-based) */
  page: number;
  /** Number of items per page */
  limit: number;
  /** Total number of items */
  total: number;
  /** Total number of pages */
  totalPages: number;
  /** Whether there is a next page */
  hasNext: boolean;
  /** Whether there is a previous page */
  hasPrev: boolean;
}

/**
 * Paginated result with data and pagination info
 */
export interface PaginatedResult<T> extends BaseResult {
  /** Array of data items */
  data: T[];
  /** Pagination information */
  pagination: PaginationInfo;
}

/**
 * Single item result
 */
export interface SingleResult<T> extends BaseResult {
  /** Single data item */
  data: T;
}

/**
 * List result without pagination info
 */
export interface ListResult<T> extends BaseResult {
  /** Array of data items */
  data: T[];
  /** Total count (optional) */
  total?: number;
}

/**
 * Base entity with common fields
 */
export interface BaseEntity {
  /** Unique identifier */
  id?: number;
  /** Record creation timestamp */
  created_at?: Date;
  /** Record last update timestamp */
  updated_at?: Date;
}

/**
 * Base entity for store-related entities
 */
export interface StoreEntity extends BaseEntity {
  /** Associated store ID */
  store_id: number;
}

// ===== ENTITY INTERFACES =====
/**
 * Extended entity interfaces with additional business logic fields
 */

/**
 * Customer entity with extended fields for business operations
 */
export interface CustomerEntity extends StoreEntity {
  /** Customer's full name */
  name: string;
  /** Customer's email address */
  email?: string;
  /** Customer's phone number (Bangladesh format) */
  phone: string;
  /** Customer's billing address */
  billing_address: string;
  /** Customer's billing state/district */
  billing_state: string;
  /** Total number of orders placed by this customer */
  total_orders: number;
  /** Total amount spent by this customer */
  total_spent: number;
  /** Date of the last order placed */
  last_order_date?: Date;
  /** JSON string containing courier history data */
  courier_data?: string | null;
}

/**
 * Blacklist entity for blocked phone numbers
 */
export interface BlacklistEntity extends StoreEntity {
  /** Blocked phone number */
  phone: string;
  /** Name associated with the blocked number */
  name?: string;
  /** Reason for blacklisting */
  reason?: string;
  /** Additional notes */
  notes?: string;
}

/**
 * Extended order entity with additional business logic fields
 */
export interface OrderEntity {
  /** Unique identifier */
  id: number;
  
  // Basic Order Information
  /** Customer's name for this order */
  name: string;
  /** Customer's phone number */
  phone: string;
  /** Delivery address */
  address: string;
  /** Delivery district */
  district: string;
  /** Alternative phone number for delivery */
  alternative_phone?: string;
  /** Customer's email address */
  email?: string;
  /** Order invoice number */
  invoice?: string;
  /** Description of items in the order */
  item_description: string;
  /** Additional notes for the order */
  order_notes?: string;
  
  // Order Status and Date
  /** Current status of the order */
  order_status: string;
  /** Date when the order was placed */
  order_date: Date;
  
  // Courier Information
  /** Steadfast courier status */
  steadfast_status?: string;
  /** Steadfast consignment ID */
  steadfast_consignment_id?: string;
  /** Steadfast tracking code */
  steadfast_tracking_code?: string;
  /** Pathao courier status */
  pathao_status?: string;
  /** Pathao consignment ID */
  pathao_consignment_id?: string;
  /** Pathao tracking code */
  pathao_tracking_code?: string;
  
  // Visitor/Origin Information
  /** Order origin (e.g., website, mobile app) */
  origin?: string;
  /** Visitor information (JSON string) */
  visitor_info?: string;
  
  // Payment Information
  /** Payment method used */
  payment_method?: string;
  /** Payment transaction ID */
  transaction_id?: string;
  /** Payment status */
  payment_status?: string;
  
  // Pricing Information
  /** Applied coupon codes */
  coupon_codes?: string;
  /** Total discount amount */
  discount_total?: number;
  /** Total tax amount */
  tax_total?: number;
  /** Total order amount */
  total_amount?: number;
  
  // AI Summary
  /** AI-generated order summary */
  ai_summary?: string;
  /** When the AI summary was last updated */
  ai_summary_updated_at?: Date;
  
  // Store Information
  /** Associated store ID */
  store_id: number;
  /** Associated customer ID */
  customer_id?: number;
  /** Associated customer object */
  customer?: Customer;
  /** Record creation timestamp */
  created_at?: Date;
  /** Record last update timestamp */
  updated_at?: Date;
}

/**
 * Extended store entity with courier configuration
 */
export interface StoreEntityData extends BaseEntity {
  /** Store name */
  name: string;
  /** Store website URL */
  url: string;
  /** Whether the store is verified */
  is_verified: boolean | null;
  /** Whether the store is active */
  is_active: boolean | null;
  /** ID of the store owner */
  owner_id: number;
  /** API key for store integration */
  api_key: string;
  
  // Steadfast Configuration
  /** Steadfast API key */
  steadfast_apikey?: string | null;
  /** Steadfast secret key */
  steadfast_secretkey?: string | null;
  
  // Pathao Configuration
  /** Pathao client ID */
  pathao_client_id?: string | null;
  /** Pathao client secret */
  pathao_client_secret?: string | null;
  /** Pathao grant type */
  pathao_grant_type?: string | null;
  /** Pathao username */
  pathao_username?: string | null;
  /** Pathao password */
  pathao_password?: string | null;
}

// Main Store interface used throughout the application (extends StoreEntityData)
/**
 * Store entity with connection status for frontend display
 */
export interface StoreWithConnection extends StoreEntityData {
  /** Current connection status to the store */
  connection_status?: 'connected' | 'disconnected' | 'error' | 'checking' | 'unknown';
  /** When the connection was last checked */
  last_connection_check?: string;
}

/**
 * Extended user entity with additional fields
 */
export interface UserEntity extends BaseEntity {
  /** User's full name */
  name: string;
  /** Unique username */
  username: string;
  /** User's email address */
  email?: string | null;
  /** User's phone number */
  phone: string;
  /** User's profile image URL */
  image?: string | null;
  /** Whether the user account is active */
  is_active: boolean | null;
  /** Whether the user is a superuser */
  is_superuser: boolean | null;
  /** User's subscription plan */
  plan: string;
  /** User's role in the system */
  role: string;
  /** When the email was verified */
  emailVerified?: Date | null;
}

// ===== USER UPDATE TYPES =====
/**
 * Data structure for updating user profile
 */
export interface UpdateUserProfileData {
  /** User's full name */
  name: string;
  /** Unique username */
  username: string;
  /** User's phone number */
  phone: string;
  /** User's profile image URL */
  image?: string;
}

/**
 * Data structure for changing user password
 */
export interface ChangeUserPasswordData {
  /** Current password */
  currentPassword: string;
  /** New password */
  newPassword: string;
}

/**
 * Result of user update operation
 */
export interface UserUpdateResult {
  /** Whether the operation was successful */
  success: boolean;
  /** Updated user data */
  user?: UserEntity;
  /** Error message if failed */
  error?: string;
  /** Success message */
  message?: string;
}

/**
 * Result of password change operation
 */
export interface PasswordChangeResult {
  /** Whether the operation was successful */
  success: boolean;
  /** Error message if failed */
  error?: string;
  /** Success message */
  message?: string;
}

/**
 * Result of plan change operation
 */
export interface PlanChangeResult {
  /** Whether the operation was successful */
  success: boolean;
  /** Updated user data */
  user?: UserEntity;
  /** Error message if failed */
  error?: string;
  /** Success message */
  message?: string;
}

/**
 * Product entity from WordPress/WooCommerce
 */
export interface ProductEntity {
  /** Unique identifier */
  id: number;
  /** Product name */
  name: string;
  /** Product slug */
  slug: string;
  /** Stock keeping unit */
  sku: string;
  /** Current price */
  price: string;
  /** Regular price */
  regular_price: string;
  /** Sale price */
  sale_price: string;
  /** Stock status */
  stock_status: 'instock' | 'outofstock' | 'onbackorder';
  /** Available stock quantity */
  stock_quantity: number | null;
  /** Product image URL */
  image_url: string;
  /** Product categories */
  categories: string[];
  /** Product permalink */
  permalink: string;
}

/**
 * District entity for address selection
 */
export interface DistrictEntity {
  /** District value (used in forms) */
  value: string;
  /** District label (displayed to user) */
  label: string;
}

// ===== COMMON UTILITY INTERFACES =====
/**
 * Common interfaces used throughout the application
 */

/**
 * Address structure for shipping/billing
 */
export interface Address {
  /** Recipient name */
  name?: string;
  /** Company name */
  company?: string;
  /** Primary address line */
  address_1: string;
  /** Secondary address line */
  address_2?: string;
  /** City */
  city: string;
  /** State/province */
  state?: string;
  /** Postal code */
  postcode?: string;
  /** Country */
  country?: string;
  /** Email address */
  email?: string;
  /** Phone number */
  phone?: string;
}

/**
 * Contact information structure
 */
export interface Contact {
  /** Contact name */
  name: string;
  /** Contact email */
  email?: string;
  /** Contact phone */
  phone: string;
}

/**
 * Generic courier data structure
 */
export interface CourierData {
  /** Whether the operation was successful */
  success: boolean;
  /** Courier data */
  data?: any;
  /** When the data was last updated */
  lastUpdated?: string;
  /** Error message if failed */
  error?: string;
}

/**
 * Result of courier update operation
 */
export interface CourierUpdateResult {
  /** Whether the operation was successful */
  success: boolean;
  /** Updated courier data */
  data?: any;
  /** Whether data was actually updated */
  updated?: boolean;
  /** Error message if failed */
  error?: string;
}

/**
 * Form validation error
 */
export interface FormError {
  /** Field name that has the error */
  field: string;
  /** Error message */
  message: string;
}

/**
 * Form validation result
 */
export interface FormValidationResult {
  /** Whether the form is valid */
  isValid: boolean;
  /** Array of validation errors */
  errors: FormError[];
}

/**
 * Generic API response structure
 */
export interface ApiResponse<T = any> {
  /** Whether the operation was successful */
  success: boolean;
  /** Response data */
  data?: T;
  /** Success message */
  message?: string;
  /** Error message */
  error?: string;
  /** Error code */
  code?: string;
  /** HTTP status code */
  status?: number;
}

// ===== COMMON VALIDATION SCHEMAS =====
/**
 * Common Zod validation schemas used throughout the application
 * These provide consistent validation rules for forms and API endpoints
 */

export const commonSchemas = {
  /**
   * Username validation schema
   * - Minimum 3 characters
   * - Maximum 20 characters
   * - Only letters, numbers, and underscores allowed
   * - Automatically converts to lowercase
   */
  username: z.string()
    .min(3, "Username must be at least 3 characters")
    .max(20, "Username must be at most 20 characters")
    .regex(/^[a-zA-Z0-9_]+$/, "Username can only contain letters, numbers, and underscores")
    .transform(val => val.toLowerCase()),
  
  /**
   * Phone number validation using proper Bangladesh phone validation
   * Validates and normalizes Bangladeshi phone numbers
   */
  phone: z.string().refine(
    (phone) => {
      const validation = validatePhoneNumber(phone);
      return validation.isValid;
    },
    (phone) => {
      const validation = validatePhoneNumber(phone);
      return { message: validation.error || 'Invalid phone number format' };
    }
  ),
  
  /**
   * Optional phone number validation - allows empty strings
   * Useful for forms where phone is not required
   */
  optionalPhone: z.string().refine(
    (phone) => {
      if (!phone || phone.trim() === '') return true; // Allow empty strings
      const validation = validatePhoneNumber(phone);
      return validation.isValid;
    },
    (phone) => {
      const validation = validatePhoneNumber(phone);
      return { message: validation.error || 'Invalid phone number format' };
    }
  ),

  /**
   * Alternative phone number validation - allows empty strings or valid phone numbers
   * Used for secondary/alternative phone numbers in forms
   */
  alternativePhone: z.string().refine(
    (phone) => {
      if (!phone || phone.trim() === '') return true; // Allow empty strings
      const validation = validatePhoneNumber(phone);
      return validation.isValid;
    },
    (phone) => {
      const validation = validatePhoneNumber(phone);
      return { message: validation.error || 'Invalid phone number format' };
    }
  ),

  /**
   * Phone number with normalization - returns normalized phone number
   * Useful when you need the normalized version for database storage
   */
  phoneWithNormalization: z.string().transform((phone) => {
    const validation = validatePhoneNumber(phone);
    if (validation.isValid && validation.normalizedPhone) {
      return validation.normalizedPhone;
    }
    throw new Error(validation.error || 'Invalid phone number format');
  }),

  /**
   * Phone number array validation - validates an array of phone numbers
   * Useful for bulk operations or multiple phone inputs
   */
  phoneArray: z.array(z.string()).refine(
    (phones) => {
      return phones.every(phone => {
        const validation = validatePhoneNumber(phone);
        return validation.isValid;
      });
    },
    {
      message: 'One or more phone numbers are invalid'
    }
  ),

  /**
   * Phone number with availability check - for forms that need to check if phone exists
   * This is a base schema that can be extended with custom availability logic
   */
  phoneWithAvailability: z.string().refine(
    (phone) => {
      const validation = validatePhoneNumber(phone);
      return validation.isValid;
    },
    (phone) => {
      const validation = validatePhoneNumber(phone);
      return { message: validation.error || 'Invalid phone number format' };
    }
  ),
  
  /**
   * Required email validation (must be present and valid)
   */
  email: z.string().email('Invalid email address'),

  /**
   * Optional email validation (can be empty or omitted, but if present must be valid)
   */
  optionalEmail: z.string().email('Invalid email address').optional().or(z.literal('')),
  
  /**
   * Store ID validation - converts string to number
   */
  storeId: z.string().min(1, 'Store ID is required').transform(val => parseInt(val)),
  
  /**
   * Positive number validation
   */
  positiveNumber: z.number().positive('Value must be positive'),
  
  /**
   * Non-negative number validation (includes zero)
   */
  nonNegativeNumber: z.number().min(0, 'Value cannot be negative'),
  
  /**
   * URL validation
   */
  url: z.string().url('Invalid URL format'),
  
  /**
   * Date validation - accepts ISO datetime strings
   */
  date: z.string().datetime('Invalid date format').optional(),
  
  /**
   * Required string validation
   */
  requiredString: z.string().min(1, 'This field is required'),
  
  /**
   * Optional string validation
   */
  optionalString: z.string().optional(),
  
  /**
   * Boolean validation
   */
  boolean: z.boolean(),
  
  /**
   * Array validation - requires at least one item
   */
  array: z.array(z.any()).min(1, 'At least one item is required'),

  /**
   * Domain validation (e.g., "example.com", "my-site.org")
   * Excludes protocol (http://, https://)
   */
  domain: z.string().regex(
    /^(?!:\/\/)([a-zA-Z0-9-_]+\.)+[a-zA-Z]{2,}$/,
    'Invalid domain format'
  ),
};

/**
 * Summary statistics for courier operations
 */
export interface CourierSummary {
  /** Total number of parcels */
  total_parcel: number;
  /** Number of successfully delivered parcels */
  success_parcel: number;
  /** Number of cancelled parcels */
  cancelled_parcel: number;
  /** Success ratio as a percentage */
  success_ratio: number;
}

/**
 * Information about a specific courier
 */
export interface CourierInfo {
  /** Courier name */
  name: string;
  /** Total number of parcels handled */
  total_parcel: number;
  /** Success ratio as a percentage */
  success_ratio: number;
}

/**
 * Payload structure for OpenAI API calls
 */
export interface OpenAiPayload {
  /** Summary statistics */
  summary: CourierSummary;
  /** Array of courier information */
  couriers: CourierInfo[];
}

// ===== TYPE ALIASES =====
/**
 * Type aliases for backward compatibility and convenience
 */
export type ProductData = ProductEntity;
export type District = DistrictEntity;

// ===== COURIER DATA TYPES =====
/**
 * Interfaces for courier-related data structures
 */

/**
 * Data structure for courier company statistics
 */
export interface CourierCompanyData {
  /** Courier company name */
  name: string;
  /** Courier company logo URL */
  logo: string;
  /** Total number of parcels handled */
  total_parcel: number;
  /** Number of successfully delivered parcels */
  success_parcel: number;
  /** Number of cancelled parcels */
  cancelled_parcel: number;
  /** Success ratio as a percentage */
  success_ratio: number;
}

/**
 * Courier report data structure
 */
export interface CourierReport {
  /** Unique identifier */
  id: number;
  /** Phone number associated with the report */
  phone: string;
  /** Customer name */
  name: string;
  /** Report details */
  details: string;
  /** Consignment ID from courier */
  consignment_id: string | null;
  /** Report image URL */
  image: string | null;
  /** User ID who created the report */
  user_id: number;
  /** Admin ID who processed the report */
  admin_id: number | null;
  /** Report status */
  status: number;
  /** Report creation timestamp */
  created_at: string;
  /** Report last update timestamp */
  updated_at: string;
  /** Courier logo URL */
  courierLogo: string;
  /** Courier company name */
  courierName: string;
}

/**
 * Summary of courier data across all companies
 */
export interface CourierDataSummary {
  /** Total number of parcels */
  total_parcel: number;
  /** Number of successfully delivered parcels */
  success_parcel: number;
  /** Number of cancelled parcels */
  cancelled_parcel: number;
  /** Success ratio as a percentage */
  success_ratio: number;
}

/**
 * Complete courier check data for all companies
 */
export interface CourierCheckData {
  /** Pathao courier data */
  pathao: CourierCompanyData;
  /** Steadfast courier data */
  steadfast: CourierCompanyData;
  /** ParcelDex courier data */
  parceldex: CourierCompanyData;
  /** RedX courier data */
  redx: CourierCompanyData;
  /** PaperFly courier data */
  paperfly: CourierCompanyData;
  /** Summary across all couriers */
  summary: CourierDataSummary;
}

/**
 * Response from courier check API
 */
export interface CourierCheckResponse {
  /** Response status */
  status: string;
  /** Complete courier data for all companies */
  courierData: CourierCheckData;
  /** Array of courier reports */
  reports: CourierReport[];
}

/**
 * Result of individual courier check
 */
export interface CourierCheckResult {
  /** Original phone number */
  phone: string;
  /** Normalized phone number */
  normalized: string;
  /** Whether the check was successful */
  success: boolean;
  /** Courier check response data */
  data?: CourierCheckResponse;
  /** Error message if failed */
  error?: string;
}

/**
 * API response for bulk courier fraud check
 */
export interface CourierFraudCheckApiResponse {
  /** Whether the operation was successful */
  success: boolean;
  /** Check results data */
  data: {
    /** Summary of the bulk check */
    summary: {
      /** Total number of phones checked */
      total: number;
      /** Number of successful checks */
      successful: number;
      /** Number of failed checks */
      failed: number;
      /** Number of invalid phone numbers */
      invalidPhones: number;
    };
    /** Array of individual check results */
    results: CourierCheckResult[];
    /** Timestamp of the check */
    timestamp: string;
  };
  /** Response code */
  code: string;
}

// ===== RISK ASSESSMENT TYPES =====
/**
 * Risk level for courier risk assessment
 */
export type RiskLevel = 'low' | 'medium' | 'high' | 'critical';

/**
 * Complete risk assessment for a phone number
 */
export interface CourierRiskAssessment {
  /** Phone number being assessed */
  phone: string;
  /** Calculated risk level */
  riskLevel: RiskLevel;
  /** Risk score (0-100) */
  riskScore: number;
  /** Summary of courier data */
  summary: CourierDataSummary;
  /** Complete courier check data */
  courierData: CourierCheckData;
  /** Array of courier reports */
  reports: CourierReport[];
  /** When the assessment was last updated */
  lastUpdated: string;
}

// ===== ABANDONED CART TYPES =====
/**
 * Abandoned cart entity from database
 */
export interface AbandonedEntity {
  /** Unique identifier */
  id: number;
  /** Customer phone number */
  phone: string;
  /** Customer name */
  name?: string;
  /** Customer email */
  email?: string;
  /** Cart data as JSON string */
  cart_data: string;
  /** Cart status */
  status: string;
  /** Associated store ID */
  store_id: number;
  /** Record creation timestamp */
  created_at: Date | string;
  /** Record last update timestamp */
  updated_at: Date | string;
} 

/**
 * Abandoned cart interface for frontend use
 */
export interface Abandoned {
  /** Unique identifier */
  id: number;
  /** Customer phone number */
  phone: string;
  /** Customer name */
  name?: string;
  /** Customer email */
  email?: string;
  /** Cart data as JSON string */
  cart_data: string;
  /** Cart status */
  status: string;
  /** Associated store ID */
  store_id: number;
  /** Record creation timestamp */
  created_at?: Date;
  /** Record last update timestamp */
  updated_at?: Date;
}

// ===== SUBSCRIPTION TYPES =====
/**
 * User subscription entity
 */
export interface Subscription {
  /** Unique identifier */
  id: number;
  /** Associated user ID */
  user_id: number;
  /** Subscription plan name */
  plan_name: string;
  /** Subscription status */
  status: string;
  /** Billing cycle (monthly, yearly, etc.) */
  billing_cycle: string;
  /** Subscription start date */
  start_date: Date;
  /** Subscription end date */
  end_date?: Date;
  /** When the subscription was last renewed */
  last_renewed_at?: Date;
  /** Next billing date */
  next_billing_at?: Date;
  
  // Feature Limits
  /** Maximum number of stores allowed */
  max_stores: number;
  /** Maximum number of orders allowed */
  max_orders: number;
  /** Maximum number of customers allowed */
  max_customers: number;
  /** Maximum number of OTPs allowed */
  max_otps: number;
  /** Whether AI summary is enabled */
  ai_summary_enabled: boolean;
  /** Whether blacklist feature is enabled */
  blacklist_enabled: boolean;
  /** Whether abandoned cart feature is enabled */
  abandoned_cart_enabled: boolean;
  /** Available courier integrations */
  courier_integrations: string;
  
  // Usage Tracking
  /** Current number of orders used */
  current_orders: number;
  /** Current number of customers used */
  current_customers: number;
  /** Current number of OTPs used */
  current_otps: number;
  
  // Payment Information
  /** Stripe subscription ID */
  stripe_subscription_id?: string;
  /** Stripe customer ID */
  stripe_customer_id?: string;
  /** Payment method ID */
  payment_method_id?: string;
  /** Transaction ID */
  transaction_id?: string;
  /** Subscription amount */
  amount?: number;
  /** Currency code */
  currency: string;
  
  // Relations
  /** Associated user object */
  user?: User;
  /** Record creation timestamp */
  created_at?: Date;
  /** Record last update timestamp */
  updated_at?: Date;
}

/**
 * Subscription plan configuration
 */
export interface SubscriptionPlan {
  /** Plan handle/identifier */
  handle: string;
  // Feature Limits
  /** Maximum number of stores allowed */
  max_stores: number;
  /** Maximum number of orders allowed */
  max_orders: number;
  /** Maximum number of customers allowed */
  max_customers: number;
  /** Maximum number of OTPs allowed */
  max_otps: number;
  /** Whether AI summary is enabled */
  ai_summary_enabled: boolean;
  /** Whether blacklist feature is enabled */
  blacklist_enabled: boolean;
  /** Whether abandoned cart feature is enabled */
  abandoned_cart_enabled: boolean;
  /** Available courier integrations */
  courier_integrations: string[];
}

/**
 * Current subscription usage statistics
 */
export interface SubscriptionUsage {
  /** Store usage */
  stores: {
    /** Current number of stores */
    current: number;
    /** Maximum allowed stores */
    limit: number;
  };
  /** Order usage */
  orders: {
    /** Current number of orders */
    current: number;
    /** Maximum allowed orders */
    limit: number;
  };
  /** Customer usage */
  customers: {
    /** Current number of customers */
    current: number;
    /** Maximum allowed customers */
    limit: number;
  };
  /** Duplicate order stop usage */
  duplicate_order_stop: {
    /** Current usage count */
    current: number;
    /** Maximum allowed usage */
    limit: number;
  };
  /** OTP usage */
  otps: {
    /** Current number of OTPs sent */
    current: number;
    /** Maximum allowed OTPs */
    limit: number;
  };
}

/**
 * Feature access permissions based on subscription
 */
export interface SubscriptionLimits {
  /** Whether user can create stores */
  can_create_store: boolean;
  /** Whether user can create orders */
  can_create_order: boolean;
  /** Whether user can create customers */
  can_create_customer: boolean;
  /** Whether user can send OTPs */
  can_send_otp: boolean;
  /** Whether user can use AI summary feature */
  can_use_ai_summary: boolean;
  /** Whether user can use Facebook pixels */
  can_use_facebook_pixels: boolean;
  /** Function to check if user can use specific courier */
  can_use_courier: (courier: string) => boolean;
  /** Whether user can use duplicate order stop feature */
  can_use_duplicate_order_stop: boolean;
  /** Whether user can use blacklist feature */
  can_use_blacklist: boolean;
  /** Whether user can use abandoned cart feature */
  can_use_abandoned_cart: boolean;
  /** Whether user can use incomplete order feature */
  can_use_incomplete_order: boolean;
  /** Whether user can use fraud check feature */
  can_use_fraud_check: boolean;
  /** Whether user can use AI chat feature */
  can_use_ai_chat: boolean;
  /** Whether user can use AI recommendations */
  can_use_ai_recommendations: boolean;
  /** Whether user can use AI risk assessment */
  can_use_ai_risk_assessment: boolean;
}