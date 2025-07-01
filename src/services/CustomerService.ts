import { db } from "@/lib/db";
import RESPONSE_CODE from "@/lib/response-code";
import { CustomerData, CustomerResult } from '@/types/customerTypes';
import { customers as DbCustomer } from "@prisma/client";

/**
 * Store Class - OOP Style
 */
export class CustomerService {
    private data: CustomerData;

    constructor(data: CustomerData) {
        this.data = {
            ...data,
        };
    }

    // Getters
    get id(): number | undefined { return this.data.id; }
    get email(): string | undefined { return this.data.email; }
    get firstName(): string { return this.data.first_name; }
    get lastName(): string | undefined { return this.data.last_name; }
    get billing_address(): string { return this.data.billing_address; }
    get billing_state(): string { return this.data.billing_state; }
    get date_created(): string { return this.data.date_created; }
    get last_order_date(): string | null { return this.data.last_order_date; }
    get total_spent(): string | null | undefined { return this.data.total_spent; }
    get order_count(): number | null | undefined { return this.data.order_count; }
    get courier_data(): string | null { return this.data.courier_data || null; }

    // Methods
    toDatabaseFormat(): any {
        return {
            ...this.data,
        };
    }
    
    toPublicFormat(): any {
        return this.data;
    }

    // Static factory methods
    static fromDatabase(data: any): CustomerService {
        return new CustomerService(data);
    }

    static create(data: CustomerData): CustomerService {
        return new CustomerService(data);
    }

    /**
     * Get all stores for a specific owner.
     */
    static async getCustomersByStoreId(storeId: number): Promise<any[]> {
        try {
            console.log("[STORE_SERVICE] Database client in getStoresByOwner:", !!db);
            console.log("[STORE_SERVICE] Database stores in getStoresByOwner:", !!db?.stores);

            const customers = await db.customers.findMany({
                where: { store_id: storeId },
                orderBy: { created_at: 'desc' },
            });
            return customers;
        } catch (error) {
            console.error("[STORE_SERVICE] Error getting customers by store:", error);
            return [];
        }
    }

