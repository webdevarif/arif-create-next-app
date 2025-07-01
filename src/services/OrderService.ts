import { Order, OrderResult } from "@/types/orderTypes";
import { v4 as uuidv4 } from 'uuid';
import { db } from "@/lib/db";
import { OrderData } from "@/types/orderTypes";
import { processOrderAttribution } from "@/lib/order-attribution";
import { CustomerService } from "@/services/CustomerService";

/**
 * Store Class - OOP Style
 */
export class OrderService {
    private data: OrderData;

    constructor(data: OrderData) {
        this.data = {
            ...data
        };
    }

    // Getters
    get id(): number | undefined { return this.data.id; }
    get order_id(): string { return this.data.order_id; }
    get invoice_id(): string | null { return this.data.invoice_id || null; }
    get order_date(): Date { return this.data.order_date; }
    get order_status(): string | null { return this.data.order_status || null; }
    get steadfast_status(): string | null { return this.data.steadfast_status || null; }
    get pathao_status(): string | null { return this.data.pathao_status || null; }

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
    static fromDatabase(data: any): OrderService {
        return new OrderService(data);
    }

    static create(data: OrderData): OrderService {
        return new OrderService(data);
    }

    static async getOrderById(orderId: number): Promise<Order | null> {
        const order = await db.orders.findUnique({
            where: { id: orderId },
        });
        return order ? OrderService.fromDatabase(order).toPublicFormat() : null;
    }
    
    // GET CUSTONMER ORDERS BY CUSTOMER ID AND STORE ID
    static async getOrdersByCustomerIdAndStoreId(customerId: number, storeId: number, options: { page: number; limit: number; skip: number; search?: string }): Promise<Order[]> {
        const { page, limit, skip, search } = options;

        // Build where clause
        const whereClause: any = { customer_id: customerId, store_id: storeId };

        if (search) {
            whereClause.OR = [
                { order_id: { contains: search, mode: 'insensitive' } },
                { billing_first_name: { contains: search, mode: 'insensitive' } },
                { billing_last_name: { contains: search, mode: 'insensitive' } },
                { billing_phone: { contains: search, mode: 'insensitive' } },
                { billing_email: { contains: search, mode: 'insensitive' } },
            ];
        }
        const orders = await db.orders.findMany({
            where: whereClause,
            skip,
            take: limit,
            orderBy: { created_at: 'desc' },
            include: {
                stores: {
                    select: {
                        name: true,
                        url: true
                    }
                }
            }
        });
        return orders.map(order => OrderService.fromDatabase(order).toPublicFormat());
    }

    static async getOrdersByStoreId(storeId: number): Promise<Order[]> {
        const orders = await db.orders.findMany({
            where: { store_id: storeId },
        });
        return orders.map(order => OrderService.fromDatabase(order).toPublicFormat());
    }

