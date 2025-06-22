import { db } from "@/lib/db";
import { Store } from '@/types/storeTypes';
import { ApiCustomer, CustomerResult, CustomerSearchResponse } from '@/types/customerTypes';
import { customers as DbCustomer } from "@prisma/client";

/**
 * Store Class - OOP Style
 */
export class CustomerService {
    private data: ApiCustomer;

    constructor(data: ApiCustomer) {
        this.data = {
            ...data
        };
    }

    // Getters
    get id(): number | undefined { return this.data.id; }
    get username(): string { return this.data.username; }
    get email(): string { return this.data.email; }
    get firstName(): string { return this.data.first_name; }
    get lastName(): string | undefined { return this.data.last_name; }
    get display_name(): string { return this.data.display_name; }
    get billing(): ApiCustomer['billing'] { return this.data.billing; }
    get shipping(): ApiCustomer['shipping'] { return this.data.shipping; }
    get date_created(): string { return this.data.date_created; }
    get last_order_date(): string | null { return this.data.last_order_date; }
    get total_spent(): string { return this.data.total_spent; }
    get order_count(): number { return this.data.order_count; }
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

    static create(data: ApiCustomer): CustomerService {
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
     * Searches for customers in a connected WordPress store via its API.
     */
    static async searchCustomers(store: Store, query: string, limit: number = 10): Promise<CustomerResult> {
        if (!store.url || !store.api_key) {
            return { success: false, error: 'Store URL or API key is missing.' };
        }

        try {
            const searchUrl = new URL('/wp-json/fast-courier/v1/customers/search', store.url);
            searchUrl.searchParams.append('query', query);
            searchUrl.searchParams.append('limit', limit.toString());

            const response = await fetch(searchUrl.toString(), {
                headers: { 'X-API-Key': store.api_key, 'Content-Type': 'application/json' },
                signal: AbortSignal.timeout(20000), // 20 seconds
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                const errorMessage = errorData?.message || `The store responded with status ${response.status}`;
                return { success: false, error: `Failed to fetch customers: ${errorMessage}` };
            }

            const result: CustomerSearchResponse | { success: false; message: string } = await response.json();

            if (result.success) {
                return {
                    success: true,
                    customers: result.data.customers,
                    total: result.data.total,
                };
            } else {
                // This case handles { success: false, message: "..." } from the plugin's API response
                const errorMessage = (result as { success: false; message: string }).message || 'The store returned an unspecified error.';
                return {
                    success: false,
                    error: errorMessage,
                };
            }

        } catch (error) {
            if (error instanceof Error) {
                if (error.name === 'AbortError') {
                    return { success: false, error: 'The request to the store timed out.' };
                }
                return { success: false, error: error.message };
            }
            return {
                success: false,
                error: 'An unexpected error occurred while searching for customers.',
            };
        }
    }

    /**
     * Retrieves all customers for a specific store from the local database.
     */
    static async getCustomersFromDb(storeId: number): Promise<DbCustomer[]> {
        try {
            return await db.customers.findMany({
                where: { store_id: storeId },
                orderBy: { created_at: 'desc' },
            });
        } catch (error) {
            console.error("[CustomerService] Error getting customers from DB:", error);
            return [];
        }
    }
    
    /**
     * "Merges" a customer from the API into the local database.
     * It checks for an existing customer by phone number and either creates a new one or updates the existing one.
     */
    static async syncCustomerWithDb(apiCustomer: ApiCustomer, storeId: number): Promise<DbCustomer | null> {
        try {
            const phone = apiCustomer.billing.phone;
            if (!phone) {
                console.warn("[CustomerService] Customer from API is missing a phone number, cannot sync.", apiCustomer);
                return null;
            }
            
            // Prisma doesn't have a native concept of a composite unique key that includes a nullable field in findUnique, so we use findFirst
            const existingCustomer = await db.customers.findFirst({
                 where: {
                    phone: phone,
                    store_id: storeId
                }
            });

            const customerData = this.mapApiToDb(apiCustomer, storeId);

            if (existingCustomer) {
                // Update existing customer
                return await db.customers.update({
                    where: { id: existingCustomer.id },
                    data: customerData,
                });
            } else {
                // Create new customer
                return await db.customers.create({
                    data: customerData,
                });
            }
        } catch (error) {
            console.error("[CustomerService] Error syncing customer with DB:", error);
            return null;
        }
    }

    /**
     * Maps the structure of an API customer to the structure of the local database model.
     */
    private static mapApiToDb(apiCustomer: ApiCustomer, storeId: number) {
        return {
            name: apiCustomer.display_name,
            email: apiCustomer.email,
            phone: apiCustomer.billing.phone || '',
            store_id: storeId,
            billing_first_name: apiCustomer.first_name,
            billing_last_name: apiCustomer.last_name,
            billing_company: '', // Not available on customer obj
            billing_address: apiCustomer.billing.address_1,
            billing_city: apiCustomer.billing.city,
            billing_state: apiCustomer.billing.state,
            billing_postcode: apiCustomer.billing.postcode,
            billing_country: apiCustomer.billing.country,
            shipping_first_name: apiCustomer.first_name,
            shipping_last_name: apiCustomer.last_name,
            shipping_company: '', // Not available on customer obj
            shipping_address_1: apiCustomer.shipping.address_1,
            shipping_address_2: apiCustomer.shipping.address_2,
            shipping_city: apiCustomer.shipping.city,
            shipping_state: apiCustomer.shipping.state,
            shipping_postcode: apiCustomer.shipping.postcode,
            shipping_country: apiCustomer.shipping.country,
            total_orders: apiCustomer.order_count,
            total_spent: parseFloat(apiCustomer.total_spent || '0'),
            last_order_date: apiCustomer.last_order_date ? new Date(apiCustomer.last_order_date) : null,
            courier_data: null,
        };
    }

    /**
     * Fetches courier data for a customer from the external API.
     * This is a pure fetcher function that can be used with SWR.
     */
    static async fetchCourierData(phone: string): Promise<any> {
        try {
            const bdCourierApiKey = process.env.BDCOURIER_API_KEY;
            if (!bdCourierApiKey) {
                throw new Error('Courier API key not configured');
            }

            // Make request to external courier API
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
            return responseData;

        } catch (error) {
            console.error('[CustomerService] Error fetching courier data:', error);
            throw error; // Let SWR handle the error
        }
    }

    /**
     * Updates customer's courier data in the database.
     */
    static async updateCustomerCourierData(phone: string, storeId: number, courierData: any): Promise<any> {
        try {
            console.log(`[CustomerService] Updating courier data in database for phone: ${phone}, store: ${storeId}`);
            
            const updatedCustomer = await db.customers.updateMany({
                where: {
                    phone: phone,
                    store_id: storeId
                },
                data: {
                    courier_data: JSON.stringify(courierData),
                    updated_at: new Date()
                }
            });

            console.log(`[CustomerService] ✅ Database update result: ${updatedCustomer.count} customer(s) updated`);

            return {
                success: true,
                updated: updatedCustomer.count > 0
            };

        } catch (error) {
            console.error('[CustomerService] Error updating courier data:', error);
            throw error;
        }
    }

    /**
     * Fetches courier data for a customer and updates the database.
     * This method combines fetch and update operations.
     */
    static async fetchAndUpdateCourierData(phone: string, storeId: number): Promise<any> {
        try {
            console.log(`[CustomerService] Starting fetchAndUpdateCourierData for phone: ${phone}, store: ${storeId}`);
            
            // Fetch data from external API
            const courierData = await this.fetchCourierData(phone);
            // console.log(`[CustomerService] ✅ External API data fetched for ${phone}:`, courierData);
            
            // Update database
            const updateResult = await this.updateCustomerCourierData(phone, storeId, courierData);
            // console.log(`[CustomerService] ✅ Database update completed for ${phone}:`, updateResult);

            return {
                success: true,
                data: courierData,
                updated: updateResult.updated
            };

        } catch (error) {
            console.error('[CustomerService] Error in fetchAndUpdateCourierData:', error);
            return {
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error'
            };
        }
    }

    /**
     * Gets courier data for a customer from the database.
     */
    static async getCourierData(phone: string, storeId: number): Promise<any> {
        try {
            const customer = await db.customers.findFirst({
                where: {
                    phone: phone,
                    store_id: storeId
                },
                select: {
                    courier_data: true,
                    updated_at: true
                }
            });

            if (!customer || !customer.courier_data) {
                return {
                    success: false,
                    error: 'No courier data found for this customer'
                };
            }

            return {
                success: true,
                data: JSON.parse(customer.courier_data),
                lastUpdated: customer.updated_at
            };

        } catch (error) {
            console.error('[CustomerService] Error getting courier data:', error);
            return {
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error'
            };
        }
    }
}
  