    /**
     * Retrieves customers for a specific store with server-side pagination, filtering, and sorting.
     */
    static async getCustomersByStoreIdWithPagination(
        storeId: number, 
        options: {
            page?: number;
            perPage?: number;
            query?: string;
            sort?: string;
        }
    ): Promise<{ customers: any[]; total: number; totalPages: number }> {
        try {
            const { page = 1, perPage = 10, query = '', sort = 'date_desc' } = options;
            
            console.log('[CUSTOMER_SERVICE] Starting search for storeId:', storeId);
            
            // Debug: Check if there are any customers at all in this store
            const allCustomersCount = await db.customers.count({
                where: { store_id: storeId }
            });
            console.log('[CUSTOMER_SERVICE] Total customers in store (no search):', allCustomersCount);
            
            // Debug: Check if there are any customers in the entire database
            const totalCustomersInDB = await db.customers.count();
            console.log('[CUSTOMER_SERVICE] Total customers in entire database:', totalCustomersInDB);
            
            if (totalCustomersInDB > 0) {
                const allStoresWithCustomers = await db.customers.groupBy({
                    by: ['store_id'],
                    _count: { id: true }
                });
                console.log('[CUSTOMER_SERVICE] Stores with customers:', allStoresWithCustomers);
            }
            
            if (allCustomersCount > 0) {
                const sampleCustomers = await db.customers.findMany({
                    where: { store_id: storeId },
                    take: 3,
                    select: { id: true, first_name: true, phone: true }
                });
                console.log('[CUSTOMER_SERVICE] Sample customers in store:', sampleCustomers);
            } else {
                console.log('[CUSTOMER_SERVICE] No customers found in store ID:', storeId);
            }
            
            // Build where clause for search
            const whereClause: any = { store_id: storeId };
            
            if (query) {
                console.log('[CUSTOMER_SERVICE] Search query received:', query);
                
                // Simple search first - just use contains for all fields
                whereClause.OR = [
                    { first_name: { contains: query } },
                    { last_name: { contains: query } },
                    { email: { contains: query } },
                    { phone: { contains: query } }, // Simple contains for phone
                    { billing_address: { contains: query } },
                    { billing_state: { contains: query } },
                ];
                
                console.log('[CUSTOMER_SERVICE] Simple search whereClause:', JSON.stringify(whereClause, null, 2));
            }

            // Build orderBy clause for sorting
            let orderBy: any = { created_at: 'desc' }; // default sorting
            
            switch (sort) {
                case 'name_asc':
                    orderBy = { first_name: 'asc' };
                    break;
                case 'name_desc':
                    orderBy = { first_name: 'desc' };
                    break;
                case 'date_asc':
                    orderBy = { created_at: 'asc' };
                    break;
                case 'date_desc':
                    orderBy = { created_at: 'desc' };
                    break;
                case 'orders_asc':
                    orderBy = { total_orders: 'asc' };
                    break;
                case 'orders_desc':
                    orderBy = { total_orders: 'desc' };
                    break;
                case 'spent_asc':
                    orderBy = { total_spent: 'asc' };
                    break;
                case 'spent_desc':
                    orderBy = { total_spent: 'desc' };
                    break;
                default:
                    orderBy = { created_at: 'desc' };
            }

            // Get total count for pagination
            console.log('[CUSTOMER_SERVICE] Prisma count query:', { where: whereClause });
            const total = await db.customers.count({
                where: whereClause
            });
            console.log('[CUSTOMER_SERVICE] Total count result:', total);

            // Calculate pagination
            const skip = (page - 1) * perPage;
            const totalPages = Math.ceil(total / perPage);

            // Get paginated customers
            console.log('[CUSTOMER_SERVICE] Prisma findMany query:', { where: whereClause, orderBy, skip, take: perPage });
            const customers = await db.customers.findMany({
                where: whereClause,
                orderBy: orderBy,
                skip: skip,
                take: perPage
            });
            console.log('[CUSTOMER_SERVICE] Prisma findMany result:', customers);
            console.log('[CUSTOMER_SERVICE] Raw customers data:', customers.map(c => ({ id: c.id, name: c.first_name, phone: c.phone })));

            return {
                customers,
                total,
                totalPages
            };
        } catch (error) {
            console.error("[CUSTOMER_SERVICE] Error getting customers with pagination:", error);
            return {
                customers: [],
                total: 0,
                totalPages: 0
            };
        }
    }

    static async extractPhoneNumber(phone: string): Promise<string> {
        // Remove all non-digit characters
        const digitsOnly = phone.replace(/[^0-9]/g, '');
        
        // Handle Bangladesh phone numbers (remove country code if present)
        if (digitsOnly.startsWith('880')) {
            const withoutCountryCode = digitsOnly.substring(3); // Remove 880 country code
            // Add leading 0 if it's a 10-digit number
            return withoutCountryCode.length === 10 ? `0${withoutCountryCode}` : withoutCountryCode;
        }
        
        // Handle numbers starting with +880
        if (digitsOnly.startsWith('880') && phone.startsWith('+')) {
            const withoutCountryCode = digitsOnly.substring(3); // Remove +880 country code
            // Add leading 0 if it's a 10-digit number
            return withoutCountryCode.length === 10 ? `0${withoutCountryCode}` : withoutCountryCode;
        }
        
        // For local format numbers (starting with 0), keep the 0
        if (digitsOnly.startsWith('0')) {
            return digitsOnly; // Keep the leading 0
        }
        
        // If it's a 10-digit number without leading 0, add it
        if (digitsOnly.length === 10) {
            return `0${digitsOnly}`;
        }
        
        return digitsOnly;
    }

