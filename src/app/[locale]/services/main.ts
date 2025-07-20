import { NextRequest, NextResponse } from 'next/server';
import https from 'https';
import { auth } from '@/app/[locale]/lib/auth';
import { db } from '@/app/[locale]/lib/db';
import { 
  generateOrderId, 
  generateTrackingCode, 
  generateApiKey, 
  processOrderAttribution, 
  extractDomain,
  validatePhoneNumber, 
  normalizePhoneNumber,
  createErrorResponse, 
  createSuccessResponse, 
  handleApiError,
  authenticateUser,
  verifyStoreOwnership,
  parseAndValidateRequest,
  extractPaginationParams,
  createPaginationResponse,
  getDeviceType,
  getBrowserAndOS,
  generateInvoiceId
} from '@/app/[locale]/lib/utils';
import { commonSchemas } from '@/app/[locale]/types/core';
import RESPONSE_CODE from '@/app/[locale]/lib/response-code';
import { z } from 'zod';
import { ServiceUtils, StoreUtils, CustomerUtils, OrderUtils } from "./core";
import { EmailVerificationService } from "./auth";
import { 
  StoreEntityData, 
  CustomerEntity, 
  OrderEntity, 
  DistrictEntity
} from "@/app/[locale]/types/core";
import {
  StoreResult,
  CustomerResult,
  OrderResult,
  DistrictResult
} from "@/app/[locale]/types/schemas";
import { API_ROUTES, WP_API_BASE } from '@/app/[locale]/lib/routes';

// Type definitions for validation results
interface ValidationResult {
  id: number;
  success: boolean;
  error?: string;
  missingFields?: string[];
  abandoned?: any;
  cartData?: any;
  order?: any;
}

// Connection status types
export type StoreConnectionStatus = 'connected' | 'disconnected' | 'error' | 'checking' | 'unknown';

export interface ConnectionCheckResult {
  success: boolean;
  data?: {
    connected: boolean;
    connection_status?: {
      store_id_matches: boolean;
      api_key_matches: boolean;
    };
  };
  error?: string;
}

/**
 * Store Service - Handles store-related operations
 */
export class StoreService {
  /**
   * Create a new store
   */
  static async createStore(data: { name?: string; url: string }, ownerId: number): Promise<StoreResult> {
    try {
      // Extract domain for uniqueness check
      const domain = extractDomain(data.url);
      
      // Check if a store with the same domain already exists
      const existingStore = await StoreUtils.storeExistsByDomain(domain);
      if (existingStore) {
        return ServiceUtils.createErrorResult(
          "A store with this domain already exists. Each domain can only be connected once. Please disconnect from your store and try again.",
          RESPONSE_CODE.STORE_DOMAIN_ALREADY_EXISTS
        );
      }

      const apiKey = generateApiKey();

      const newStore = await db.stores.create({
        data: {
          name: data.name || domain,
          url: data.url, // Store full URL
          owner_id: ownerId,
          api_key: apiKey,
          is_active: false,
          is_verified: true,
        }
      });

      return ServiceUtils.createSuccessResult(
        newStore,
        "Store created successfully!",
        RESPONSE_CODE.STORE_CREATION_SUCCESS
      );
    } catch (error) {
      return ServiceUtils.handleDatabaseError(error, 'createStore', 'StoreService');
    }
  }

  /**
   * Get store by ID
   */
  static async getStoreById(storeId: number): Promise<StoreEntityData | null> {
    try {
      const store = await db.stores.findUnique({
        where: { id: storeId }
      });
      return store;
    } catch (error) {
      console.error("[StoreService] Error getting store by ID:", error);
      return null;
    }
  }

  /**
   * Get store by API key
   */
  static async getStoreByApiKey(apiKey: string): Promise<StoreEntityData | null> {
    try {
      const store = await db.stores.findUnique({
        where: { api_key: apiKey }
      });
      return store;
    } catch (error) {
      console.error("[StoreService] Error getting store by API key:", error);
      return null;
    }
  }

  /**
   * Get store by ID and owner ID
   */
  static async getStoreByIdAndOwnerId(storeId: number, ownerId: number): Promise<StoreEntityData | null> {
    try {
      const store = await db.stores.findFirst({
        where: { 
          id: storeId,
          owner_id: ownerId
        }
      });
      return store;
    } catch (error) {
      console.error("[StoreService] Error getting store by ID and owner ID:", error);
      return null;
    }
  }

  /**
   * Get stores by owner
   */
  static async getStoresByOwner(ownerId: number): Promise<StoreEntityData[]> {
    try {
      const stores = await db.stores.findMany({
        where: { owner_id: ownerId },
        orderBy: { created_at: 'desc' }
      });
      return stores;
    } catch (error) {
      console.error("[StoreService] Error getting stores by owner:", error);
      return [];
    }
  }

  /**
   * Verify API key
   */
  static async verifyApiKey(storeId: number, apiKey: string): Promise<StoreEntityData | null> {
    try {
      const store = await StoreUtils.storeExistsByIdAndApiKey(storeId, apiKey);
      return store;
    } catch (error) {
      console.error("[StoreService] Error verifying API key:", error);
      return null;
    }
  }

  /**
   * Authenticates request for store-specific routes (supports both session and API key)
   */
  static async authenticateRequest(
    request: NextRequest, 
    storeId: number
  ): Promise<{ store: StoreEntityData; userId: number } | null> {
    try {
      // Try session-based authentication first
      const session = await auth();
      if (session?.user?.id) {
        const store = await this.getStoreByIdAndOwnerId(storeId, parseInt(session.user.id, 10));
        if (store) {
          return { store, userId: parseInt(session.user.id, 10) };
        }
      }

      // Try API key authentication
      const apiKey = request.headers.get('x-api-key');
      if (apiKey) {
        const store = await this.verifyApiKey(storeId, apiKey);
        if (store) {
          return { store, userId: store.owner_id };
        }
      }

      return null;
    } catch (error) {
      console.error('[StoreService] Authentication error:', error);
      return null;
    }
  }

  /**
   * Regenerate API key
   */
  static async regenerateApiKey(storeId: number, ownerId: number): Promise<StoreResult> {
    try {
      const store = await db.stores.findFirst({
        where: { id: storeId, owner_id: ownerId }
      });

      if (!store) {
        return ServiceUtils.createErrorResult(
          "Store not found or you don't have permission to access it.",
          RESPONSE_CODE.STORE_NOT_FOUND
        );
      }

      const newApiKey = generateApiKey();
      const updatedStore = await db.stores.update({
        where: { id: storeId },
        data: { api_key: newApiKey }
      });

      return ServiceUtils.createSuccessResult(
        updatedStore,
        "API key regenerated successfully!",
        RESPONSE_CODE.STORE_API_KEY_REGENERATION_SUCCESS
      );
    } catch (error) {
      return ServiceUtils.handleDatabaseError(error, 'regenerateApiKey', 'StoreService');
    }
  }

  /**
   * Get districts for a store
   */
  static async getDistricts(store: StoreEntityData): Promise<DistrictResult> {
    try {
      // Extract base domain using centralized utility
      const baseDomain = extractDomain(store.url);
      const apiUrls = [
        `https://${baseDomain}${WP_API_BASE}/districts`,
        `http://${baseDomain}${WP_API_BASE}/districts`
      ];
      
      for (const apiUrl of apiUrls) {
        try {
          console.log(`[StoreService] Fetching districts from: ${apiUrl}`);
          
          // Make the API request to the store's WordPress endpoint with optimized settings
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 15000); // Increased timeout to 15 seconds
          
          const response = await fetch(apiUrl, {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
              'X-API-Key': store.api_key,
              'Connection': 'keep-alive', // Keep connection alive for reuse
            },
            signal: controller.signal,
            // Optimize for performance
            keepalive: true,
          });

          clearTimeout(timeoutId);

          if (response.ok) {
            const data = await response.json();
            
            // Handle WordPress API response structure
            let districtsData = data;
            
            // Check if response has the WordPress API wrapper structure
            if (data && typeof data === 'object' && data.success && data.data) {
              districtsData = data.data;
            }
            
            // Check if districts are nested in a districts property
            if (districtsData && typeof districtsData === 'object' && districtsData.districts) {
              districtsData = districtsData.districts;
            }
            
            // Validate the response structure
            if (!districtsData || !Array.isArray(districtsData)) {
              console.error('[StoreService] Invalid districts response format:', data);
              return ServiceUtils.createErrorResult(
                'Invalid districts response format from store API',
                RESPONSE_CODE.DISTRICT_FETCH_FAILED
              );
            }

            // Transform the response to match our DistrictEntity format
            const districts: DistrictEntity[] = districtsData.map((district: any) => ({
              value: district.value || district.id || district.slug || district.name?.toLowerCase(),
              label: district.label || district.name || district.title || district.value || district.id
            })).filter((district: DistrictEntity) => district.value && district.label);

            const protocol = apiUrl.startsWith('https') ? 'HTTPS' : 'HTTP';
            console.log(`[StoreService] Successfully fetched ${districts.length} districts from store API using ${protocol}`);

            return {
              success: true,
              districts: districts,
              total: districts.length,
              message: "Districts fetched successfully",
              code: RESPONSE_CODE.DISTRICT_FETCHED
            };
          } else {
            console.error(`[StoreService] Failed to fetch districts from ${apiUrl}. Status: ${response.status}`);
          }
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : 'Unknown error';
          console.log(`[StoreService] Failed to fetch from ${apiUrl}:`, errorMessage);
          
          // If it's a timeout or connection refused, try the next protocol
          if (error instanceof Error && (error.name === 'AbortError' || errorMessage.includes('ECONNREFUSED'))) {
            continue;
          }
        }
      }
      