    static async getOrdersByStoreIdWithPagination(
        storeId: number, 
        options: { page: number; limit: number; skip: number; search?: string }
    ): Promise<{ data: Order[]; total: number }> {
        const { page, limit, skip, search } = options;

        // Build where clause
        const whereClause: any = { store_id: storeId };
        
        if (search) {
            whereClause.OR = [
                { order_id: { contains: search, mode: 'insensitive' } },
                { billing_first_name: { contains: search, mode: 'insensitive' } },
                { billing_last_name: { contains: search, mode: 'insensitive' } },
                { billing_phone: { contains: search, mode: 'insensitive' } },
                { billing_email: { contains: search, mode: 'insensitive' } },
            ];
        }

        // Get total count
        const total = await db.orders.count({ where: whereClause });

        // Get paginated data
        const orders = await db.orders.findMany({
            where: whereClause,
            skip,
            take: limit,
            orderBy: { created_at: 'desc' },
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
            data: orders.map(order => OrderService.fromDatabase(order).toPublicFormat()),
            total
        };
    }

    static async getOrderByIdAndStoreId(orderId: string, storeId: number): Promise<Order | null> {
        const order = await db.orders.findUnique({
            where: {
                order_id: orderId,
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
        return order ? OrderService.fromDatabase(order).toPublicFormat() : null;
    }

    /**
     * Fetches and saves courier data for a customer after order creation
     */
    // static async fetchAndSaveCourierData(phone: string, storeId: number): Promise<void> {
    //     try {
    //         console.log(`[OrderService] Fetching courier data for phone: ${phone}, store: ${storeId}`);
            
    //         const result = await CustomerService.fetchAndUpdateCourierData(phone, storeId);
            
    //         if (result.success) {
    //             console.log(`[OrderService] ✅ Customer courier data saved successfully for ${phone}:`, result.data);
    //         } else {
    //             console.log(`[OrderService] ❌ Failed to save customer courier data for ${phone}:`, result.error);
    //         }
    //     } catch (error) {
    //         console.error(`[OrderService] Error fetching courier data for ${phone}:`, error);
    //     }
    // }

    // Static methods
    static async createOrder(data: any, storeId: number, request?: Request): Promise<OrderResult> {
        try {
            // Check if an order with the same order_id already exists
            const existingOrder = await OrderService.getOrderByIdAndStoreId(data.order_id, storeId);

            if (existingOrder) {
                return {
                    success: false,
                    error: "An order with this ID already exists.",
                    order: existingOrder
                };
            }

            // Process order attribution (WooCommerce-style)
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
            
            console.log("Processed attribution data:", processedAttribution);

            // Validate numeric fields
            const totalPrice = parseFloat(data.total_price);
            if (isNaN(totalPrice) || totalPrice <= 0) {
                return {
                    success: false,
                    error: "Invalid total_price: must be a positive number"
                };
            }

            // Validate customer_id if provided
            let validatedCustomerId = null;
            if (data.customer_id) {
                try {
                    const customer = await db.customers.findFirst({
                        where: {
                            id: data.customer_id,
                            store_id: storeId
                        }
                    });
                    
                    if (customer) {
                        validatedCustomerId = data.customer_id;
                    } else {
                        console.warn(`Customer with ID ${data.customer_id} not found for store ${storeId}, setting customer_id to null`);
                        validatedCustomerId = null;
                    }
                } catch (error) {
                    console.error("Error validating customer_id:", error);
                    validatedCustomerId = null;
                }
            }

            const newOrder = await db.orders.create({
                data: {
                    order_id: data.order_id,
                    invoice_id: data.invoice_id,
                    order_date: new Date(data.order_date || new Date()),
                    order_status: data.order_status || "processing",
                    steadfast_status: data.steadfast_status,
                    pathao_status: data.pathao_status,
                    origin: processedAttribution.origin,
                    device_type: processedAttribution.device_type,
                    browser: processedAttribution.browser,
                    os: processedAttribution.os,
                    ip_address: processedAttribution.ip_address,
                    user_agent: processedAttribution.user_agent,
                    referrer: processedAttribution.referrer,
                    utm_source: processedAttribution.utm_source,
                    utm_medium: processedAttribution.utm_medium,
                    utm_campaign: processedAttribution.utm_campaign,
                    utm_term: processedAttribution.utm_term,
                    utm_content: processedAttribution.utm_content,
                    customer_id: validatedCustomerId,
                    billing_first_name: data.billing_first_name,
                    billing_last_name: data.billing_last_name,
                    billing_company: data.billing_company,
                    billing_address: data.billing_address,
                    billing_city: data.billing_city,
                    billing_state: data.billing_state,
                    billing_postcode: data.billing_postcode,
                    billing_country: data.billing_country,
                    billing_email: data.billing_email,
                    billing_phone: data.billing_phone,
                    shipping_first_name: data.shipping_first_name,
                    shipping_last_name: data.shipping_last_name,
                    shipping_company: data.shipping_company,
                    shipping_address_1: data.shipping_address_1,
                    shipping_address_2: data.shipping_address_2,
                    shipping_city: data.shipping_city,
                    shipping_state: data.shipping_state,
                    shipping_postcode: data.shipping_postcode,
                    shipping_country: data.shipping_country,
                    order_items: data.order_items,
                    payment_method: data.payment_method,
                    payment_method_title: data.payment_method_title,
                    transaction_id: data.transaction_id,
                    payment_status: data.payment_status,
                    shipping_method: data.shipping_method,
                    shipping_total: data.shipping_total ? parseFloat(data.shipping_total) : null,
                    subtotal: data.subtotal ? parseFloat(data.subtotal) : null,
                    total_price: totalPrice,
                    tax_total: data.tax_total ? parseFloat(data.tax_total) : null,
                    discount_total: data.discount_total ? parseFloat(data.discount_total) : null,
                    coupon_codes: data.coupon_codes,
                    order_notes: data.order_notes,
                    customer_note: data.customer_note,
                    meta_data: data.meta_data,
                    store_id: storeId,
                },
            });

            // // Fetch and save courier data after order creation
            // if (data.billing_phone) {
            //     // Run this asynchronously to not block the order creation
            //     OrderService.fetchAndSaveCourierData(data.billing_phone, storeId).catch(error => {
            //         console.error('[OrderService] Background courier data fetch failed:', error);
            //     });
            // }

            return {
                success: true,
                message: "Order created successfully!",
                order: newOrder,
            };
        } catch (error) {
            console.error("[ORDER_SERVICE] Error creating order:", error);
            
            // Handle Prisma unique constraint error specifically
            if (error instanceof Error && error.message.includes('Unique constraint failed on the constraint: `orders_order_id_key`')) {
                // Try to fetch the existing order
                try {
                    const existingOrder = await OrderService.getOrderByIdAndStoreId(data.order_id, storeId);

                    if (existingOrder) {
                        return {
                            success: false,
                            error: "Order ID already exists",
                            order: existingOrder
                        };
                    }
                } catch (fetchError) {
                    console.error("Error fetching existing order:", fetchError);
                }
            }
            
            return {
                success: false,
                error: "Failed to create order.",
            };
        }
    }

    /**
     * Update an existing store's data.
     */
    static async updateOrder(orderId: number, data: Partial<Omit<OrderData, 'id' | 'store_id'>>): Promise<OrderResult> {
        try {
            const order = await this.getOrderById(orderId);
            if (!order) {
                return { success: false, error: "Order not found or access denied." };
            }

            // If order_id is being updated, check for uniqueness
            if (data.order_id && data.order_id !== order.order_id) {
                const existingOrder = await OrderService.getOrderByIdAndStoreId(data.order_id, order.store_id);

                if (existingOrder && existingOrder.id !== orderId) {
                    return {
                        success: false,
                        error: "An order with this ID already exists.",
                    };
                }
            }

            const updatedOrder = await db.orders.update({
                where: { id: orderId },
                data: {
                    ...data,
                    updated_at: new Date(),
                },
            });

            return {
                success: true,
                message: "Order updated successfully!",
                order: updatedOrder,
            };
        } catch (error) {
            console.error("[ORDER_SERVICE] Error updating order:", error);
            return {
                success: false,
                error: "Failed to update order.",
            };
        }
    }

    /**
     * Delete a store.
     */
    static async deleteOrder(orderId: number): Promise<OrderResult> {
        try {
            const order = await this.getOrderById(orderId);
            if (!order) {
                return { success: false, error: "Order not found or access denied." };
            }

            await db.orders.delete({
                where: { id: orderId },
            });

            return {
                success: true,
                message: "Order deleted successfully!",
            };
        } catch (error) {
            console.error("[ORDER_SERVICE] Error deleting order:", error);
            return {
                success: false,
                error: "Failed to delete order.",
            };
        }
    }
}
  