    static async checkPhoneNumberExists(phone: string, storeId: number): Promise<boolean> {
        // Generate all possible variants of the phone number
        const digitsOnly = phone.replace(/[^0-9]/g, '');
        let variants = new Set<string>();

        // Remove country code if present and add leading 0
        if (digitsOnly.startsWith('880')) {
            const local = digitsOnly.substring(3);
            variants.add(local);
            if (local.length === 10) variants.add(`0${local}`);
        }
        // If starts with 0, add without 0 and with country code
        if (digitsOnly.startsWith('0')) {
            variants.add(digitsOnly);
            variants.add(digitsOnly.substring(1));
            variants.add(`880${digitsOnly.substring(1)}`);
            variants.add(`+880${digitsOnly.substring(1)}`);
        }
        // If 10 digits, add with 0 and with country code
        if (digitsOnly.length === 10) {
            variants.add(digitsOnly);
            variants.add(`0${digitsOnly}`);
            variants.add(`880${digitsOnly}`);
            variants.add(`+880${digitsOnly}`);
        }
        // Always add the raw digits
        variants.add(digitsOnly);

        // Remove empty strings
        variants = new Set(Array.from(variants).filter(Boolean));

        // Query the DB for any of these variants
        const existingCustomer = await db.customers.findFirst({
            where: { 
                phone: { in: Array.from(variants) },
                store_id: storeId
            },
        });
        return !!existingCustomer;
    }

    static async getCustomerByPhoneAndStoreId(phone: string, storeId: number): Promise<CustomerResult> {
        const extractedPhone = await this.extractPhoneNumber(phone);
        try {
            const customer = await db.customers.findUnique({
                where: { phone: extractedPhone, store_id: storeId },
            });

            if (!customer) {
                return {
                    success: false,
                    code: RESPONSE_CODE.CUSTOMER_NOT_FOUND,
                    error: "Customer not found",
                };
            }

            // Parse courier_data if it exists
            let parsedCourierData = null;
            if (customer.courier_data) {
                try {
                    const fullCourierData = JSON.parse(customer.courier_data);
                    // Extract only the courierData part, remove the outer wrapper
                    parsedCourierData = fullCourierData.courierData || fullCourierData;
                } catch (error) {
                    console.error("[CUSTOMER_SERVICE] Error parsing courier data:", error);
                    parsedCourierData = null;
                }
            }

            // Create customer object with parsed courier data
            const customerData: CustomerData = {
                id: customer.id,
                first_name: customer.first_name,
                last_name: customer.last_name || "",
                email: customer.email || "",
                phone: customer.phone,
                billing_address: customer.billing_address,
                billing_state: customer.billing_state || "",
                store_id: customer.store_id,
                date_created: customer.created_at?.toISOString() || new Date().toISOString(),
                last_order_date: customer.last_order_date?.toISOString() || null,
                total_spent: customer.total_spent ? customer.total_spent.toString() : null,
                order_count: customer.total_orders,
                courier_data: parsedCourierData,
            };

            return {
                success: true,
                code: RESPONSE_CODE.CUSTOMER_FETCH_SUCCESS,
                message: "Customer found successfully",
                customer: customerData,
            };
        } catch (error) {
            console.error("[CUSTOMER_SERVICE] Error getting customer by id:", error);
            return {
                success: false,
                code: RESPONSE_CODE.CUSTOMER_FETCH_FAILED,
                error: error instanceof Error ? error.message : 'Unknown error',
            };
        }
    }

