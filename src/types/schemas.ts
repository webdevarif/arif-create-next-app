import { z } from 'zod';
import { validatePhoneNumber } from '@/app/[locale]/lib/utils';
import { 
  BaseResult, 
  CustomerEntity, 
  BlacklistEntity,
  OrderEntity, 
  StoreEntityData, 
  UserEntity, 
  ProductEntity, 
  DistrictEntity,
  commonSchemas,
  AbandonedEntity
} from "./core";



// ===== AUTH SCHEMAS =====

export const loginFormSchema = z.object({
  username: z.string().min(1, {
    message: "Username/Email is required"
  }),
  password: z.string().min(1, {
    message: "Password is required"
  }),
});

export const registerFormSchema = z.object({
  name: z.string().min(1, "Full name is required"),
  username: commonSchemas.username,
  phone: commonSchemas.phone,
  email: commonSchemas.email,
  password: z.string().min(6, "Password must be at least 6 characters"),
  confirmPassword: z.string().min(6, "Confirm password must be at least 6 characters"),
  subscriptionPlan: z.string().min(1, "Please select a subscription plan"),
  website_url: z.string().url("Invalid website URL"),
}).refine((data) => data.password === data.confirmPassword, { 
  message: "Passwords do not match", 
  path: ["confirmPassword"] 
});

// User Profile Update Schema
export const updateProfileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  username: z.string().min(3, 'Username must be at least 3 characters'),
  phone: z.string().min(10, 'Phone number must be at least 10 characters'),
});

// Change Password Schema
export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(8, 'New password must be at least 8 characters'),
});

// Change Password Form Schema (with confirm password)
export const changePasswordFormSchema = changePasswordSchema.extend({
  confirmPassword: z.string().min(1, 'Please confirm your password'),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

// Change Plan Schema
export const changePlanSchema = z.object({
  plan: z.enum(['FREE', 'BASIC', 'PRO', 'ENTERPRISE'], {
    errorMap: () => ({ message: 'Invalid plan selected' })
  }),
});

// Account Form Schema (for the form component)
export const accountFormSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  username: z.string().min(3, 'Username must be at least 3 characters'),
  email: z.string().email('Invalid email address'),
  phone: z.string().min(10, 'Phone number must be at least 10 characters'),
});

// ===== STORE SCHEMAS =====

export const addStoreFormSchema = z.object({
  url: z.string().min(1, "URL is required"),
  name: z.string().optional(),
});

export const createStoreSchema = z.object({
  url: commonSchemas.url,
  name: commonSchemas.optionalString,
});

export const updateStoreSchema = z.object({
  name: commonSchemas.optionalString,
  url: commonSchemas.url.optional(),
  is_active: commonSchemas.boolean.optional(),
  is_verified: commonSchemas.boolean.optional(),
});

// ===== CUSTOMER SCHEMAS =====

export const addCustomerFormSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.union([
    z.string().email("Invalid email address"),
    z.string().length(0)
  ]).optional(),
  phone: commonSchemas.phone,
  billing_address: z.string().min(1, "Billing address is required"),
  billing_state: z.string().min(1, "Billing state is required"),
  store_id: z.number().min(1, "Store ID is required").optional(),
});

export const createCustomerSchema = z.object({
  name: commonSchemas.requiredString,
  email: commonSchemas.email,
  phone: commonSchemas.phone,
  billing_address: commonSchemas.requiredString,
  billing_state: commonSchemas.requiredString,
});

export const updateCustomerSchema = z.object({
  name: commonSchemas.optionalString,
  email: commonSchemas.email,
  phone: commonSchemas.phone.optional(),
  billing_address: commonSchemas.optionalString,
  billing_state: commonSchemas.optionalString,
});

// ===== BLACKLIST SCHEMAS =====

export const addBlacklistSchema = z.object({
  phone: commonSchemas.phone,
  name: z.string().optional(),
  reason: z.string().optional(),
  notes: z.string().optional(),
});