      return {
        success: false,
        districts: [],
        total: 0,
        error: "Failed to fetch districts from store API - all protocols failed",
        code: RESPONSE_CODE.DISTRICT_FETCH_FAILED
      };
    } catch (error) {
      console.error('[StoreService] Error fetching districts:', error);
      
      // Handle specific error types
      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          return {
            success: false,
            districts: [],
            total: 0,
            error: 'Request timeout while fetching districts',
            code: RESPONSE_CODE.DISTRICT_FETCH_FAILED
          };
        }
        if (error.message.includes('fetch')) {
          return {
            success: false,
            districts: [],
            total: 0,
            error: 'Network error while fetching districts from store API',
            code: RESPONSE_CODE.DISTRICT_FETCH_FAILED
          };
        }
      }
      
      return {
        success: false,
        districts: [],
        total: 0,
        error: "Failed to fetch districts from store API",
        code: RESPONSE_CODE.DISTRICT_FETCH_FAILED
      };
    }
  }

  /**
   * Update store
   */
  static async updateStore(storeId: number, data: any, ownerId: number): Promise<StoreResult> {
    try {
      // Verify store ownership
      const store = await StoreUtils.storeExistsByIdAndOwnerId(storeId, ownerId);
      if (!store) {
        return ServiceUtils.createErrorResult(
          "Store not found or you don't have permission to access it.",
          RESPONSE_CODE.STORE_NOT_FOUND
        );
      }

      // Prepare update data with all allowed fields
      const updateData: any = {
        updated_at: new Date()
      };

      // Basic store fields
      if (data.name !== undefined) updateData.name = data.name;
      if (data.is_active !== undefined) updateData.is_active = data.is_active;
      if (data.is_verified !== undefined) updateData.is_verified = data.is_verified;

      // Handle URL update with domain uniqueness check
      if (data.url !== undefined) {
        // Extract domain for uniqueness check
        const newDomain = extractDomain(data.url);
        const currentDomain = extractDomain(store.url);

        // Only check for uniqueness if domain is changing
        if (newDomain !== currentDomain) {
          const existingStore = await StoreUtils.storeExistsByDomain(newDomain);
          if (existingStore && existingStore.id !== storeId) {
            return ServiceUtils.createErrorResult(
              "A store with this domain already exists. Each domain can only be connected once.",
              RESPONSE_CODE.STORE_DOMAIN_ALREADY_EXISTS
            );
          }
        }

        updateData.url = data.url;
      }

      // Steadfast Configuration
      if (data.steadfast_apikey !== undefined) updateData.steadfast_apikey = data.steadfast_apikey;
      if (data.steadfast_secretkey !== undefined) updateData.steadfast_secretkey = data.steadfast_secretkey;

      // Pathao Configuration
      if (data.pathao_client_id !== undefined) updateData.pathao_client_id = data.pathao_client_id;
      if (data.pathao_client_secret !== undefined) updateData.pathao_client_secret = data.pathao_client_secret;
      if (data.pathao_grant_type !== undefined) updateData.pathao_grant_type = data.pathao_grant_type;
      if (data.pathao_username !== undefined) updateData.pathao_username = data.pathao_username;
      if (data.pathao_password !== undefined) updateData.pathao_password = data.pathao_password;

      // Update store
      const updatedStore = await db.stores.update({
        where: { id: storeId },
        data: updateData
      });

      return ServiceUtils.createSuccessResult(
        updatedStore,
        "Store updated successfully!",
        RESPONSE_CODE.STORE_UPDATE_SUCCESS
      );
    } catch (error) {
      return ServiceUtils.handleDatabaseError(error, 'updateStore', 'StoreService');
    }
  }

  /**
   * Delete store
   */
  static async deleteStore(storeId: number, ownerId: number): Promise<StoreResult> {
    try {
      // Verify store ownership
      const store = await StoreUtils.storeExistsByIdAndOwnerId(storeId, ownerId);
      if (!store) {
        return ServiceUtils.createErrorResult(
          "Store not found or you don't have permission to access it.",
          RESPONSE_CODE.STORE_NOT_FOUND
        );
      }

      // Delete store (this will cascade to related records)
      await db.stores.delete({
        where: { id: storeId }
      });

      return ServiceUtils.createSuccessResult(
        undefined,
        "Store deleted successfully!",
        RESPONSE_CODE.STORE_DELETION_SUCCESS
      );
    } catch (error) {
      return ServiceUtils.handleDatabaseError(error, 'deleteStore', 'StoreService');
    }
  }

  /**
   * Get store settings from WordPress
   */
  static async getStoreSettings(storeId: number): Promise<{ success: boolean; data?: any; error?: string; code?: string }> {
    try {
      const store = await this.getStoreById(storeId);
      if (!store) {
        return {
          success: false,
          error: 'Store not found',
          code: 'STORE_NOT_FOUND'
        };
      }

      if (!store.api_key || !store.url) {
        return {
          success: false,
          error: 'Store API key or URL not configured',
          code: 'STORE_NOT_CONFIGURED'
        };
      }

      // Make the API call
      const url = `${store.url}/wp-json/fast-courier/v1/settings`;
      try {
        const res = await fetch(url, {
          method: 'GET',
          headers: {
            'X-API-Key': store.api_key,
          },
          cache: 'no-store',
        });
        
        const data = await res.json();
        console.log("WordPress settings data:", data);
        
        if (res.ok && data.success) {
          return {
            success: true,
            data: data.data
          };
        } else {
          return {
            success: false,
            error: data.message || 'Failed to fetch settings from WordPress',
            code: data.code || 'SETTINGS_FETCH_FAILED',
          };
        }
      } catch (err) {
        return {
          success: false,
          error: err instanceof Error ? err.message : String(err)
        };
      }
    } catch (error) {
      console.error('[StoreService] Error getting store settings:', error);
      return {
        success: false,
        error: 'Failed to fetch store settings',
        code: 'SETTINGS_FETCH_ERROR'
      };
    }
  }

  /**
   * Update store settings in WordPress
   */
  static async updateStoreSettings(
    storeId: number, 
    settings: { phone_otp?: string[]; order_limit?: number }
  ): Promise<{ success: boolean; data?: any; error?: string; code?: string }> {
    try {
      const store = await this.getStoreById(storeId);
      if (!store) {
        return {
          success: false,
          error: 'Store not found',
          code: 'STORE_NOT_FOUND'
        };
      }

      if (!store.api_key || !store.url) {
        return {
          success: false,
          error: 'Store API key or URL not configured',
          code: 'STORE_NOT_CONFIGURED'
        };
      }

      // Make the API call
      const url = `${store.url}/wp-json/fast-courier/v1/settings`;
      try {
        const res = await fetch(url, {
          method: 'POST',
          headers: {
            'X-API-Key': store.api_key,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(settings),
          cache: 'no-store',
        });
        
        const data = await res.json();
        console.log("WordPress settings update result:", data);
        
        if (res.ok && data.success) {
          return {
            success: true,
            data: data.data
          };
        } else {
          return {
            success: false,
            error: data.message || 'Failed to update settings in WordPress',
            code: data.code || 'SETTINGS_UPDATE_FAILED',
          };
        }
      } catch (err) {
        return {
          success: false,
          error: err instanceof Error ? err.message : String(err),
        };
      }
    } catch (error) {
      console.error('[StoreService] Error updating store settings:', error);
      return {
        success: false,
        error: 'Failed to update store settings',
        code: 'SETTINGS_UPDATE_ERROR'
      };
    }
  }

  /**
   * Update courier configuration
   */
  static async updateCourierConfiguration(
    storeId: number, 
    config: {
      steadfast_apikey?: string;
      steadfast_secretkey?: string;
      pathao_client_id?: string;
      pathao_client_secret?: string;
      pathao_grant_type?: string;
      pathao_username?: string;
      pathao_password?: string;
    }
  ): Promise<{ success: boolean; data?: any; error?: string; code?: string }> {
    try {
      const store = await this.getStoreById(storeId);
      if (!store) {
        return {
          success: false,
          error: 'Store not found',
          code: 'STORE_NOT_FOUND'
        };
      }

      // Update courier configuration in database
      const updatedStore = await db.stores.update({
        where: { id: storeId },
        data: config
      });

      return {
        success: true,
        data: updatedStore
      };
    } catch (error) {
      console.error('[StoreService] Error updating courier configuration:', error);
      return {
        success: false,
        error: 'Failed to update courier configuration',
        code: 'COURIER_CONFIG_UPDATE_ERROR'
      };
    }
  }
}

/**
 * Customer Service - Handles customer-related operations
 */
export class CustomerService {
  
  // Add to src/services/main.ts
  static async getUserPhoneById(userId: number) {
    return db.user.findUnique({
      where: { id: userId },
      select: { phone: true }
    });
  }

  /**
   * Get customers by store with pagination
   */
  static async getCustomersByStore(
    storeId: number,
    options: { page?: number; limit?: number; search?: string; sort?: string }
  ): Promise<CustomerResult> {
    try {
      const { page = 1, limit = 10, search, sort } = options;
      
      // Build where clause
      const whereClause = ServiceUtils.buildSearchWhereClause(
        { store_id: storeId },
        ['name', 'email', 'phone', 'billing_address', 'billing_state'],
        search
      );

      // Build order by clause
      const orderBy = ServiceUtils.buildOrderByClause(sort);

      // Get total count
      const total = await db.customers.count({ where: whereClause });

      // Calculate pagination
      const skip = (page - 1) * limit;
      const pagination = ServiceUtils.buildPaginationInfo(page, limit, total);

      // Get paginated customers
      const customers = await db.customers.findMany({
        where: whereClause,
        orderBy,
        skip,
        take: limit
      });

      return ServiceUtils.createSuccessResult(
        customers,
        "Customers fetched successfully",
        RESPONSE_CODE.CUSTOMER_FETCH_SUCCESS
      );
    } catch (error) {
      return ServiceUtils.handleDatabaseError(error, 'getCustomersByStore', 'CustomerService');
    }
  }

