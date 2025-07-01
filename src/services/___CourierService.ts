// src/services/courierService.ts

import { db } from "@/lib/db";
import { Store } from '@/types/storeTypes';
import { CustomerResult } from '@/types/customerTypes';
import { customers as DbCustomer } from "@prisma/client";
import { CustomerCourierHistory } from "@/types/courierTypes";
import { SteadfastOrderRequest, SteadfastBulkOrderRequest, SteadfastOrderResponse, SteadfastBulkOrderResponse, SteadfastTrackingResponse } from '@/types/courierTypes';

/**
 * Store Class - OOP Style
 */
export class CourierService {
    private data: CustomerCourierHistory;

    constructor(data: CustomerCourierHistory) {
        this.data = {
            ...data
        };
    }

    // Getters
    get id(): number | undefined { return this.data.id; }
    get customer_id(): number { return this.data.customer_id; }
    get history_data(): JSON { return this.data.history_data; }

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
    static fromDatabase(data: any): CourierService {
        return new CourierService(data);
    }

    static create(data: CustomerCourierHistory): CourierService {
        return new CourierService(data);
    }

    // GET CUSTOMER COURIER DATA BY CUSTOMER ID AND STORE ID
    static async getCourierDataByCustomerIdAndStoreId(customerId: number, storeId: number): Promise<any> {
        try {
            const customer = await db.customers.findUnique({
                where: { id: customerId, store_id: storeId },
                select: {
                    courier_data: true
                }
            });
            
            if (!customer?.courier_data) {
                return null;
            }
            
            // Parse the JSON string back to an object
            return JSON.parse(customer.courier_data);
        } catch (error) {
            console.error('[COURIER_SERVICE] Error parsing courier data:', error);
            return null;
        }
    }

    /**
     * Create a single order with Steadfast
     */
    static async createSteadfastOrder(orderData: SteadfastOrderRequest): Promise<SteadfastOrderResponse> {
        try {
            const response = await fetch('/api/courier/steadfast', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include',
                body: JSON.stringify(orderData),
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({ error: 'Failed to create order' }));
                throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
            }

            return response.json();
        } catch (error) {
            console.error('Error creating Steadfast order:', error);
            throw error;
        }
    }

    /**
     * Create bulk orders with Steadfast
     */
    static async createSteadfastBulkOrders(ordersData: SteadfastBulkOrderRequest): Promise<SteadfastBulkOrderResponse> {
        try {
            const response = await fetch('/api/courier/steadfast', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include',
                body: JSON.stringify(ordersData),
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({ error: 'Failed to create bulk orders' }));
                throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
            }

            return response.json();
        } catch (error) {
            console.error('Error creating Steadfast bulk orders:', error);
            throw error;
        }
    }

    /**
     * Update order with courier information
     */
    static async updateOrderCourierInfo(orderId: number, courierData: {
        courier_name: string;
        consignment_id?: string;
        tracking_code?: string;
        status?: string;
    }): Promise<any> {
        try {
            const response = await fetch('/api/stores/orders/courier', {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include',
                body: JSON.stringify({
                    orderId,
                    courierData
                }),
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({ error: 'Failed to update order courier info' }));
                throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
            }

            return response.json();
        } catch (error) {
            console.error('Error updating order courier info:', error);
            throw error;
        }
    }

    /**
     * Fetches detailed tracking info from Steadfast.
     * @param trackingCode The tracking code for the consignment.
     * @returns A promise that resolves with the tracking details.
     */
    static async getSteadfastTrackingDetails(trackingCode: string): Promise<SteadfastTrackingResponse> {
        try {
            const response = await fetch('/api/courier/steadfast/track', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({ trackingCode }),
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({ error: 'Failed to fetch tracking details' }));
                throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
            }

            return response.json();
        } catch (error) {
            console.error('Error fetching Steadfast tracking details:', error);
            throw error;
        }
    }
}
  