export const createBlacklistSchema = z.object({
  phone: commonSchemas.phone,
  name: commonSchemas.optionalString,
  reason: commonSchemas.optionalString,
  notes: commonSchemas.optionalString,
});

export const updateBlacklistSchema = z.object({
  name: commonSchemas.optionalString,
  reason: commonSchemas.optionalString,
  notes: commonSchemas.optionalString,
});

// ===== ORDER SCHEMAS =====

// Order item schema for forms (if needed for complex orders)
export const orderItemSchema = z.object({
  name: z.string().min(1, "Product name is required"),
  quantity: z.string().min(1, "Quantity is required"),
  price: z.string().min(1, "Price is required"),
  sku: z.string().optional(),
  image_url: z.string().optional(),
});

export const addOrderFormSchema = z.object({
  // Basic Order Information (now optional since handled by customer selector)
  name: z.string().optional(), // Will be populated from customer selector
  phone: commonSchemas.phone.optional(), // Will be populated from customer selector
  address: z.string().min(1, "Delivery address is required"),
  district: z.string().min(1, "District is required"),
  alternative_phone: z.string().refine(
    (phone) => {
      if (!phone || phone.trim() === '') return true; // Allow empty strings
      const validation = validatePhoneNumber(phone);
      return validation.isValid;
    },
    (phone) => {
      const validation = validatePhoneNumber(phone);
      return { message: validation.error || 'Invalid phone number format' };
    }
  ).optional(),
  email: commonSchemas.email.optional(), // Will be populated from customer selector
  invoice: z.string().optional(),
  item_description: z.string().min(1, "Item description is required"),
  order_notes: z.string().optional(),
  
  // Order Status and Date
  order_status: z.string().default("processing"),
  order_date: z.string().optional(), // Will be converted to Date
  
  // Courier Information
  steadfast_status: z.string().optional(),
  steadfast_consignment_id: z.string().optional(),
  steadfast_tracking_code: z.string().optional(),
  pathao_status: z.string().optional(),
  pathao_consignment_id: z.string().optional(),
  pathao_tracking_code: z.string().optional(),
  
  // Visitor/Origin Information
  origin: z.string().optional(),
  visitor_info: z.string().optional(), // JSON string for visitor information
  
  // Payment Information
  payment_method: z.string().optional(),
  transaction_id: z.string().optional(),
  payment_status: z.string().optional(),
  
  // Pricing Information
  coupon_codes: z.string().optional(),
  discount_total: z.number().optional(),
  tax_total: z.number().optional(),
  total_amount: z.number().min(0, "Total amount must be positive").optional(),
});

export const createOrderSchema = z.object({
  storeId: commonSchemas.storeId,
  customerName: commonSchemas.requiredString,
  customerPhone: commonSchemas.phone,
  customerAddress: commonSchemas.requiredString,
  customerCity: commonSchemas.requiredString,
  products: z
    .array(
      z.object({
        id: z.string(),
        name: z.string(),
        quantity: z.number().int().positive(),
        price: z.number().positive(),
      }),
    )
    .min(1, { message: 'At least one product is required' }),
  totalAmount: z.number().positive({ message: 'Total amount must be positive' }),
});

// ===== COURIER SCHEMAS =====

export const courierFraudCheckSchema = z.object({
  phone: commonSchemas.phone,
});

export const courierCheckSchema = z.object({
  phone: commonSchemas.phone,
  storeId: commonSchemas.storeId,
});

export const bulkCourierCheckSchema = z.array(courierCheckSchema);