  /**
   * Add customer to store
   */
  static async addCustomer(customerData: any, storeId: number): Promise<CustomerResult> {
    try {
      // Validate required fields
      const requiredFields = ['name', 'phone', 'billing_address', 'billing_state'];
      const validationError = ServiceUtils.validateRequiredFields(customerData, requiredFields);
      if (validationError) {
        return ServiceUtils.createErrorResult(validationError, RESPONSE_CODE.ERROR);
      }

      // Validate phone number using commonSchemas
      const phoneSchema = commonSchemas.phone;
      const phoneValidation = phoneSchema.safeParse(customerData.phone);
      if (!phoneValidation.success) {
        return ServiceUtils.createErrorResult(
          phoneValidation.error.errors[0]?.message || 'Invalid phone number',
          RESPONSE_CODE.CUSTOMER_INVALID_PHONE
        );
      }

      // Check if customer already exists
      const normalizedPhone = normalizePhoneNumber(customerData.phone) || customerData.phone;
      const existingCustomer = await CustomerUtils.customerExistsByPhone(
        normalizedPhone,
        storeId
      );
      if (existingCustomer) {
        return ServiceUtils.createErrorResult(
          "A customer with this phone number already exists.",
          RESPONSE_CODE.CUSTOMER_ALREADY_EXISTS
        );
      }

      // Create customer
      const newCustomer = await db.customers.create({
        data: {
          name: customerData.name,
          email: customerData.email,
          phone: normalizedPhone,
          billing_address: customerData.billing_address,
          billing_state: customerData.billing_state,
          store_id: storeId,
          total_orders: 0,
          total_spent: 0,
        }
      });

      return ServiceUtils.createSuccessResult(
        newCustomer,
        "Customer added successfully",
        RESPONSE_CODE.CUSTOMER_ADDED_SUCCESS
      );
    } catch (error) {
      return ServiceUtils.handleDatabaseError(error, 'addCustomer', 'CustomerService');
    }
  }

  /**
   * Get customer by phone number with normalization support
   */
  static async getCustomerByPhone(phone: string, storeId: number): Promise<CustomerResult> {
    try {
      console.log(`[CustomerService] Looking for customer with phone: ${phone} in store: ${storeId}`);
      
      // Try to find customer with exact phone first
      let customer = await CustomerUtils.customerExistsByPhone(phone, storeId);
      
      if (!customer) {
        // Try with normalized phone number
        const phoneValidation = CustomerUtils.validatePhone(phone);
        if (phoneValidation.isValid && phoneValidation.normalized && phoneValidation.normalized !== phone) {
          console.log(`[CustomerService] Trying normalized phone: ${phoneValidation.normalized}`);
          customer = await CustomerUtils.customerExistsByPhone(phoneValidation.normalized, storeId);
        }
      }
      
      if (!customer) {
        // Try with different phone formats
        const phoneVariations = [
          phone.replace(/^\+88/, ''), // Remove +88 prefix
          phone.replace(/^88/, ''), // Remove 88 prefix  
          phone.replace(/^0/, ''), // Remove leading 0
          '0' + phone.replace(/^(\+88|88|0)/, ''), // Add leading 0
          '+88' + phone.replace(/^(\+88|88|0)/, ''), // Add +88 prefix
          '88' + phone.replace(/^(\+88|88|0)/, '') // Add 88 prefix
        ];
        
        for (const variation of phoneVariations) {
          if (variation !== phone && variation.length >= 10) {
            console.log(`[CustomerService] Trying phone variation: ${variation}`);
            customer = await CustomerUtils.customerExistsByPhone(variation, storeId);
            if (customer) {
              console.log(`[CustomerService] Found customer with phone variation: ${variation}`);
              break;
            }
          }
        }
      }
      
      if (!customer) {
        console.log(`[CustomerService] Customer not found for phone: ${phone} in store: ${storeId}`);
        return {
          success: false,
          error: "Customer not found",
          code: RESPONSE_CODE.CUSTOMER_NOT_FOUND
        };
      }

      console.log(`[CustomerService] Customer found:`, { id: customer.id, name: customer.name, phone: customer.phone });
      
      // Convert database null values to undefined to match CustomerEntity interface
      const customerEntity = {
        ...customer,
        email: customer.email ?? undefined,
        billing_state: customer.billing_state ?? undefined,
        courier_data: customer.courier_data ?? undefined,
        last_order_date: customer.last_order_date ?? undefined,
        created_at: customer.created_at ?? undefined,
        updated_at: customer.updated_at ?? undefined,
      };
      
      return {
        success: true,
        customer: customerEntity as CustomerEntity,
        message: "Customer found",
        code: RESPONSE_CODE.CUSTOMER_FETCH_SUCCESS
      };
    } catch (error) {
      console.error('[CustomerService] Error in getCustomerByPhone:', error);
      return ServiceUtils.handleDatabaseError(error, 'getCustomerByPhone', 'CustomerService');
    }
  }

  /**
   * Update customer courier data
   */
  static async updateCourierData(customerId: number, courierData: any, storeId: number): Promise<CustomerResult> {
    try {
      const result = await db.customers.updateMany({
        where: {
          id: customerId,
          store_id: storeId
        },
        data: {
          courier_data: JSON.stringify(courierData),
          updated_at: new Date()
        }
      });

      if (result.count === 0) {
        return ServiceUtils.createErrorResult(
          "Customer not found",
          RESPONSE_CODE.CUSTOMER_NOT_FOUND
        );
      }

      return ServiceUtils.createSuccessResult(
        undefined,
        "Courier data updated successfully",
        RESPONSE_CODE.CUSTOMER_UPDATED_SUCCESS
      );
    } catch (error) {
      return ServiceUtils.handleDatabaseError(error, 'updateCourierData', 'CustomerService');
    }
  }

  /**
   * Get customers by store ID with pagination (legacy method for API compatibility)
   */
  static async getCustomersByStoreIdWithPagination(
    storeId: number,
    options: { page?: number; perPage?: number; query?: string; sort?: string }
  ): Promise<{ customers: any[]; total: number; totalPages: number }> {
    try {
      const { page = 1, perPage = 10, query, sort } = options;
      
      // Build where clause
      const whereClause = ServiceUtils.buildSearchWhereClause(
        { store_id: storeId },
        ['name', 'email', 'phone', 'billing_address', 'billing_state'],
        query
      );

      // Build order by clause
      const orderBy = ServiceUtils.buildOrderByClause(sort);

      // Get total count
      const total = await db.customers.count({ where: whereClause });

      // Calculate pagination
      const skip = (page - 1) * perPage;
      const totalPages = Math.ceil(total / perPage);

      // Get paginated customers
      const customers = await db.customers.findMany({
        where: whereClause,
        orderBy,
        skip,
        take: perPage
      });

      return {
        customers,
        total,
        totalPages
      };
    } catch (error) {
      console.error("[CustomerService] Error in getCustomersByStoreIdWithPagination:", error);
      return {
        customers: [],
        total: 0,
        totalPages: 0
      };
    }
  }

  /**
   * Check if phone number exists in store
   */
  static async checkPhoneNumberExists(phone: string, storeId: number): Promise<boolean> {
    try {
      const customer = await CustomerUtils.customerExistsByPhone(phone, storeId);
      return !!customer;
    } catch (error) {
      console.error("[CustomerService] Error checking phone number exists:", error);
      return false;
    }
  }

  /**
   * Comprehensive phone validation - checks format and existence
   */
  static async validatePhoneNumber(phone: string, storeId: number): Promise<{
    isValid: boolean;
    isAvailable: boolean;
    error?: string;
    normalizedPhone?: string;
  }> {
    try {
      // Use commonSchemas for format validation
      const phoneSchema = commonSchemas.phone;
      const validationResult = phoneSchema.safeParse(phone);
      
      if (!validationResult.success) {
        return {
          isValid: false,
          isAvailable: false,
          error: validationResult.error.errors[0]?.message || 'Invalid phone number format'
        };
      }

      // Normalize phone number using the utility function
      const normalizedPhone = normalizePhoneNumber(phone) || phone;

      // Check if phone exists in database
      const exists = await this.checkPhoneNumberExists(normalizedPhone, storeId);

      return {
        isValid: true,
        isAvailable: !exists,
        normalizedPhone,
        error: exists ? 'Customer with this phone number already exists' : undefined
      };
    } catch (error) {
      console.error("[CustomerService] Error in validatePhoneNumber:", error);
      return {
        isValid: false,
        isAvailable: false,
        error: 'Error validating phone number'
      };
    }
  }

  /**
   * Add customer by store ID (legacy method for API compatibility)
   */
  static async addCustomerByStoreId(customerData: any, storeId: number): Promise<any> {
    try {
      // Validate required fields
      const requiredFields = ['name', 'phone', 'billing_address', 'billing_state'];
      const validationError = ServiceUtils.validateRequiredFields(customerData, requiredFields);
      if (validationError) {
        return { success: false, error: validationError };
      }

      // Validate phone number using commonSchemas
      const phoneSchema = commonSchemas.phone;
      const phoneValidation = phoneSchema.safeParse(customerData.phone);
      if (!phoneValidation.success) {
        return { success: false, error: phoneValidation.error.errors[0]?.message || 'Invalid phone number' };
      }

      // Check if customer already exists
      const normalizedPhone = normalizePhoneNumber(customerData.phone) || customerData.phone;
      const existingCustomer = await CustomerUtils.customerExistsByPhone(
        normalizedPhone,
        storeId
      );
      if (existingCustomer) {
        return { success: false, error: "A customer with this phone number already exists." };
      }

      // Create customer
      const newCustomer = await db.customers.create({
        data: {
          name: customerData.name,
          email: customerData.email,
          phone: normalizedPhone,
          billing_address: customerData.billing_address,
          billing_state: customerData.billing_state,
          store_id: storeId,
          total_orders: 0,
          total_spent: 0,
        }
      });

      return { success: true, customer: newCustomer };
    } catch (error) {
      console.error("[CustomerService] Error in addCustomerByStoreId:", error);
      return { success: false, error: "Failed to add customer" };
    }
  }