    static async addCustomerByStoreId(customer: CustomerData, storeId: number): Promise<CustomerResult> {
        // Validate phone number
        if (!customer.phone) {
            return {
                success: false,
                code: RESPONSE_CODE.CUSTOMER_PHONE_REQUIRED,
                error: "Phone number is required",
            };
        }

        // Validate store owner
        if (!storeId) {
            return {
                success: false,
                code: RESPONSE_CODE.STORE_OWNER_REQUIRED,
                error: "Store owner is required",
            };
        }

        // Validate billing address
        if (!customer.billing_address) {
            return {
                success: false,
                code: RESPONSE_CODE.CUSTOMER_BILLING_ADDRESS_REQUIRED,
                error: "Billing address is required",
            };
        }

        // Validate billing state
        if (!customer.billing_state) {
            return {
                success: false,
                code: RESPONSE_CODE.CUSTOMER_BILLING_STATE_REQUIRED,
                error: "Billing state is required",
            };
        }

        // Check if customer already exists in the same store with the same phone number
        const phoneExists = await this.checkPhoneNumberExists(customer.phone, customer.store_id);
        
        if (phoneExists) {
            return {
                success: false,
                code: RESPONSE_CODE.CUSTOMER_ALREADY_EXISTS,
                error: `A customer with phone number ${customer.phone} already exists in this store`,
            };
        }

        try {
            const { date_created, ...customerData } = customer;
            const extractedPhone = await this.extractPhoneNumber(customer.phone);
            const newCustomer = await db.customers.create({
                data: {
                    ...customerData,
                    phone: extractedPhone,
                    created_at: date_created ? new Date(date_created) : undefined,
                    total_spent: customer.total_spent ? parseFloat(customer.total_spent) : undefined,
                },
            });

            // Fetch courier data for the new customer
            try {
                await this.getCourierDataByPhone(extractedPhone, newCustomer.id, storeId);
                console.log(`[CUSTOMER_SERVICE] ✅ Courier data fetched and saved for new customer ${newCustomer.id}`);
            } catch (courierError) {
                console.error(`[CUSTOMER_SERVICE] Failed to fetch courier data for new customer ${newCustomer.id}:`, courierError);
                // Don't fail customer creation if courier data fetch fails
            }

            return {
                success: true,
                code: RESPONSE_CODE.CUSTOMER_ADDED_SUCCESS,
                message: "Customer added successfully",
                customer: {
                    id: newCustomer.id,
                    first_name: newCustomer.first_name || "",
                    last_name: newCustomer.last_name || "",
                    email: newCustomer.email || "",
                    phone: newCustomer.phone || "",
                    billing_address: newCustomer.billing_address || "",
                    billing_state: newCustomer.billing_state || "",
                    store_id: newCustomer.store_id,
                    date_created: newCustomer.created_at?.toISOString() || new Date().toISOString(),
                    last_order_date: newCustomer.last_order_date?.toISOString() || null,
                    total_spent: newCustomer.total_spent ? newCustomer.total_spent.toString() : null,
                    order_count: newCustomer.total_orders,
                    courier_data: newCustomer.courier_data,
                },
            };
        } catch (error) {
            console.error("[CUSTOMER_SERVICE] Error adding customer:", error);
            return {
                success: false,
                code: RESPONSE_CODE.CUSTOMER_ADDED_FAILED,
                error: error instanceof Error ? error.message : 'Unknown error',
            };
        }
    }

    /**
     * Retrieves all customers for a specific store from the local database.
     */
    static async getCustomersCountByStoreId(storeId: number): Promise<number> {
        try {
            return await db.customers.count({
                where: { store_id: storeId },
                orderBy: { created_at: 'desc' },
            });
        } catch (error) {
            console.error("[CustomerService] Error getting customers from DB:", error);
            return 0;
        }
    }

    /**
     * Deletes a customer by ID.
     */
    static async deleteCustomerByStoreId(customerId: number, storeId: number): Promise<CustomerResult> {
        try {
            // First verify the customer exists and belongs to the store
            const customer = await db.customers.findFirst({
                where: {
                    id: customerId,
                    store_id: storeId
                }
            });

            if (!customer) {
                return {
                    success: false,
                    code: RESPONSE_CODE.CUSTOMER_NOT_FOUND,
                    error: "Customer not found or access denied",
                };
            }

            // Delete the customer
            await db.customers.delete({
                where: {
                    id: customerId
                }
            });

            return {
                success: true,
                code: RESPONSE_CODE.CUSTOMER_DELETED_SUCCESS,
                message: "Customer deleted successfully",
            };
        } catch (error) {
            console.error("[CUSTOMER_SERVICE] Error deleting customer:", error);
            return {
                success: false,
                code: RESPONSE_CODE.CUSTOMER_DELETED_FAILED,
                error: error instanceof Error ? error.message : 'Unknown error',
            };
        }
    }

    /**
     * Updates customer information.
     */
    static async updateCustomerByStoreId(customerId: number, updateData: any, storeId: number): Promise<any> {
        try {
            const updated = await db.customers.update({
                where: { id: customerId, store_id: storeId },
                data: { ...updateData, updated_at: new Date() },
            });
            return updated;
        } catch (error) {
            console.error("[CUSTOMER_SERVICE] Error updating customer:", error);
            throw error;
        }
    }