export const steadfastOrderSchema = z.object({
  invoice: commonSchemas.requiredString,
  recipient_name: commonSchemas.requiredString,
  recipient_phone: commonSchemas.phone,
  recipient_address: commonSchemas.requiredString,
  cod_amount: commonSchemas.nonNegativeNumber,
  alternative_phone: z.string().refine(
    (phone) => {
      if (!phone || phone.trim() === '') return true; // Allow empty strings
      const validation = validatePhoneNumber(phone);
      return validation.isValid;
    },
    (phone) => {
      const validation = validatePhoneNumber(phone);
      return { message: validation.error || 'Invalid phone number format' };
    }
  ).optional(),
  recipient_email: commonSchemas.email,
  note: commonSchemas.optionalString,
  item_description: commonSchemas.optionalString,
  total_lot: commonSchemas.nonNegativeNumber.optional(),
  delivery_type: z.number().refine(
    (val) => {
      if (val === undefined) return true; // Optional field
      return [0, 1].includes(val);
    },
    'Delivery type must be 0 (home delivery) or 1 (point delivery)'
  ).optional(),
});

export const steadfastBulkOrderSchema = z.object({
  data: z.array(steadfastOrderSchema).min(1, 'At least one order is required').max(500, 'Maximum 500 orders allowed'),
});

export const courierDataSchema = z.object({
  courierData: z.object({
    summary: z.any(),
    couriers: z.any()
  })
});

// ===== PRODUCT SCHEMAS =====

export const createProductSchema = z.object({
  name: commonSchemas.requiredString,
  description: commonSchemas.optionalString,
  price: commonSchemas.positiveNumber,
  sku: commonSchemas.optionalString,
  category: commonSchemas.optionalString,
});

export const updateProductSchema = z.object({
  name: commonSchemas.optionalString,
  description: commonSchemas.optionalString,
  price: commonSchemas.positiveNumber.optional(),
  sku: commonSchemas.optionalString,
  category: commonSchemas.optionalString,
});

// ===== OTP SCHEMAS =====

export const sendOtpSchema = z.object({
  phone: commonSchemas.phone,
});

export const verifyOtpSchema = z.object({
  phone: commonSchemas.phone,
  otp: z.string().length(6, "OTP must be exactly 6 digits"),
});

export const otpStatusSchema = z.object({
  phone: commonSchemas.phone,
});

// ===== LICENSE SCHEMAS =====

export const verifyApiKeySchema = z.object({
  api_key: z.string().min(1, "API key is required"),
});

export const regenerateApiKeySchema = z.object({
  store_id: z.number().min(1, "Store ID is required"),
});

// ===== UTILITY SCHEMAS =====

export const paginationQuerySchema = z.object({
  page: z.string().transform(val => parseInt(val)).default('1'),
  limit: z.string().transform(val => parseInt(val)).default('10'),
  search: z.string().optional(),
  sort: z.string().optional(),
});

export const bulkOperationsSchema = z.object({
  ids: z.array(z.number()).min(1, 'At least one ID is required'),
  action: z.enum(['delete', 'update', 'export']),
});

// ===== API INTERFACES =====

// Auth API Types
export interface LoginCredentials {
  username: string;
  password: string;
}

export interface RegisterData {
  name: string;
  username: string;
  email: string;
  password: string;
  phone?: string;
  subscriptionPlan: string;
}

export interface AuthResult extends BaseResult {
  user?: UserEntity;
  users?: UserEntity[];
  redirectUrl?: string;
}

// Store API Types
export interface StoreResult extends BaseResult {
  store?: StoreEntityData;
  stores?: StoreEntityData[];
}

export interface AddStoreState {
  success: boolean;
  error?: string;
}

export interface DistrictSearchResponse {
  success: true;
  data: {
    districts: DistrictEntity[];
  };
}

export interface DistrictResult extends BaseResult {
  districts?: DistrictEntity[];
  total?: number;
}

// Customer API Types
export interface CustomerResult extends BaseResult {
  customer?: CustomerEntity;
  customers?: CustomerEntity[];
  total?: number;
}

export interface CustomerSearchResponse {
  success: true;
  data: {
    customers: CustomerEntity[];
    total: number;
  };
}