  /**
   * Bulk delete customers by IDs and store ID
   */
  static async deleteCustomersBulkByStoreId(ids: number[], storeId: number): Promise<{ success: boolean; deletedCount?: number; error?: string }> {
    try {
      if (!ids.length) {
        return { success: false, error: 'No customer IDs provided.' };
      }
      const result = await db.customers.deleteMany({
        where: {
          id: { in: ids },
          store_id: storeId
        }
      });
      return { success: true, deletedCount: result.count };
    } catch (error) {
      console.error('[CustomerService] Error in deleteCustomersBulkByStoreId:', error);
      return { success: false, error: 'Failed to bulk delete customers.' };
    }
  }
}

/**
 * Order Service - Handles order-related operations
 */
export class OrderService {
  /**
   * Create a new order
   */
  static async createOrder(data: any, storeId: number, request?: Request): Promise<OrderResult> {
    try {
      console.log('[OrderService] createOrder called with data:', {
        customer_id: data.customer_id,
        customer_data: data.customer_data,
        name: data.name,
        phone: data.phone,
        storeId
      });

      // Validate required fields
      const requiredFields = ['name', 'phone', 'address', 'district', 'item_description'];
      const validationError = ServiceUtils.validateRequiredFields(data, requiredFields);
      if (validationError) {
        return ServiceUtils.createErrorResult(validationError, RESPONSE_CODE.ERROR);
      }

      // Validate phone number
      const phoneValidation = validatePhoneNumber(data.phone);
      if (!phoneValidation.isValid) {
        return ServiceUtils.createErrorResult(
          phoneValidation.error || 'Invalid phone number',
          RESPONSE_CODE.ORDER_INVALID_PHONE
        );
      }

      // Validate alternative phone if provided
      if (data.alternative_phone) {
        const altPhoneValidation = validatePhoneNumber(data.alternative_phone);
        if (!altPhoneValidation.isValid) {
          return ServiceUtils.createErrorResult(
            altPhoneValidation.error || 'Invalid alternative phone number',
            RESPONSE_CODE.ORDER_INVALID_ALTERNATIVE_PHONE
          );
        }
      }

      // Handle customer creation if this is a new customer
      let customerId = data.customer_id || null;
      console.log('[OrderService] Initial customerId:', customerId);
      
      if (data.customer_data && !customerId) {
        console.log('[OrderService] Processing new customer creation:', data.customer_data);
        // Check if customer already exists with this phone number
        const existingCustomer = await CustomerUtils.customerExistsByPhone(
          phoneValidation.normalizedPhone || data.phone,
          storeId
        );
        
        console.log('[OrderService] Existing customer check result:', existingCustomer);
        
        if (!existingCustomer) {
          console.log('[OrderService] Creating new customer...');
          // Create new customer
          const customerData = {
            name: data.name,
            email: data.email?.trim() || null,
            phone: phoneValidation.normalizedPhone || data.phone,
            billing_address: data.address,
            billing_state: data.district,
          };
          
          const newCustomer = await db.customers.create({
            data: {
              ...customerData,
              store_id: storeId,
              total_orders: 0,
              total_spent: 0,
            }
          });
          
          customerId = newCustomer.id;
          console.log('[OrderService] New customer created with ID:', customerId);
        } else {
          customerId = existingCustomer.id;
          console.log('[OrderService] Using existing customer ID:', customerId);
        }
      }

      console.log('[OrderService] Final customerId before order creation:', customerId);

      // Fetch courier fraud check data for the customer (async, don't block order creation)
      if (phoneValidation.normalizedPhone) {
        // Run courier check in background - don't wait for it to complete
        CourierService.fetchCourierData(phoneValidation.normalizedPhone, storeId)
          .then(async (courierResult) => {
            if (courierResult.success && courierResult.data) {
              // Update customer courier data in background
              try {
                await db.customers.upsert({
                  where: {
                    phone_store_id: {
                      phone: phoneValidation.normalizedPhone!,
                      store_id: storeId
                    }
                  },
                  update: {
                    courier_data: JSON.stringify(courierResult.data.courierData),
                    updated_at: new Date()
                  },
                  create: {
                    phone: phoneValidation.normalizedPhone!,
                    store_id: storeId,
                    name: data.name || 'Unknown',
                    billing_address: data.address || 'Unknown',
                    courier_data: JSON.stringify(courierResult.data.courierData),
                    created_at: new Date(),
                    updated_at: new Date()
                  }
                });
                console.log(`[OrderService] Courier data updated for phone: ${phoneValidation.normalizedPhone}`);
              } catch (error) {
                console.error('[OrderService] Failed to update courier data:', error);
              }
            } else {
              console.log(`[OrderService] Courier check failed for phone: ${phoneValidation.normalizedPhone}`, courierResult.error);
            }
          })
          .catch((error) => {
            console.error('[OrderService] Courier check error:', error);
          });
      }

      // Process visitor information if provided
      let visitorInfo = null;
      if (request) {
        const userAgent = request.headers.get('user-agent') || '';
        const referer = request.headers.get('referer') || '';
        const ipAddress = request.headers.get('x-forwarded-for') || 
                         request.headers.get('x-real-ip') || 'unknown';
        
        visitorInfo = {
          user_agent: userAgent,
          referer: referer,
          ip_address: ipAddress,
          device_type: getDeviceType(userAgent).device_type,
          browser: getBrowserAndOS(userAgent).browser,
          os: getBrowserAndOS(userAgent).os,
          origin: data.origin || 'api'
        };
      }

      // Create order
      const newOrder = await db.orders.create({
        data: {
          // Basic Order Information
          name: data.name,
          phone: phoneValidation.normalizedPhone || data.phone,
          address: data.address,
          district: data.district,
          alternative_phone: data.alternative_phone,
          email: data.email?.trim() || null,
          invoice: data.invoice || generateInvoiceId('INV', storeId),
          item_description: data.item_description,
          order_notes: data.order_notes,
          
          // Order Status and Date
          order_status: data.order_status || 'processing',
          order_date: data.order_date ? new Date(data.order_date) : new Date(),
          
          // Courier Information
          steadfast_status: data.steadfast_status,
          steadfast_consignment_id: data.steadfast_consignment_id,
          steadfast_tracking_code: data.steadfast_tracking_code,
          pathao_status: data.pathao_status,
          pathao_consignment_id: data.pathao_consignment_id,
          pathao_tracking_code: data.pathao_tracking_code,
          
          // Visitor/Origin Information
          origin: data.origin,
          visitor_info: visitorInfo ? JSON.stringify(visitorInfo) : null,
          
          // Payment Information
          payment_method: data.payment_method,
          transaction_id: data.transaction_id,
          payment_status: data.payment_status,
          
          // Pricing Information
          coupon_codes: data.coupon_codes,
          discount_total: data.discount_total,
          tax_total: data.tax_total,
          total_amount: data.total_amount,
          
          // Store and Customer Information
          store_id: storeId,
          customer_id: customerId,
        }
      });

      console.log('[OrderService] Order created successfully:', {
        orderId: newOrder.id,
        customer_id: newOrder.customer_id,
        name: newOrder.name,
        phone: newOrder.phone
      });

      return ServiceUtils.createSuccessResult(
        newOrder,
        "Order created successfully",
        RESPONSE_CODE.ORDER_ADDED_SUCCESS
      );
    } catch (error) {
      return ServiceUtils.handleDatabaseError(error, 'createOrder', 'OrderService');
    }
  }

  /**
   * Get orders by store with pagination
   */
  static async getOrdersByStore(
    storeId: number,
    options: { page?: number; limit?: number; search?: string; sort?: string }
  ): Promise<OrderResult> {
    try {
      const { page = 1, limit = 10, search, sort } = options;
      
      // Build where clause
      const whereClause = ServiceUtils.buildSearchWhereClause(
        { store_id: storeId },
        ['name', 'phone', 'address', 'district', 'invoice', 'item_description'],
        search
      );

      // Build order by clause
      const orderBy = ServiceUtils.buildOrderByClause(sort);

      // Get total count
      const total = await db.orders.count({ where: whereClause });

      // Calculate pagination
      const skip = (page - 1) * limit;
      const pagination = ServiceUtils.buildPaginationInfo(page, limit, total);

      // Get paginated orders
      const orders = await db.orders.findMany({
        where: whereClause,
        orderBy,
        skip,
        take: limit,
        include: {
          stores: {
            select: {
              name: true,
              url: true
            }
          },
          customer: true
        }
      });

      return {
        success: true,
        orders: orders as OrderEntity[],
        total,
        message: "Orders fetched successfully",
        code: RESPONSE_CODE.SUCCESS
      };
    } catch (error) {
      return ServiceUtils.handleDatabaseError(error, 'getOrdersByStore', 'OrderService');
    }
  }

  /**
   * Delete order by ID and store ID
   */
  static async deleteOrder(orderId: number, storeId: number, ownerId: number): Promise<OrderResult> {
    try {
      // Verify order exists and belongs to the store
      const order = await db.orders.findFirst({
        where: {
          id: orderId,
          store_id: storeId
        },
        include: {
          stores: {
            select: {
              owner_id: true
            }
          }
        }
      });

      if (!order) {
        return ServiceUtils.createErrorResult(
          "Order not found",
          RESPONSE_CODE.ORDER_NOT_FOUND
        );
      }

      // Verify store ownership
      if (order.stores.owner_id !== ownerId) {
        return ServiceUtils.createErrorResult(
          "You don't have permission to delete this order",
          RESPONSE_CODE.UNAUTHORIZED
        );
      }

      // Delete the order
      await db.orders.delete({
        where: {
          id: orderId
        }
      });

      return ServiceUtils.createSuccessResult(
        undefined,
        "Order deleted successfully",
        RESPONSE_CODE.ORDER_DELETED_SUCCESS
      );
    } catch (error) {
      return ServiceUtils.handleDatabaseError(error, 'deleteOrder', 'OrderService');
    }
  }

