import { z } from "zod";
import { parsePhoneNumberFromString } from 'libphonenumber-js';

// ===== VALIDATION UTILITIES =====

/**
 * Validates Bangladeshi phone number using libphonenumber-js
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
// Using interface definitions instead of Prisma generated types to avoid import issues
export interface Customer {
  id: number;
  name: string;
  email?: string;
  phone: string;
  billing_address: string;
  billing_state: string;
  store_id: number;
  total_orders: number;
  total_spent: number;
  last_order_date?: Date;
  courier_data?: string | null;
  created_at?: Date;
  updated_at?: Date;
}

export interface Order {
  id: number;
  name: string;
  phone: string;
  address: string;
  district: string;
  alternative_phone?: string;
  email?: string;
  invoice?: string;
  item_description: string;
  order_notes?: string;
  order_status: string;
  order_date: Date;
  steadfast_status?: string;
  steadfast_consignment_id?: string;
  steadfast_tracking_code?: string;
  pathao_status?: string;
  pathao_consignment_id?: string;
  pathao_tracking_code?: string;
  origin?: string;
  visitor_info?: string;
  payment_method?: string;
  transaction_id?: string;
  payment_status?: string;
  coupon_codes?: string;
  discount_total?: number;
  tax_total?: number;
  store_id: number;
  customer_id?: number;
  created_at?: Date;
  updated_at?: Date;
}

export interface Store {
  id: number;
  name: string;
  url: string;
  is_verified: boolean | null;
  is_active: boolean | null;
  owner_id: number;
  api_key: string;
  created_at?: Date;
  updated_at?: Date;
}

export interface User {
  id: number;
  name: string;
  username: string;
  email?: string | null;
  phone: string;
  is_active: boolean | null;
  is_superuser: boolean | null;
  plan: string;
  role: string;
  created_at?: Date;
  updated_at?: Date;
}

// ===== TYPE ALIASES FOR BACKWARD COMPATIBILITY =====
export type CustomerData = Customer;
export type StoreData = Store;
export type OrderData = Order;
export type UserData = User;
export type BlacklistData = BlacklistEntity;

// ===== BASE INTERFACES =====

export interface BaseResult {
  success: boolean;
  message?: string;
  error?: string;
  code?: string;
}

export interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface PaginatedResult<T> extends BaseResult {
  data: T[];
  pagination: PaginationInfo;
}

export interface SingleResult<T> extends BaseResult {
  data: T;
}

export interface ListResult<T> extends BaseResult {
  data: T[];
  total?: number;
}

export interface BaseEntity {
  id?: number;
  created_at?: Date;
  updated_at?: Date;
}

export interface StoreEntity extends BaseEntity {
  store_id: number;
}

// ===== ENTITY INTERFACES =====

export interface CustomerEntity extends StoreEntity {
  name: string;
  email?: string;
  phone: string;
  billing_address: string;
  billing_state: string;
  total_orders: number;
  total_spent: number;
  last_order_date?: Date;
  courier_data?: string | null; // JSON string
}

export interface BlacklistEntity extends StoreEntity {
  phone: string;
  name?: string;
  reason?: string;
  notes?: string;
}

export interface OrderEntity {
  id: number;
  
  // Basic Order Information
  name: string;
  phone: string;
  address: string;
  district: string;
  alternative_phone?: string;
  email?: string;
  invoice?: string;
  item_description: string;
  order_notes?: string;
  
  // Order Status and Date
  order_status: string;
  order_date: Date;
  
  // Courier Information
  steadfast_status?: string;
  steadfast_consignment_id?: string;
  steadfast_tracking_code?: string;
  pathao_status?: string;
  pathao_consignment_id?: string;
  pathao_tracking_code?: string;
  
  // Visitor/Origin Information
  origin?: string;
  visitor_info?: string;
  
  // Payment Information
  payment_method?: string;
  transaction_id?: string;
  payment_status?: string;
  
  // Pricing Information
  coupon_codes?: string;
  discount_total?: number;
  tax_total?: number;
  total_amount?: number;
  
  // AI Summary
  ai_summary?: string;
  ai_summary_updated_at?: Date;
  
  // Store Information
  store_id: number;
  customer_id?: number;
  customer?: Customer;
  created_at?: Date;
  updated_at?: Date;
}

export interface StoreEntityData extends BaseEntity {
  name: string;
  url: string;
  is_verified: boolean | null;
  is_active: boolean | null;
  owner_id: number;
  api_key: string;
  
  // Steadfast Configuration
  steadfast_apikey?: string | null;
  steadfast_secretkey?: string | null;
  
  // Pathao Configuration
  pathao_client_id?: string | null;
  pathao_client_secret?: string | null;
  pathao_grant_type?: string | null;
  pathao_username?: string | null;
  pathao_password?: string | null;
}

// Main Store interface used throughout the application (extends StoreEntityData)
export interface StoreWithConnection extends StoreEntityData {
  // Additional properties that might be needed for the frontend
  connection_status?: 'connected' | 'disconnected' | 'error' | 'checking' | 'unknown';
  last_connection_check?: string;
}

export interface UserEntity extends BaseEntity {
  name: string;
  username: string;
  email?: string | null;
  phone: string;
  is_active: boolean | null;
  is_superuser: boolean | null;
  plan: string;
  role: string;
  emailVerified?: Date | null;
}

// User Update Types
export interface UpdateUserProfileData {
  name: string;
  username: string;
  phone: string;
}

export interface ChangeUserPasswordData {
  currentPassword: string;
  newPassword: string;
}

export interface UserUpdateResult {
  success: boolean;
  user?: UserEntity;
  error?: string;
  message?: string;
}

export interface PasswordChangeResult {
  success: boolean;
  error?: string;
  message?: string;
}

export interface PlanChangeResult {
  success: boolean;
  user?: UserEntity;
  error?: string;
  message?: string;
}

export interface ProductEntity {
  id: number;
  name: string;
  slug: string;
  sku: string;
  price: string;
  regular_price: string;
  sale_price: string;
  stock_status: 'instock' | 'outofstock' | 'onbackorder';
  stock_quantity: number | null;
  image_url: string;
  categories: string[];
  permalink: string;
}

export interface DistrictEntity {
  value: string;
  label: string;
}

// ===== COMMON UTILITY INTERFACES =====

export interface Address {
  name?: string;
  company?: string;
  address_1: string;
  address_2?: string;
  city: string;
  state?: string;
  postcode?: string;
  country?: string;
  email?: string;
  phone?: string;
}

export interface Contact {
  name: string;
  email?: string;
  phone: string;
}

export interface CourierData {
  success: boolean;
  data?: any;
  lastUpdated?: string;
  error?: string;
}

export interface CourierUpdateResult {
  success: boolean;
  data?: any;
  updated?: boolean;
  error?: string;
}

export interface FormError {
  field: string;
  message: string;
}

export interface FormValidationResult {
  isValid: boolean;
  errors: FormError[];
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  code?: string;
  status?: number;
}

// ===== COMMON VALIDATION SCHEMAS =====

export const commonSchemas = {
  // Username validation
  username: z.string()
  .min(3, "Username must be at least 3 characters")
  .max(20, "Username must be at most 20 characters")
  .regex(/^[a-zA-Z0-9_]+$/, "Username can only contain letters, numbers, and underscores")
  .transform(val => val.toLowerCase()),
  // Phone number validation using proper Bangladesh phone validation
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
  
  // Optional phone number validation - allows empty strings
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
  
  // Required email (must be present and valid)
  email: z.string().email('Invalid email address'), // required

  // Optional email (can be empty or omitted, but if present must be valid)
  optionalEmail: z.string().email('Invalid email address').optional().or(z.literal('')), // optional
  
  // Store ID validation
  storeId: z.string().min(1, 'Store ID is required').transform(val => parseInt(val)),
  
  // Positive number validation
  positiveNumber: z.number().positive('Value must be positive'),
  
  // Non-negative number validation
  nonNegativeNumber: z.number().min(0, 'Value cannot be negative'),
  
  // URL validation
  url: z.string().url('Invalid URL format'),
  
  // Date validation
  date: z.string().datetime('Invalid date format').optional(),
  
  // Required string validation
  requiredString: z.string().min(1, 'This field is required'),
  
  // Optional string validation
  optionalString: z.string().optional(),
  
  // Boolean validation
  boolean: z.boolean(),
  
  // Array validation
  array: z.array(z.any()).min(1, 'At least one item is required'),

  // Domain validation (e.g., "example.com", "my-site.org")
  domain: z.string().regex(
    /^(?!:\/\/)([a-zA-Z0-9-_]+\.)+[a-zA-Z]{2,}$/,
    'Invalid domain format'
  ),
};

export interface CourierSummary {
  total_parcel: number;
  success_parcel: number;
  cancelled_parcel: number;
  success_ratio: number;
}

export interface CourierInfo {
  name: string;
  total_parcel: number;
  success_ratio: number;
}

export interface OpenAiPayload {
  summary: CourierSummary;
  couriers: CourierInfo[];
}

export type ProductData = ProductEntity;
export type District = DistrictEntity;

// ===== COURIER DATA TYPES =====

export interface CourierCompanyData {
  name: string;
  logo: string;
  total_parcel: number;
  success_parcel: number;
  cancelled_parcel: number;
  success_ratio: number;
}

export interface CourierReport {
  id: number;
  phone: string;
  name: string;
  details: string;
  consignment_id: string | null;
  image: string | null;
  user_id: number;
  admin_id: number | null;
  status: number;
  created_at: string;
  updated_at: string;
  courierLogo: string;
  courierName: string;
}

export interface CourierDataSummary {
  total_parcel: number;
  success_parcel: number;
  cancelled_parcel: number;
  success_ratio: number;
}

export interface CourierCheckData {
  pathao: CourierCompanyData;
  steadfast: CourierCompanyData;
  parceldex: CourierCompanyData;
  redx: CourierCompanyData;
  paperfly: CourierCompanyData;
  summary: CourierDataSummary;
}

export interface CourierCheckResponse {
  status: string;
  courierData: CourierCheckData;
  reports: CourierReport[];
}

export interface CourierCheckResult {
  phone: string;
  normalized: string;
  success: boolean;
  data?: CourierCheckResponse;
  error?: string;
}

export interface CourierFraudCheckApiResponse {
  success: boolean;
  data: {
    summary: {
      total: number;
      successful: number;
      failed: number;
      invalidPhones: number;
    };
    results: CourierCheckResult[];
    timestamp: string;
  };
  code: string;
}

// Risk level calculation helper
export type RiskLevel = 'low' | 'medium' | 'high' | 'critical';

export interface CourierRiskAssessment {
  phone: string;
  riskLevel: RiskLevel;
  riskScore: number; // 0-100
  summary: CourierDataSummary;
  courierData: CourierCheckData;
  reports: CourierReport[];
  lastUpdated: string;
}

export interface AbandonedEntity {
  id: number;
  phone: string;
  name?: string;
  email?: string;
  cart_data: string; // JSON string
  status: string;
  store_id: number;
  created_at: Date | string;
  updated_at: Date | string;
} 

export interface Abandoned {
  id: number;
  phone: string;
  name?: string;
  email?: string;
  cart_data: string;
  status: string;
  store_id: number;
  created_at?: Date;
  updated_at?: Date;
}

export interface Subscription {
  id: number;
  user_id: number;
  plan_name: string;
  status: string;
  billing_cycle: string;
  start_date: Date;
  end_date?: Date;
  last_renewed_at?: Date;
  next_billing_at?: Date;
  
  // Feature Limits
  max_stores: number;
  max_orders: number;
  max_customers: number;
  max_otps: number;
  ai_summary_enabled: boolean;
  blacklist_enabled: boolean;
  abandoned_cart_enabled: boolean;
  courier_integrations: string;
  
  // Usage Tracking
  current_orders: number;
  current_customers: number;
  current_otps: number;
  
  // Payment Information
  stripe_subscription_id?: string;
  stripe_customer_id?: string;
  payment_method_id?: string;
  transaction_id?: string;
  amount?: number;
  currency: string;
  
  // Relations
  user?: User;
  created_at?: Date;
  updated_at?: Date;
}

export interface SubscriptionPlan {
  handle: string;
  // Feature Limits
  max_stores: number;
  max_orders: number;
  max_customers: number;
  max_otps: number;
  ai_summary_enabled: boolean;
  blacklist_enabled: boolean;
  abandoned_cart_enabled: boolean;
  courier_integrations: string[];
}

export interface SubscriptionUsage {
  stores: {
    current: number;
    limit: number;
  };
  orders: {
    current: number;
    limit: number;
  };
  customers: {
    current: number;
    limit: number;
  };
  duplicate_order_stop: {
    current: number;
    limit: number;
  };
  otps: {
    current: number;
    limit: number;
  };
}

export interface SubscriptionLimits {
  can_create_store: boolean;
  can_create_order: boolean;
  can_create_customer: boolean;
  can_send_otp: boolean;
  can_use_ai_summary: boolean;
  can_use_facebook_pixels: boolean;
  can_use_courier: (courier: string) => boolean;
  can_use_duplicate_order_stop: boolean;
  can_use_blacklist: boolean;
  can_use_abandoned_cart: boolean;
  can_use_incomplete_order: boolean;
  can_use_fraud_check: boolean;
  can_use_ai_chat: boolean;
  can_use_ai_recommendations: boolean;
  can_use_ai_risk_assessment: boolean;
}