// Blacklist API Types
export interface BlacklistResult extends BaseResult {
  blacklist?: BlacklistEntity;
  blacklists?: BlacklistEntity[];
  total?: number;
}

export interface BlacklistSearchResponse {
  success: true;
  data: {
    blacklists: BlacklistEntity[];
    total: number;
  };
}

// Order API Types
export interface OrderResult extends BaseResult {
  order?: OrderEntity;
  orders?: OrderEntity[];
  total?: number;
}

export interface AddOrderFormData {
  order_id: string;
  customer_id: number;
  order_date: Date;
  order_status: string;
}

// Product API Types
export interface ProductResult extends BaseResult {
  products?: ProductEntity[];
  total?: number;
}

export interface ProductSearchResponse {
  success: true;
  data: {
    products: ProductEntity[];
    total: number;
  };
}

// Courier API Types
export interface CustomerCourierHistory {
  id?: number;
  customer_id: number;
  history_data: JSON;
  created_at?: Date;
  updated_at?: Date;
}

export interface CustomerCourierHistoryResult extends BaseResult {
  courier_history?: CustomerCourierHistory;
  courier_histories?: CustomerCourierHistory[];
}

// Steadfast Courier API Types
export interface SteadfastOrderRequest {
  invoice: string;
  recipient_name: string;
  recipient_phone: string;
  alternative_phone?: string;
  recipient_email?: string;
  recipient_address: string;
  cod_amount: number;
  note?: string;
  item_description?: string;
  total_lot?: number;
  delivery_type?: number; // 0 = home delivery, 1 = Point Delivery/Steadfast Hub Pick Up
}

export interface SteadfastBulkOrderRequest {
  data: SteadfastOrderRequest[];
}

export interface SteadfastOrderResponse {
  success: boolean;
  status: number;
  message: string;
  code?: string;
  consignment?: {
    consignment_id: number;
    invoice: string;
    tracking_code: string;
    recipient_name: string;
    recipient_phone: string;
    recipient_address: string;
    cod_amount: number;
    status: string;
    note?: string;
    created_at: string;
    updated_at: string;
  };
}

export interface SteadfastBulkOrderResponse {
  status: number;
  data: Array<{
    invoice: string;
    recipient_name: string;
    recipient_address: string;
    recipient_phone: string;
    cod_amount: string;
    note?: string;
    consignment_id: number | null;
    tracking_code: string | null;
    status: 'success' | 'error';
  }>;
  code?: string;
}

// Steadfast Tracking API Types
export interface SteadfastTrackingEvent {
  id: number;
  consignment_id: number;
  text: string;
  created_at: string;
  deliveryman?: {
    name: string;
    phone: string;
  } | null;
}

export interface SteadfastConsignmentDetails {
  cus_name: string;
  cus_address: string;
  cus_phone: string;
  cod_amount: number;
  track_id: string;
  invoice: string;
  status: number;
  rider?: {
    name: string;
    phone: string;
  } | null;
  currenthub?: {
    name: string;
    phone: string;
  } | null;
}

export type SteadfastTrackingResponse = [SteadfastConsignmentDetails, SteadfastTrackingEvent[]];

// OTP API Types
export interface OtpResult extends BaseResult {
  otp_id?: string;
  expires_at?: Date;
  attempts_remaining?: number;
}

// License API Types
export interface LicenseResult extends BaseResult {
  api_key?: string;
  is_valid?: boolean;
  store?: StoreEntityData;
}

// Store Connection Status Types
export interface StoreConnectionStatus {
  success: boolean;
  data?: {
    connected: boolean;
    store_name?: string;
    store_url?: string;
    api_key_valid?: boolean;
    store_id_match?: boolean;
    response_data?: any;
    connection_status?: {
      api_responding: boolean;
      store_connected: boolean;
      store_id_matches: boolean;
      api_key_matches: boolean;
    };
  };
  error?: string;
  code?: string;
}