  /**
   * Bulk delete orders by IDs and store ID
   */
  static async deleteOrdersBulkByStoreId(ids: number[], storeId: number, ownerId: number): Promise<{ success: boolean; deletedCount?: number; error?: string }> {
    try {
      if (!ids.length) {
        return { success: false, error: 'No order IDs provided.' };
      }

      // Verify all orders belong to the store and owner
      const orders = await db.orders.findMany({
        where: {
          id: { in: ids },
          store_id: storeId
        },
        include: {
          stores: {
            select: {
              owner_id: true
            }
          }
        }
      });

      if (orders.length !== ids.length) {
        return { success: false, error: 'Some orders not found or don\'t belong to this store.' };
      }

      // Verify ownership
      const unauthorizedOrders = orders.filter((order: any) => order.stores.owner_id !== ownerId);
      if (unauthorizedOrders.length > 0) {
        return { success: false, error: 'You don\'t have permission to delete some orders.' };
      }

      // Delete orders
      const result = await db.orders.deleteMany({
        where: {
          id: { in: ids },
          store_id: storeId
        }
      });

      return { success: true, deletedCount: result.count };
    } catch (error) {
      console.error('[OrderService] Error in deleteOrdersBulkByStoreId:', error);
      return { success: false, error: 'Failed to bulk delete orders.' };
    }
  }

  /**
   * Get order by ID
   */
  static async getOrderById(orderId: number, storeId: number): Promise<OrderResult> {
    try {
      const order = await db.orders.findFirst({
        where: {
          id: orderId,
          store_id: storeId
        },
        include: {
          customer: true
        }
      });

      if (!order) {
        return ServiceUtils.createErrorResult(
          "Order not found",
          RESPONSE_CODE.ORDER_NOT_FOUND
        );
      }

      return ServiceUtils.createSuccessResult(
        order,
        "Order retrieved successfully",
        RESPONSE_CODE.SUCCESS
      );
    } catch (error) {
      return ServiceUtils.handleDatabaseError(error, 'getOrderById', 'OrderService');
    }
  }

  /**
   * Update order
   */
  static async updateOrder(orderId: number, storeId: number, data: any): Promise<OrderResult> {
    try {
      // Check if order exists
      const existingOrder = await db.orders.findFirst({
        where: {
          id: orderId,
          store_id: storeId
        }
      });

      if (!existingOrder) {
        return ServiceUtils.createErrorResult(
          "Order not found",
          RESPONSE_CODE.ORDER_NOT_FOUND
        );
      }

      // Update order
      const updatedOrder = await db.orders.update({
        where: { id: orderId },
        data: {
          name: data.name,
          phone: data.phone,
          address: data.address,
          district: data.district,
          alternative_phone: data.alternative_phone,
          email: data.email,
          invoice: data.invoice,
          item_description: data.item_description,
          order_notes: data.order_notes,
          order_status: data.order_status,
          steadfast_status: data.steadfast_status,
          steadfast_consignment_id: data.steadfast_consignment_id,
          steadfast_tracking_code: data.steadfast_tracking_code,
          pathao_status: data.pathao_status,
          pathao_consignment_id: data.pathao_consignment_id,
          pathao_tracking_code: data.pathao_tracking_code,
          payment_method: data.payment_method,
          payment_status: data.payment_status,
          ai_summary: data.ai_summary,
          ai_summary_updated_at: data.ai_summary_updated_at,
          updated_at: new Date()
        }
      });

      return ServiceUtils.createSuccessResult(
        updatedOrder,
        "Order updated successfully",
        RESPONSE_CODE.ORDER_UPDATED_SUCCESS
      );
    } catch (error) {
      return ServiceUtils.handleDatabaseError(error, 'updateOrder', 'OrderService');
    }
  }

  /**
   * Update order courier information
   */
  static async updateOrderCourierInfo(
    invoice: string, 
    storeId: number, 
    courierData: {
      steadfast_consignment_id?: string;
      steadfast_status?: string;
      steadfast_tracking_code?: string;
      pathao_consignment_id?: string;
      pathao_status?: string;
      pathao_tracking_code?: string;
    }
  ): Promise<OrderResult> {
    try {
      // DEBUG: Log the input parameters
      console.log('[OrderService] DEBUG - updateOrderCourierInfo called with:', {
        invoice,
        invoiceType: typeof invoice,
        storeId,
        storeIdType: typeof storeId,
        courierData
      });

      // Find order by invoice and store_id
      let existingOrder = await db.orders.findFirst({
        where: {
          invoice: invoice,
          store_id: storeId
        }
      });

      // DEBUG: Log the first query result
      console.log('[OrderService] DEBUG - Invoice-based query result:', {
        query: { invoice, store_id: storeId },
        found: !!existingOrder,
        order: existingOrder ? {
          id: existingOrder.id,
          store_id: existingOrder.store_id,
          name: existingOrder.name,
          invoice: existingOrder.invoice
        } : null
      });

      if (!existingOrder) {
        // DEBUG: Log additional information when order not found by invoice
        console.log('[OrderService] DEBUG - Order not found by invoice. Trying to find most recent order for store...');
        
        // Try to find the most recent order for this store without courier info
        existingOrder = await db.orders.findFirst({
          where: {
            store_id: storeId,
            // Only look for orders that don't already have courier info
            steadfast_consignment_id: null,
            pathao_consignment_id: null
          },
          orderBy: {
            created_at: 'desc'
          }
        });

        console.log('[OrderService] DEBUG - Most recent order for store:', existingOrder ? {
          id: existingOrder.id,
          store_id: existingOrder.store_id,
          name: existingOrder.name,
          invoice: existingOrder.invoice,
          created_at: existingOrder.created_at
        } : null);
      }

      if (!existingOrder) {
        // DEBUG: Log additional information when order not found
        console.log('[OrderService] DEBUG - No suitable order found. Checking alternatives...');
        
        // Check if order exists with just the invoice (regardless of store)
        const orderWithInvoice = await db.orders.findFirst({
          where: { invoice: invoice }
        });
        console.log('[OrderService] DEBUG - Order with invoice only:', orderWithInvoice ? {
          id: orderWithInvoice.id,
          store_id: orderWithInvoice.store_id,
          name: orderWithInvoice.name,
          invoice: orderWithInvoice.invoice
        } : null);

        // Check if there are any orders for this store
        const storeOrdersCount = await db.orders.count({
          where: { store_id: storeId }
        });
        console.log('[OrderService] DEBUG - Total orders for store:', storeOrdersCount);

        // Get a few sample orders for this store
        const sampleOrders = await db.orders.findMany({
          where: { store_id: storeId },
          select: { id: true, name: true, invoice: true, created_at: true },
          orderBy: { created_at: 'desc' },
          take: 5
        });
        console.log('[OrderService] DEBUG - Sample orders for store:', sampleOrders);

        return ServiceUtils.createErrorResult(
          "Order not found",
          RESPONSE_CODE.ORDER_NOT_FOUND
        );
      }

      // Update order with courier information
      const updatedOrder = await db.orders.update({
        where: { id: existingOrder.id },
        data: {
          steadfast_consignment_id: courierData.steadfast_consignment_id,
          steadfast_status: courierData.steadfast_status,
          steadfast_tracking_code: courierData.steadfast_tracking_code,
          pathao_consignment_id: courierData.pathao_consignment_id,
          pathao_status: courierData.pathao_status,
          pathao_tracking_code: courierData.pathao_tracking_code,
          updated_at: new Date()
        }
      });

      console.log('[OrderService] DEBUG - Order updated successfully by invoice:', {
        id: updatedOrder.id,
        invoice: updatedOrder.invoice,
        steadfast_consignment_id: updatedOrder.steadfast_consignment_id,
        steadfast_status: updatedOrder.steadfast_status
      });

      return ServiceUtils.createSuccessResult(
        updatedOrder,
        "Order courier information updated successfully",
        RESPONSE_CODE.ORDER_UPDATED_SUCCESS
      );
    } catch (error) {
      console.error('[OrderService] DEBUG - Error in updateOrderCourierInfo:', error);
      return ServiceUtils.handleDatabaseError(error, 'updateOrderCourierInfo', 'OrderService');
    }
  }

  /**
   * Update order courier information by order ID
   */
  static async updateOrderCourierInfoById(
    orderId: number,
    storeId: number,
    courierData: {
      steadfast_consignment_id?: string;
      steadfast_status?: string;
      steadfast_tracking_code?: string;
      pathao_consignment_id?: string;
      pathao_status?: string;
      pathao_tracking_code?: string;
    }
  ): Promise<OrderResult> {
    try {
      // DEBUG: Log the input parameters
      console.log('[OrderService] DEBUG - updateOrderCourierInfoById called with:', {
        orderId,
        orderIdType: typeof orderId,
        storeId,
        storeIdType: typeof storeId,
        courierData
      });

      // Find order by orderId and store_id
      const existingOrder = await db.orders.findFirst({
        where: {
          id: orderId,
          store_id: storeId
        }
      });

      // DEBUG: Log the query result
      console.log('[OrderService] DEBUG - Database query result:', {
        query: { id: orderId, store_id: storeId },
        found: !!existingOrder,
        order: existingOrder ? {
          id: existingOrder.id,
          store_id: existingOrder.store_id,
          name: existingOrder.name,
          invoice: existingOrder.invoice
        } : null
      });

      if (!existingOrder) {
        // DEBUG: Log additional information when order not found
        console.log('[OrderService] DEBUG - Order not found. Checking if order exists with different criteria...');
        
        // Check if order exists with just the ID (regardless of store)
        const orderWithId = await db.orders.findFirst({
          where: { id: orderId }
        });
        console.log('[OrderService] DEBUG - Order with ID only:', orderWithId ? {
          id: orderWithId.id,
          store_id: orderWithId.store_id,
          name: orderWithId.name
        } : null);

        // Check if there are any orders for this store
        const storeOrdersCount = await db.orders.count({
          where: { store_id: storeId }
        });
        console.log('[OrderService] DEBUG - Total orders for store:', storeOrdersCount);

        // Get a few sample orders for this store
        const sampleOrders = await db.orders.findMany({
          where: { store_id: storeId },
          select: { id: true, name: true, invoice: true },
          take: 5
        });
        console.log('[OrderService] DEBUG - Sample orders for store:', sampleOrders);

        return ServiceUtils.createErrorResult(
          "Order not found",
          RESPONSE_CODE.ORDER_NOT_FOUND
        );
      }

      // Update order with courier information
      const updatedOrder = await db.orders.update({
        where: { id: existingOrder.id },
        data: {
          steadfast_consignment_id: courierData.steadfast_consignment_id,
          steadfast_status: courierData.steadfast_status,
          steadfast_tracking_code: courierData.steadfast_tracking_code,
          pathao_consignment_id: courierData.pathao_consignment_id,
          pathao_status: courierData.pathao_status,
          pathao_tracking_code: courierData.pathao_tracking_code,
          updated_at: new Date()
        }
      });

      console.log('[OrderService] DEBUG - Order updated successfully:', {
        id: updatedOrder.id,
        steadfast_consignment_id: updatedOrder.steadfast_consignment_id,
        steadfast_status: updatedOrder.steadfast_status
      });

      return ServiceUtils.createSuccessResult(
        updatedOrder,
        "Order courier information updated successfully",
        RESPONSE_CODE.ORDER_UPDATED_SUCCESS
      );
    } catch (error) {
      console.error('[OrderService] DEBUG - Error in updateOrderCourierInfoById:', error);
      return ServiceUtils.handleDatabaseError(error, 'updateOrderCourierInfoById', 'OrderService');
    }
  }
}