    /**
     * Updates customer courier data.
     */
    static async updateCourierDataByStoreId(customerId: number, courierData: any, storeId: number): Promise<any> {
        try {
            const updated = await db.customers.update({
                where: { id: customerId, store_id: storeId },
                data: { 
                    courier_data: JSON.stringify(courierData), 
                    updated_at: new Date() 
                },
            });
            return updated;
        } catch (error) {
            console.error("[CUSTOMER_SERVICE] Error updating courier data:", error);
            throw error;
        }
    }

    /**
     * Fetches courier data from BD Courier API and saves it to database.
     */
    static async getCourierDataByPhone(phone: string, customerId?: number, storeId?: number): Promise<any> {
        try {
            const bdCourierApiKey = process.env.BDCOURIER_API_KEY;
            if (!bdCourierApiKey) {
                throw new Error('Courier API key not configured');
            }

            const courierResponse = await fetch(
                `https://bdcourier.com/api/courier-check?phone=${phone}`,
                {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${bdCourierApiKey}`,
                        'Content-Type': 'application/json',
                    },
                    signal: AbortSignal.timeout(30000), // 30 seconds timeout
                }
            );

            if (!courierResponse.ok) {
                const errorText = await courierResponse.text();
                throw new Error(`Courier API request failed: ${errorText}`);
            }

            const responseData = await courierResponse.json();

            // Debug: Log the response data structure
            console.log(`[CUSTOMER_SERVICE] Courier API response for ${phone}:`, {
                type: typeof responseData,
                isObject: typeof responseData === 'object',
                keys: responseData ? Object.keys(responseData) : 'null',
                stringified: JSON.stringify(responseData).substring(0, 100) + '...'
            });

            // Save to database if customerId and storeId are provided
            if (customerId && storeId) {
                try {
                    const courierDataString = JSON.stringify(responseData);
                    console.log(`[CUSTOMER_SERVICE] Saving courier data string (first 100 chars):`, courierDataString.substring(0, 100) + '...');
                    
                    await db.customers.update({
                        where: { 
                            id: customerId, 
                            store_id: storeId 
                        },
                        data: {
                            courier_data: courierDataString,
                            updated_at: new Date()
                        }
                    });
                    console.log(`[CUSTOMER_SERVICE] ✅ Courier data saved to database for customer ${customerId}`);
                } catch (dbError) {
                    console.error('[CUSTOMER_SERVICE] Failed to save courier data to database:', dbError);
                    // Don't fail the request if DB update fails
                }
            }

            return responseData;

        } catch (error) {
            console.error('[CUSTOMER_SERVICE] Error fetching courier data:', error);
            throw error;
        }
    }

    /**
     * Bulk deletes customers by IDs for a specific store.
     */
    static async deleteCustomersBulkByStoreId(
        customerIds: number[],
        storeId: number
    ): Promise<{
        success: boolean;
        deletedCount: number;
        code?: string;
        message?: string;
        error?: string;
    }> {
        try {
            if (!Array.isArray(customerIds) || customerIds.length === 0) {
                return { success: false, deletedCount: 0, code: RESPONSE_CODE.CUSTOMER_BULK_DELETED_FAILED, error: 'No customer IDs provided' };
            }
            // Only delete customers that belong to the store
            const result = await db.customers.deleteMany({
                where: {
                    id: { in: customerIds },
                    store_id: storeId,
                },
            });
            return {
                success: true,
                code: RESPONSE_CODE.CUSTOMER_BULK_DELETED_SUCCESS,
                message: "Customers deleted successfully",
                deletedCount: result.count,
            };
        } catch (error) {
            console.error('[CUSTOMER_SERVICE] Error bulk deleting customers:', error);
            return {
                success: false,
                code: RESPONSE_CODE.CUSTOMER_BULK_DELETED_FAILED,
                error: error instanceof Error ? error.message : 'Unknown error',
                deletedCount: 0,
            };
        }
    }
}
  