import { db } from "@/lib/db";
import { ServiceUtils, StoreUtils, CustomerUtils, OrderUtils } from "./core";
import { 
  StoreEntityData, 
  CustomerEntity, 
  OrderEntity, 
  DistrictEntity
} from "@/types/core";
import {
  StoreResult,
  CustomerResult,
  OrderResult,
  DistrictResult
} from "@/types/schemas";
import RESPONSE_CODE from "@/lib/response-code";
import { processOrderAttribution, extractDomain, generateApiKey, generateOrderId, generateTrackingCode } from "@/lib/utils";
import { v4 as uuidv4 } from 'uuid';
import { validatePhoneNumber, normalizePhoneNumber } from '@/lib/utils';
import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { 
  createErrorResponse, 
  createSuccessResponse, 
  handleApiError,
  authenticateUser,
  verifyStoreOwnership,
  parseAndValidateRequest,
  extractPaginationParams,
  createPaginationResponse
} from '@/lib/utils';
import { z } from 'zod';

/**
 * Store Service - Handles store-related operations
 */
export class StoreService {
  /**
   * Create a new store
   */
  static async createStore(data: { name?: string; url: string }, ownerId: number): Promise<StoreResult> {
    try {
      // Check if a store with the same domain already exists
      const existingStore = await StoreUtils.storeExistsByDomain(data.url);
      if (existingStore) {
        return ServiceUtils.createErrorResult(
          "A store with this domain already exists. Each domain can only be connected once. Please disconnect from your store and try again.",
          RESPONSE_CODE.STORE_DOMAIN_ALREADY_EXISTS
        );
      }

      const domain = extractDomain(data.url);
      const apiKey = generateApiKey();

      const newStore = await db.stores.create({
        data: {
          name: data.name || domain,
          url: domain,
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
      // This would typically fetch from WordPress API
      // For now, return mock data
      const districts: DistrictEntity[] = [
        { value: "dhaka", label: "Dhaka" },
        { value: "chittagong", label: "Chittagong" },
        { value: "sylhet", label: "Sylhet" },
        { value: "rajshahi", label: "Rajshahi" },
        { value: "khulna", label: "Khulna" },
        { value: "barisal", label: "Barisal" },
        { value: "rangpur", label: "Rangpur" },
        { value: "mymensingh", label: "Mymensingh" },
      ];

      return ServiceUtils.createSuccessResult(
        districts,
        "Districts fetched successfully",
        RESPONSE_CODE.DISTRICT_FETCHED
      );
    } catch (error) {
      return ServiceUtils.createErrorResult(
        "Failed to fetch districts",
        RESPONSE_CODE.DISTRICT_FETCH_FAILED
      );
    }
  }
}

/**
 * Customer Service - Handles customer-related operations
 */
export class CustomerService {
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

      // Validate phone number
      const phoneValidation = CustomerUtils.validatePhone(customerData.phone);
      if (!phoneValidation.isValid) {
        return ServiceUtils.createErrorResult(
          phoneValidation.error || 'Invalid phone number',
          RESPONSE_CODE.CUSTOMER_INVALID_PHONE
        );
      }

      // Check if customer already exists
      const existingCustomer = await CustomerUtils.customerExistsByPhone(
        phoneValidation.normalized || customerData.phone,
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
          phone: phoneValidation.normalized || customerData.phone,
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
   * Get customer by phone and store
   */
  static async getCustomerByPhone(phone: string, storeId: number): Promise<CustomerResult> {
    try {
      const customer = await CustomerUtils.customerExistsByPhone(phone, storeId);
      
      if (!customer) {
        return ServiceUtils.createErrorResult(
          "Customer not found",
          RESPONSE_CODE.CUSTOMER_NOT_FOUND
        );
      }

      return ServiceUtils.createSuccessResult(
        customer,
        "Customer found",
        RESPONSE_CODE.CUSTOMER_FETCH_SUCCESS
      );
    } catch (error) {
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
      // Check if order already exists
      const existingOrder = await OrderUtils.orderExistsByOrderId(data.order_id, storeId);
      if (existingOrder) {
        return ServiceUtils.createErrorResult(
          "An order with this ID already exists.",
          RESPONSE_CODE.ORDER_ALREADY_EXISTS
        );
      }

      // Process order attribution
      const attributionData = {
        utm_source: data.utm_source,
        utm_medium: data.utm_medium,
        utm_campaign: data.utm_campaign,
        utm_term: data.utm_term,
        utm_content: data.utm_content,
        referrer: data.referrer || (request?.headers.get('referer') || undefined),
        user_agent: data.user_agent || (request?.headers.get('user-agent') || undefined),
        ip_address: data.ip_address,
      };

      const processedAttribution = processOrderAttribution(attributionData, request);

      // Validate total price
      const totalPrice = parseFloat(data.total_price);
      if (isNaN(totalPrice) || totalPrice <= 0) {
        return ServiceUtils.createErrorResult(
          "Invalid total_price: must be a positive number",
          RESPONSE_CODE.ORDER_INVALID_TOTAL_PRICE
        );
      }

      // Create order
      const newOrder = await db.orders.create({
        data: {
          order_id: data.order_id,
          invoice_id: data.invoice_id,
          order_date: data.order_date ? new Date(data.order_date) : new Date(),
          order_status: data.order_status || 'processing',
          customer_id: data.customer_id,
          
          // Billing information
          name: data.name,
          billing_company: data.billing_company,
          billing_address: data.billing_address,
          billing_city: data.billing_city,
          billing_state: data.billing_state,
          billing_postcode: data.billing_postcode,
          billing_country: data.billing_country,
          billing_email: data.billing_email,
          billing_phone: data.billing_phone,
          
          // Shipping information
          shipping_name: data.shipping_name,
          shipping_company: data.shipping_company,
          shipping_address_1: data.shipping_address_1,
          shipping_address_2: data.shipping_address_2,
          shipping_city: data.shipping_city,
          shipping_state: data.shipping_state,
          shipping_postcode: data.shipping_postcode,
          shipping_country: data.shipping_country,
          
          // Order details
          order_items: data.order_items,
          payment_method: data.payment_method,
          payment_method_title: data.payment_method_title,
          transaction_id: data.transaction_id,
          payment_status: data.payment_status,
          shipping_method: data.shipping_method,
          shipping_total: data.shipping_total,
          
          // Totals
          subtotal: data.subtotal,
          total_price: totalPrice,
          tax_total: data.tax_total,
          discount_total: data.discount_total,
          coupon_codes: data.coupon_codes,
          
          // Additional
          order_notes: data.order_notes,
          customer_note: data.customer_note,
          meta_data: data.meta_data,
          
          // Attribution
          ...processedAttribution,
          
          // Store
          store_id: storeId,
        }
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
        ['name', 'phone', 'email', 'invoice', 'item_description'],
        search
      );

      // Build order by clause
      const orderBy = ServiceUtils.buildOrderByClause(sort);

      // Get total count
      const total = await db.orders.count({ where: whereClause });

      // Calculate pagination
      const skip = (page - 1) * limit;
      const pagination = ServiceUtils.buildPaginationInfo(page, limit, total);

      // Get paginated orders with customer data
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
          customer: {
            select: {
              id: true,
              name: true,
              email: true,
              phone: true,
              billing_address: true,
              billing_state: true,
              courier_data: true,
              total_orders: true,
              total_spent: true,
              created_at: true,
              updated_at: true
            }
          }
        }
      });

      // Convert database null values to undefined to match OrderEntity interface
      const formattedOrders = orders.map((order: OrderEntity) => ({
        ...order,
        alternative_phone: order.alternative_phone ?? undefined,
        email: order.email ?? undefined,
        order_notes: order.order_notes ?? undefined,
        item_description: order.item_description ?? undefined,
        district: order.district ?? undefined,
        address: order.address ?? undefined,
        phone: order.phone ?? undefined,
        invoice: order.invoice ?? undefined,
        customer_id: order.customer_id ?? undefined,
        created_at: order.created_at ?? undefined,
        updated_at: order.updated_at ?? undefined,
        customer: order.customer ? {
          ...order.customer,
          email: order.customer.email ?? undefined,
          billing_state: order.customer.billing_state ?? undefined,
          courier_data: order.customer.courier_data ?? undefined,
          created_at: order.customer.created_at ?? undefined,
          updated_at: order.customer.updated_at ?? undefined,
        } : undefined
      }));

      return {
        success: true,
        orders: formattedOrders as OrderEntity[],
        total: total,
        message: "Orders fetched successfully",
        code: RESPONSE_CODE.SUCCESS
      };
    } catch (error) {
      return ServiceUtils.handleDatabaseError(error, 'getOrdersByStore', 'OrderService');
    }
  }
} 