/**
 * Connection Service - Handles store connection checking
 */
export class ConnectionService {
  /**
   * Check connection status for a single store
   */
  static async checkStoreConnection(store: StoreEntityData, silent = false): Promise<ConnectionCheckResult> {
    try {
      if (!silent) console.log(`[ConnectionService] Checking connection for store ID: ${store.id}`);
      
      // Extract base domain and build API URL with fallback protocols
      const baseDomain = extractDomain(store.url);
      const apiUrls = [
        `https://${baseDomain}${WP_API_BASE}/store/status`,
        `http://${baseDomain}${WP_API_BASE}/store/status`
      ];
      
      let result: any = null;
      let lastError: any = null;

      // Try both HTTPS and HTTP protocols
      for (const apiUrl of apiUrls) {
        try {
          if (!silent) console.log(`[ConnectionService] Trying connection check for store ${store.id} at: ${apiUrl}`);
          
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 15000);
          
          const isLocalDomain = store.url.includes('localhost') || store.url.includes('.local');
          const agent = isLocalDomain && apiUrl.startsWith('https') ? new https.Agent({ rejectUnauthorized: false }) : undefined;

          const response = await fetch(apiUrl, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'X-API-Key': store.api_key,
            },
            body: JSON.stringify({
              store_id: store.id,
              api_key: store.api_key,
            }),
            signal: controller.signal,
            // @ts-ignore
            agent,
          });

          clearTimeout(timeoutId);

          if (response.ok) {
            result = await response.json();
            break; // Success, exit the loop
          } else {
            lastError = new Error(`HTTP ${response.status}: ${response.statusText}`);
          }
        } catch (error: any) {
          lastError = error;
          if (!silent) console.log(`[ConnectionService] Failed to connect to ${apiUrl}:`, error.message);
          
          // If it's an SSL certificate error, try HTTP next
          if (error.message.includes('CERT_AUTHORITY_INVALID') || 
              error.message.includes('SSL') || 
              error.message.includes('certificate')) {
            if (!silent) console.log(`[ConnectionService] SSL certificate error detected, will try HTTP next`);
          }
          continue; // Try next protocol
        }
      }

      if (!result && lastError) {
        throw lastError;
      }
      
      if (!silent || !result?.data?.connected) console.log(`[ConnectionService] API result for store ID ${store.id}:`, result);
      
      return {
        success: true,
        data: result?.data || { connected: false },
        error: result?.error
      };
    } catch (error: any) {
      console.error(`[ConnectionService] Error checking connection for store ID ${store.id}:`, error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Check connection status for multiple stores concurrently
   */
  static async checkMultipleStores(stores: StoreEntityData[], silent = false): Promise<Record<number, StoreConnectionStatus>> {
    try {
      if (!silent) console.log(`[ConnectionService] Checking connections for ${stores.length} stores`);
      
      const promises = stores.map(async (store) => {
        if (!store.id) return { storeId: null, result: { success: false, error: 'No store ID' } };
        
        try {
          const result = await this.checkStoreConnection(store, silent);
          return { storeId: store.id, result };
        } catch (error: any) {
          return { storeId: store.id, result: { success: false, error: error.message } as ConnectionCheckResult };
        }
      });

      const results = await Promise.allSettled(promises);
      const statuses: Record<number, StoreConnectionStatus> = {};
      
      results.forEach((promiseResult) => {
        if (promiseResult.status === 'fulfilled') {
          const { storeId, result } = promiseResult.value;
          if (storeId && result.success && result.data?.connected) {
            statuses[storeId] = 'connected';
          } else if (storeId && result.error) {
            statuses[storeId] = 'error';
          } else if (storeId) {
            statuses[storeId] = 'disconnected';
          }
        }
      });
      
      return statuses;
    } catch (error) {
      console.error('[ConnectionService] Error checking multiple stores:', error);
      return {};
    }
  }

  /**
   * Get initial connection statuses (all checking) - DEPRECATED: Use undefined instead
   */
  static getInitialStatuses(stores: StoreEntityData[]): Record<number, StoreConnectionStatus> {
    // Return empty object to avoid showing "checking" status initially
    return {};
  }
}

// ===== WORDPRESS SERVICE =====

export class WordPressService {
  /**
   * Check if WordPress site is connected - returns a promise that resolves if connected, rejects if not
   */
  static async checkConnection(store: StoreEntityData): Promise<boolean> {
    if (!store.url || !store.api_key) {
      throw new Error('Store URL or API key not configured');
    }

    const apiUrl = `${store.url}/wp-json/fast-courier/v1/store/status`;
    
    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': store.api_key,
        },
        body: JSON.stringify({
          store_id: store.id,
          api_key: store.api_key,
        }),
      });

      if (response.ok) {
        const result = await response.json();
        if (result?.data?.connected) {
          return true; // Connected successfully
        }
      }
    } catch (error) {
      console.log(`[WordPressService] Failed to connect to ${apiUrl}:`, error);
    }
    
    throw new Error('WordPress site is not connected. Please check your connection and try again.');
  }
}

// ===== COURIER SERVICE =====