// ===== TYPE EXPORTS =====

// Auth Types
export type LoginFormSchemaType = z.infer<typeof loginFormSchema>;
export type RegisterFormSchemaType = z.infer<typeof registerFormSchema>;

// User Update Types
export type UpdateProfileSchemaType = z.infer<typeof updateProfileSchema>;
export type ChangePasswordSchemaType = z.infer<typeof changePasswordSchema>;
export type ChangePasswordFormSchemaType = z.infer<typeof changePasswordFormSchema>;
export type ChangePlanSchemaType = z.infer<typeof changePlanSchema>;
export type AccountFormSchemaType = z.infer<typeof accountFormSchema>;

// Store Types
export type AddStoreFormSchemaType = z.infer<typeof addStoreFormSchema>;
export type CreateStoreSchemaType = z.infer<typeof createStoreSchema>;
export type UpdateStoreSchemaType = z.infer<typeof updateStoreSchema>;

// Customer Types
export type AddCustomerFormSchemaType = z.infer<typeof addCustomerFormSchema>;
export type CreateCustomerSchemaType = z.infer<typeof createCustomerSchema>;
export type UpdateCustomerSchemaType = z.infer<typeof updateCustomerSchema>;

// Order Types
export type AddOrderFormSchemaType = z.infer<typeof addOrderFormSchema>;
export type CreateOrderSchemaType = z.infer<typeof createOrderSchema>;
export type OrderItemSchemaType = z.infer<typeof orderItemSchema>;

// Courier Types
export type CourierFraudCheckSchemaType = z.infer<typeof courierFraudCheckSchema>;
export type CourierCheckSchemaType = z.infer<typeof courierCheckSchema>;
export type BulkCourierCheckSchemaType = z.infer<typeof bulkCourierCheckSchema>;
export type SteadfastOrderSchemaType = z.infer<typeof steadfastOrderSchema>;
export type SteadfastBulkOrderSchemaType = z.infer<typeof steadfastBulkOrderSchema>;
export type CourierDataSchemaType = z.infer<typeof courierDataSchema>;

// Product Types
export type CreateProductSchemaType = z.infer<typeof createProductSchema>;
export type UpdateProductSchemaType = z.infer<typeof updateProductSchema>;

// OTP Types
export type SendOtpSchemaType = z.infer<typeof sendOtpSchema>;
export type VerifyOtpSchemaType = z.infer<typeof verifyOtpSchema>;
export type OtpStatusSchemaType = z.infer<typeof otpStatusSchema>;

// License Types
export type VerifyApiKeySchemaType = z.infer<typeof verifyApiKeySchema>;
export type RegenerateApiKeySchemaType = z.infer<typeof regenerateApiKeySchema>;

// Utility Types
export type PaginationQuerySchemaType = z.infer<typeof paginationQuerySchema>;
export type BulkOperationsSchemaType = z.infer<typeof bulkOperationsSchema>;

// Blacklist Types
export type AddBlacklistSchemaType = z.infer<typeof addBlacklistSchema>;
export type CreateBlacklistSchemaType = z.infer<typeof createBlacklistSchema>;
export type UpdateBlacklistSchemaType = z.infer<typeof updateBlacklistSchema>;

export type AbandonedData = AbandonedEntity;

export interface AbandonedSearchResult {
  abandoned: AbandonedData[];
  pagination: {
    current_page: number;
    per_page: number;
    total: number;
    total_pages: number;
    has_next: boolean;
    has_prev: boolean;
  };
  filters: {
    query: string;
    sort: string;
  };
  total_abandoned: number;
} 

export const addAbandonedCartSchema = z.object({
  phone: commonSchemas.phone,
  name: commonSchemas.optionalString,
  email: commonSchemas.email.optional(),
  cart_data: commonSchemas.requiredString,
  status: commonSchemas.optionalString,
}); 
