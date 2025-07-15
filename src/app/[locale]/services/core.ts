import { db } from "@/app/[locale]/lib/db";
import { BaseResult } from "@/app/[locale]/types/core";
import RESPONSE_CODE from "@/app/[locale]/lib/response-code";
import { generateApiKey, generateOrderId, validatePhoneNumber, normalizePhoneNumber, extractDomain } from "@/app/[locale]/lib/utils";
import { 
  StoreEntityData, 
  CustomerEntity, 
  OrderEntity, 
  DistrictEntity,
  PaginatedResult,
  SingleResult
} from '@/app/[locale]/types/core';
import {
  StoreResult,
  CustomerResult,
  OrderResult,
  DistrictResult
} from '@/app/[locale]/types/schemas';


/**
 * Common service utilities
 */
export class ServiceUtils {
  /**
   * Create a success result
   */
  static createSuccessResult<TData = any>(
    data?: TData,
    message?: string,
    code?: string
  ): BaseResult & { data?: TData } {
    return {
      success: true,
      message,
      code,
      data,
    };
  }

  /**
   * Create an error result
   */
  static createErrorResult(
    error: string,
    code?: string
  ): BaseResult {
    return {
      success: false,
      error,
      code,
    };
  }

  /**
   * Handle database errors
   */
  static handleDatabaseError(error: any, operation: string, serviceName: string): BaseResult {
    console.error(`[${serviceName}] Database error in ${operation}:`, error);
    
    // Check for specific database errors
    if (error?.code === 'P2002') {
      return this.createErrorResult(
        'A record with this information already exists.',
        RESPONSE_CODE.ERROR
      );
    }
    
    if (error?.code === 'P2025') {
      return this.createErrorResult(
        'Record not found.',
        RESPONSE_CODE.ERROR
      );
    }
    
    if (error?.code === 'P2003') {
      return this.createErrorResult(
        'Foreign key constraint failed.',
        RESPONSE_CODE.ERROR
      );
    }
    
    return this.createErrorResult(
      'An unexpected database error occurred.',
      RESPONSE_CODE.UNEXPECTED_ERROR
    );
  }

  /**
   * Validate required fields
   */
  static validateRequiredFields(data: any, requiredFields: string[]): string | null {
    for (const field of requiredFields) {
      if (!data[field] || (typeof data[field] === 'string' && data[field].trim() === '')) {
        return `${field} is required.`;
      }
    }
    return null;
  }

  /**
   * Build pagination info
   */
  static buildPaginationInfo(
    page: number,
    limit: number,
    total: number
  ) {
    const totalPages = Math.ceil(total / limit);
    return {
      page,
      limit,
      total,
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1,
    };
  }

  /**
   * Build search where clause for Prisma
   */
  static buildSearchWhereClause(
    baseWhere: any,
    searchFields: string[],
    query?: string
  ): any {
    if (!query || !query.trim()) return baseWhere;

    const searchConditions = searchFields.map(field => ({
      [field]: { 
        contains: query.trim(),
        // For MySQL, we don't use mode: 'insensitive' as it's not supported
        // MySQL is case-insensitive by default for most collations
      }
    }));

    return {
      ...baseWhere,
      OR: searchConditions,
    };
  }

  /**
   * Build order by clause for Prisma
   */
  static buildOrderByClause(sort?: string, defaultSort: any = { created_at: 'desc' as const }): any {
    if (!sort) return defaultSort;

    const [field, direction] = sort.split('_');
    const validDirections = ['asc', 'desc'] as const;
    const dir: 'asc' | 'desc' = validDirections.includes(direction as any) ? (direction as 'asc' | 'desc') : 'desc';

    // Map frontend field names to database field names
    const fieldMapping: { [key: string]: string } = {
      'date': 'created_at',
      'orders': 'total_orders',
      'spent': 'total_spent'
    };

    const dbField = fieldMapping[field] || field;

    // Special handling for name sorting (sort by first_name, then last_name)
    if (field === 'name') {
      return [
        { name: dir }
      ];
    }

    return { [dbField]: dir };
  }

  /**
   * Check if database is ready
   */
  static isDbReady(): boolean {
    return !!db && typeof db === 'object';
  }

  /**
   * Get database client
   */
  static getDb() {
    return db;
  }
}

/**
 * Store utilities
 */
export class StoreUtils {
  /**
   * Check if store exists by domain
   */
  static async storeExistsByDomain(domain: string) {
    try {
      // Check if any store has a URL that contains this domain
      const store = await db.stores.findFirst({
        where: {
          OR: [
            { url: domain },
            { url: { startsWith: `https://${domain}` } },
            { url: { startsWith: `http://${domain}` } },
          ]
        }
      });
      return store;
    } catch (error) {
      console.error("[STORE_UTILS] Error checking store by domain:", error);
      return null;
    }
  }

  /**
   * Check if store exists by ID and API key
   */
  static async storeExistsByIdAndApiKey(storeId: number, apiKey: string) {
    try {
      const store = await db.stores.findFirst({
        where: {
          id: storeId,
          api_key: apiKey,
        }
      });
      return store;
    } catch (error) {
      console.error("[STORE_UTILS] Error checking store by ID and API key:", error);
      return null;
    }
  }

  /**
   * Check if store exists by ID and owner ID
   */
  static async storeExistsByIdAndOwnerId(storeId: number, ownerId: number) {
    try {
      const store = await db.stores.findFirst({
        where: {
          id: storeId,
          owner_id: ownerId,
        }
      });
      return store;
    } catch (error) {
      console.error("[STORE_UTILS] Error checking store by ID and owner ID:", error);
      return null;
    }
  }
}

/**
 * Customer utilities
 */
export class CustomerUtils {
  /**
   * Validate phone number
   */
  static validatePhone(phone: string): { isValid: boolean; normalized?: string; error?: string } {
    const validation = validatePhoneNumber(phone);
    if (!validation.isValid) {
      return { isValid: false, error: validation.error };
    }
    
    const normalized = normalizePhoneNumber(phone);
    return { isValid: true, normalized: normalized || undefined };
  }

  /**
   * Check if customer exists by phone
   */
  static async customerExistsByPhone(phone: string, storeId: number) {
    try {
      const customer = await db.customers.findFirst({
        where: {
          phone: phone,
          store_id: storeId,
        }
      });
      return customer;
    } catch (error) {
      console.error("[CUSTOMER_UTILS] Error checking customer by phone:", error);
      return null;
    }
  }
}

/**
 * Order utilities
 */
export class OrderUtils {
  /**
   * Check if order exists by order ID
   */
  static async orderExistsByOrderId(orderId: number, storeId: number) {
    try {
      const order = await db.orders.findFirst({
        where: {
          id: orderId,
          store_id: storeId,
        }
      });
      return order;
    } catch (error) {
      console.error("[ORDER_UTILS] Error checking order by order ID:", error);
      return null;
    }
  }
} 