export class CourierService {
  /**
   * Fetch courier data for a phone number
   */
  static async fetchCourierData(
    phone: string, 
    storeId: number
  ): Promise<{ success: boolean; data?: any; error?: string }> {
    try {
      const response = await fetch(`/api/stores/${storeId}/courier/fraud-check?phone=${encodeURIComponent(phone)}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const result = await response.json();
      
      if (!response.ok) {
        return {
          success: false,
          error: result.error || 'Failed to fetch courier data'
        };
      }

      return {
        success: true,
        data: result.data
      };
    } catch (error) {
      console.error('[CourierService] Error fetching courier data:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  /**
   * Calculate risk level based on courier data
   */
  static calculateRiskLevel(courierData: any): { riskLevel: 'low' | 'medium' | 'high' | 'critical'; riskScore: number } {
    if (!courierData?.courierData?.summary) {
      return { riskLevel: 'medium', riskScore: 50 };
    }

    const summary = courierData.courierData.summary;
    const successRatio = summary.success_ratio || 0;
    const totalParcels = summary.total_parcel || 0;
    const reports = courierData.reports || [];

    let riskScore = 0;

    // Success ratio scoring (0-40 points)
    if (successRatio >= 90) {
      riskScore += 40; // Excellent
    } else if (successRatio >= 70) {
      riskScore += 30; // Good
    } else if (successRatio >= 50) {
      riskScore += 20; // Average
    } else if (successRatio >= 30) {
      riskScore += 10; // Poor
    } else {
      riskScore += 0; // Very poor
    }

    // Total parcels scoring (0-30 points)
    if (totalParcels >= 50) {
      riskScore += 30; // Experienced
    } else if (totalParcels >= 20) {
      riskScore += 25; // Moderate experience
    } else if (totalParcels >= 10) {
      riskScore += 20; // Some experience
    } else if (totalParcels >= 5) {
      riskScore += 15; // Limited experience
    } else if (totalParcels > 0) {
      riskScore += 10; // Very limited
    } else {
      riskScore += 5; // No history
    }

    // Reports penalty (0-30 points deduction)
    const reportsCount = reports.length;
    if (reportsCount === 0) {
      riskScore += 30; // No reports
    } else if (reportsCount <= 2) {
      riskScore += 20; // Few reports
    } else if (reportsCount <= 5) {
      riskScore += 10; // Some reports
    } else {
      riskScore += 0; // Many reports
    }

    // Ensure score is within bounds
    riskScore = Math.max(0, Math.min(100, riskScore));

    // Determine risk level
    let riskLevel: 'low' | 'medium' | 'high' | 'critical';
    if (riskScore >= 80) {
      riskLevel = 'low';
    } else if (riskScore >= 60) {
      riskLevel = 'medium';
    } else if (riskScore >= 40) {
      riskLevel = 'high';
    } else {
      riskLevel = 'critical';
    }

    return { riskLevel, riskScore };
  }

  /**
   * Update customer courier data
   */
  static async updateCustomerCourierData(
    phone: string,
    storeId: number,
    courierData: any
  ): Promise<{ success: boolean; error?: string }> {
    try {
      const response = await fetch(`/api/stores/${storeId}/customers/${encodeURIComponent(phone)}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          type: 'courier',
          courier_data: courierData
        })
      });

      const result = await response.json();
      
      if (!response.ok) {
        return {
          success: false,
          error: result.error || 'Failed to update customer courier data'
        };
      }

      return { success: true };
    } catch (error) {
      console.error('[CourierService] Error updating customer courier data:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  /**
   * Get courier risk assessment for a customer
   */
  static getCourierRiskAssessment(customer: any): any {
    if (!customer?.courier_data) {
      return null;
    }

    try {
      const courierData = typeof customer.courier_data === 'string' 
        ? JSON.parse(customer.courier_data) 
        : customer.courier_data;

      const { riskLevel, riskScore } = this.calculateRiskLevel(courierData);

      return {
        phone: customer.phone,
        riskLevel,
        riskScore,
        summary: courierData.courierData?.summary || {},
        courierData: courierData.courierData || {},
        reports: courierData.reports || [],
        lastUpdated: customer.updated_at || new Date().toISOString()
      };
    } catch (error) {
      console.error('[CourierService] Error parsing courier data:', error);
      return null;
    }
  }
}

export class BlacklistService {
  /**
   * Get blacklisted customers by store with pagination and search
   */
  static async getBlacklistsByStore(
    storeId: number,
    options: { page?: number; limit?: number; search?: string; sort?: string }
  ): Promise<{ success: boolean; blacklists?: any[]; total?: number; error?: string; code?: string }> {
    try {
      const { page = 1, limit = 10, search, sort } = options;
      const skip = (page - 1) * limit;

      // Build search conditions
      const searchConditions = search ? {
        OR: [
          { phone: { contains: search } },
          { name: { contains: search } },
          { reason: { contains: search } },
          { notes: { contains: search } }
        ]
      } : {};

      // Build sort conditions
      const orderBy = sort ? 
        sort.startsWith('-') ? 
          { [sort.substring(1)]: 'desc' as const } : 
          { [sort]: 'asc' as const } 
        : { created_at: 'desc' as const };

      // Get blacklists with pagination
      const [blacklists, total] = await Promise.all([
        db.blacklist.findMany({
          where: {
            store_id: storeId,
            ...searchConditions
          },
          orderBy,
          skip,
          take: limit,
          include: {
            stores: {
              select: {
                name: true,
                url: true
              }
            }
          }
        }),
        db.blacklist.count({
          where: {
            store_id: storeId,
            ...searchConditions
          }
        })
      ]);

      return {
        success: true,
        blacklists,
        total
      };
    } catch (error) {
      console.error('[BlacklistService] Error fetching blacklists:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch blacklists',
        code: RESPONSE_CODE.BLACKLIST_FETCH_FAILED
      };
    }
  }

  /**
   * Get single blacklist by phone and store
   */
  static async getBlacklist(
    phone: string, 
    storeId: number
  ): Promise<{ success: boolean; blacklist?: any; error?: string; code?: string }> {
    try {
      const blacklist = await db.blacklist.findFirst({
        where: {
          phone,
          store_id: storeId
        },
        include: {
          stores: {
            select: {
              name: true,
              url: true
            }
          }
        }
      });

      if (!blacklist) {
        return {
          success: false,
          error: 'Blacklist entry not found',
          code: RESPONSE_CODE.BLACKLIST_NOT_FOUND
        };
      }

      return {
        success: true,
        blacklist
      };
    } catch (error) {
      console.error('[BlacklistService] Error fetching blacklist:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch blacklist',
        code: RESPONSE_CODE.BLACKLIST_FETCH_FAILED
      };
    }
  }

  /**
   * Add customer to blacklist
   */
  static async addToBlacklist(
    data: { phone: string; name?: string; reason?: string; notes?: string },
    storeId: number
  ): Promise<{ success: boolean; blacklist?: any; error?: string; code?: string }> {
    try {
      // Check if already blacklisted
      const existing = await db.blacklist.findFirst({
        where: {
          phone: data.phone,
          store_id: storeId
        }
      });

      if (existing) {
        return {
          success: false,
          error: 'Customer is already blacklisted',
          code: RESPONSE_CODE.BLACKLIST_ALREADY_EXISTS
        };
      }

      // Create blacklist entry
      const blacklist = await db.blacklist.create({
        data: {
          phone: data.phone,
          name: data.name,
          reason: data.reason,
          notes: data.notes,
          store_id: storeId
        },
        include: {
          stores: {
            select: {
              name: true,
              url: true
            }
          }
        }
      });

      return {
        success: true,
        blacklist
      };
    } catch (error) {
      console.error('[BlacklistService] Error adding to blacklist:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to add to blacklist',
        code: RESPONSE_CODE.BLACKLIST_ADDED_FAILED
      };
    }
  }

  /**
   * Remove customer from blacklist
   */
  static async removeFromBlacklist(
    phone: string,
    storeId: number
  ): Promise<{ success: boolean; error?: string; code?: string }> {
    try {
      const deleted = await db.blacklist.deleteMany({
        where: {
          phone,
          store_id: storeId
        }
      });

      if (deleted.count === 0) {
        return {
          success: false,
          error: 'Blacklist entry not found',
          code: RESPONSE_CODE.BLACKLIST_NOT_FOUND
        };
      }

      return {
        success: true
      };
    } catch (error) {
      console.error('[BlacklistService] Error removing from blacklist:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to remove from blacklist',
        code: RESPONSE_CODE.BLACKLIST_REMOVED_FAILED
      };
    }
  }

  /**
   * Update blacklist entry
   */
  static async updateBlacklist(
    phone: string,
    storeId: number,
    data: { name?: string; reason?: string; notes?: string }
  ): Promise<{ success: boolean; blacklist?: any; error?: string; code?: string }> {
    try {
      const blacklist = await db.blacklist.updateMany({
        where: {
          phone,
          store_id: storeId
        },
        data: {
          ...data,
          updated_at: new Date()
        }
      });

      if (blacklist.count === 0) {
        return {
          success: false,
          error: 'Blacklist entry not found',
          code: RESPONSE_CODE.BLACKLIST_NOT_FOUND
        };
      }

      // Fetch the updated blacklist entry
      const updatedBlacklist = await db.blacklist.findFirst({
        where: {
          phone,
          store_id: storeId
        },
        include: {
          stores: {
            select: {
              name: true,
              url: true
            }
          }
        }
      });

      return {
        success: true,
        blacklist: updatedBlacklist
      };
    } catch (error) {
      console.error('[BlacklistService] Error updating blacklist:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update blacklist',
        code: RESPONSE_CODE.BLACKLIST_UPDATED_FAILED
      };
    }
  }

  /**
   * Bulk remove blacklist entries
   */
  static async removeBlacklistsBulk(
    ids: number[],
    storeId: number
  ): Promise<{ success: boolean; deletedCount?: number; error?: string; code?: string }> {
    try {
      const result = await db.blacklist.deleteMany({
        where: {
          id: { in: ids },
          store_id: storeId
        }
      });

      return {
        success: true,
        deletedCount: result.count
      };
    } catch (error) {
      console.error('[BlacklistService] Error bulk removing blacklists:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to bulk remove blacklists',
        code: RESPONSE_CODE.BLACKLIST_BULK_REMOVED_FAILED
      };
    }
  }

  /**
   * Check if a phone number is blacklisted
   */
  static async isBlacklisted(
    phone: string,
    storeId: number
  ): Promise<{ success: boolean; isBlacklisted?: boolean; blacklist?: any; error?: string }> {
    try {
      const blacklist = await db.blacklist.findFirst({
        where: {
          phone,
          store_id: storeId
        }
      });

      return {
        success: true,
        isBlacklisted: !!blacklist,
        blacklist
      };
    } catch (error) {
      console.error('[BlacklistService] Error checking blacklist status:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to check blacklist status'
      };
    }
  }

  /**
   * Get blacklist statistics for a store
   */
  static async getBlacklistStats(
    storeId: number
  ): Promise<{ success: boolean; stats?: any; error?: string }> {
    try {
      const [total, recentCount] = await Promise.all([
        db.blacklist.count({
          where: { store_id: storeId }
        }),
        db.blacklist.count({
          where: {
            store_id: storeId,
            created_at: {
              gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) // Last 7 days
            }
          }
        })
      ]);

      return {
        success: true,
        stats: {
          total,
          recentCount
        }
      };
    } catch (error) {
      console.error('[BlacklistService] Error fetching blacklist stats:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch blacklist stats'
      };
    }
  }

  /**
   * Get all blacklist entries for a phone across all stores
   */
  static async getAllBlacklistsByPhone(phone: string): Promise<{ success: boolean; blacklists?: any[]; error?: string }> {
    try {
      const blacklists = await db.blacklist.findMany({
        where: { phone },
        include: {
          stores: {
            select: { name: true, url: true }
          }
        }
      });
      return { success: true, blacklists };
    } catch (error) {
      console.error('[BlacklistService] Error fetching all blacklists for phone:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Failed to fetch blacklists' };
    }
  }
}

export class AbandonedService {
  /**
   * List abandoned carts for a store (with pagination, search, sort)
   */
  static async getAbandonedByStore(
    storeId: number,
    options: { page?: number; limit?: number; search?: string; sort?: string } = {}
  ): Promise<{ success: boolean; abandoned?: any[]; total?: number; error?: string; code?: string }> {
    try {
      const page = options.page || 1;
      const limit = options.limit || 10;
      const search = options.search || '';
      const sort = options.sort || 'created_at_desc';
      const where: any = { store_id: storeId };
      if (search) {
        where.OR = [
          { phone: { contains: search } },
          { name: { contains: search } },
          { email: { contains: search } },
        ];
      }
      const orderBy = sort === 'created_at_asc' ? { created_at: 'asc' as const } : { created_at: 'desc' as const };
      const [abandoned, total] = await Promise.all([
        db.abandoned.findMany({
          where,
          orderBy,
          skip: (page - 1) * limit,
          take: limit,
        }),
        db.abandoned.count({ where }),
      ]);
      return { success: true, abandoned, total };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Failed to fetch abandoned carts', code: 'ABANDONED_FETCH_FAILED' };
    }
  }

  /**
   * Add an abandoned cart
   */
  static async addAbandoned(
    data: { phone: string; name?: string; email?: string; cart_data: string; status?: string },
    storeId: number
  ): Promise<{ success: boolean; abandoned?: any; error?: string; code?: string }> {
    try {
      // Check if already exists
      const existing = await db.abandoned.findFirst({ where: { phone: data.phone, store_id: storeId } });
      if (existing) {
        return { success: false, error: 'Abandoned cart already exists for this phone', code: 'ABANDONED_ALREADY_EXISTS' };
      }
      const abandoned = await db.abandoned.create({
        data: {
          phone: data.phone,
          name: data.name,
          email: data.email,
          cart_data: data.cart_data,
          status: data.status || 'pending',
          store_id: storeId,
        },
      });
      return { success: true, abandoned };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Failed to add abandoned cart', code: 'ABANDONED_ADD_FAILED' };
    }
  }

  /**
   * Update abandoned cart status or info
   */
  static async updateAbandoned(
    id: number,
    storeId: number,
    data: { name?: string; email?: string; cart_data?: string; status?: string }
  ): Promise<{ success: boolean; abandoned?: any; error?: string; code?: string }> {
    try {
      const abandoned = await db.abandoned.update({
        where: { id },
        data: { ...data, updated_at: new Date() },
      });
      return { success: true, abandoned };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Failed to update abandoned cart', code: 'ABANDONED_UPDATE_FAILED' };
    }
  }

  /**
   * Remove abandoned cart
   */
  static async removeAbandoned(
    id: number,
    storeId: number
  ): Promise<{ success: boolean; error?: string; code?: string }> {
    try {
      await db.abandoned.delete({ where: { id } });
      return { success: true };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Failed to remove abandoned cart', code: 'ABANDONED_REMOVE_FAILED' };
    }
  }

  /**
   * Bulk remove abandoned carts
   */
  static async removeAbandonedBulk(
    ids: number[],
    storeId: number
  ): Promise<{ success: boolean; deletedCount?: number; error?: string; code?: string }> {
    try {
      const result = await db.abandoned.deleteMany({ where: { id: { in: ids }, store_id: storeId } });
      return { success: true, deletedCount: result.count };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Failed to bulk remove abandoned carts', code: 'ABANDONED_BULK_REMOVE_FAILED' };
    }
  }

  /**
   * Convert abandoned cart to order with validation
   */
  static async convertToOrder(
    abandonedId: number,
    storeId: number
  ): Promise<{ success: boolean; order?: any; error?: string; code?: string; missingFields?: string[] }> {
    try {
      // Get the abandoned cart
      const abandoned = await db.abandoned.findFirst({
        where: { id: abandonedId, store_id: storeId }
      });

      if (!abandoned) {
        return { success: false, error: 'Abandoned cart not found', code: 'ABANDONED_NOT_FOUND' };
      }

      // Parse cart data
      let cartData;
      try {
        cartData = JSON.parse(abandoned.cart_data);
      } catch (error) {
        return { success: false, error: 'Invalid cart data format', code: 'INVALID_CART_DATA' };
      }

      // Check for missing required fields
      const missingFields = [];
      
      if (!abandoned.name || abandoned.name.trim() === '') {
        missingFields.push('name');
      }
      if (!abandoned.phone || abandoned.phone.trim() === '') {
        missingFields.push('phone');
      }
      if (!cartData.address || cartData.address.trim() === '') {
        missingFields.push('address');
      }
      if (!cartData.district || cartData.district.trim() === '') {
        missingFields.push('district');
      }
      if (!cartData.items || !Array.isArray(cartData.items) || cartData.items.length === 0) {
        missingFields.push('item_description');
      }

      if (missingFields.length > 0) {
        return { 
          success: false, 
          error: 'Missing required fields', 
          code: 'MISSING_REQUIRED_FIELDS',
          missingFields 
        };
      }

      // Use database transaction to ensure atomicity
      const result = await db.$transaction(async (tx: any) => {
        // Map abandoned cart to order data
        const orderData = {
          name: abandoned.name || 'N/A',
          phone: abandoned.phone,
          email: abandoned.email || '',
          address: cartData.address || 'N/A',
          district: cartData.district || 'N/A',
          item_description: Array.isArray(cartData.items)
            ? cartData.items.map((item: any) => `${item.name} x${item.qty}`).join(', ')
            : 'N/A',
          order_status: 'processing',
          order_date: new Date(),
          origin: 'abandoned_cart',
          total_amount: cartData.total || 0,
        };

        // Create order
        const newOrder = await tx.orders.create({
          data: {
            ...orderData,
            store_id: storeId,
          }
        });

        // Delete the abandoned cart
        await tx.abandoned.delete({
          where: { id: abandonedId }
        });

        return newOrder;
      });

      return { success: true, order: result };
    } catch (error) {
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to convert abandoned cart to order', 
        code: 'CONVERSION_FAILED' 
      };
    }
  }

  /**
   * Bulk convert abandoned carts to orders
   */
  static async convertToOrderBulk(
    abandonedIds: number[],
    storeId: number
  ): Promise<{ 
    success: boolean; 
    results?: any[]; 
    summary?: { total: number; successful: number; failed: number }; 
    error?: string; 
    code?: string;
    cartsWithMissingFields?: any[];
  }> {
    try {
      // First, validate all abandoned carts
      const validationResults: ValidationResult[] = [];
      
      for (const abandonedId of abandonedIds) {
        const abandoned = await db.abandoned.findFirst({
          where: { id: abandonedId, store_id: storeId }
        });

        if (!abandoned) {
          validationResults.push({ 
            id: abandonedId, 
            success: false, 
            error: 'Abandoned cart not found',
            missingFields: []
          });
          continue;
        }

        // Parse cart data
        let cartData;
        try {
          cartData = JSON.parse(abandoned.cart_data);
        } catch (error) {
          validationResults.push({ 
            id: abandonedId, 
            success: false, 
            error: 'Invalid cart data format',
            missingFields: []
          });
          continue;
        }

        // Check for missing required fields
        const missingFields = [];
        
        if (!abandoned.name || abandoned.name.trim() === '') {
          missingFields.push('name');
        }
        if (!abandoned.phone || abandoned.phone.trim() === '') {
          missingFields.push('phone');
        }
        if (!cartData.address || cartData.address.trim() === '') {
          missingFields.push('address');
        }
        if (!cartData.district || cartData.district.trim() === '') {
          missingFields.push('district');
        }
        if (!cartData.items || !Array.isArray(cartData.items) || cartData.items.length === 0) {
          missingFields.push('item_description');
        }

        if (missingFields.length > 0) {
          validationResults.push({ 
            id: abandonedId, 
            success: false, 
            error: 'Missing required fields',
            missingFields,
            abandoned,
            cartData
          });
        } else {
          validationResults.push({ 
            id: abandonedId, 
            success: true,
            abandoned,
            cartData
          });
        }
      }

      // Check if any carts have missing fields
      const cartsWithMissingFields = validationResults.filter(r => !r.success && r.missingFields && r.missingFields.length > 0);
      
      if (cartsWithMissingFields.length > 0) {
        return {
          success: false,
          error: 'Some abandoned carts are missing required fields',
          code: 'MISSING_REQUIRED_FIELDS',
          cartsWithMissingFields,
          results: validationResults
        };
      }

      // All carts are valid, proceed with conversion using transaction
      const result = await db.$transaction(async (tx: any) => {
        const results = [];
        let successCount = 0;
        let errorCount = 0;

        for (const validationResult of validationResults) {
          if (!validationResult.success) {
            results.push(validationResult);
            errorCount++;
            continue;
          }

          try {
            const { abandoned, cartData } = validationResult;

            // Map abandoned cart to order data
            const orderData = {
              name: abandoned.name || 'N/A',
              phone: abandoned.phone,
              email: abandoned.email || '',
              address: cartData.address || 'N/A',
              district: cartData.district || 'N/A',
              item_description: Array.isArray(cartData.items)
                ? cartData.items.map((item: any) => `${item.name} x${item.qty}`).join(', ')
                : 'N/A',
              order_status: 'processing',
              order_date: new Date(),
              origin: 'abandoned_cart',
              total_amount: cartData.total || 0,
            };

            // Create order
            const newOrder = await tx.orders.create({
              data: {
                ...orderData,
                store_id: storeId,
              }
            });

            // Delete the abandoned cart
            await tx.abandoned.delete({
              where: { id: abandoned.id }
            });

            results.push({ 
              id: abandoned.id, 
              success: true, 
              order: newOrder 
            });
            successCount++;

          } catch (error) {
            results.push({ 
              id: validationResult.id, 
              success: false, 
              error: error instanceof Error ? error.message : 'Unknown error' 
            });
            errorCount++;
          }
        }

        return {
          results,
          summary: {
            total: abandonedIds.length,
            successful: successCount,
            failed: errorCount
          }
        };
      });

      return {
        success: true,
        results: result.results,
        summary: result.summary
      };

    } catch (error) {
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to convert abandoned carts to orders', 
        code: 'BULK_CONVERSION_FAILED' 
      };
    }
  }

  /**
   * Add an abandoned cart
   */
  static async createAbandonedCart(
    data: { phone: string; name?: string; email?: string; cart_data: string; status?: string },
    storeId: number
  ): Promise<{ success: boolean; abandoned?: any; error?: string; code?: string }> {
    try {
      // Use upsert to handle unique constraint properly
      const abandoned = await db.abandoned.upsert({
        where: {
          phone_store_id: {
            phone: data.phone,
            store_id: storeId
          }
        },
        update: {
          name: data.name,
          email: data.email,
          cart_data: data.cart_data,
          status: data.status || 'pending',
          updated_at: new Date(),
        },
        create: {
          phone: data.phone,
          name: data.name,
          email: data.email,
          cart_data: data.cart_data,
          status: data.status || 'pending',
          store_id: storeId,
        },
      });
      return { success: true, abandoned };
    } catch (error) {
      console.error('[AbandonedService] Error creating/updating abandoned cart:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to add abandoned cart', 
        code: 'ABANDONED_ADD_FAILED' 
      };
    }
  }
}
